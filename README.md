<a id="top"></a>

<p align="center">
  <b>English</b> · <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center">
  <img src="web/logo.svg" width="112" alt="logo">
</p>

<h1 align="center">Threads Auto Helper</h1>

<p align="center">
  <b>An AI automation console for running Threads accounts on Windows</b><br>
  AI-written posts · Scheduled publishing · Keyword patrol with auto-replies · Multi-account · Everything stays local
</p>

<p align="center">
  <a href="CHANGELOG.md"><img alt="version" src="https://img.shields.io/github/v/tag/keezxc1223/threads-auto-helper?style=flat-square&label=version&color=ff7a2f"></a>
  <img alt="platform" src="https://img.shields.io/badge/Windows-10%20%7C%2011-2d3748?style=flat-square">
  <img alt="python" src="https://img.shields.io/badge/Python-3.10%2B-3776ab?style=flat-square">
  <img alt="browser" src="https://img.shields.io/badge/Chrome%20%2F%20Edge-required-4ecdc4?style=flat-square">
  <img alt="ai" src="https://img.shields.io/badge/AI-Claude%20%7C%20ChatGPT-6c8cff?style=flat-square">
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/keezxc1223/threads-auto-helper?style=flat-square"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> ·
  <a href="#features-in-detail">Features</a> ·
  <a href="#rate-limits-and-account-safety">Account Safety</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="#developer-docs">Developer Docs</a>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Overview dashboard">
</p>

> [!WARNING]
> **Read before use**: automating Threads may violate the Threads / Meta Terms of Service and can lead to reduced reach, feature restrictions, or account suspension. You use this tool at your own risk. Start with a secondary account at a low frequency. See the full [Disclaimer](#disclaimer).

> [!NOTE]
> The app interface is in **Traditional Chinese**, and the browser automation expects the **Traditional Chinese** Threads web interface (buttons are matched by their Chinese labels). UI labels quoted below are given in Chinese with an English translation.

## Highlights

- **AI auto-posting** — give it topics and a writing style; the AI publishes N posts a day at random times within your chosen hours. Fully automatic, or held for your review first.
- **Manual scheduling** — write your own post or let the AI draft 1–5 options, attach up to 10 images plus one video, then publish now, at a set time, or plan several days ahead in one go.
- **Keyword patrol** — searches Threads for the latest or most relevant posts, filters by like count, lets the AI decide whether a post is worth replying to, and writes the reply.
- **Send queue** — caps replies per account per hour and spreads them out with random intervals to mimic human pacing.
- **Images and video** — auto-posts, manual posts, multi-day plans, and patrol replies can all carry images plus one video.
- **Confirmed sending** — posts and replies stay on the page until Threads accepts them, including video upload and transcoding; failures show the reason.
- **Full history** — posted items link back to Threads; replies can be reviewed, edited, rewritten by AI, or retried. Every delete asks for confirmation.
- **Multi-account** — each account runs in its own Chrome profile. Log in once and it stays logged in, with no cookie overlap.
- **Four AI sources** — Claude or ChatGPT via your existing subscription (no extra cost), or a Claude / OpenAI API key.
- **Duplicate guard** — new text is compared against recent output and rewritten if too similar; patrolled posts are never revisited.
- **Dashboard console** — dark control-panel UI with live engine status, a 14-day posting/reply chart, a processing pipeline view, and a terminal-style log. Icons and animations are pure SVG.
- **AI usage & quota** — every AI call is metered. See token usage per day and month, Claude / ChatGPT subscription 5-hour / weekly quota utilization, and API rate-limit headroom. When a subscription quota runs out, the other subscription (Claude / ChatGPT) takes over if it is signed in and hands back after the reset; otherwise AI writing and patrols pause until the reset time and then resume on their own.
- **Local-first** — accounts, posts, replies, and keys live in `data/` on your machine. Nothing goes through a third-party server, except prompts sent to the AI provider you pick.

---

## Screenshots

| | |
| --- | --- |
| <img src="docs/screenshots/autopost.png" alt="Auto-post rules"><br><sub>Auto-post rules</sub> | <img src="docs/screenshots/patrol.png" alt="Keyword patrol tasks"><br><sub>Keyword patrol tasks</sub> |
| <img src="docs/screenshots/comments.png" alt="Reply history"><br><sub>Reply history</sub> | <img src="docs/screenshots/settings.png" alt="Settings: AI source, model, usage and quota"><br><sub>Settings: AI source, model, usage and quota</sub> |

<sub>All screenshots use fictional demo data.</sub>

---

## Quick Start

1. Install Google Chrome. If Python 3.10+ is missing, `啟動.bat` installs Python 3.13 for you via winget (or install it yourself from [python.org](https://www.python.org/downloads/) with **Add Python to PATH** ticked).
2. Double-click **`啟動.bat`** (Launch). The first run installs dependencies (about 1–2 minutes), then the desktop window opens.
3. Go to **設定 (Settings)**, pick an AI source, sign in or paste a key, and press **測試 AI (Test AI)**.
4. Go to **帳號 (Accounts)** → add an account → **開啟瀏覽器登入 (Open browser to log in)** → log in to Threads in the dedicated window → **檢查登入 (Check login)**.
5. Create a rule under **自動發文 (Auto-post)** or **自動海巡 (Patrol)**, and make sure the **排程引擎 (Scheduler engine)** in the bottom-left shows **運作中 (Running)**.

Details for each step are in [Installation & Setup](#installation--setup).

---

## Requirements

| Item | Requirement |
| --- | --- |
| OS | Windows 10 / 11 (primary platform) |
| Python | 3.10 or later (developed on 3.13) |
| Browser | Google Chrome or Microsoft Edge (detected automatically) |
| AI | One of four sources, see [AI setup](#2-set-up-an-ai-source) |
| Threads UI language | **Traditional Chinese** (see [Developer Docs](#developer-docs)) |

---

## Features in Detail

Click an item to expand.

<details>
<summary><b>Overview dashboard (總覽)</b></summary>

- **Engine status** — an animated radar shows what the engine is doing right now (for example, "Patrolling · searching keyword 1 / 2 · drafted 1 / 3 replies"), which account, and for how long. When idle it shows the next job and a countdown.
- **Up next** — a timeline of the next auto-post, scheduled post, patrol run, and queued reply.
- **KPI tiles** — posts and replies today (with sparklines and a comparison to yesterday), reply queue, scheduled posts, pending review, and failures. Click a tile to jump to the matching log tab.
- **Activity chart** — daily posts and replies over 7 / 14 / 30 days; hover for exact numbers.
- **Account health table** — login state, posts and replies today, 7-day trend, queue, failures, and last activity per account.
- **Today by hour** — posts and replies sent in each hour of the day.
- **Patrol task table** — 7-day replies and trend, skip rate, queue, pending review, and last run per task.
- **Pipeline** — how many replies and posts are in each state (sent, queued, pending review, failed, skipped).
- **AI usage & quota** — see the Settings section below.
- **Run log** — a live, terminal-style feed of every background step and error (last 300 entries).
- **Onboarding checklist** — AI setup, add an account, create rules. Hidden once everything is done.
- Every other page also opens with KPI tiles (accounts, auto-post, scheduler, patrol with 7-day skip rate, post and reply logs); on the log pages the tiles double as filters. Account, patrol-task, and auto-post cards carry their own mini charts.
- The top system bar shows engine state, AI source, logged-in accounts, and a clock. The bottom-left switch pauses or resumes all automation.

</details>

<details>
<summary><b>Accounts (帳號)</b></summary>

- Add, rename, and delete accounts. Deleting asks for confirmation and also removes that account's patrol tasks, auto-post rule, and unsent scheduled posts; the browser profile is kept.
- **Open browser to log in** launches Threads in the account's dedicated Chrome profile (`data/profiles/acc_<id>`).
- **Check login** verifies the session and fetches the `@username` (needed for post links).

</details>

<details>
<summary><b>Auto-post (自動發文)</b></summary>

One rule per account:

| Setting | Description |
| --- | --- |
| Topics | One per line; the AI picks one at random each time and avoids repeating recent content |
| Community / topic tag | Optional, one per line; each post randomly picks one and selects it in the composer's **社群或主題 (Community or topic)** field. If there's no exact match, the closest suggestion is used |
| Writing style | 10 built-in presets (owner's diary, expert tips, humorous rant, checklist, storytelling…), each spelling out angle, tone, structure and don'ts. Click to insert, then edit freely — or press **Generate from topics** to have the AI write one tailored to your topics |
| Posts per day | A warning appears above 5, a strong warning above 15 |
| Posting hours | Start and end hour; times are randomized within the window |
| Length | Short, medium, or long |
| Mode | **Publish automatically**, or **hold for review** (goes to Post History → Pending review) |
| Fixed images / video | Optional, up to 5 images plus one video, attached to every post |

</details>

<details>
<summary><b>Manual scheduling (手動排程)</b></summary>

- Compose on the left with a live counter (500-character Threads limit).
- **AI 幫我寫 (Write it for me)** — enter a topic, optional style (presets available), count (1–5), and length, then pick one draft.
- **Community / topic tag** — optional, one per line; one is picked at random when the post is added (shown on the post and editable). The last list is remembered.
- Attachments: up to 10 images plus one video (mp4 / mov / webm).
- Publish now or at a specific date and time.
- **排多天 (Plan several days)** — pick a start date, number of days (up to 30), and daily times; fill in each slot's text and attachments (times editable per post), optionally let the AI fill the blank slots from a topic, then schedule them all at once. The computer and app must be running when a post is due.
- The right side lists pending, scheduled, published, and failed posts with publish-now, edit, and delete actions.

</details>

<details>
<summary><b>Post history (發文紀錄)</b></summary>

All posts from auto-posting and manual scheduling in one place, opening on **Published** by default.

- **Tabs** — published, scheduled, pending review, failed, each with a count.
- **Source filter** — all, AI auto-post, manual.
- **Post links** — after publishing, the app visits the account's profile, matches the post by its opening text, and stores the URL. Click to open it on Threads.
- **Backfill links** — older posts without a link can be matched in bulk from the Published tab.
- **Delete confirmation** — shows the start of the post first. Deleting a published post only removes the local record; it does **not** delete it from Threads.

> Link matching uses roughly the first 20 characters. Deleted posts or posts too far down the profile won't be found, and posts with identical openings may be mismatched.

</details>

<details>
<summary><b>Keyword patrol (自動海巡)</b></summary>

Each task has:

| Setting | Description |
| --- | --- |
| Keywords | Several allowed, searched in order |
| Sort | Latest or most relevant |
| Reply strategy | Tone and stance for replies; 10 built-in presets (genuine discussion, expert advice, empathy, follow-up question…), each spelling out angle, tone and don'ts; **Generate from keywords** has the AI write one tailored to your keywords; long strategies are collapsed on the task card |
| Reply length | **Short** (1 sentence, ~20 chars), **medium** (1–2 sentences, ~40 chars), **long** (2–4 sentences, 60–120 chars, shares experience or opinion), **by post** (AI picks the length to fit each post — longer for questions and recommendation requests), or **random** (short/medium/long picked per reply) |
| Fixed ending | Optional. Appended to every reply after a blank line (e.g. "More in my pinned post"); the AI won't repeat it in its own text |
| AI judgment | On (default): the AI first decides whether a post is worth replying to; off: reply to every post, ignoring skip rules in the strategy |
| Minimum likes | Posts below the threshold are skipped |
| Interval | Minutes between runs |
| Max per run | Maximum replies per run |
| Mode | **Send automatically**, or **hold for review** (goes to Reply History → Pending review) |
| Images / video | Optional, up to 5 images plus one video; uses the full reply composer to attach them |

The AI first checks who wrote the post and why against your reply strategy; posts that break the strategy or match the default skip rules (**Settings → Patrol AI default skip rules**: off-topic, business promotion, sensitive topics — viewable and editable) are skipped, and the reason is saved in the reply log. If too many posts get skipped, turn the task's **AI judgment** off to reply to every post. After you change the strategy, queued replies are re-checked before sending (ones you edited or approved are left alone). Task cards support run-now, edit, and delete (existing reply records are kept).

To try out a reply strategy first, press **測試留言 (Test replies)** on a task card or in the edit dialog. It searches and drafts exactly like a real patrol and shows what it would reply, what it would skip, and why — **but never sends anything**, queues anything, or marks posts as seen. You can tweak the strategy right there and test again (this uses AI quota).

</details>

<details>
<summary><b>Reply history (留言紀錄)</b></summary>

Opens on **Sent** by default.

| Tab | Actions |
| --- | --- |
| Pending review | Edit, AI rewrite, reject, approve, or approve all |
| Queued | Shows the next send time; edit, AI rewrite, or cancel before sending |
| Sent | Reply text, original post, and send time |
| Failed | Error reason; edit and retry |
| Skipped / cancelled | Shows why each post was skipped; force a reply on AI-skipped posts, press **查看原因 (Show reason)** on older records to re-judge, or restore cancelled ones |

</details>

<details>
<summary><b>Settings (設定)</b></summary>

The settings page opens on category buttons (AI writer, AI usage, brand persona, run & frequency, patrol skip rules); each opens just that section, with tabs on top to switch.

- **AI source & model** — switch between the four sources; the model list is detected automatically.
- **AI usage & quota** — calls and tokens today and this month, plus a 14-day daily usage bar chart. Quota information depends on the source:

  | Source | Quota shown |
  | --- | --- |
  | Claude subscription | 5-hour and weekly quota utilization with reset times, plus the API-equivalent cost this month (for reference only; the subscription isn't billed extra) |
  | ChatGPT subscription | Live 5-hour and weekly utilization with reset times, queried through the Codex CLI, plus this month's cost estimated at API list prices (for reference only; the subscription isn't billed extra) |
  | Claude / OpenAI API key | Per-minute rate-limit headroom from response headers. Prepaid balance isn't exposed to API keys; check the provider's billing page |

- **Hourly reply limit** — per account, default 6.
- **Brand persona** — positioning, tone, and taboos shared by every post and reply.
- **Patrol AI default skip rules** — one rule per line, shared by all patrol tasks; applied when a task's reply strategy doesn't say otherwise. **Restore defaults** brings back the built-in list.

</details>

---

## Installation & Setup

### 1. Install and launch

**One-click (recommended)** — double-click `啟動.bat`. It installs Python first if it's missing; the launcher then installs missing packages and runs the app with `pythonw`. The console window closes once the desktop window is up; if the app fails to start, it stays open and shows the error so you can screenshot it.

**Manual**:

```bash
pip install -r requirements.txt
python main.py
```

The server binds to a free port on `127.0.0.1` and opens a pywebview desktop window. If pywebview fails, the default browser is used instead.

### 2. Set up an AI source

| Option | Billing | Needs |
| --- | --- | --- |
| **Claude subscription** (default) | Uses your Claude Pro / Max quota, no extra cost | Claude subscription; [Claude Code](https://claude.com/claude-code) CLI is installed for you |
| **ChatGPT subscription** | Uses your ChatGPT Plus / Pro quota, no extra cost | ChatGPT subscription; Codex CLI (and Node.js if missing) is installed for you |
| **Claude API key** | Pay per use | [Anthropic API key](https://console.anthropic.com/) |
| **OpenAI API key** | Pay per use | [OpenAI API key](https://platform.openai.com/) |

- **Subscription** — press **登入 Claude** or **登入 ChatGPT** in Settings; a window opens and walks you through browser sign-in on the official page (Google or email both work; choose "Sign in with ChatGPT" for Codex). If the CLI isn't installed yet, the button reads **安裝並登入** and installs it first: Claude Code via the official `install.ps1` (no Node.js needed), Codex via npm, installing Node.js LTS with winget when missing.
- **API key** — paste the key and press Test. Keys are stored only in the local `data/threads.db`.
- Malformed AI responses are retried automatically.

### 3. Log in to Threads

1. **Accounts** → **Add account**, and give it a recognizable name.
2. Press **Open browser to log in**. A Chrome window dedicated to that account opens.
3. Log in to Threads in **that window** (an Instagram login works).
4. Back in the app, press **Check login**. "Logged in @username" means you're done.

> [!NOTE]
> Each account's session lives in its own browser profile, completely separate from your everyday Chrome. You won't need to log in again after closing it.

### 4. Create rules and start

- Regular posting → **Auto-post**
- Find posts and reply automatically → **Patrol**
- For the first run, choose **hold for review** so you can check what the AI writes before going fully automatic.

---

## Rate Limits and Account Safety

Threads detects bot-like behavior. Built-in safeguards:

| Item | Recommended | Above that |
| --- | --- | --- |
| Posts per day | ≤ 5 | Strong warning above 15 |
| Replies per hour | ≤ 6 | Strong warning above 15 |

- **Randomization** — posting times are random within the window; reply spacing is about `60 ÷ hourly limit` minutes plus jitter.
- **Human-like input** — real mouse events, character-by-character typing, and a "reading" pause before sending.
- **Run mode** — by default jobs run **sequentially**: accounts take turns and only one browser is driven at a time, which is the most stable. In **設定 → 執行與頻率 (Settings → Run & rate)** you can switch to **multiple accounts at once** and choose how many accounts may work simultaneously. It is faster, but driving several accounts from one machine at the same moment makes them easier to link. In either mode a single account only does one thing at a time.
- **Human-like typing** — a switch in **設定 → 執行與頻率 (Settings → Run & rate)**, on by default. When on, posts and replies are typed a few characters at a time with random pauses; when off, each line is pasted in at once, which is much faster. Takes effect immediately.
- **Advice** — run new accounts at a low frequency for a few days, and keep content varied.

---

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `啟動.bat` flashes and closes | Since v1.14.2 a missing Python is installed automatically. On older versions, install Python with **Add Python to PATH** ticked; also make sure the zip was extracted first |
| Console shows "主程式意外結束" (app exited unexpectedly) | Screenshot the error shown and report it; the full log is in `data/app.log` |
| "Chrome or Edge not found" | Install Google Chrome |
| Account keeps showing "not logged in" | Log in inside the window opened by **Open browser to log in**, not your normal Chrome, then press **Check login** |
| "Couldn't find the New thread button" | The page hadn't finished loading, or Threads changed its UI. Check `data/app.log` and the selectors in `app/threads_bot.py` |
| "Threads 拒絕發佈" (rejected), "發佈失敗" (publish failed), or "附件上傳失敗" (attachment upload failed) | The account may be restricted, or the connection dropped. Check the account's browser before retrying |
| "沒有在時間內完成發佈" / "沒有在時間內處理完" (timed out) | Slow network or large video. Check the account's browser to see whether it posted, to avoid duplicates |
| "附加的影片檔案不見了" (video file missing) | The video was removed from `data/uploads/`. Select it again |
| "Composer didn't close after sending" | Slow network or large attachment. Check the account's browser to see whether it posted |
| "影片沒有加進撰寫視窗" (video not added to composer) | Threads rejected the video (too long, extreme aspect ratio, or unsupported format). Try another one or convert it to mp4 |
| Published but no link | Use **Backfill links** under Post History → Published. If the username is missing, run **Check login** first |
| AI test fails | Subscription: make sure the CLI is installed and signed in. API: make sure the key is valid and funded |
| Log says the quota is used up and gives a resume time | Your subscription's 5-hour or weekly quota ran out. Nothing to do: AI writing and patrols pause until the reset and then continue; scheduled posts and queued replies still go out |
| Usage card shows no quota | Make one AI call first (press **Test AI**). For ChatGPT, make sure you're signed in and the Codex CLI is up to date |
| Replies keep failing | The post may be deleted or replies restricted, or the account is limited. Lower the hourly limit and pause for a while |
| AI keeps skipping posts | Keywords too broad or reply strategy too strict. Adjust them |
| No window appears | Check `data/app.log`, or run `python main.py` in a console to see the error |

When reporting an issue, include a screenshot and the relevant part of `data/app.log`. **Do not** share anything else from `data/`.

---

## Data and Privacy

| Path | Contents | Note |
| --- | --- | --- |
| `data/threads.db` | Accounts, posts, replies, rules, AI usage, settings (**including API keys**) | Never share |
| `data/profiles/` | Per-account browser profiles (**including Threads login cookies**) | Leaking this means leaking the accounts |
| `data/uploads/` | Uploaded images and videos | — |
| `data/app.log` | Run log | Relevant excerpts are fine to share |

- `data/` is in `.gitignore`. **Never upload it to GitHub or share it.**
- **Moving to a new PC** — copy the whole folder, including `data/`.
- **Reset** — close the app and delete `data/`; every account will need to log in again.

---

## Developer Docs

<details>
<summary>Expand developer docs (architecture, workflow, database, API, project layout)</summary>

### Architecture

```
┌──────────────────┐   HTTP (127.0.0.1)   ┌──────────────────┐   SQLite   ┌────────────┐
│ Vanilla JS SPA   │ ───────────────────► │ FastAPI          │ ─────────► │ threads.db │
│ pywebview window │ ◄─────────────────── │ app/server.py    │ ◄───────── │            │
└──────────────────┘                      └──────────────────┘            └─────▲──────┘
                                                                                │
                                          ┌──────────────────┐                  │
                                          │ Scheduler thread │ ─────────────────┘
                                          │ app/worker.py    │
                                          └───┬──────────┬───┘
                               AI posts/replies│          │ Browser automation
                                       ┌──────▼───┐ ┌────▼────────────┐  CDP (WebSocket)  ┌────────────────────┐
                                       │ app/ai.py│ │ threads_bot.py  │ ────────────────► │ Chrome             │
                                       └──────────┘ │ cdp.py          │                   │ one profile/account│
                                                    └─────────────────┘                   └────────────────────┘
```

### Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI | Vanilla HTML / CSS / JS | Single-page app, no framework or build step; icons, charts, and gauges are inline SVG |
| Desktop shell | [pywebview](https://pywebview.flowrl.com/) | Desktop window, falls back to the browser |
| Backend | Python + [FastAPI](https://fastapi.tiangolo.com/) + [uvicorn](https://www.uvicorn.org/) | REST API and static files |
| Database | SQLite | New connection per call, locked writes, thread-safe |
| Browser | Chrome DevTools Protocol + [websocket-client](https://github.com/websocket-client/websocket-client) | No Selenium / Playwright; drives Chrome via `--remote-debugging-port` |
| AI | [anthropic](https://github.com/anthropics/anthropic-sdk-python), [openai](https://github.com/openai/openai-python), Claude Code CLI, Codex CLI | Writing posts and replies, judging reply fit |

### Core modules (`app/`)

| Module | Responsibility |
| --- | --- |
| `db.py` | SQLite schema, in-place column migrations on startup, settings, logging |
| `server.py` | All REST endpoints and static file serving |
| `worker.py` | Background scheduler: auto-post, due posts, patrol, reply queue |
| `patrol_test.py` | Patrol test: searches and drafts replies, returns results only, never sends |
| `threads_bot.py` | Threads web automation: login check, search, post, reply, attachment upload and send confirmation, profile URL matching |
| `cdp.py` | Locating and launching Chrome; DevTools Protocol wrapper (navigate, eval JS, mouse/keyboard, file upload) |
| `ai.py` | Four AI sources, prompts, model detection, similarity check, usage and quota metering |

### Scheduler loop (`worker.py`)

In the default sequential mode, one long-running thread handles every account and drives one browser at a time. In parallel mode, each account gets its own thread running the steps below, and at most `max_parallel` accounts work at once. A per-account lock keeps scheduled jobs and manual actions from the web UI from driving the same browser simultaneously.

1. **Auto-post rules** — when `next_at` is reached, ask the AI for a post, queue it in `posts` (`pending` in review mode), and pick the next random time.
2. **Due posts** — publish posts whose `scheduled_at` has passed → match the post on the profile → store its `url`.
3. **Patrol tasks** — when the interval elapses → search keywords → skip posts in `seen` → AI judges and drafts → queue in `comments`.
4. **Reply queue** — send `approved` replies within the per-account hourly limit.

Items stuck in `sending` after a crash are restored to their pending state on the next start.

### AI usage metering (`ai.py`)

| Source | How usage is captured |
| --- | --- |
| Claude Code CLI | `claude -p --output-format stream-json --verbose`: the `result` event gives tokens and `total_cost_usd`; the `rate_limit_event` gives `five_hour` / `seven_day` utilization |
| Codex CLI | `codex exec --json`: the `turn.completed` event gives tokens. Equivalent cost is estimated at API list prices. Quota is queried live via `account/rateLimits/read` on `codex app-server` (cached 60 s), falling back to unexpired `rate_limits` in `~/.codex/sessions` |
| Claude API | `with_raw_response`: `usage` plus `anthropic-ratelimit-*` headers |
| OpenAI API | `with_raw_response`: `usage` plus `x-ratelimit-*` headers |

Each call is written to the `ai_usage` table; the latest quota snapshot is stored in `settings` as `ai_limits_<provider>`.

### Threads DOM map (`threads_bot.py`)

Selectors were verified on 2026-11-27 and are documented at the top of `threads_bot.py`. **When Threads changes its UI, this is the file to update.**

| Action | Selector |
| --- | --- |
| Post container | `div[data-pressable-container="true"]` containing `a[href="/@user/post/<code>"]` and `<time datetime>` |
| Search sort | `a[aria-label="最近"]` (Latest) / `a[aria-label="最相關"]` (Most relevant) |
| New post | The "新串文" or "有什麼新鮮事？" button (requires a real mouse click) → contenteditable and "發佈" button inside `div[role="dialog"]` |
| Reply box | `[contenteditable][role="textbox"]` whose `aria-placeholder` starts with "回覆" |
| Send reply | The button in the same block whose svg `<title>` is "回覆" |
| Reply with images / video | `[aria-label="展開撰寫工具"]` opens the full composer |
| Confirm sent | Watches the `/rupload_igvideo/`, `/rupload_igphoto/` and `/api/v1/media/configure_text_*` requests (202 means transcoding; the site retries by itself) |

### Database (`data/threads.db`)

| Table | Purpose | Key columns |
| --- | --- | --- |
| `accounts` | Accounts | `name`, `username`, `logged_in`, `checked_at` |
| `posts` | Posts | `text`, `images`, `scheduled_at`, `status` (`pending` / `scheduled` / `sending` / `sent` / `failed`), `source` (`manual` / `auto`), `tag`, `posted_at`, `url` |
| `autopost` | Auto-post rule (one per account) | `topics`, `tags`, `persona`, `per_day`, `start_hour`, `end_hour`, `length`, `review`, `next_at` |
| `tasks` | Patrol tasks | `keywords`, `recent`, `length` (`短` / `中` / `長` / `依內容` / `隨機`), `mode` (`auto` / `review`), `interval_min`, `max_per_run`, `min_likes`, `last_run` |
| `comments` | Replies | `post_url`, `author`, `post_text`, `draft`, `status` (`pending` / `approved` / `sending` / `sent` / `failed` / `skipped` / `rejected`), `sent_at` |
| `seen` | Patrolled posts | `(account_id, post_url)` |
| `ai_usage` | One row per AI call | `ts`, `provider`, `model`, `input_tokens`, `output_tokens`, `cost_usd`, `ok` |
| `logs` | Run log | `ts`, `level`, `msg` |
| `settings` | Key-value settings | AI source, keys, models, hourly limit, brand persona, quota snapshots |

Migrations live in `db.init()`: check with `PRAGMA table_info` and `ALTER TABLE` only when a column is missing. Follow the same pattern for new columns.

### API

The server listens on `127.0.0.1` only.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/state` | Live overview counters and engine activity |
| GET | `/api/stats?days=` | Daily posts/replies series and status totals for the dashboard |
| POST | `/api/worker/toggle` | Start or pause the scheduler |
| GET / POST | `/api/accounts` | List or add accounts |
| PUT / DELETE | `/api/accounts/{id}` | Rename or delete an account |
| POST | `/api/accounts/{id}/open` · `/close` · `/check` | Open or close the browser, check login |
| GET / POST | `/api/posts` | List or add posts |
| PUT / DELETE | `/api/posts/{id}` | Edit or delete a post |
| POST | `/api/posts/{id}/now` | Publish now (also retry / approve) |
| POST | `/api/posts/find_urls` | Backfill links for published posts |
| POST | `/api/upload` · GET `/api/file` | Upload (`?name=filename`, raw file as the request body, `Content-Type: application/octet-stream`) or read attachments |
| POST | `/api/ai/posts` | Generate posts with AI |
| POST | `/api/schedule/plan` | Generate schedule times |
| GET / PUT | `/api/autopost` · `/api/autopost/{account_id}` | Auto-post rules |
| GET / POST | `/api/tasks` | List or add patrol tasks |
| PUT / DELETE | `/api/tasks/{id}` | Edit or delete a patrol task |
| POST | `/api/tasks/{id}/run` | Run a patrol now |
| GET / POST | `/api/patrol/test` · `/api/patrol/test/stop` | Patrol test progress and results, start, stop (never sends replies) |
| GET | `/api/comments?status=` | List replies by status |
| PUT | `/api/comments/{id}` | Edit a reply |
| POST | `/api/comments/{id}/retry` · `/cancel` · `/redraft` | Approve or retry, cancel, AI rewrite |
| POST | `/api/comments/approve_all` | Approve all pending replies |
| GET / PUT | `/api/settings` | Settings |
| GET | `/api/ai/status` | CLI install and login status |
| GET | `/api/ai/usage?days=` | AI usage for the current source plus quota windows |
| POST | `/api/ai/login` · `/models` · `/test` | AI sign-in, model list, test call |
| GET | `/api/logs?after=` | Incremental run log |

### Development notes

- Changes under `web/` only need a window refresh; changes under `app/` need an app restart.
- The front end redraws lists every few seconds but skips it while you're typing or a dialog is open.
- All browser automation lives in `threads_bot.py`; button text matching assumes the **Traditional Chinese** Threads UI.
- Every destructive action goes through `confirmDelete()`, never the native `confirm()`.

### Project layout

```
threads-auto-helper/
├── 啟動.bat              # Double-click to launch
├── launcher.py           # Installs missing packages, starts main.py without a console
├── main.py               # Entry point: init DB, start worker and API, open window
├── requirements.txt
├── app/
│   ├── db.py             # Schema, migrations, settings, logging
│   ├── server.py         # FastAPI REST API
│   ├── worker.py         # Background scheduler
│   ├── threads_bot.py    # Threads web automation
│   ├── cdp.py            # Chrome DevTools Protocol wrapper
│   └── ai.py             # AI integration and usage metering
├── web/
│   ├── index.html
│   ├── app.js            # Single-page UI (hash routing, e.g. #comments)
│   ├── app.css
│   └── logo.svg          # App logo and favicon
├── docs/screenshots/     # README screenshots (demo data)
└── data/                 # Created at runtime, not version-controlled
    ├── threads.db
    ├── app.log
    ├── profiles/         # Per-account browser profiles
    └── uploads/          # Uploaded attachments
```

</details>

---

## Versioning

The current version is defined in `app/__init__.py` and shown in the top-left of the app. See [CHANGELOG.md](CHANGELOG.md) (Traditional Chinese) for release notes.

---

## License

Released under the **MIT License**. See [LICENSE](LICENSE).

You may use, modify, redistribute, and use it commercially, provided the copyright and license notice are retained.

---

## Disclaimer

### 1. Platform terms and account risk

This tool automates the Threads website through a browser. Automated posting and replying may violate the Threads / Meta Terms of Service or Community Guidelines, which can result in reduced reach, feature restrictions, or temporary or permanent suspension. **The developer is not responsible for any account loss or dispute arising from use of this tool.**

### 2. AI-generated content

Posts and replies are generated by third-party AI services and may contain factual errors, inappropriate wording, or responses that miss the original post's context. Review mode is recommended. **You are fully responsible for everything published from your accounts.**

### 3. Prohibited use

Do not use this tool for spam, harassment, fraud, misinformation, impersonation, opinion manipulation, or any unlawful purpose.

### 4. Data security

Login cookies and API keys are stored in plain text in the local `data/` folder. You are responsible for securing your computer and that folder; any loss caused by a compromised machine or leaked folder is your own.

### 5. User responsibility

You must comply with the laws and regulations of your jurisdiction, including but not limited to personal data protection, copyright, and fair trade laws. Any legal dispute, civil liability, or criminal liability resulting from misuse or unlawful use of this tool rests solely with the user.

---

**By using this software, you acknowledge that you have read and agree to this entire disclaimer.**

<p align="right"><a href="#top">Back to top</a></p>
