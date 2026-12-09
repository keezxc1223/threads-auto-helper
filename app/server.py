import json
import os
import uuid
from datetime import datetime, timedelta

from fastapi import Body, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import ai, db, patrol_test, threads_bot
from . import worker as worker_mod
from . import __version__
from .cdp import Browser
from .worker import next_comment_time, recent_comments, worker

WEB_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "web")

app = FastAPI()


def _err(e: Exception):
    raise HTTPException(400, str(e))


def _norm_time(s: str | None) -> str:
    if not s:
        return db.now()
    s = s.replace("T", " ")
    return s + ":00" if len(s) == 16 else s


# ---------- 總覽 ----------
@app.get("/api/state")
def state():
    t = db.today() + "%"
    return {
        "version": __version__,
        "running": db.get_setting("worker_running") == "1",
        "busy": worker.busy,
        "activities": worker_mod.activities(),
        "run_mode": worker_mod.run_mode(),
        "max_parallel": worker_mod.max_parallel(),
        "upcoming": worker_mod.upcoming(),
        "ai_provider": ai.PROVIDERS.get(db.get_setting("ai_provider"), ""),
        "ai_paused_until": (lambda t: t.strftime("%H:%M") if t else "")(ai.paused_until()),
        "ai_fallback_on": ai.fallback_active(),
        "accounts": db.one("SELECT COUNT(*) n FROM accounts")["n"],
        "scheduled": db.one("SELECT COUNT(*) n FROM posts WHERE status='scheduled'")["n"],
        "posted_today": db.one("SELECT COUNT(*) n FROM posts WHERE status='sent' AND posted_at LIKE ?", (t,))["n"],
        "autopost": db.one("SELECT COUNT(*) n FROM autopost WHERE enabled=1")["n"],
        "hourly_limit": db.get_int("hourly_comment_limit"),
        "next_comment": next_comment_time(),
        "queued": db.one("SELECT COUNT(*) n FROM comments WHERE status='approved'")["n"],
        "pending_comments": db.one("SELECT COUNT(*) n FROM comments WHERE status='pending'")["n"],
        "pending_posts": db.one("SELECT COUNT(*) n FROM posts WHERE status='pending'")["n"],
        "commented_today": db.one("SELECT COUNT(*) n FROM comments WHERE status='sent' AND sent_at LIKE ?", (t,))["n"],
        "tasks": db.one("SELECT COUNT(*) n FROM tasks WHERE enabled=1")["n"],
    }


@app.get("/api/stats")
def stats(days: int = 14):
    """總覽圖表用：最近 N 天每天發文／留言數量，與各狀態合計。"""
    days = max(1, min(days, 60))
    start = (datetime.now() - timedelta(days=days - 1)).strftime("%Y-%m-%d")
    posts = {r["d"]: r["n"] for r in db.all(
        "SELECT substr(posted_at,1,10) d, COUNT(*) n FROM posts WHERE status='sent' AND posted_at>=? GROUP BY d", (start,))}
    comments = {r["d"]: r["n"] for r in db.all(
        "SELECT substr(sent_at,1,10) d, COUNT(*) n FROM comments WHERE status='sent' AND sent_at>=? GROUP BY d", (start,))}
    series = []
    for i in range(days):
        d = (datetime.now() - timedelta(days=days - 1 - i)).strftime("%Y-%m-%d")
        series.append({"date": d, "posts": posts.get(d, 0), "comments": comments.get(d, 0)})
    cstat = {r["status"]: r["n"] for r in db.all("SELECT status, COUNT(*) n FROM comments GROUP BY status")}
    pstat = {r["status"]: r["n"] for r in db.all("SELECT status, COUNT(*) n FROM posts GROUP BY status")}
    return {"series": series, "comments": cstat, "posts": pstat}


@app.get("/api/dash")
def dash():
    """儀表板用：今天每小時、昨天對比、每個帳號與海巡任務最近 7 天的數字。"""
    today, now = db.today(), datetime.now()
    yday = (now - timedelta(days=1)).strftime("%Y-%m-%d")
    days7 = [(now - timedelta(days=6 - i)).strftime("%Y-%m-%d") for i in range(7)]
    start7 = days7[0]

    def hours(sql):
        got = {int(r["h"]): r["n"] for r in db.all(sql, (today + "%",))}
        return [got.get(h, 0) for h in range(24)]

    hourly = {
        "posts": hours("SELECT substr(posted_at,12,2) h, COUNT(*) n FROM posts WHERE status='sent' AND posted_at LIKE ? GROUP BY h"),
        "comments": hours("SELECT substr(sent_at,12,2) h, COUNT(*) n FROM comments WHERE status='sent' AND sent_at LIKE ? GROUP BY h"),
    }
    one = lambda sql, a=(): db.one(sql, a)["n"]
    yesterday = {
        "posts": one("SELECT COUNT(*) n FROM posts WHERE status='sent' AND posted_at LIKE ?", (yday + "%",)),
        "comments": one("SELECT COUNT(*) n FROM comments WHERE status='sent' AND sent_at LIKE ?", (yday + "%",)),
    }

    def series(rows, key):
        out = {}
        for r in rows:
            out.setdefault(r[key], {})[r["d"]] = r["n"]
        return {k: [v.get(d, 0) for d in days7] for k, v in out.items()}

    p7 = series(db.all("SELECT account_id, substr(posted_at,1,10) d, COUNT(*) n FROM posts WHERE status='sent' "
                       "AND posted_at>=? GROUP BY account_id, d", (start7,)), "account_id")
    c7 = series(db.all("SELECT account_id, substr(sent_at,1,10) d, COUNT(*) n FROM comments WHERE status='sent' "
                       "AND sent_at>=? GROUP BY account_id, d", (start7,)), "account_id")
    t7 = series(db.all("SELECT task_id, substr(sent_at,1,10) d, COUNT(*) n FROM comments WHERE status='sent' "
                       "AND sent_at>=? GROUP BY task_id, d", (start7,)), "task_id")
    zero = [0] * 7
    accs = []
    for a in db.all("SELECT id FROM accounts ORDER BY id"):
        aid = a["id"]
        last = db.one("SELECT MAX(t) t FROM (SELECT MAX(posted_at) t FROM posts WHERE account_id=? AND status='sent' "
                      "UNION ALL SELECT MAX(sent_at) FROM comments WHERE account_id=? AND status='sent')", (aid, aid))["t"]
        accs.append({
            "id": aid, "posts7": p7.get(aid, zero), "comments7": c7.get(aid, zero),
            "queued": one("SELECT COUNT(*) n FROM comments WHERE account_id=? AND status='approved'", (aid,)),
            "scheduled": one("SELECT COUNT(*) n FROM posts WHERE account_id=? AND status='scheduled'", (aid,)),
            "failed": one("SELECT COUNT(*) n FROM comments WHERE account_id=? AND status='failed'", (aid,))
            + one("SELECT COUNT(*) n FROM posts WHERE account_id=? AND status='failed'", (aid,)),
            "last_at": last or "",
        })
    tasks = []
    for t in db.all("SELECT id FROM tasks ORDER BY id"):
        tid = t["id"]
        st = {r["status"]: r["n"] for r in db.all(
            "SELECT status, COUNT(*) n FROM comments WHERE task_id=? AND created_at>=? GROUP BY status", (tid, start7))}
        tasks.append({
            "id": tid, "sent7": t7.get(tid, zero), "found7": sum(st.values()), "skipped7": st.get("skipped", 0),
            "queued": one("SELECT COUNT(*) n FROM comments WHERE task_id=? AND status='approved'", (tid,)),
            "pending": one("SELECT COUNT(*) n FROM comments WHERE task_id=? AND status='pending'", (tid,)),
            "last_sent": db.one("SELECT MAX(sent_at) t FROM comments WHERE task_id=? AND status='sent'", (tid,))["t"] or "",
        })
    c_found7 = one("SELECT COUNT(*) n FROM comments WHERE created_at>=?", (start7,))
    return {
        "days7": days7, "hourly": hourly, "yesterday": yesterday, "accounts": accs, "tasks": tasks,
        "skipped7": one("SELECT COUNT(*) n FROM comments WHERE status='skipped' AND created_at>=?", (start7,)),
        "found7": c_found7,
        "posts_today_left": one("SELECT COUNT(*) n FROM posts WHERE status='scheduled' AND scheduled_at LIKE ?", (today + "%",)),
        "failed": {"posts": one("SELECT COUNT(*) n FROM posts WHERE status='failed'"),
                   "comments": one("SELECT COUNT(*) n FROM comments WHERE status='failed'")},
    }


@app.get("/api/ai/usage")
def ai_usage(days: int = 14):
    """AI 用量（本機紀錄）＋目前來源的額度視窗。"""
    days = max(1, min(days, 60))
    main = db.get_setting("ai_provider") or "claude_cli"
    # 主要來源額度用完、正在暫用備援時，顯示實際在用的那個
    p = (ai.fallback_for(main) if ai.provider_paused(main) else None) or main
    start = (datetime.now() - timedelta(days=days - 1)).strftime("%Y-%m-%d")
    q = "SELECT COUNT(*) calls, COALESCE(SUM(input_tokens),0) inp, COALESCE(SUM(output_tokens),0) out, " \
        "COALESCE(SUM(cost_usd),0) cost, COALESCE(SUM(ok=0),0) errors FROM ai_usage WHERE provider=? AND ts LIKE ?"
    today = db.one(q, (p, db.today() + "%"))
    month = db.one(q, (p, datetime.now().strftime("%Y-%m") + "%"))
    daily = {r["d"]: r for r in db.all(
        "SELECT substr(ts,1,10) d, COUNT(*) calls, SUM(input_tokens+output_tokens) tokens, SUM(cost_usd) cost "
        "FROM ai_usage WHERE provider=? AND ts>=? GROUP BY d", (p, start))}
    series = []
    for i in range(days):
        d = (datetime.now() - timedelta(days=days - 1 - i)).strftime("%Y-%m-%d")
        r = daily.get(d) or {}
        series.append({"date": d, "calls": r.get("calls") or 0, "tokens": r.get("tokens") or 0, "cost": r.get("cost") or 0})
    if p == "codex_cli":
        limits = ai.codex_limits()
    else:
        try:
            limits = json.loads(db.get_setting(f"ai_limits_{p}") or "null")
        except ValueError:
            limits = None
    sub = None
    if p != main:
        until = ai.provider_paused(main)
        sub = {"main": ai.SUB_NAME.get(main, main), "to": ai.SUB_NAME.get(p, p),
               "until": until.strftime("%m/%d %H:%M") if until else ""}
    return {"provider": p, "provider_name": ai.PROVIDERS.get(p, p), "today": today, "month": month,
            "series": series, "limits": limits, "fallback": sub}


@app.post("/api/worker/toggle")
def toggle():
    on = db.get_setting("worker_running") != "1"
    db.set_setting("worker_running", "1" if on else "0")
    db.log("自動排程已啟動" if on else "自動排程已暫停", "ok" if on else "warn")
    worker.wake.set()
    return {"running": on}


# ---------- 帳號 ----------
@app.get("/api/accounts")
def accounts():
    rows = db.all("SELECT * FROM accounts ORDER BY id")
    for r in rows:
        r["browser_open"] = Browser(r["id"]).running()
    return rows


@app.post("/api/accounts")
def add_account(data: dict = Body(...)):
    name = (data.get("name") or "").strip() or "未命名帳號"
    aid = db.run("INSERT INTO accounts(name,created_at) VALUES(?,?)", (name, db.now()))
    return {"id": aid}


@app.put("/api/accounts/{aid}")
def rename_account(aid: int, data: dict = Body(...)):
    db.run("UPDATE accounts SET name=? WHERE id=?", (data.get("name", "").strip(), aid))
    return {"ok": True}


@app.delete("/api/accounts/{aid}")
def del_account(aid: int):
    Browser(aid).close()
    db.run("DELETE FROM accounts WHERE id=?", (aid,))
    db.run("DELETE FROM tasks WHERE account_id=?", (aid,))
    db.run("DELETE FROM autopost WHERE account_id=?", (aid,))
    db.run("DELETE FROM posts WHERE account_id=? AND status IN ('scheduled','draft')", (aid,))
    return {"ok": True}


@app.post("/api/accounts/{aid}/open")
def open_browser(aid: int):
    try:
        Browser(aid).launch("https://www.threads.com/login", background=False)
    except Exception as e:
        _err(e)
    return {"ok": True}


@app.post("/api/accounts/{aid}/close")
def close_browser(aid: int):
    Browser(aid).close()
    return {"ok": True}


@app.post("/api/accounts/{aid}/check")
def check_account(aid: int):
    try:
        st = threads_bot.check_login(aid)
    except Exception as e:
        _err(e)
    db.run("UPDATE accounts SET logged_in=?, username=CASE WHEN ?<>'' THEN ? ELSE username END, checked_at=? WHERE id=?",
           (1 if st.get("logged") else 0, st.get("username", ""), st.get("username", ""), db.now(), aid))
    return st


# ---------- 發文 ----------
@app.get("/api/posts")
def posts():
    return db.all("""SELECT p.*, a.name account_name FROM posts p LEFT JOIN accounts a ON a.id=p.account_id
                     ORDER BY CASE p.status WHEN 'pending' THEN 0 WHEN 'scheduled' THEN 0 WHEN 'sending' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END,
                     CASE WHEN p.status IN ('pending','scheduled','sending','draft') THEN p.scheduled_at END ASC,
                     p.posted_at DESC, p.id DESC LIMIT 300""")


@app.post("/api/posts")
def add_posts(data: dict = Body(...)):
    """data: {account_id, tags: 社群／主題清單（隨機挑一個）, items:[{text, images, scheduled_at, tag}]}"""
    aid = int(data["account_id"])
    ids = []
    for it in data.get("items", []):
        text = (it.get("text") or "").strip()
        if not text:
            continue
        tag = db.pick_tag(it.get("tag") or data.get("tags") or "")
        ids.append(db.run("INSERT INTO posts(account_id,text,images,scheduled_at,status,tag,created_at) VALUES(?,?,?,?,?,?,?)",
                          (aid, text, json.dumps(it.get("images") or []), _norm_time(it.get("scheduled_at")),
                           "scheduled", tag, db.now())))
    worker.wake.set()
    return {"ids": ids}


@app.put("/api/posts/{pid}")
def edit_post(pid: int, data: dict = Body(...)):
    tags = db.tag_list(data.get("tag") or "")
    db.run("UPDATE posts SET text=?, scheduled_at=?, account_id=?, tag=?, status='scheduled', error='' WHERE id=?",
           (data["text"], _norm_time(data.get("scheduled_at")), int(data["account_id"]), tags[0] if tags else "", pid))
    worker.wake.set()
    return {"ok": True}


@app.post("/api/posts/{pid}/now")
def post_now(pid: int):
    db.run("UPDATE posts SET scheduled_at=?, status='scheduled', error='' WHERE id=?", (db.now(), pid))
    worker.wake.set()
    return {"ok": True}


@app.post("/api/posts/find_urls")
def find_post_urls():
    """替已發佈但沒有連結的貼文，到個人檔案頁比對內文補上連結。"""
    rows = db.all("SELECT id, account_id, text FROM posts WHERE status='sent' AND COALESCE(url,'')='' ORDER BY posted_at DESC")
    found = 0
    by_acc: dict = {}
    for r in rows:
        by_acc.setdefault(r["account_id"], []).append(r)
    for aid, items in by_acc.items():
        acc = db.one("SELECT username FROM accounts WHERE id=?", (aid,))
        if not acc:
            continue
        try:
            urls = threads_bot.find_post_urls(aid, acc.get("username", ""), [x["text"] for x in items])
        except Exception as e:
            _err(e)
        for i, url in urls.items():
            db.run("UPDATE posts SET url=? WHERE id=?", (url, items[i]["id"]))
            found += 1
    return {"found": found, "missing": len(rows) - found}


@app.delete("/api/posts/{pid}")
def del_post(pid: int):
    db.run("DELETE FROM posts WHERE id=? AND status<>'sending'", (pid,))
    return {"ok": True}


@app.post("/api/upload")
async def upload(request: Request, name: str = ""):
    """檔案內容直接放在請求本文，邊收邊寫檔（影片可能很大，不能整個讀進記憶體）。"""
    if request.headers.get("content-type") != "application/octet-stream":
        _err(ValueError("上傳格式不正確"))  # 這個類型跨網站要先問過，避免其他網頁亂塞檔案
    ext = os.path.splitext(name)[1].lower() or ".jpg"
    if ext not in (".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".webm", ".avif"):
        _err(ValueError("只支援圖片或影片"))
    path = os.path.join(db.UPLOAD_DIR, uuid.uuid4().hex + ext)
    try:
        with open(path, "wb") as f:
            async for chunk in request.stream():
                f.write(chunk)
        if not os.path.getsize(path):
            raise ValueError("檔案是空的")
    except BaseException as e:
        if os.path.exists(path):
            os.remove(path)
        if isinstance(e, (ValueError, OSError)):
            _err(e)
        raise
    return {"path": path}


@app.get("/api/file")
def get_file(path: str):
    full = os.path.abspath(path)
    if not full.startswith(os.path.abspath(db.UPLOAD_DIR)) or not os.path.exists(full):
        raise HTTPException(404)
    return FileResponse(full)


@app.post("/api/ai/posts")
def ai_posts(data: dict = Body(...)):
    try:
        items = ai.write_posts(data.get("topic", ""), data.get("persona", ""),
                               int(data.get("count", 3)), data.get("length", "中"), data.get("avoid") or None)
    except Exception as e:
        _err(e)
    return {"items": items}


@app.post("/api/ai/persona")
def ai_persona(data: dict = Body(...)):
    source = (data.get("source") or "").strip()
    if not source:
        raise HTTPException(400, "請先填寫主題或關鍵字")
    try:
        text = ai.write_persona(data.get("kind", "post"), source)
    except Exception as e:
        _err(e)
    return {"text": text}


@app.post("/api/schedule/plan")
def plan(data: dict = Body(...)):
    """依起始時間與間隔區間產生時間表。"""
    start = datetime.strptime(_norm_time(data.get("start")), "%Y-%m-%d %H:%M:%S")
    lo, hi = int(data.get("gap_min", 60)), int(data.get("gap_max", 120))
    import random
    out, t = [], start
    for i in range(int(data.get("count", 1))):
        if i:
            t += timedelta(minutes=random.randint(lo, max(lo, hi)))
        out.append(t.strftime("%Y-%m-%d %H:%M:00"))
    return {"times": out}


@app.put("/api/comments/{cid}")
def edit_comment(cid: int, data: dict = Body(...)):
    db.run("UPDATE comments SET draft=?, recheck=-1 WHERE id=? AND status<>'sending'", ((data.get("draft") or "").strip(), cid))
    return {"ok": True}


# ---------- 自動發文規則 ----------
AUTO_FIELDS = ["enabled", "topics", "tags", "persona", "per_day", "start_hour", "end_hour", "length", "review", "images"]


def _imgs(v) -> str:
    """附件清單存成 JSON，最多 5 張圖片加 1 部影片。"""
    if isinstance(v, str):
        try:
            v = json.loads(v or "[]")
        except ValueError:
            v = []
    v = [str(x) for x in (v or [])]
    videos = [x for x in v if x.lower().endswith(threads_bot.VIDEO_EXT)]
    return json.dumps([x for x in v if x not in videos][:5] + videos[:1], ensure_ascii=False)


@app.get("/api/autopost")
def autopost():
    out = []
    for a in db.all("SELECT id, name, username FROM accounts ORDER BY id"):
        r = db.one("SELECT * FROM autopost WHERE account_id=?", (a["id"],)) or {
            "account_id": a["id"], "enabled": 0, "topics": "", "tags": "", "persona": "", "per_day": 3,
            "start_hour": 9, "end_hour": 23, "length": "中", "review": 0, "images": "[]", "next_at": ""}
        r["account_name"] = a["name"]
        r["username"] = a["username"]
        r["today"] = db.one("""SELECT COUNT(*) n FROM posts WHERE account_id=? AND source='auto' AND posted_at LIKE ?""",
                            (a["id"], db.today() + "%"))["n"]
        out.append(r)
    return out


@app.put("/api/autopost/{aid}")
def save_autopost(aid: int, data: dict = Body(...)):
    data["images"] = _imgs(data.get("images"))
    data["tags"] = "\n".join(db.tag_list(data.get("tags")))
    vals = [data.get(k) for k in AUTO_FIELDS]
    if int(data.get("start_hour", 0)) >= int(data.get("end_hour", 24)):
        _err(ValueError("開始時間要早於結束時間"))
    db.run(f"""INSERT INTO autopost(account_id,{','.join(AUTO_FIELDS)},next_at) VALUES(?,{','.join('?' * len(AUTO_FIELDS))},'')
               ON CONFLICT(account_id) DO UPDATE SET {','.join(k + '=excluded.' + k for k in AUTO_FIELDS)}, next_at=''""",
           (aid, *vals))
    worker.wake.set()
    return {"ok": True}


@app.patch("/api/autopost/{aid}")
def toggle_autopost(aid: int, data: dict = Body(...)):
    """只切換開關，立即生效，不動其他設定。"""
    on = 1 if data.get("enabled") else 0
    db.run("""INSERT INTO autopost(account_id, enabled, next_at) VALUES(?,?,'')
              ON CONFLICT(account_id) DO UPDATE SET enabled=excluded.enabled, next_at=''""", (aid, on))
    worker.wake.set()
    return {"ok": True}


# ---------- 海巡 ----------
@app.get("/api/tasks")
def tasks():
    return db.all("SELECT t.*, a.name account_name FROM tasks t LEFT JOIN accounts a ON a.id=t.account_id ORDER BY t.id")


TASK_FIELDS = ["account_id", "name", "keywords", "recent", "persona", "length", "mode", "interval_min", "max_per_run", "min_likes", "enabled", "images", "ai_judge", "signature"]


@app.post("/api/tasks")
def add_task(data: dict = Body(...)):
    data["images"] = _imgs(data.get("images"))
    data["ai_judge"] = 0 if data.get("ai_judge") in (0, "0", False) else 1
    vals = [data.get(k) for k in TASK_FIELDS]
    tid = db.run(f"INSERT INTO tasks({','.join(TASK_FIELDS)},created_at) VALUES({','.join('?' * len(TASK_FIELDS))},?)",
                 (*vals, db.now()))
    worker.wake.set()
    return {"id": tid}


@app.put("/api/tasks/{tid}")
def edit_task(tid: int, data: dict = Body(...)):
    if "images" in data:
        data["images"] = _imgs(data["images"])
    if "ai_judge" in data:
        data["ai_judge"] = 0 if data["ai_judge"] in (0, "0", False) else 1
    keys = [k for k in TASK_FIELDS if k in data]
    old = db.one("SELECT persona, ai_judge FROM tasks WHERE id=?", (tid,))
    db.run(f"UPDATE tasks SET {','.join(k + '=?' for k in keys)} WHERE id=?", (*[data[k] for k in keys], tid))
    judge_on = old and data.get("ai_judge") == 1 and old["ai_judge"] == 0
    if judge_on or (old and "persona" in data and (data["persona"] or "") != (old["persona"] or "")):
        # 策略改了（或剛開啟 AI 判斷），佇列裡照舊設定寫的留言在送出前重新判斷
        db.run("UPDATE comments SET recheck=1 WHERE task_id=? AND status='approved' AND recheck=0", (tid,))
    worker.wake.set()
    return {"ok": True}


@app.post("/api/tasks/{tid}/run")
def run_task_now(tid: int):
    db.run("UPDATE tasks SET last_run='', enabled=1 WHERE id=?", (tid,))
    worker.wake.set()
    return {"ok": True}


@app.delete("/api/tasks/{tid}")
def del_task(tid: int):
    db.run("DELETE FROM tasks WHERE id=?", (tid,))
    return {"ok": True}


# ---------- 海巡測試（只看結果，不送出） ----------
@app.post("/api/patrol/test")
def patrol_test_start(data: dict = Body(...)):
    try:
        return {"id": patrol_test.start(data)}
    except Exception as e:
        _err(e)


@app.get("/api/patrol/test")
def patrol_test_status():
    return patrol_test.status()


@app.post("/api/patrol/test/stop")
def patrol_test_stop():
    patrol_test.stop()
    return {"ok": True}


# ---------- 留言 ----------
@app.get("/api/comments")
def comments(status: str = "pending"):
    st = status.split(",")
    return db.all(f"""SELECT c.*, a.name account_name, COALESCE(t.signature, '') task_tail FROM comments c
                      LEFT JOIN accounts a ON a.id=c.account_id LEFT JOIN tasks t ON t.id=c.task_id
                      WHERE c.status IN ({','.join('?' * len(st))}) ORDER BY c.id DESC LIMIT 300""", st)


@app.post("/api/comments/{cid}/retry")
def approve(cid: int, data: dict = Body(default={})):
    draft = (data.get("draft") or "").strip()
    if draft:
        db.run("UPDATE comments SET draft=? WHERE id=?", (draft, cid))
    c = db.one("SELECT draft FROM comments WHERE id=?", (cid,))
    if not c:
        raise HTTPException(404)
    if not (c["draft"] or "").strip():
        raise HTTPException(400, "這則沒有留言內容，請先填寫或按「重寫」")
    db.run("UPDATE comments SET status='approved', error='', recheck=-1 WHERE id=? AND status IN ('pending','failed','skipped','rejected')", (cid,))
    worker.wake.set()
    return {"ok": True}


@app.post("/api/comments/approve_all")
def approve_all():
    db.run("UPDATE comments SET status='approved', error='', recheck=-1 WHERE status='pending'")
    worker.wake.set()
    return {"ok": True}


@app.post("/api/comments/{cid}/cancel")
def cancel(cid: int):
    db.run("UPDATE comments SET status='rejected' WHERE id=? AND status IN ('approved','pending')", (cid,))
    return {"ok": True}


@app.post("/api/comments/{cid}/redraft")
def redraft(cid: int):
    c = db.one("SELECT c.*, t.persona, t.length, t.ai_judge, t.signature FROM comments c LEFT JOIN tasks t ON t.id=c.task_id WHERE c.id=?", (cid,))
    if not c:
        raise HTTPException(404)
    try:
        avoid = [x for x in recent_comments(c["account_id"]) if x != c["draft"]] + ([c["draft"]] if c["draft"] else [])
        info: dict = {}
        d = ai.draft_comment(c["post_text"], c["author"], c.get("persona") or "", c["keyword"], avoid,
                             length=c.get("length") or "中", info=info, judge=c.get("ai_judge") != 0,
                             tail=c.get("signature") or "")
    except Exception as e:
        _err(e)
    if d:
        db.run("UPDATE comments SET draft=?, recheck=0 WHERE id=?", (d, cid))
        return {"draft": d}
    why = ai.skip_reason(info)
    db.run("UPDATE comments SET skip_reason=? WHERE id=?", (why, cid))
    return {"draft": "", "reason": why}


# ---------- 設定 / 紀錄 ----------
@app.get("/api/settings")
def get_settings():
    s = {k: db.get_setting(k) for k in db.DEFAULT_SETTINGS}
    for k in ("api_key", "openai_key"):
        key = s.pop(k)
        s[k + "_masked"] = (key[:7] + "…" + key[-4:]) if len(key) > 16 else ("已設定" if key else "")
    s["providers"] = ai.PROVIDERS
    s["comment_skip_rules_default"] = db.DEFAULT_SETTINGS["comment_skip_rules"]
    s["models"] = {}
    for p in ai.PROVIDERS:
        try:
            s["models"][p] = json.loads(db.get_setting(f"models_{p}") or "[]")
        except ValueError:
            s["models"][p] = []
    return s


@app.put("/api/settings")
def put_settings(data: dict = Body(...)):
    for k, v in data.items():
        if k in db.DEFAULT_SETTINGS and k not in ("worker_running", "ai_tested"):
            if k in ("api_key", "openai_key") and not str(v).strip():
                continue
            if k in ("ai_provider", "api_key", "openai_key", "model", "openai_model", "cli_model", "codex_model") \
                    and db.get_setting(k) != str(v).strip():
                db.set_setting("ai_tested", "0")
            if k == "run_mode" and str(v).strip() not in ("single", "parallel"):
                continue
            if k == "max_parallel":
                try:
                    v = max(1, int(v))
                except (TypeError, ValueError):
                    continue
            if k == "run_mode" and db.get_setting(k) != str(v).strip():
                db.log("執行模式改為「" + ("多帳號同時" if v == "parallel" else "依序") + "」", "ok")
            db.set_setting(k, str(v).strip())
    worker.wake.set()
    return {"ok": True}


@app.get("/api/ai/status")
def ai_status():
    return ai.cli_status()


@app.post("/api/ai/login")
def ai_login(data: dict = Body(...)):
    try:
        mode = ai.open_login(data.get("provider", ""))
    except Exception as e:
        _err(e)
    return {"ok": True, "mode": mode}


@app.post("/api/ai/models")
def ai_models(data: dict = Body(...)):
    """偵測可用模型並快取；目前選的模型不在清單內時自動改選第一個。"""
    provider = data.get("provider", "")
    try:
        models = ai.list_models(provider)
    except Exception as e:
        _err(e)
    db.set_setting(f"models_{provider}", json.dumps(models, ensure_ascii=False))
    key = ai.MODEL_SETTING[provider]
    ids = [m["id"] for m in models]
    cur = db.get_setting(key)
    if models and cur not in ids and not (provider.endswith("_cli") and cur == ""):
        db.set_setting(key, ids[0])
        db.set_setting("ai_tested", "0")
    return {"models": models, "selected": db.get_setting(key)}


@app.post("/api/ai/test")
def ai_test():
    try:
        out = ai.test()
    except Exception as e:
        _err(e)
    db.set_setting("ai_tested", "1")
    return {"reply": out}


@app.get("/api/logs")
def logs(after: int = 0):
    if after:
        return db.all("SELECT * FROM logs WHERE id>? ORDER BY id", (after,))
    return list(reversed(db.all("SELECT * FROM logs ORDER BY id DESC LIMIT 200")))


@app.get("/")
def index():
    return FileResponse(os.path.join(WEB_DIR, "index.html"))


app.mount("/static", StaticFiles(directory=WEB_DIR), name="static")
