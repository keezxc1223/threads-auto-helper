"""AI 寫文 / 寫留言。支援四種來源（設定頁可切換）：

- claude_cli ：Claude 訂閱登入（透過本機 Claude Code，`claude -p`）
- codex_cli  ：ChatGPT 訂閱登入（透過本機 Codex CLI，`codex exec`）
- claude_api ：Claude API Key（Anthropic SDK）
- openai_api ：OpenAI API Key（OpenAI SDK）
"""
import difflib
import json
import os
import random
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
from datetime import datetime, timedelta

from . import db

FALLBACK_MODELS = {"claude-opus-5-5", "claude-sonnet-5-5", "claude-opus-5", "claude-fable-5-1", "claude-fable-5-2"}
NO_WINDOW = 0x08000000 if os.name == "nt" else 0
WORK_DIR = os.path.join(tempfile.gettempdir(), "threads_helper_ai")
os.makedirs(WORK_DIR, exist_ok=True)

PROVIDERS = {
    "claude_cli": "Claude 訂閱登入",
    "codex_cli": "ChatGPT 訂閱登入",
    "claude_api": "Claude API Key",
    "openai_api": "OpenAI API Key",
}


class AIError(Exception):
    pass


class AILimitError(AIError):
    """訂閱額度用完（例如 Claude 5 小時額度）；until 是預計恢復時間。"""

    def __init__(self, msg: str, provider: str, until: datetime):
        super().__init__(msg)
        self.provider, self.until = provider, until


# ---------- 額度用完：暫停到重置時間 ----------
LIMIT_HINTS = ("hit your", "usage limit", "out of usage credits", "limit reached", "rate_limit_exceeded",
               "quota exceeded", "try again at", "try again in")


def _looks_like_limit(err: str) -> bool:
    e = (err or "").lower()
    return any(h in e for h in LIMIT_HINTS)


def _parse_reset(err: str, windows: list | None = None) -> datetime:
    """從額度視窗（status=rejected 的 resets_at）或錯誤文字推出恢復時間；推不出就 30 分鐘後再試。"""
    now = datetime.now()
    ts = [w.get("resets_at") for w in (windows or []) if w.get("status") == "rejected" and w.get("resets_at")]
    try:
        if ts:
            t = datetime.fromtimestamp(max(float(x) for x in ts))
            if t > now:
                return t
    except (TypeError, ValueError, OSError):
        pass
    e = (err or "").lower()
    # 「resets 1:40am」「try again at 3:05 PM」
    m = re.search(r"(?:resets|again at)\s+(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?", e)
    if m:
        h, mi = int(m.group(1)), int(m.group(2) or 0)
        ap = (m.group(3) or "").replace(".", "")
        if ap == "pm" and h < 12:
            h += 12
        elif ap == "am" and h == 12:
            h = 0
        if h < 24 and mi < 60:
            t = now.replace(hour=h, minute=mi, second=0, microsecond=0)
            if t <= now:
                t += timedelta(days=1)
            return t
    # 「try again in 2 days 3 hours 5 minutes」
    m = re.search(r"again in ([^.]+)", e)
    if m:
        secs = 0
        for n, unit in re.findall(r"(\d+)\s*(day|hour|hr|minute|min|second|sec)", m.group(1)):
            secs += int(n) * {"day": 86400, "hour": 3600, "hr": 3600, "minute": 60, "min": 60}.get(unit, 1)
        if secs:
            return now + timedelta(seconds=secs)
    return now + timedelta(minutes=30)


def _limit_error(provider: str, err: str, windows: list | None = None) -> AILimitError:
    until = _parse_reset(err, windows) + timedelta(minutes=1)  # 多等 1 分鐘，避免剛好卡在重置前
    try:
        db.set_setting(f"ai_paused_{provider}", until.strftime("%Y-%m-%d %H:%M:%S"))
    except Exception:
        pass
    return AILimitError(f"{SUB_NAME.get(provider, provider)} 額度已用完，預計 {until:%m/%d %H:%M} 恢復", provider, until)


SUBS = {"claude_cli": "codex_cli", "codex_cli": "claude_cli"}  # 兩個訂閱登入互為備援
SUB_NAME = {"claude_cli": "Claude", "codex_cli": "ChatGPT"}
_ready_cache: dict = {}
_fb_state = {"on": None}  # 目前改用哪個備援來源（None＝沒有）


def provider_paused(p: str) -> datetime | None:
    """某個 AI 來源因額度用完而暫停中就回傳恢復時間；沒暫停或時間已到回傳 None。"""
    v = db.get_setting(f"ai_paused_{p}")
    if not v:
        return None
    try:
        t = datetime.strptime(v, "%Y-%m-%d %H:%M:%S")
    except ValueError:
        t = None
    if t and t > datetime.now():
        return t
    db.set_setting(f"ai_paused_{p}", "")
    return None


def _sub_ready(p: str) -> bool:
    """訂閱 CLI 已安裝且已登入（查一次要幾秒，快取 10 分鐘）。"""
    hit = _ready_cache.get(p)
    if hit and time.time() - hit[1] < 600:
        return hit[0]
    try:
        ok = bool(cli_status()[p]["logged_in"])
    except Exception:
        ok = False
    _ready_cache[p] = (ok, time.time())
    return ok


def fallback_for(p: str) -> str | None:
    """主要來源額度用完時可以接手的另一個訂閱；沒開備援、沒登入或也用完就回傳 None。"""
    q = SUBS.get(p)
    if not q or db.get_setting("ai_fallback") != "1" or provider_paused(q) or not _sub_ready(q):
        return None
    return q


def paused_until() -> datetime | None:
    """目前的 AI 來源額度用完、而且沒有備援可用時，回傳恢復時間；能用（含改用備援）就回傳 None。"""
    p = db.get_setting("ai_provider") or "claude_cli"
    until = provider_paused(p)
    if not until or fallback_for(p):
        return None
    # 兩個訂閱都用完：哪個先重置就先用哪個
    q = SUBS.get(p)
    qu = provider_paused(q) if q and db.get_setting("ai_fallback") == "1" and _sub_ready(q) else None
    return min(until, qu) if qu else until


def fallback_active() -> str:
    """主要來源額度用完、正在改用備援時，回傳備援名稱（給介面顯示）。"""
    p = db.get_setting("ai_provider") or "claude_cli"
    q = fallback_for(p) if provider_paused(p) else None
    return SUB_NAME.get(q, "") if q else ""


def _clear_pause(provider: str):
    try:
        if db.get_setting(f"ai_paused_{provider}"):
            db.set_setting(f"ai_paused_{provider}", "")
    except Exception:
        pass


# ---------- 用量紀錄 ----------
def _record(provider: str, model: str = "", inp: int = 0, out: int = 0, cost: float = 0.0, ok: bool = True,
            windows: list | None = None, source: str = ""):
    """每次呼叫 AI 記一筆用量；windows 是額度視窗（已用百分比），有拿到才更新。"""
    try:
        db.run("INSERT INTO ai_usage(ts,provider,model,input_tokens,output_tokens,cost_usd,ok) VALUES(?,?,?,?,?,?,?)",
               (db.now(), provider, model or "", int(inp or 0), int(out or 0), float(cost or 0), 1 if ok else 0))
        if windows:
            db.set_setting(f"ai_limits_{provider}", json.dumps(
                {"windows": windows, "at": db.now(), "source": source}, ensure_ascii=False))
    except Exception:
        pass


def _win_label(minutes: int) -> str:
    if minutes == 300:
        return "5 小時"
    if minutes == 10080:
        return "每週"
    if minutes and minutes % 1440 == 0:
        return f"{minutes // 1440} 天"
    if minutes and minutes % 60 == 0:
        return f"{minutes // 60} 小時"
    return f"{minutes} 分鐘"


def _header_windows(headers, pairs: list[tuple[str, str, str]]) -> list:
    """API 回應標頭裡的速率限制 → 額度視窗。pairs: (label, limit 標頭, remaining 標頭)"""
    out = []
    for label, lk, rk in pairs:
        try:
            lim, rem = float(headers.get(lk)), float(headers.get(rk))
        except (TypeError, ValueError):
            continue
        if lim > 0:
            out.append({"key": lk, "label": label, "used": round((1 - rem / lim) * 100, 1),
                        "detail": f"剩 {int(rem):,} / {int(lim):,}"})
    return out


_codex_lim = {"at": 0.0, "data": None}
_codex_lim_lock = threading.Lock()


def _codex_live_limits() -> dict | None:
    """用官方 Codex CLI 的 app-server 查目前額度（唯讀，不消耗額度）；查不到回傳 None。"""
    exe = _cli("codex")
    if not exe:
        return None
    try:
        p = subprocess.Popen([exe, "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                             stderr=subprocess.DEVNULL, cwd=WORK_DIR, creationflags=NO_WINDOW)
    except OSError:
        return None

    def kill():  # codex.cmd 底下還有 node／codex.exe，要連子程序一起結束
        try:
            if os.name == "nt":
                subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True, creationflags=NO_WINDOW)
            else:
                p.kill()
        except OSError:
            pass

    timer = threading.Timer(12, kill)
    timer.start()
    rl = None
    try:
        for msg in ({"id": 1, "method": "initialize", "params": {"clientInfo": {"name": "threads-helper", "version": "1.0"}}},
                    {"method": "initialized"}, {"id": 2, "method": "account/rateLimits/read"}):
            p.stdin.write((json.dumps(msg) + "\n").encode())
        p.stdin.flush()
        for line in p.stdout:
            try:
                ev = json.loads(line)
            except ValueError:
                continue
            if ev.get("id") == 2:
                rl = (ev.get("result") or {}).get("rateLimits")
                break
    except OSError:
        pass
    finally:
        timer.cancel()
        try:
            p.stdin.close()  # 關掉 stdin，app-server 會自己結束
        except OSError:
            pass
        try:
            p.wait(5)
        except subprocess.TimeoutExpired:
            kill()
        p.stdout.close()
    wins = []
    for k in ("primary", "secondary"):
        w = (rl or {}).get(k)
        if isinstance(w, dict) and w.get("usedPercent") is not None:
            wins.append({"key": k, "label": _win_label(int(w.get("windowDurationMins") or 0)),
                         "used": float(w["usedPercent"]), "resets_at": w.get("resetsAt")})
    return {"windows": wins, "at": db.now(), "source": "Codex 即時查詢"} if wins else None


def codex_limits() -> dict | None:
    """Codex 額度：即時查詢（快取 60 秒），查不到才退回最近一次互動對話的紀錄。"""
    with _codex_lim_lock:
        if not _codex_lim["at"] or time.monotonic() - _codex_lim["at"] > 60:
            _codex_lim["data"] = _codex_live_limits() or _codex_session_limits()
            _codex_lim["at"] = time.monotonic()
        return _codex_lim["data"]


def _codex_session_limits() -> dict | None:
    """備援：讀最近一次互動對話紀錄裡的 rate_limits（唯讀）。已過重置時間的舊資料不採用，否則會誤顯示 0%。"""
    home = os.environ.get("CODEX_HOME") or os.path.join(os.path.expanduser("~"), ".codex")
    root = os.path.join(home, "sessions")
    if not os.path.isdir(root):
        return None
    files = []
    for dp, _, fs in os.walk(root):
        files += [os.path.join(dp, f) for f in fs if f.endswith(".jsonl")]
    files.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    for path in files[:8]:
        try:
            with open(path, encoding="utf-8", errors="replace") as f:
                lines = [l for l in f if '"rate_limits"' in l]
        except OSError:
            continue
        for line in reversed(lines):
            try:
                obj = json.loads(line)
            except ValueError:
                continue
            rl = (obj.get("payload") or {}).get("rate_limits") or obj.get("rate_limits")
            if not isinstance(rl, dict):
                continue
            wins = []
            for k in ("primary", "secondary"):
                w = rl.get(k)
                if isinstance(w, dict) and w.get("used_percent") is not None and (w.get("resets_at") or 0) > time.time():
                    wins.append({"key": k, "label": _win_label(int(w.get("window_minutes") or 0)),
                                 "used": float(w["used_percent"]), "resets_at": w.get("resets_at")})
            if wins:
                ts = obj.get("timestamp") or ""
                try:
                    ts = datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone().strftime("%Y-%m-%d %H:%M:%S")
                except ValueError:
                    ts = ts[:19].replace("T", " ")
                return {"windows": wins, "at": ts, "source": "Codex 最近一次互動對話"}
    return None


# OpenAI API 牌價（美元／百萬 token）：輸入、快取輸入、輸出。只用來估 Codex 的等值費用，2026-12-02 查自官方價目頁
OPENAI_PRICES = {
    "gpt-6.2-astra": (8, 0.4, 40), "gpt-6.2-sol": (2, 0.1, 10), "gpt-6.1-sol": (2, 0.1, 10), "gpt-6.1-terra": (1, 0.05, 5),
    "gpt-6-astra": (10, 1, 50), "gpt-6-sol": (2, 0.2, 10), "gpt-6-luna": (0.1, 0.01, 0.5),
    "gpt-5.6-sol": (5, 0.5, 30), "gpt-5.6-terra": (2, 0.2, 12), "gpt-5.6-luna": (0.2, 0.02, 1.2),
}


def _codex_cost(model: str, usage: dict) -> float:
    """依 API 牌價估等值費用；沒有牌價的模型回傳 0。"""
    price = OPENAI_PRICES.get(model)
    if not price:
        return 0.0
    inp, cached = usage.get("input_tokens") or 0, usage.get("cached_input_tokens") or 0
    return (max(0, inp - cached) * price[0] + cached * price[1] + (usage.get("output_tokens") or 0) * price[2]) / 1e6


# ---------- 訂閱登入（CLI） ----------
def _cli(name: str) -> str | None:
    """找 CLI 執行檔。剛裝好的 CLI 不在本程式啟動時的 PATH 裡，所以也找官方預設安裝位置。"""
    exe = shutil.which(name)
    if exe:
        return exe
    home, appdata = os.path.expanduser("~"), os.environ.get("APPDATA", "")
    spots = {
        "claude": [os.path.join(home, ".local", "bin", "claude.exe")],
        "codex": [os.path.join(appdata, "npm", "codex.cmd")] if appdata else [],
    }.get(name, [])
    return next((p for p in spots if os.path.isfile(p)), None)


def _run(args: list[str], stdin: str, timeout: int = 240) -> subprocess.CompletedProcess:
    try:
        return subprocess.run(args, input=stdin.encode("utf-8"), capture_output=True, cwd=WORK_DIR,
                              timeout=timeout, creationflags=NO_WINDOW)
    except subprocess.TimeoutExpired:
        raise AIError("AI 回應逾時")


# 只有出現這些明確字句才算「沒登入」；不能只找 login/auth，否則 author、oauth 之類的字也會誤判
AUTH_HINTS = ("not logged in", "please run /login", "run `claude auth login`", "claude auth login",
              "invalid api key", "authentication_error", "authentication failed", "oauth token has expired",
              "oauth token expired", "token has been revoked", "invalid bearer token", "401",
              "codex login", "not signed in", "please sign in", "unauthorized")


def _looks_like_auth(err: str) -> bool:
    e = (err or "").lower()
    return any(h in e for h in AUTH_HINTS)


def _claude_logged_in() -> bool | None:
    """問 Claude Code 目前是否已登入；問不到回傳 None。"""
    try:
        return bool(cli_status()["claude_cli"]["logged_in"])
    except Exception:
        return None


def _ask_claude_cli(system: str, prompt: str) -> str:
    try:
        return _ask_claude_cli_once(system, prompt)
    except AIError as e:
        if not getattr(e, "auth", False):
            raise
        # 多帳號同時呼叫時，登入憑證更新的瞬間偶爾會拿到暫時性的 401；確認其實有登入就等一下重試
        if _claude_logged_in() is False:
            raise AIError("Claude 尚未登入，請到「設定」按「登入 Claude」")
        time.sleep(random.uniform(3, 8))
        try:
            return _ask_claude_cli_once(system, prompt)
        except AIError as e2:
            if getattr(e2, "auth", False):
                raise AIError(f"Claude 驗證暫時失敗（設定頁顯示已登入，可稍後再試）：{e2.detail[:160]}")
            raise


def _ask_claude_cli_once(system: str, prompt: str) -> str:
    exe = _cli("claude")
    if not exe:
        raise AIError("尚未安裝 Claude Code，請到「設定」按「安裝並登入 Claude」")
    # Windows 的 claude 是 claude.CMD，多行參數經過 cmd.exe 會在第一個換行被截斷，
    # 所以 system prompt 一律寫成檔案再用 --system-prompt-file 傳
    os.makedirs(WORK_DIR, exist_ok=True)
    sys_file = os.path.join(WORK_DIR, f"system_{uuid.uuid4().hex}.txt")
    with open(sys_file, "w", encoding="utf-8") as f:
        f.write(system)
    # stream-json 只取最終 result（避免推理過程混進文字），順便拿用量與訂閱額度
    args = [exe, "-p", "--output-format", "stream-json", "--verbose", "--tools", "", "--no-session-persistence",
            "--strict-mcp-config", "--system-prompt-file", sys_file]
    model = db.get_setting("cli_model").strip()
    if model:
        args += ["--model", model]
    try:
        r = _run(args, prompt)
    finally:
        try:
            os.remove(sys_file)
        except OSError:
            pass
    raw = r.stdout.decode("utf-8", "replace").strip()
    out, failed, data, windows = "", True, {}, []
    for line in raw.splitlines():
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if ev.get("type") == "result":
            data = ev
        elif ev.get("type") == "rate_limit_event":
            uw = (ev.get("rate_limit_info") or {}).get("unifiedWindows") or {}
            names = {"five_hour": "5 小時", "seven_day": "每週"}
            windows = [{"key": k, "label": names.get(k, k.replace("_", " ")), "used": round(float(w.get("utilization") or 0) * 100, 1),
                        "resets_at": w.get("resetsAt"), "status": w.get("status", "")}
                       for k, w in uw.items() if isinstance(w, dict)]
    if data:
        out = (data.get("result") or "").strip()
        failed = bool(data.get("is_error"))
        u = data.get("usage") or {}
        mu = data.get("modelUsage") or {}
        _record("claude_cli", next(iter(mu), model),
                (u.get("input_tokens") or 0) + (u.get("cache_creation_input_tokens") or 0) + (u.get("cache_read_input_tokens") or 0),
                u.get("output_tokens") or 0, data.get("total_cost_usd") or 0, not failed, windows, "Claude Code")
    if r.returncode != 0 or failed or not out:
        # 只看真正的錯誤訊息（stderr 或 result 事件），不拿整串 stream-json 原始輸出去比對
        err = (r.stderr.decode("utf-8", "replace").strip() + " " + out).strip()
        if not err:
            err = f"沒有回應（結束代碼 {r.returncode}）"
        if _looks_like_limit(err) or any(w.get("status") == "rejected" for w in windows):
            raise _limit_error("claude_cli", err, windows)
        if _looks_like_auth(err):
            e = AIError("Claude 尚未登入，請到「設定」按「登入 Claude」")
            e.auth, e.detail = True, err
            raise e
        raise AIError(f"Claude Code 錯誤：{err[:200]}")
    _clear_pause("claude_cli")
    return out


def _ask_codex_cli(system: str, prompt: str) -> str:
    exe = _cli("codex")
    if not exe:
        raise AIError("尚未安裝 Codex CLI，請到「設定」按「安裝並登入 ChatGPT」")
    out_file = os.path.join(WORK_DIR, f"codex_{uuid.uuid4().hex}.txt")
    if os.path.exists(out_file):
        os.remove(out_file)
    args = [exe, "exec", "--skip-git-repo-check", "--sandbox", "read-only", "--ephemeral",
            "--color", "never", "-c", "model_reasoning_effort=low", "-o", out_file]
    model = db.get_setting("codex_model").strip()
    if model:
        args += ["-m", model]
    args.append("-")
    full = f"{system}\n\n---\n\n{prompt}\n\n（直接輸出結果文字，不要執行任何指令、不要讀寫檔案。）"
    args.insert(-1, "--json")  # stdout 改為 JSONL 事件，可取得 token 用量；結果仍寫在 -o 檔
    r = _run(args, full)
    out = ""
    if os.path.exists(out_file):
        with open(out_file, encoding="utf-8", errors="replace") as f:
            out = f.read().strip()
        os.remove(out_file)
    usage, ev_err = {}, ""
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if ev.get("type") == "turn.completed":
            usage = ev.get("usage") or {}
        elif ev.get("type") in ("error", "turn.failed"):
            ev_err = ev.get("message") or (ev.get("error") or {}).get("message") or ev_err
    used_model = model or _codex_default([])
    # output_tokens 已包含推理 token，不可再加 reasoning_output_tokens
    _record("codex_cli", used_model, usage.get("input_tokens") or 0, usage.get("output_tokens") or 0,
            _codex_cost(used_model, usage), r.returncode == 0 and bool(out))
    if r.returncode != 0 or not out:
        err = (r.stderr.decode("utf-8", "replace").strip() + " " + ev_err).strip()
        if _looks_like_limit(err):
            raise _limit_error("codex_cli", err)
        if _looks_like_auth(err):
            raise AIError("ChatGPT 尚未登入，請到「設定」按「登入 ChatGPT」")
        raise AIError(f"Codex 錯誤：{err[-200:]}")
    _clear_pause("codex_cli")
    return out


def cli_status() -> dict:
    """回傳兩個訂閱登入的安裝/登入狀態。"""
    res = {}
    exe = _cli("claude")
    st = {"installed": bool(exe), "logged_in": False, "detail": ""}
    if exe:
        try:
            r = subprocess.run([exe, "auth", "status"], capture_output=True, timeout=20, creationflags=NO_WINDOW)
            info = json.loads(r.stdout.decode("utf-8", "replace") or "{}")
            st["logged_in"] = bool(info.get("loggedIn"))
            st["detail"] = info.get("authMethod", "")
        except Exception:
            pass
    res["claude_cli"] = st
    exe = _cli("codex")
    st = {"installed": bool(exe), "logged_in": False, "detail": ""}
    if exe:
        try:
            r = subprocess.run([exe, "login", "status"], capture_output=True, timeout=20, creationflags=NO_WINDOW)
            text = (r.stdout + r.stderr).decode("utf-8", "replace").strip()
            st["logged_in"] = r.returncode == 0 and "logged in" in text.lower() and "not" not in text.lower()
            st["detail"] = text.splitlines()[0] if text else ""
        except Exception:
            pass
    res["codex_cli"] = st
    return res


CLAUDE_INSTALL_PS = "irm https://claude.ai/install.ps1 | iex"  # Claude Code 官方 Windows 安裝程式，不需 Node.js


def open_login(provider: str) -> str:
    """開一個 PowerShell 視窗讓使用者完成訂閱登入；還沒安裝就先自動安裝再登入。回傳 'login' 或 'install'。"""
    name, sub = {"claude_cli": ("claude", "auth login"), "codex_cli": ("codex", "login")}.get(provider, (None, None))
    if not name:
        raise AIError("此來源不需要登入")
    exe = _cli(name)
    q = lambda p: p.replace("'", "''")  # PowerShell 單引號字串跳脫（路徑裡可能有 '）
    if exe:
        script = f"& '{q(exe)}' {sub}"
        mode = "login"
    elif name == "claude":
        target = os.path.join(os.path.expanduser("~"), ".local", "bin", "claude.exe")
        script = (f"Write-Host '正在安裝 Claude Code（官方安裝程式）…'; {CLAUDE_INSTALL_PS}; "
                  f"if (Test-Path '{q(target)}') {{ Write-Host ''; Write-Host '安裝完成，接著登入，請在開啟的網頁登入 Claude 帳號'; "
                  f"& '{q(target)}' {sub} }} else {{ Write-Host '安裝失敗，請把上面的訊息截圖回報' }}")
        mode = "install"
    else:
        # Codex 只能用 npm 裝；沒有 Node.js 就先用 Windows 內建的 winget 裝 Node.js LTS
        if not shutil.which("npm") and not shutil.which("winget"):
            raise AIError("安裝 Codex CLI 需要 Node.js，請先到 https://nodejs.org 下載安裝（LTS 版），裝好後再按一次")
        target = os.path.join(os.environ.get("APPDATA", ""), "npm", "codex.cmd")
        node = ("if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { "
                "Write-Host '先安裝 Node.js（Codex 需要），若跳出系統權限詢問請按「是」…'; "
                "winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements; "
                "$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + "
                "[Environment]::GetEnvironmentVariable('Path','User') }; ")
        script = (f"{node}Write-Host '正在安裝 Codex CLI…'; npm i -g @openai/codex; "
                  f"if (Test-Path '{q(target)}') {{ Write-Host ''; Write-Host '安裝完成，接著登入，請選 Sign in with ChatGPT'; "
                  f"& '{q(target)}' {sub} }} else {{ Write-Host '安裝失敗，請把上面的訊息截圖回報' }}")
        mode = "install"
    subprocess.Popen(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-NoExit", "-Command", script],
                     creationflags=subprocess.CREATE_NEW_CONSOLE)
    return mode


# ---------- API Key ----------
def _ask_claude_api(system: str, prompt: str, max_tokens: int) -> str:
    import anthropic
    key = db.get_setting("api_key").strip()
    if not key:
        raise AIError("尚未設定 Claude API Key")
    model = db.get_setting("model") or "claude-opus-5-5"
    kwargs = dict(model=model, max_tokens=max_tokens, system=system,
                  messages=[{"role": "user", "content": prompt}],
                  output_config={"effort": "low"})
    client = anthropic.Anthropic(api_key=key)
    try:
        if model in FALLBACK_MODELS:
            raw = client.beta.messages.with_raw_response.create(betas=["server-side-fallback-2026-07-01"],
                                                                fallbacks="default", **kwargs)
        else:
            raw = client.messages.with_raw_response.create(**kwargs)
        resp = raw.parse()
    except anthropic.AuthenticationError:
        raise AIError("Claude API Key 無效")
    except anthropic.RateLimitError:
        raise AIError("Claude API 呼叫太頻繁，稍後再試")
    except anthropic.APIStatusError as e:
        raise AIError(f"Claude API 錯誤（{e.status_code}）：{e.message}")
    except anthropic.APIConnectionError:
        raise AIError("連不上 Claude API，請檢查網路")
    u = resp.usage
    _record("claude_api", getattr(resp, "model", model),
            (u.input_tokens or 0) + (getattr(u, "cache_creation_input_tokens", 0) or 0) + (getattr(u, "cache_read_input_tokens", 0) or 0),
            u.output_tokens or 0, 0, resp.stop_reason != "refusal",
            _header_windows(raw.headers, [
                ("每分鐘請求數", "anthropic-ratelimit-requests-limit", "anthropic-ratelimit-requests-remaining"),
                ("每分鐘輸入 token", "anthropic-ratelimit-input-tokens-limit", "anthropic-ratelimit-input-tokens-remaining"),
                ("每分鐘輸出 token", "anthropic-ratelimit-output-tokens-limit", "anthropic-ratelimit-output-tokens-remaining"),
            ]), "Claude API 回應標頭")
    if resp.stop_reason == "refusal":
        raise AIError("AI 拒絕產生這段內容")
    return "".join(b.text for b in resp.content if b.type == "text").strip()


def _ask_openai_api(system: str, prompt: str) -> str:
    import openai
    key = db.get_setting("openai_key").strip()
    if not key:
        raise AIError("尚未設定 OpenAI API Key")
    model = db.get_setting("openai_model").strip()
    if not model:
        raise AIError("請先到「設定」偵測並選擇 OpenAI 模型")
    try:
        raw = openai.OpenAI(api_key=key).responses.with_raw_response.create(model=model, instructions=system, input=prompt)
        resp = raw.parse()
    except openai.AuthenticationError:
        raise AIError("OpenAI API Key 無效")
    except openai.RateLimitError:
        raise AIError("OpenAI 呼叫太頻繁或額度不足")
    except openai.APIStatusError as e:
        raise AIError(f"OpenAI 錯誤（{e.status_code}）：{e.message}")
    except openai.APIConnectionError:
        raise AIError("連不上 OpenAI，請檢查網路")
    u = resp.usage
    _record("openai_api", getattr(resp, "model", model), getattr(u, "input_tokens", 0) if u else 0,
            getattr(u, "output_tokens", 0) if u else 0, 0, True,
            _header_windows(raw.headers, [
                ("每分鐘請求數", "x-ratelimit-limit-requests", "x-ratelimit-remaining-requests"),
                ("每分鐘 token", "x-ratelimit-limit-tokens", "x-ratelimit-remaining-tokens"),
            ]), "OpenAI 回應標頭")
    return (resp.output_text or "").strip()


def _ask_sub(p: str, system: str, prompt: str) -> str:
    return _ask_claude_cli(system, prompt) if p == "claude_cli" else _ask_codex_cli(system, prompt)


def _switch_note(to: str | None, main: str, until: datetime | None = None):
    """改用備援／換回主要來源時各記一筆紀錄。"""
    if _fb_state["on"] == to:
        return
    _fb_state["on"] = to
    if to:
        db.log(f"{SUB_NAME[main]} 額度已用完，自動改用 {SUB_NAME[to]} 繼續"
               + (f"，{SUB_NAME[main]} 預計 {until:%m/%d %H:%M} 恢復後換回" if until else ""), "warn")
    else:
        db.log(f"{SUB_NAME[main]} 額度已恢復，換回 {SUB_NAME[main]}", "ok")


def _ask(system: str, prompt: str, max_tokens: int = 4000) -> str:
    p = db.get_setting("ai_provider") or "claude_cli"
    if p in SUBS:
        # 選的訂閱根本沒裝、另一個已登入（例如只有 ChatGPT 卻沒切過來），直接用另一個
        if not _cli("claude" if p == "claude_cli" else "codex") and _sub_ready(SUBS[p]):
            p = SUBS[p]
        # 主要來源還在暫停就直接用備援，不浪費一次呼叫；主要來源額度用完也改用備援
        err = None
        if not provider_paused(p):
            try:
                out = _ask_sub(p, system, prompt)
                if _fb_state["on"]:
                    _switch_note(None, p)
                return out
            except AILimitError as e:
                err = e
        q = fallback_for(p)
        if not q:
            if err:
                raise err
            until = provider_paused(p) or datetime.now()
            raise AILimitError(f"{SUB_NAME[p]} 額度已用完，預計 {until:%m/%d %H:%M} 恢復", p, until)
        _switch_note(q, p, provider_paused(p))
        return _ask_sub(q, system, prompt)
    if p == "openai_api":
        return _ask_openai_api(system, prompt)
    return _ask_claude_api(system, prompt, max_tokens)


CLAUDE_ALIASES = ["", "fable", "opus", "sonnet", "haiku"]  # "" = Claude Code 預設


def pretty_model(model_id: str) -> str:
    """claude-opus-5-5 → Claude Opus 5.5"""
    m = re.match(r"claude-([a-z]+)-(\d+)(?:-(\d+))?$", model_id or "")
    if not m:
        return model_id
    ver = m.group(2) + (f".{m.group(3)}" if m.group(3) else "")
    return f"Claude {m.group(1).capitalize()} {ver}"


def _probe_claude(alias: str) -> str | None:
    """實際打一次，回傳這個別名目前對應的完整模型 ID；不可用回傳 None。"""
    exe = _cli("claude")
    args = [exe, "-p", "--output-format", "json", "--tools", "", "--no-session-persistence", "--strict-mcp-config"]
    if alias:
        args += ["--model", alias]
    try:
        r = _run(args, "只回覆 OK", timeout=90)
        data = json.loads(r.stdout.decode("utf-8", "replace"))
    except (AIError, ValueError):
        return None
    if r.returncode != 0 or data.get("is_error"):
        return None
    used = list((data.get("modelUsage") or {}).keys())
    return used[0] if used else (alias or "default")


def _codex_default(items: list[dict]) -> str:
    """Codex 預設模型：config.toml 的 model，沒有就用清單第一個。"""
    try:
        import tomllib
        path = os.path.join(os.path.expanduser("~"), ".codex", "config.toml")
        with open(path, "rb") as f:
            m = tomllib.load(f).get("model")
        if m:
            return m
    except (OSError, ValueError):
        pass
    return items[0]["slug"] if items else ""


# ---------- 模型標籤（顯示在模型選單旁） ----------
# kind：top=最強/最貴、rec=推薦、cheap=最省/最快、info=一般、old=舊版、warn=即將停用、def=預設
CLAUDE_FAMILY = {
    "fable": ([["最強", "top"], ["最貴", "top"]], "推理最強，適合長文；額度消耗最多、速度較慢"),
    "mythos": ([["最強", "top"], ["最貴", "top"]], "推理最強；額度消耗最多"),
    "opus": ([["品質高", "info"]], "寫作品質很好，額度消耗中高"),
    "sonnet": ([["推薦", "rec"]], "速度快、品質好，寫貼文和留言 CP 值最高"),
    "haiku": ([["最省", "cheap"], ["最快", "cheap"]], "最快最省，適合大量留言，文筆較簡單"),
}


def _claude_ver(model_id: str):
    m = re.match(r"claude-([a-z]+)-(\d+)(?:-(\d+))?", model_id or "")
    if not m:
        return None, ()
    return m.group(1), (int(m.group(2)), int(m.group(3) or 0))


def _annotate_claude(models: list[dict]) -> list[dict]:
    latest = {}
    for m in models:
        fam, ver = _claude_ver(m.get("version") or m["id"])
        if fam:
            latest[fam] = max(latest.get(fam, ()), ver)
    for m in models:
        fam, ver = _claude_ver(m.get("version") or m["id"])
        tags, desc = CLAUDE_FAMILY.get(fam, ([], ""))
        tags = [list(t) for t in tags]
        if fam and ver < latest.get(fam, ()):
            tags = [["舊版", "old"]]
        m["tags"], m["desc"] = tags, desc
    return models


CODEX_DESC = [  # (英文描述關鍵字, 標籤, 中文說明)
    ("most capable", [["最強", "top"], ["最耗額度", "top"]], "最強的模型，適合複雜任務；額度消耗較多"),
    ("fast, go-to", [["推薦", "rec"]], "快速的日常主力模型，寫貼文留言最划算"),
    ("fast and affordable", [["最省", "cheap"], ["最快", "cheap"]], "快速又省額度，適合簡單任務"),
    ("efficient", [["省額度", "cheap"]], "效率高，擅長看圖與操作電腦"),
    ("previous generation model for complex", [["上一代", "old"]], "上一代的最強模型"),
    ("previous generation", [["上一代", "old"]], "上一代的日常模型"),
    ("legacy", [["舊版", "old"]], "舊版模型"),
]


def _annotate_codex(m: dict) -> tuple[list, str]:
    d = (m.get("description") or "").lower()
    tags, desc = [], m.get("description") or ""
    for key, t, zh in CODEX_DESC:
        if key in d:
            tags, desc = [list(x) for x in t], zh
            break
    upg = m.get("upgrade") or {}
    if upg.get("retirement_at"):
        tags.append([f"{upg['retirement_at'][5:7].lstrip('0')}/{upg['retirement_at'][8:10]} 停用", "warn"])
    return tags, desc


def _with_default(entries: list[dict], default_id: str, label: str) -> list[dict]:
    """在最前面加一筆「預設模型」，標籤沿用它實際對應的模型。"""
    src = next((e for e in entries if e["version"] == default_id), None)
    if not src:
        return entries
    return [{"id": "", "name": f"預設模型：{label}", "version": default_id,
             "tags": [["預設", "def"]] + src.get("tags", []), "desc": src.get("desc", "")}] + entries


def list_models(provider: str) -> list[dict]:
    """偵測目前登入／金鑰可用的模型，回傳 [{id, name, version}]。訂閱模式的第一筆 id="" 代表預設。"""
    if provider == "claude_cli":
        if not _cli("claude"):
            raise AIError("尚未安裝 Claude Code")
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(5) as ex:
            got = list(ex.map(_probe_claude, CLAUDE_ALIASES))
        models = [{"id": a, "name": pretty_model(v), "version": v}
                  for a, v in zip(CLAUDE_ALIASES, got) if v and a]
        if not models:
            raise AIError("偵測不到可用模型，請確認 Claude 已登入")
        _annotate_claude(models)
        if got[0]:
            models = _with_default(models, got[0], pretty_model(got[0]))
        return models
    if provider == "codex_cli":
        exe = _cli("codex")
        if not exe:
            raise AIError("尚未安裝 Codex CLI")
        r = subprocess.run([exe, "debug", "models"], capture_output=True, timeout=60, creationflags=NO_WINDOW)
        try:
            data = json.loads(r.stdout.decode("utf-8", "replace"))
        except ValueError:
            raise AIError("讀取 Codex 模型清單失敗")
        items = sorted([m for m in data.get("models", []) if m.get("visibility") == "list"],
                       key=lambda m: m.get("priority") or 0)
        entries = []
        for m in items:
            tags, desc = _annotate_codex(m)
            entries.append({"id": m["slug"], "name": m.get("display_name") or m["slug"], "version": m["slug"],
                            "tags": tags, "desc": desc})
        default = _codex_default(items)
        names = {e["id"]: e["name"] for e in entries}
        return _with_default(entries, default, names.get(default, default))
    if provider == "claude_api":
        import anthropic
        key = db.get_setting("api_key").strip()
        if not key:
            raise AIError("請先填入 Claude API Key 並儲存")
        try:
            models = [{"id": m.id, "name": m.display_name, "version": m.id}
                      for m in anthropic.Anthropic(api_key=key).models.list(limit=100)]
            return _annotate_claude(models)
        except anthropic.AuthenticationError:
            raise AIError("Claude API Key 無效")
        except anthropic.APIError as e:
            raise AIError(f"讀取模型失敗：{e}")
    if provider == "openai_api":
        import openai
        key = db.get_setting("openai_key").strip()
        if not key:
            raise AIError("請先填入 OpenAI API Key 並儲存")
        try:
            ids = [m.id for m in openai.OpenAI(api_key=key).models.list()]
        except openai.AuthenticationError:
            raise AIError("OpenAI API Key 無效")
        except openai.APIError as e:
            raise AIError(f"讀取模型失敗：{e}")
        bad = ("audio", "realtime", "tts", "transcribe", "embedding", "image", "search", "moderation", "dall-e", "whisper", "instruct")
        ids = sorted((i for i in ids if (i.startswith("gpt") or i[:2] in ("o1", "o3", "o4")) and not any(b in i for b in bad)),
                     reverse=True)
        out = []
        for i in ids:
            tags = [["最省", "cheap"]] if ("nano" in i or "mini" in i) else []
            out.append({"id": i, "name": i, "version": i, "tags": tags, "desc": ""})
        return out
    raise AIError("未知的 AI 來源")


MODEL_SETTING = {"claude_cli": "cli_model", "codex_cli": "codex_model", "claude_api": "model", "openai_api": "openai_model"}


def test() -> str:
    text = _ask("你是測試助手。", "請輸出 <reply>連線成功</reply>，不要其他內容。", 200)
    found = _tagged(text, "reply")
    if not found:
        raise AIError(f"AI 有回應但格式不對：{text[:80]}")
    return found[-1]


# ---------- 內容 ----------
BASE_STYLE = """你在台灣經營 Threads（脆）帳號。寫作規則：
- 一律使用台灣繁體中文與台灣口語，語氣自然像真人，不要像廣告或 AI。
- 不要用 emoji 開頭，不要堆砌 hashtag（最多 1 個，可以不用）。
- 不要寫「身為一個…」「總而言之」這類 AI 腔。"""

IDENTITY_RULE = ("\n\n身分規則（最優先）：你的身分、性別、年齡、經歷一律以上面的設定為準，從頭到尾保持一致。"
                 "不要因為原文作者或讀者的身分就改用他們的立場說話。"
                 "分享親身經驗、提到伴侶或家人時，要符合這個身分（例如設定是男性，就說女友、老婆或前女友，"
                 "不會說「我男友」「我老公」，也不會用女生的口吻）。設定沒寫性別時，避免透露性別。"
                 "設定裡的禁止事項（例如不用表情符號）一定要遵守。")


# 使用者寫的設定優先於程式內建的寫法，避免兩邊衝突時模型自己挑一邊
STRATEGY_RULE = ("\n\n優先順序：「{label}」和「帳號定位」是帳號主人親自寫的規則，必須逐條遵守。"
                 "跟前面的寫作規則、後面的任務說明（篇幅、結尾、互動方式等）衝突時，一律以帳號主人的規則為準；"
                 "只有輸出用的標籤格式以任務說明為準，規則裡說的「只輸出正文」「僅輸出 SKIP」是指標籤裡面的內容。")


def _tagged(text: str, tag: str) -> list[str]:
    """只取 <tag>...</tag> 內的文字，避免模型的思考過程混進來。"""
    return [m.strip() for m in re.findall(rf"<{tag}>(.*?)</{tag}>", text, flags=re.S) if m.strip()]


def write_posts(topic: str, persona: str, count: int = 3, length: str = "中", avoid: list[str] | None = None) -> list[str]:
    brand = db.get_setting("brand_persona")
    length_hint = {"短": "每篇 30 字以內", "中": "每篇 60～150 字", "長": "每篇 200～400 字，可分段"}.get(length, "每篇 60～150 字")
    system = (BASE_STYLE + (f"\n\n帳號定位：{brand}" if brand else "") + (f"\n\n本次風格：{persona}" if persona else "")
              + (IDENTITY_RULE + STRATEGY_RULE.format(label="本次風格") if brand or persona else ""))
    # 有自訂風格時不再要求「結尾拋問題」，那常和使用者的規則相反
    custom = bool((persona or "").strip())
    engage = "" if custom else "容易引起留言互動（例如結尾拋一個問題），但不要每篇都同一招。"
    check = "寫完先逐條對照「本次風格」，有任何一條不符就改到符合再輸出。\n" if custom else ""
    prompt = (f"主題：{topic}\n\n請寫 {count} 篇彼此角度不同的 Threads 貼文，{length_hint}，每篇不超過 500 字。{engage}\n{check}"
              "每篇貼文完整放在 <post> 和 </post> 之間，標籤外面不要寫任何東西，不要編號、不要標題。")
    if avoid:
        prompt += ("\n\n以下是這個帳號最近發過的文，不要重複類似的開頭、角度或句子：\n"
                   + "\n---\n".join(a[:200] for a in avoid))
    text = _ask(system, prompt)
    parts = _tagged(text, "post")
    if not parts and "=====" in text:  # 模型沒照格式時的退路
        parts = [p.strip() for p in text.split("=====") if p.strip()]
    if not parts:
        raise AIError("AI 回傳格式不正確，請再試一次")
    return [p[:500] for p in parts][:count]


PERSONA_KIND = {
    "post": ("寫作風格", "這個帳號在 Threads 自動發文時的寫作風格", "發文主題",
             "結尾的寫法（例如用有餘韻的句子收尾，或是否要引導互動）"),
    "comment": ("留言策略", "這個帳號在 Threads 搜尋關鍵字、到別人貼文底下留言時的留言策略", "搜尋關鍵字",
                "每則留言都要與原文高度相關、像真人看完有感而發，以及推銷、連結、私訊的界線"),
}


def write_persona(kind: str, source: str) -> str:
    """依發文主題或海巡關鍵字，產生一份多行、可直接套用的寫作風格／留言策略。"""
    label, what, src_label, extra = PERSONA_KIND.get(kind, PERSONA_KIND["post"])
    brand = db.get_setting("brand_persona")
    system = ("你是經營台灣 Threads（脆）帳號的資深社群文案顧問，擅長替帳號寫出給 AI 照著執行的寫作設定。"
              + (f"\n\n帳號定位：{brand}" if brand else ""))
    prompt = (f"請根據下面的{src_label}，為{what}寫一份「{label}」設定。\n"
              f"<source>\n{source[:2000]}\n</source>\n\n"
              "要求：\n"
              f"- 先判斷這些{src_label}屬於什麼領域、目標讀者是誰，挑出最適合的身分角度與語氣，要貼合這個領域，不要寫成通用模板。\n"
              "- 一行一條規則，共 7～10 行，不要編號、不要項目符號、不要小標題。\n"
              f"- 依序寫：身分角度、語氣與情緒、內容寫法（要有哪些具體細節）、開頭的寫法、{extra}、要避免的寫法、格式要求。\n"
              "- 每條都要具體可執行，避免「要有趣」「要專業」這類空話；每行一到兩句、精簡俐落，不要一行塞一大段。\n"
              "- 不要規定字數、句數或篇幅（系統另外設定）。\n"
              "- 最後兩行固定是格式要求：不使用表情符號、Hashtag 等；使用繁體中文與台灣日常用語。\n"
              "- 用台灣繁體中文書寫，用「以…的角度」「語氣…」「避免…」這類指示句。\n\n"
              f"把整份設定完整放在 <persona> 和 </persona> 之間，標籤外面不要寫任何東西。")
    found = _tagged(_ask(system, prompt, max_tokens=1500), "persona")
    if not found:
        raise AIError("AI 回傳格式不正確，請再試一次")
    lines = [re.sub(r"^\s*(?:[-*•・]|\d+[.、)）])\s*", "", ln).strip() for ln in found[0].splitlines()]
    return "\n".join(ln for ln in lines if ln)[:1500]


def _norm(s: str) -> str:
    return re.sub(r"[\s\W_]+", "", s.lower())


def too_similar(text: str, others: list[str], threshold: float = 0.55) -> bool:
    """跟任何一則舊留言太像（整體相似或開頭相同）就算重複。"""
    a = _norm(text)
    if not a:
        return False
    for o in others:
        b = _norm(o)
        if not b:
            continue
        if a == b or a[:6] == b[:6] or difflib.SequenceMatcher(None, a, b).ratio() >= threshold:
            return True
    return False


# 留言篇幅：(提示文字, 超過幾字視為格式錯誤)
COMMENT_LENGTH = {
    "短": ("1 句、20 字以內，簡短有感", 80),
    "中": ("1～2 句、40 字以內", 200),
    "長": ("2～4 句、60～120 字，可以分享具體經驗、做法或看法", 300),
    "依內容": ("篇幅依這篇貼文決定：閒聊、心情、搞笑的貼文回 1 句、20 字內就好；"
             "一般討論回 1～2 句、40 字內；提問、求推薦、求建議或分享長經驗的貼文，"
             "回 2～4 句、60～120 字，給具體經驗或做法。長短要自然，不要每則都一樣長", 300),
}


def resolve_comment_length(length: str) -> str:
    """「隨機」每則留言從短／中／長抽一個；其他原樣回傳。"""
    if length == "隨機":
        return random.choice(["短", "中", "長"])
    return length if length in COMMENT_LENGTH else "中"


def _comment_once(post_text: str, author: str, persona: str, keyword: str, avoid: list[str], strict: bool,
                  length: str = "中", info: dict | None = None, judge: bool = True, tail: str = "") -> str | None:
    hint, cap = COMMENT_LENGTH.get(length, COMMENT_LENGTH["中"])
    brand = db.get_setting("brand_persona")
    persona = (persona or "").strip()
    if persona:
        cap = max(cap, 300)  # 策略自己寫了篇幅時，不要因為超過介面選的篇幅就整則丟掉
    system = (BASE_STYLE + (f"\n\n帳號定位：{brand}" if brand else "")
              + f"\n\n留言策略：{persona or '真誠地參與討論，提供有用的看法'}" + IDENTITY_RULE
              + (STRATEGY_RULE.format(label="留言策略") if brand or persona else ""))
    rules = "；".join(x.strip(" -・•\t") for x in db.get_setting("comment_skip_rules").splitlines()
                     if x.strip(" -・•\t"))
    if not judge:
        gate = ("這次不用判斷適不適合留言：每一篇都要寫留言，不可以輸出 SKIP。"
                "留言策略裡要你跳過、輸出 SKIP、有疑慮就不留之類的篩選規則這次不適用，"
                "身分、語氣、寫法、篇幅和要避免的寫法照做。"
                "遇到敏感、宣傳或跟主題不太相關的貼文，就寫一則中性、友善、不踩雷的回應。\n")
    elif persona:
        gate = ("先判斷能不能留言，再動筆：\n"
                "1. 從帳號名稱、內文、文末署名、聯絡方式和 hashtag 判斷作者是誰（一般人、店家、從業者、宣傳帳號）以及這篇的用途。"
                "內文看似閒聊，但附了店家署名或聯絡方式，就算店家的貼文。\n"
                "2. 逐條對照「留言策略」的禁止與篩選規則，符合任何一條禁止就跳過；策略要求有疑慮就跳過時，照做。\n"
                + (f"3. 策略沒有另外規定時，這些也跳過：{rules}。\n" if rules else "")
                + "策略沒有禁止的一般貼文（提問、求推薦、抱怨、分享經驗）就正常留言。\n"
                "把判斷寫在 <check> 和 </check> 之間，50 字以內；要跳過就輸出 <reply>SKIP</reply>。\n")
    elif rules:
        gate = ("抱怨、提問、求推薦、分享經驗的貼文都是好的留言機會，要回。"
                f"遇到這些情況才輸出 <reply>SKIP</reply>：{rules}。\n"
                "把判斷寫在 <check> 和 </check> 之間，50 字以內。\n")
    else:
        gate = "每篇貼文都要回，不要輸出 SKIP。\n"
    prompt = (f"以下是在 Threads 搜尋「{keyword}」找到的一篇貼文（作者 @{author}）：\n"
              f"<thread_post>\n{post_text[:1500]}\n</thread_post>\n\n"
              f"請寫一則回覆留言：{hint}，要針對這篇貼文的具體內容回應（提到貼文裡的細節），"
              "讀起來像真人隨手留言。不要放連結，不要硬推銷，不要每次都用問句。\n" + gate)
    if avoid:
        prompt += ("\n這個帳號最近已經留過下面這些留言。新留言絕對不能跟它們重複，"
                   "開頭、句型、用詞、切入角度都要換：\n<past>\n" + "\n".join(f"- {a}" for a in avoid[:30]) + "\n</past>\n")
    if strict:
        prompt += "\n注意：你上一版寫得跟過去的留言太像了，這次換一個完全不同的開頭和說法。\n"
    if tail:
        prompt += ("\n這則留言送出時，程式會自動在最後另起一行加上這段固定結尾：\n<tail>\n" + tail[:300] + "\n</tail>\n"
                   "你寫的部分不要重複結尾已經有的內容，也不要自己加上這段，讀起來要能自然接到結尾。\n")
    prompt += "\n最後把留言完整放在 <reply> 和 </reply> 之間。"
    text = _ask(system, prompt, max_tokens=1000)
    if info is not None:
        info["check"] = " ".join(_tagged(text, "check"))
    found = _tagged(text, "reply")
    if not found:
        # 策略要求「僅輸出 SKIP」時，模型可能不加標籤
        return None if re.fullmatch(r"\W*SKIP\W*", text.strip(), flags=re.I) else FORMAT_ERROR
    out = _unquote(found[-1])
    if not out or out.strip("`*「」 ").upper().startswith("SKIP"):
        return None
    if len(out) > cap:
        return FORMAT_ERROR
    return out


FORMAT_ERROR = "__FORMAT_ERROR__"

_SKIP_TEXT = {"similar": "重寫多次仍和近期留言太像", "refuse": "AI 重寫多次都不肯寫這篇（可能是敏感內容）",
              "format": "AI 沒有照格式輸出"}


def skip_reason(info: dict) -> str:
    """draft_comment 沒寫出留言時，給紀錄頁看的原因。"""
    extra = _SKIP_TEXT.get(info.get("reason", ""), "")
    check = (info.get("check") or "").strip()
    if info.get("reason") == "skip":
        return check or "AI 判斷不適合留言（沒有說明理由）"
    return "；".join(x for x in (extra, check and "AI 判斷：" + check) if x)

_QUOTE_PAIRS = {"「": "」", "『": "』", '"': '"', "“": "”", "'": "'"}


def _unquote(s: str) -> str:
    """模型把整則留言包在引號裡時才拿掉外層引號；開頭／結尾本身是引號內容（如「…」笑死）就保留。"""
    s = s.strip()
    while len(s) >= 2 and _QUOTE_PAIRS.get(s[0]) == s[-1]:
        inner = s[1:-1]
        close = s[-1]
        # 內層若還有同款引號（例如「A」跟「B」），代表外面那對不是包整句的，別拆
        if s[0] in inner or close in inner:
            break
        s = inner.strip()
    return s


def draft_comment(post_text: str, author: str, persona: str, keyword: str,
                  avoid: list[str] | None = None, length: str = "中", info: dict | None = None,
                  judge: bool = True, tail: str = "") -> str | None:
    """回傳留言文字；判斷不適合留言、或重寫後仍和舊留言太像時回傳 None。
    judge=False 時不判斷適不適合，每篇都寫（AI 連續拒寫才回傳 None，reason=refuse）。
    傳入 info 會填上 check（AI 的判斷說明）與 reason（沒留言的原因：skip／similar／format）。"""
    avoid = avoid or []
    similar = refused = False
    length = resolve_comment_length(length)
    for _ in range(4):
        out = _comment_once(post_text, author, persona, keyword, avoid, strict=similar, length=length, info=info,
                            judge=judge, tail=tail)
        if out is None:
            if not judge:  # 關掉 AI 判斷時每篇都要留，AI 還是回 SKIP 就再寫一次
                refused = True
                continue
            if info is not None:
                info["reason"] = "skip"
            return None
        if out == FORMAT_ERROR:
            continue
        if not too_similar(out, avoid):
            return out
        similar = True
    if info is not None:
        info["reason"] = "similar" if similar else "refuse" if refused else "format"
    return None


