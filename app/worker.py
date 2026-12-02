"""背景排程（全自動）：
1. 自動發文規則：AI 依主題寫文，每天在指定時段內隨機時間發 N 篇
2. 到點發出排程貼文（含手動排程）
3. 海巡：搜關鍵字 → AI 寫留言 → 直接進送出佇列
4. 送出佇列：每個帳號每小時最多 N 則，間隔自動隨機分散

執行模式（設定 run_mode）：
- single（預設）：一條執行緒依序處理所有帳號，同一時間只操作一個瀏覽器
- parallel：每個帳號一條執行緒各自處理，同時開工的帳號數不超過 max_parallel
"""
import json
import random
import threading
import time
from collections import deque
from contextlib import contextmanager
from datetime import datetime, timedelta

from . import ai, db, threads_bot

_next_comment_at: dict[int, float] = {}

# ---------- 目前動作（每條執行緒一格），給總覽頁顯示 ----------
_ACTS: dict = {}
_acts_lock = threading.Lock()
_tls = threading.local()


def _slot_key():
    return getattr(_tls, "key", "main")


def act(label: str = "", detail: str = "", step: str = ""):
    """設定目前執行緒的動作；label 為空代表待命。"""
    k = _slot_key()
    with _acts_lock:
        if label:
            _ACTS[k] = {"label": label, "detail": detail, "step": step, "since": time.time()}
        else:
            _ACTS.pop(k, None)


def act_step(step: str):
    with _acts_lock:
        a = _ACTS.get(_slot_key())
        if a:
            a["step"] = step


def activities() -> list[dict]:
    """所有正在進行的動作，依開始時間排序。"""
    now = time.time()
    with _acts_lock:
        items = [dict(a) for a in _ACTS.values()]
    items.sort(key=lambda a: a["since"])
    for a in items:
        a["elapsed"] = int(now - a["since"])
    return items


def run_mode() -> str:
    return "parallel" if db.get_setting("run_mode") == "parallel" else "single"


def max_parallel() -> int:
    return max(1, db.get_int("max_parallel"))


# 多帳號模式下，同時開工的帳號數上限；先到先得排隊，避免一直有事做的帳號把名額佔住
_slots_cv = threading.Condition()
_slots_used = 0
_slots_queue: deque = deque()


@contextmanager
def _slot():
    global _slots_used
    me = object()
    with _slots_cv:
        _slots_queue.append(me)
        while _slots_queue[0] is not me or _slots_used >= max_parallel():
            _slots_cv.wait(5)  # 上限可能被改大，定時重新檢查
        _slots_queue.popleft()
        _slots_used += 1
        _slots_cv.notify_all()  # 讓下一個排隊的檢查還有沒有名額
    try:
        yield
    finally:
        with _slots_cv:
            _slots_used -= 1
            _slots_cv.notify_all()


def _by_acc(sql: str, aid, args=(), tail: str = ""):
    """在查詢加上「只看某帳號」的條件；aid 為 None 代表全部帳號。"""
    if aid is not None:
        sql += " AND account_id=?"
        args = (*args, aid)
    return db.all(sql + tail, args)


def _short(s: str, n: int = 28) -> str:
    s = " ".join((s or "").split())
    return s[:n] + ("…" if len(s) > n else "")


def _fmt(d: datetime) -> str:
    return d.strftime("%Y-%m-%d %H:%M:%S")


def _account_name(aid: int) -> str:
    a = db.one("SELECT name FROM accounts WHERE id=?", (aid,))
    return a["name"] if a else f"#{aid}"


def next_comment_time() -> str:
    """佇列中下一則留言預計送出的時間（HH:MM），沒有待送就回傳空字串。"""
    rows = db.all("SELECT DISTINCT account_id FROM comments WHERE status='approved'")
    if not rows:
        return ""
    t = min(_next_comment_at.get(r["account_id"], 0) for r in rows)
    return "馬上" if t <= time.time() else datetime.fromtimestamp(t).strftime("%H:%M")


def hourly_limit() -> int:
    return max(1, db.get_int("hourly_comment_limit"))


def sent_last_hour(aid: int) -> int:
    since = _fmt(datetime.now() - timedelta(hours=1))
    return db.one("SELECT COUNT(*) n FROM comments WHERE account_id=? AND status='sent' AND sent_at>=?",
                  (aid, since))["n"]


# ---------- 自動發文 ----------
def _auto_posts_today(aid: int) -> int:
    return db.one("""SELECT COUNT(*) n FROM posts WHERE account_id=? AND source='auto'
                     AND (posted_at LIKE ? OR (status IN ('pending','scheduled','sending') AND created_at LIKE ?))""",
                  (aid, db.today() + "%", db.today() + "%"))["n"]


def _window(rule: dict, day: datetime):
    start = day.replace(hour=int(rule["start_hour"]), minute=0, second=0, microsecond=0)
    end_h = int(rule["end_hour"])
    end = day.replace(hour=23, minute=59, second=0, microsecond=0) if end_h >= 24 else \
        day.replace(hour=end_h, minute=0, second=0, microsecond=0)
    return start, end


def plan_next(rule: dict) -> str:
    """依今天剩餘篇數，把下一篇排在剩餘時段內的隨機位置。"""
    now = datetime.now()
    start, end = _window(rule, now)
    remaining = int(rule["per_day"]) - _auto_posts_today(rule["account_id"])
    if remaining <= 0 or now >= end:
        tomorrow = now + timedelta(days=1)
        s, e = _window(rule, tomorrow)
        span = max(60, (e - s).total_seconds() / max(1, int(rule["per_day"])))
        return _fmt(s + timedelta(seconds=random.uniform(0, span)))
    base = max(now, start)
    full_gap = (end - start).total_seconds() / max(1, int(rule["per_day"]))
    # 間隔盡量拉開到「完整時段平均間隔」的一半，但剩餘時間不夠時就縮短（最少 20 分鐘），
    # 不然很晚才開啟／改設定／程式關過一陣子時，會把今天還沒發的篇數直接丟到明天
    min_gap = max(20 * 60, min(full_gap * 0.5, (end - base).total_seconds() / remaining))
    # 上一篇：已發出的，或剛寫好還在排隊的（剛排入的那篇還沒有 posted_at，也要算進去）
    last = db.one("""SELECT MAX(CASE WHEN status='sent' THEN posted_at ELSE created_at END) t FROM posts
                     WHERE account_id=? AND source='auto' AND status IN ('sent','pending','scheduled','sending')""",
                  (rule["account_id"],))
    if last and last["t"]:
        base = max(base, datetime.strptime(last["t"][:19], "%Y-%m-%d %H:%M:%S") + timedelta(seconds=min_gap))
    if base >= end:  # 今天真的塞不下了 → 明天
        s, e = _window(rule, now + timedelta(days=1))
        return _fmt(s + timedelta(seconds=random.uniform(0, full_gap)))
    slot = (end - base).total_seconds() / remaining
    nxt = base + timedelta(seconds=random.uniform(0.15, 0.85) * slot)
    return _fmt(min(nxt, end - timedelta(minutes=1)))


# ---------- AI 額度用完：暫停 AI 工作，到重置時間自動繼續 ----------
_pause_lock = threading.Lock()
_pause_noted = {"until": None}


def ai_paused() -> bool:
    """AI 額度用完暫停中就回傳 True（只擋要用 AI 的寫文與海巡，排好的貼文與留言照常送出）。"""
    until = ai.paused_until()
    with _pause_lock:
        if until:
            return True
        if _pause_noted["until"]:
            _pause_noted["until"] = None
            db.log("AI 額度已重置，恢復 AI 寫文與海巡", "ok")
    return False


def _note_limit(e: "ai.AILimitError", who: str):
    until = ai.paused_until() or e.until  # 兩個訂閱都用完時，以先重置的那個為準
    with _pause_lock:
        if _pause_noted["until"] == until:
            return
        _pause_noted["until"] = until
    p = db.get_setting("ai_provider") or "claude_cli"
    both = e.provider != p  # 連備援也用完了
    what = "Claude 與 ChatGPT 額度都用完了" if both else f"{ai.SUB_NAME.get(e.provider, 'AI')} 額度已用完"
    db.log(f"[{who}] {what}，先暫停 AI 寫文與海巡，預計 {until:%m/%d %H:%M} 自動繼續（排好的貼文與留言照常送出）", "warn")


def do_autopost(aid_filter=None) -> bool:
    if ai_paused():
        return False
    now = datetime.now()
    for rule in _by_acc("SELECT * FROM autopost WHERE enabled=1", aid_filter):
        aid = rule["account_id"]
        if not rule["next_at"]:
            db.run("UPDATE autopost SET next_at=? WHERE account_id=?", (plan_next(rule), aid))
            continue
        if datetime.strptime(rule["next_at"], "%Y-%m-%d %H:%M:%S") > now:
            continue
        start, end = _window(rule, now)
        if not (start <= now <= end) or _auto_posts_today(aid) >= int(rule["per_day"]):
            db.run("UPDATE autopost SET next_at=? WHERE account_id=?", (plan_next(rule), aid))
            continue
        topics = [t.strip() for t in rule["topics"].splitlines() if t.strip()]
        if not topics:
            continue
        topic = random.choice(topics)
        recent = [r["text"] for r in db.all(
            "SELECT text FROM posts WHERE account_id=? ORDER BY id DESC LIMIT 6", (aid,))]
        name = _account_name(aid)
        act("AI 寫文中", f"[{name}] 自動發文，主題「{topic}」",
            f"今天第 {_auto_posts_today(aid) + 1} / {rule['per_day']} 篇")
        try:
            items = ai.write_posts(topic, rule["persona"], 1, rule["length"] or "中", recent)
        except ai.AILimitError as e:
            _note_limit(e, name)  # next_at 不動，額度恢復後馬上補寫
            return True
        except Exception as e:
            db.log(f"[{name}] AI 自動寫文失敗：{e}", "error")
            db.run("UPDATE autopost SET next_at=? WHERE account_id=?",
                   (_fmt(now + timedelta(minutes=15)), aid))
            return True
        if items:
            review = int(rule.get("review") or 0)
            tag = db.pick_tag(rule.get("tags"))
            db.run("""INSERT INTO posts(account_id,text,images,scheduled_at,status,source,tag,created_at)
                      VALUES(?,?,?,?,?,'auto',?,?)""",
                   (aid, items[0], rule.get("images") or "[]", db.now(), "pending" if review else "scheduled", tag, db.now()))
            db.log(f"[{name}] AI 已寫好自動貼文（主題：{topic}" + (f"，發到「{tag}」" if tag else "") + "）"
                   + ("，等你審核" if review else ""))
        rule = db.one("SELECT * FROM autopost WHERE account_id=?", (aid,))
        db.run("UPDATE autopost SET next_at=? WHERE account_id=?", (plan_next(rule), aid))
        return True
    return False


def do_due_post(aid_filter=None) -> bool:
    rows = _by_acc("SELECT * FROM posts WHERE status='scheduled' AND scheduled_at<=?", aid_filter, (db.now(),),
                   " ORDER BY scheduled_at LIMIT 1")
    if not rows:
        return False
    p = rows[0]
    aid = p["account_id"]
    db.run("UPDATE posts SET status='sending' WHERE id=?", (p["id"],))
    db.log(f"[{_account_name(aid)}] 開始發文 #{p['id']}")
    kind = "AI 自動貼文" if p.get("source") == "auto" else "排程貼文"
    act("發文中", f"[{_account_name(aid)}] {kind}：{_short(p['text'])}")
    try:
        url = threads_bot.publish(aid, p["text"], json.loads(p["images"] or "[]"), progress=act_step,
                                  tag=p.get("tag") or "") or ""
        db.run("UPDATE posts SET status='sent', posted_at=?, error='', url=? WHERE id=?", (db.now(), url, p["id"]))
        db.log(f"[{_account_name(aid)}] 發文成功 #{p['id']}", "ok")
    except Exception as e:
        db.run("UPDATE posts SET status='failed', error=? WHERE id=?", (str(e), p["id"]))
        db.log(f"[{_account_name(aid)}] 發文失敗 #{p['id']}：{e}", "error")
    return True


# ---------- 留言 ----------
def do_queued_comment(aid_filter=None) -> bool:
    rows = _by_acc("SELECT * FROM comments WHERE status='approved'", aid_filter, tail=" ORDER BY id")
    t = time.time()
    limit = hourly_limit()
    for c in rows:
        aid = c["account_id"]
        if aid not in _next_comment_at:  # 程式重開後，從上一則送出時間接續間隔
            last = db.one("SELECT MAX(sent_at) t FROM comments WHERE account_id=? AND status='sent'", (aid,))
            _next_comment_at[aid] = (datetime.strptime(last["t"], "%Y-%m-%d %H:%M:%S").timestamp() + 3600 / limit
                                     if last and last["t"] else 0)
        if _next_comment_at.get(aid, 0) > t or sent_last_hour(aid) >= limit:
            continue
        if c["recheck"] == 1:
            if ai_paused():
                continue
            if not _recheck(c):
                return True
        db.run("UPDATE comments SET status='sending' WHERE id=?", (c["id"],))
        left = db.one("SELECT COUNT(*) n FROM comments WHERE account_id=? AND status='approved'", (aid,))["n"]
        act("留言中", f"[{_account_name(aid)}] 回覆 @{c['author']}：{_short(c['draft'])}",
            f"佇列還有 {left} 則 · 這小時已送 {sent_last_hour(aid)} / {limit} 則")
        try:
            threads_bot.reply(aid, c["post_url"], c["draft"], json.loads(c.get("images") or "[]"),
                              progress=act_step)
            db.run("UPDATE comments SET status='sent', sent_at=?, error='' WHERE id=?", (db.now(), c["id"]))
            db.log(f"[{_account_name(aid)}] 已留言給 @{c['author']}：{c['draft'][:30]}", "ok")
        except Exception as e:
            db.run("UPDATE comments SET status='failed', error=? WHERE id=?", (str(e), c["id"]))
            db.log(f"[{_account_name(aid)}] 留言失敗 @{c['author']}：{e}", "error")
        # 平均間隔 = 3600 / 每小時上限，再加減 40% 隨機
        _next_comment_at[aid] = time.time() + (3600 / limit) * random.uniform(0.6, 1.4)
        return True
    return False


def _recheck(c: dict) -> bool:
    """留言策略改過：用新策略重新判斷並重寫，回傳這則現在能不能送。"""
    aid, name = c["account_id"], _account_name(c["account_id"])
    t = db.one("SELECT persona, length FROM tasks WHERE id=?", (c["task_id"],))
    if not t:
        return True  # 任務已刪除，沒有策略可重新對照，照原留言送出
    act("留言中", f"[{name}] 策略已修改，重新判斷 @{c['author']} 的貼文")
    try:
        avoid = [x for x in recent_comments(aid) if x != c["draft"]]
        draft = ai.draft_comment(c["post_text"], c["author"], t["persona"] or "", c["keyword"], avoid,
                                 length=t["length"] or "中")
    except ai.AILimitError as e:
        _note_limit(e, name)
        return False
    except Exception as e:
        db.log(f"[{name}] 重新判斷留言失敗，5 分鐘後再試：{e}", "error")
        _next_comment_at[aid] = time.time() + 300
        return False
    now = db.one("SELECT status, recheck FROM comments WHERE id=?", (c["id"],))
    if not now or now["status"] != "approved" or now["recheck"] != 1:
        return False  # 判斷期間被取消或人工改過，下一輪照最新狀態處理
    if not draft:
        db.run("UPDATE comments SET status='skipped', draft='', recheck=0 WHERE id=?", (c["id"],))
        db.log(f"[{name}] 依新的留言策略略過 @{c['author']} 的貼文")
        return False
    db.run("UPDATE comments SET draft=?, recheck=0 WHERE id=?", (draft, c["id"]))
    c["draft"] = draft
    return True


def recent_comments(aid: int, n: int = 40) -> list[str]:
    """此帳號最近的留言（已送、待送、送失敗），給 AI 避免重複。"""
    rows = db.all("""SELECT draft FROM comments WHERE account_id=? AND draft<>''
                     AND status IN ('sent','approved','sending','failed') ORDER BY id DESC LIMIT ?""", (aid, n))
    return [r["draft"] for r in rows]


def split_keywords(text: str) -> list[str]:
    return [k.strip() for k in text.replace("，", ",").replace("\n", ",").split(",") if k.strip()]


# 還沒留滿、要繼續往更舊的貼文找的海巡：任務 id → {left: 還差幾則, kws: 還沒找完的關鍵字}
_hunts: dict[int, dict] = {}
HUNT_SCROLL = 40  # 往下找時每個關鍵字最多捲幾次


def _room(aid: int) -> tuple[int, int]:
    """(佇列還能放幾則, 佇列現在幾則)"""
    queued = db.one("SELECT COUNT(*) n FROM comments WHERE account_id=? AND status IN ('approved','pending')",
                    (aid,))["n"]
    return hourly_limit() * 2 - queued, queued


def run_task(task: dict, hunt: dict | None = None):
    """跑一批海巡。沒留滿就記進 _hunts，由 do_due_task 再叫來往下找；
    分批是為了讓到點貼文與留言佇列能穿插進行。"""
    aid = task["account_id"]
    name = _account_name(aid)
    _hunts.pop(task["id"], None)
    if not hunt:
        db.run("UPDATE tasks SET last_run=? WHERE id=?", (db.now(), task["id"]))
    room, queued = _room(aid)
    if room <= 0:
        db.log(f"[{name}] 還有 {queued} 則留言待送或待審核，這輪海巡先跳過")
        return
    goal = hunt["left"] if hunt else task["max_per_run"]
    want = min(goal, room)
    me = (db.one("SELECT username FROM accounts WHERE id=?", (aid,)) or {}).get("username", "")
    keywords = split_keywords(task["keywords"])
    if hunt:
        keywords = [k for k in keywords if k in hunt["kws"]]
    random.shuffle(keywords)
    left_kws = list(keywords)  # 還有貼文可以往下找的關鍵字
    made = 0
    failed = False

    def is_mine(p):
        return bool(me) and p["author"].lower() == me.lower()

    def is_seen(p):
        return bool(db.one("SELECT 1 FROM seen WHERE account_id=? AND post_url=?", (aid, p["url"])))

    if not hunt:
        db.log(f"[{name}] 海巡「{task['name']}」開始")
    act("海巡中", f"[{name}] 任務「{task['name']}」，目標 {want} 則留言")
    for ki, kw in enumerate(keywords, 1):
        if made >= want:
            break
        act_step(f"搜尋「{kw}」（關鍵字 {ki} / {len(keywords)}）· 已寫 {made} / {want} 則")
        try:
            if hunt:
                posts = threads_bot.search(aid, kw, recent=bool(task["recent"]), limit=25,
                                           skip=lambda p: is_mine(p) or is_seen(p), max_scroll=HUNT_SCROLL)
            else:
                posts = threads_bot.search(aid, kw, recent=bool(task["recent"]), limit=25)
        except Exception as e:
            left_kws.remove(kw)
            failed = True
            db.log(f"[{name}] 搜尋「{kw}」失敗：{e}", "error")
            continue
        if hunt and not posts:
            left_kws.remove(kw)  # 找到底了
        fresh = 0
        for p in posts:
            if made >= want:
                break
            if is_mine(p) or is_seen(p):
                continue
            db.run("INSERT OR IGNORE INTO seen(account_id,post_url) VALUES(?,?)", (aid, p["url"]))
            fresh += 1
            if p["likes"] < task["min_likes"] or len(p["text"]) < 4:
                continue
            act_step(f"「{kw}」AI 判斷 @{p['author']} 的貼文（第 {fresh} 篇新貼文）· 已寫 {made} / {want} 則")
            # 海巡一輪可能跑很久，每篇都用最新儲存的策略
            latest = db.one("SELECT persona, length FROM tasks WHERE id=?", (task["id"],))
            if not latest:
                db.run("DELETE FROM seen WHERE account_id=? AND post_url=?", (aid, p["url"]))
                return  # 任務已被刪除
            try:
                draft = ai.draft_comment(p["text"], p["author"], latest["persona"] or "", kw, recent_comments(aid),
                                         length=latest["length"] or "中")
            except ai.AILimitError as e:
                # 額度用完：這篇下次再處理，任務也改回原本的上次執行時間，恢復後馬上重跑
                db.run("DELETE FROM seen WHERE account_id=? AND post_url=?", (aid, p["url"]))
                if hunt:
                    _hunts[task["id"]] = {"left": goal - made, "kws": left_kws}
                else:
                    db.run("UPDATE tasks SET last_run=? WHERE id=?", (task["last_run"], task["id"]))
                _note_limit(e, name)
                return
            except Exception as e:
                # AI 掛掉不是貼文的問題，取消「已看過」，下一輪還能再處理這篇
                db.run("DELETE FROM seen WHERE account_id=? AND post_url=?", (aid, p["url"]))
                db.log(f"[{name}] AI 產生留言失敗：{e}", "error")
                return
            db.run("""INSERT INTO comments(task_id,account_id,keyword,post_url,author,post_text,likes,draft,images,status,created_at)
                      VALUES(?,?,?,?,?,?,?,?,?,?,?)""",
                   (task["id"], aid, kw, p["url"], p["author"], p["text"], p["likes"], draft or "",
                    task.get("images") or "[]",
                    ("pending" if task.get("mode") == "review" else "approved") if draft else "skipped", db.now()))
            if draft:
                made += 1
        db.log(f"[{name}] 「{kw}」{'往下找，' if hunt else ''}掃到 {len(posts)} 篇，新貼文 {fresh} 篇")
    where = "待審核" if task.get("mode") == "review" else "送出佇列"
    total = task["max_per_run"] - goal + made
    if made < want and left_kws:
        _hunts[task["id"]] = {"left": goal - made, "kws": left_kws}
        db.log(f"[{name}] 海巡「{task['name']}」目前 {total} 則進入{where}，還差 {goal - made} 則，繼續往下找")
        return
    tail = "，搜尋結果已找完" if made < want and not failed else ""
    db.log(f"[{name}] 海巡「{task['name']}」完成，{total} 則留言進入{where}{tail}", "ok")


def do_due_task(aid_filter=None) -> bool:
    if ai_paused():
        return False
    for t in _by_acc("SELECT * FROM tasks WHERE enabled=1", aid_filter, tail=" ORDER BY id"):
        last = t["last_run"]
        if last:
            due = datetime.strptime(last, "%Y-%m-%d %H:%M:%S") + timedelta(minutes=t["interval_min"])
            if due > datetime.now():
                continue
        run_task(t)
        return True
    # 到期的都跑完了，再繼續還沒留滿的
    for t in _by_acc("SELECT * FROM tasks WHERE enabled=1", aid_filter, tail=" ORDER BY id"):
        h = _hunts.get(t["id"])
        if h and _room(t["account_id"])[0] > 0:
            run_task(t, h)
            return True
    return False


def upcoming(max_items: int = 8) -> list[dict]:
    """接下來要做的事（依時間排序），給總覽頁顯示。"""
    now = datetime.now()
    items: list[dict] = []

    def add(when: datetime, kind: str, text: str):
        items.append({"at": _fmt(when), "in": max(0, int((when - now).total_seconds())), "kind": kind, "text": text})

    for r in db.all("SELECT * FROM autopost WHERE enabled=1"):
        if r["next_at"]:
            aid = r["account_id"]
            add(datetime.strptime(r["next_at"], "%Y-%m-%d %H:%M:%S"), "自動發文",
                f"[{_account_name(aid)}] AI 寫一篇並發出（今天已 {_auto_posts_today(aid)} / {r['per_day']} 篇）")
    for p in db.all("SELECT * FROM posts WHERE status='scheduled' ORDER BY scheduled_at LIMIT 5"):
        add(datetime.strptime(p["scheduled_at"][:19], "%Y-%m-%d %H:%M:%S"), "發文",
            f"[{_account_name(p['account_id'])}] {_short(p['text'])}")
    for t in db.all("SELECT * FROM tasks WHERE enabled=1"):
        due = (datetime.strptime(t["last_run"], "%Y-%m-%d %H:%M:%S") + timedelta(minutes=t["interval_min"])
               if t["last_run"] else now)
        add(due, "海巡", f"[{_account_name(t['account_id'])}] 任務「{t['name']}」，最多 {t['max_per_run']} 則")
    limit = hourly_limit()
    for r in db.all("SELECT account_id, COUNT(*) n FROM comments WHERE status='approved' GROUP BY account_id"):
        aid = r["account_id"]
        nxt = _next_comment_at.get(aid, 0)
        when = datetime.fromtimestamp(nxt) if nxt > time.time() else now
        if sent_last_hour(aid) >= limit:
            first = db.one("SELECT MIN(sent_at) t FROM comments WHERE account_id=? AND status='sent' AND sent_at>=?",
                           (aid, _fmt(now - timedelta(hours=1))))
            if first and first["t"]:
                when = max(when, datetime.strptime(first["t"], "%Y-%m-%d %H:%M:%S") + timedelta(hours=1))
        add(when, "留言", f"[{_account_name(aid)}] 送出下一則留言（佇列共 {r['n']} 則）")
    items.sort(key=lambda x: x["at"])
    return items[:max_items]


STEPS = [do_autopost, do_due_post, do_queued_comment, do_due_task]


class _Wake:
    """server 呼叫 worker.wake.set() 時，主執行緒與各帳號執行緒都要叫醒。"""

    def __init__(self, owner: "Worker"):
        self.owner = owner
        self.ev = threading.Event()

    def set(self):
        self.ev.set()
        with self.owner._lock:
            evs = list(self.owner._events.values())
        for e in evs:
            e.set()


class Worker(threading.Thread):
    def __init__(self):
        super().__init__(daemon=True)
        self._lock = threading.Lock()
        self._threads: dict[int, threading.Thread] = {}
        self._events: dict[int, threading.Event] = {}
        self.wake = _Wake(self)

    @property
    def busy(self) -> str:
        acts = activities()
        if not acts:
            return ""
        return acts[0]["label"] if len(acts) == 1 else f"{len(acts)} 個帳號執行中"

    def _alive(self) -> bool:
        with self._lock:
            return any(t.is_alive() for t in self._threads.values())

    # ---------- 依序模式 ----------
    def _run_single(self) -> bool:
        did = False
        for fn in STEPS:
            try:
                did = fn() or did
            finally:
                act()
        return did

    # ---------- 多帳號模式 ----------
    def _spawn_accounts(self):
        ids = [r["id"] for r in db.all("SELECT id FROM accounts ORDER BY id")]
        with self._lock:
            for aid in ids:
                t = self._threads.get(aid)
                if t and t.is_alive():
                    continue
                ev = threading.Event()
                t = threading.Thread(target=self._account_loop, args=(aid, ev), daemon=True, name=f"account-{aid}")
                self._threads[aid] = t
                self._events[aid] = ev
                t.start()

    def _account_loop(self, aid: int, ev: threading.Event):
        _tls.key = aid
        try:
            while run_mode() == "parallel" and db.one("SELECT 1 FROM accounts WHERE id=?", (aid,)):
                did = False
                try:
                    if db.get_setting("worker_running") == "1":
                        for fn in STEPS:
                            with _slot():
                                # 等名額期間可能被暫停或切回依序，拿到名額後再確認一次
                                if run_mode() != "parallel" or db.get_setting("worker_running") != "1":
                                    break
                                try:
                                    did = fn(aid) or did
                                finally:
                                    act()
                except Exception as e:
                    db.log(f"[{_account_name(aid)}] 排程錯誤：{e}", "error")
                if did:
                    continue
                ev.wait(10)
                ev.clear()
        finally:
            act()
            with self._lock:
                if self._threads.get(aid) is threading.current_thread():
                    self._threads.pop(aid, None)
                    self._events.pop(aid, None)

    def run(self):
        _tls.key = "main"
        while True:
            did = False
            waiting = False
            try:
                if run_mode() == "parallel":
                    self._spawn_accounts()
                elif self._alive():
                    waiting = True  # 剛切回依序：等各帳號把手上的事做完再接手，避免同時操作
                elif db.get_setting("worker_running") == "1":
                    did = self._run_single()
            except Exception as e:
                db.log(f"排程錯誤：{e}", "error")
            if did:
                continue
            self.wake.ev.wait(2 if waiting else 10)
            self.wake.ev.clear()


worker = Worker()
