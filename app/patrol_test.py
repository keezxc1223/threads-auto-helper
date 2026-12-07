"""海巡測試：照正式海巡的方式搜尋貼文、讓 AI 判斷並寫留言，但只把結果留在記憶體給介面看。

不寫 comments／seen／last_run，也不會呼叫 threads_bot.reply，所以不會送出任何留言。
"""
import random
import threading

from . import ai, db, threads_bot
from . import worker as w

MAX_COUNT = 20

_lock = threading.Lock()
_job: dict = {"id": 0, "running": False}


def status() -> dict:
    with _lock:
        out = dict(_job)
    for k in ("results", "errors"):
        out[k] = list(out.get(k, []))
    return out


def stop():
    with _lock:
        _job["stop"] = True


def start(data: dict) -> int:
    global _job
    aid = int(data.get("account_id") or 0)
    keywords = w.split_keywords(data.get("keywords") or "")
    if not db.one("SELECT 1 FROM accounts WHERE id=?", (aid,)):
        raise ValueError("請先選擇帳號")
    if not keywords:
        raise ValueError("請輸入關鍵字")
    until = ai.paused_until()
    if until:
        raise ValueError(f"AI 額度已用完，預計 {until:%m/%d %H:%M} 恢復，到時再測試")
    cfg = {
        "account_id": aid, "keywords": keywords, "recent": bool(data.get("recent")),
        "persona": (data.get("persona") or "").strip(), "length": data.get("length") or "中",
        "min_likes": int(data.get("min_likes") or 0),
        "judge": data.get("ai_judge") not in (0, "0", False),
        "tail": (data.get("signature") or "").strip(),
        "count": min(MAX_COUNT, max(1, int(data.get("count") or 5))),
    }
    with _lock:
        if _job["running"]:
            raise ValueError("已經有一個測試在進行中，等它跑完或先按停止")
        _job = job = {"id": _job["id"] + 1, "running": True, "stop": False, "step": "準備中",
                      "task_id": data.get("task_id"), "count": cfg["count"],
                      "results": [], "errors": [], "filtered": 0}
    threading.Thread(target=_run, args=(job, cfg), daemon=True, name="patrol-test").start()
    return job["id"]


def _run(job: dict, cfg: dict):
    w._tls.key = "patrol-test"
    name = w._account_name(cfg["account_id"])
    w.act("海巡測試中", f"[{name}] 測試留言策略，只看結果、不會送出")
    db.log(f"[{name}] 海巡測試開始（不會送出留言）")
    try:
        _patrol(job, cfg, name)
        n = len(job["results"])
        made = sum(1 for r in job["results"] if r["draft"])
        job["step"] = f"{'已停止' if job['stop'] else '完成'}：判斷 {n} 篇，會留言 {made} 篇，略過 {n - made} 篇"
        db.log(f"[{name}] 海巡測試：{job['step']}（沒有送出任何留言）")
    except Exception as e:
        job["step"] = "測試中斷"
        job["errors"].append(str(e))
        if isinstance(e, ai.AILimitError):
            w._note_limit(e, name)
        else:
            db.log(f"[{name}] 海巡測試失敗：{e}", "error")
    finally:
        w.act()
        job["running"] = False


def _patrol(job: dict, cfg: dict, name: str):
    aid = cfg["account_id"]
    me = (db.one("SELECT username FROM accounts WHERE id=?", (aid,)) or {}).get("username") or ""
    keywords = cfg["keywords"]
    random.shuffle(keywords)
    done: set[str] = set()
    for ki, kw in enumerate(keywords):
        left = cfg["count"] - len(job["results"])
        if left <= 0 or job["stop"]:
            return
        quota = -(-left // (len(keywords) - ki))  # 平均分給剩下的關鍵字，不要全部集中在第一個
        _step(job, f"搜尋「{kw}」（關鍵字 {ki + 1} / {len(keywords)}）")
        try:
            posts = threads_bot.search(aid, kw, recent=cfg["recent"], limit=25)
        except Exception as e:
            job["errors"].append(f"搜尋「{kw}」失敗：{e}")
            db.log(f"[{name}] 海巡測試搜尋「{kw}」失敗：{e}", "error")
            continue
        todo = []
        for p in posts:
            if p["url"] in done or (me and p["author"].lower() == me.lower()):
                continue
            if p["likes"] < cfg["min_likes"] or len(p["text"]) < 4:
                job["filtered"] += 1
                continue
            p["seen"] = bool(db.one("SELECT 1 FROM seen WHERE account_id=? AND post_url=?", (aid, p["url"])))
            todo.append(p)
        todo.sort(key=lambda p: p["seen"])  # 跟正式海巡一樣先看新貼文；不夠才拿看過的來測
        for p in todo[:quota]:
            if job["stop"]:
                return
            _step(job, f"「{kw}」AI 判斷 @{p['author']} 的貼文（{len(job['results']) + 1} / {cfg['count']}）")
            done.add(p["url"])
            # 正式海巡寫好的留言會進佇列、之後避免重複，這裡用測試中寫好的代替
            avoid = [r["draft"] for r in reversed(job["results"]) if r["draft"]] + w.recent_comments(aid)
            info: dict = {}
            draft = ai.draft_comment(p["text"], p["author"], cfg["persona"], kw, avoid,
                                     length=cfg["length"], info=info, judge=cfg["judge"], tail=cfg["tail"])
            job["results"].append({"keyword": kw, "url": p["url"], "author": p["author"], "text": p["text"],
                                   "likes": p["likes"], "seen": p["seen"], "draft": draft or "", "tail": cfg["tail"] if draft else "",
                                   "check": info.get("check", ""), "reason": info.get("reason", "")})


def _step(job: dict, text: str):
    job["step"] = text
    w.act_step(text)
