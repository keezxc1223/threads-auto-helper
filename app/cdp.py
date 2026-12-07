"""直接用 Chrome DevTools Protocol 操作本機 Chrome（不需 Playwright / chromedriver）。

每個帳號一個獨立的 Chrome 設定檔（data/profiles/acc_<id>）與獨立除錯埠，
登入一次後 cookie 會保留在該設定檔裡。
"""
import json
import os
import random
import subprocess
import threading
import time
import urllib.request

import websocket

from . import db

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]


class CDPError(Exception):
    pass


# 背景執行時視窗擺放的位置（螢幕外；不用 -32000，那是 Windows 縮小視窗的座標）
OFFSCREEN = (-20000, -20000)


def _chrome_windows(pid: int, iconic_only: bool = False) -> list:
    """該 Chrome 行程看得到的頂層視窗 hwnd（僅 Windows）。"""
    if os.name != "nt":
        return []
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.windll.user32
    found = []

    @ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    def each(hwnd, _):
        owner = wintypes.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(owner))
        if owner.value == pid and user32.IsWindowVisible(hwnd) and (user32.IsIconic(hwnd) or not iconic_only):
            found.append(hwnd)
        return True

    user32.EnumWindows(each, 0)
    return found


def _restore_offscreen_win32(pid: int) -> bool:
    """把該 Chrome 行程縮小中的視窗還原到螢幕外，且不取得焦點（CDP 還原會搶走使用者的鍵盤焦點）。"""
    found = _chrome_windows(pid, iconic_only=True)
    if not found:
        return False
    import ctypes
    from ctypes import wintypes

    class WINDOWPLACEMENT(ctypes.Structure):
        _fields_ = [("length", wintypes.UINT), ("flags", wintypes.UINT), ("showCmd", wintypes.UINT),
                    ("ptMinPosition", wintypes.POINT), ("ptMaxPosition", wintypes.POINT),
                    ("rcNormalPosition", wintypes.RECT)]

    user32 = ctypes.windll.user32
    for hwnd in found:
        wp = WINDOWPLACEMENT()
        wp.length = ctypes.sizeof(WINDOWPLACEMENT)
        if not user32.GetWindowPlacement(hwnd, ctypes.byref(wp)):
            continue
        r = wp.rcNormalPosition
        w, h = r.right - r.left, r.bottom - r.top
        wp.rcNormalPosition = wintypes.RECT(OFFSCREEN[0], OFFSCREEN[1], OFFSCREEN[0] + w, OFFSCREEN[1] + h)
        wp.showCmd = 4  # SW_SHOWNOACTIVATE
        user32.SetWindowPlacement(hwnd, ctypes.byref(wp))
    return True


def find_chrome() -> str:
    for p in CHROME_CANDIDATES:
        if os.path.exists(p):
            return p
    raise CDPError("找不到 Chrome 或 Edge，請先安裝 Google Chrome")


def port_for(account_id: int) -> int:
    return 9300 + int(account_id)


def profile_for(account_id: int) -> str:
    return os.path.join(db.PROFILE_DIR, f"acc_{account_id}")


def _http_json(url: str, method: str = "GET", timeout: float = 3):
    req = urllib.request.Request(url, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


class Page:
    def __init__(self, ws_url: str):
        self.ws = websocket.create_connection(ws_url, timeout=60, suppress_origin=True)
        self._id = 0
        self._lock = threading.Lock()
        self.on_event = None  # 收到 CDP 事件時呼叫 on_event(msg)；在 send 的鎖裡面執行，不可再呼叫 send

    def close(self):
        try:
            self.ws.close()
        except Exception:
            pass

    def send(self, method: str, params: dict | None = None, timeout: float = 60):
        with self._lock:
            self._id += 1
            mid = self._id
            self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
            deadline = time.time() + timeout
            while time.time() < deadline:
                self.ws.settimeout(max(0.5, deadline - time.time()))
                try:
                    msg = json.loads(self.ws.recv())
                except websocket.WebSocketTimeoutException:
                    break
                if msg.get("id") == mid:
                    if "error" in msg:
                        raise CDPError(f"{method}: {msg['error'].get('message')}")
                    return msg.get("result", {})
                if self.on_event and "method" in msg:
                    self.on_event(msg)
            raise CDPError(f"{method} 逾時")

    def eval(self, expr: str, timeout: float = 60):
        r = self.send("Runtime.evaluate", {
            "expression": expr, "returnByValue": True, "awaitPromise": True,
            "userGesture": True,
        }, timeout=timeout)
        if "exceptionDetails" in r:
            d = r["exceptionDetails"]
            text = d.get("exception", {}).get("description") or d.get("text")
            raise CDPError(f"頁面腳本錯誤：{text}")
        return r.get("result", {}).get("value")

    def _post(self, method: str, params: dict | None = None):
        """送出指令但不等回應（Page.navigate 遇到「要離開網站嗎？」會卡住不回）。"""
        with self._lock:
            self._id += 1
            self.ws.send(json.dumps({"id": self._id, "method": method, "params": params or {}}))

    def dismiss_dialog(self) -> bool:
        """有「要離開網站嗎？」或其他對話框就直接按確定／離開。沒有對話框回傳 False。"""
        try:
            self.send("Page.handleJavaScriptDialog", {"accept": True}, timeout=5)
            return True
        except CDPError:
            return False

    def navigate(self, url: str, settle: float = 2.5):
        self.send("Page.enable")
        self.dismiss_dialog()  # 先清掉之前殘留的對話框
        try:
            self.eval("window.onbeforeunload = null; true", timeout=5)
        except CDPError:
            pass
        self._post("Page.navigate", {"url": url})
        for _ in range(8):  # 跳出「要離開網站嗎？」就按離開
            time.sleep(0.5)
            if self.dismiss_dialog():
                break
        deadline = time.time() + 40
        time.sleep(1)
        while time.time() < deadline:
            try:
                if self.eval("document.readyState") == "complete":
                    break
            except CDPError:
                pass
            time.sleep(0.5)
        time.sleep(settle)

    def wait_for(self, js_condition: str, timeout: float = 15, interval: float = 0.5):
        deadline = time.time() + timeout
        while time.time() < deadline:
            try:
                if self.eval(f"!!({js_condition})"):
                    return True
            except CDPError:
                pass
            time.sleep(interval)
        return False

    def rect_of(self, js_element: str):
        """js_element: 一段回傳 Element 的 JS 運算式。捲到可見後回傳中心座標。"""
        return self.eval(f"""(() => {{
            const el = {js_element};
            if (!el) return null;
            el.scrollIntoView({{block: 'center', inline: 'center'}});
            const r = el.getBoundingClientRect();
            return {{x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height}};
        }})()""")

    def click_at(self, x: float, y: float):
        x += random.uniform(-2, 2)
        y += random.uniform(-2, 2)
        self.send("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x, "y": y})
        time.sleep(random.uniform(0.05, 0.15))
        self.send("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x, "y": y,
                                               "button": "left", "clickCount": 1})
        time.sleep(random.uniform(0.04, 0.12))
        self.send("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x, "y": y,
                                               "button": "left", "clickCount": 1})

    def click(self, js_element: str, wait: float = 3, js_fallback: bool = False) -> bool:
        """真實滑鼠點擊元素中心。元素存在但大小為 0 時（視窗縮小、頁面隱藏時動畫不會跑，
        剛出現的按鈕可能一直是 0×0）最多等 wait 秒；js_fallback=True 時仍是 0 就改在頁面內觸發點擊。"""
        r = self.rect_of(js_element)
        deadline = time.time() + wait
        while r and r["w"] == 0 and time.time() < deadline:
            time.sleep(0.5)
            r = self.rect_of(js_element)
        if not r:
            return False
        if r["w"] == 0:
            return js_fallback and bool(self.eval(f"""(() => {{
                const el = {js_element};
                if (!el) return false;
                const o = {{bubbles: true, cancelable: true, view: window, button: 0}};
                for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup'])
                    el.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, o));
                el.click();
                return true;
            }})()"""))
        time.sleep(0.3)
        r = self.rect_of(js_element) or r
        self.click_at(r["x"], r["y"])
        return True

    def press_enter(self):
        base = {"key": "Enter", "code": "Enter", "windowsVirtualKeyCode": 13,
                "nativeVirtualKeyCode": 13}
        self.send("Input.dispatchKeyEvent", {"type": "keyDown", "text": "\r", **base})
        self.send("Input.dispatchKeyEvent", {"type": "keyUp", **base})

    def press_escape(self):
        base = {"key": "Escape", "code": "Escape", "windowsVirtualKeyCode": 27,
                "nativeVirtualKeyCode": 27}
        self.send("Input.dispatchKeyEvent", {"type": "keyDown", **base})
        self.send("Input.dispatchKeyEvent", {"type": "keyUp", **base})

    def press_shift_enter(self):
        base = {"key": "Enter", "code": "Enter", "windowsVirtualKeyCode": 13,
                "nativeVirtualKeyCode": 13, "modifiers": 8}
        self.send("Input.dispatchKeyEvent", {"type": "keyDown", "text": "\r", **base})
        self.send("Input.dispatchKeyEvent", {"type": "keyUp", **base})

    def type_text(self, text: str, soft_newline: bool = False):
        """輸入文字。設定「模擬人打字」開著時分段輸入、隨機停頓；關掉時每一行整段直接貼上。
        換行預設按 Enter；soft_newline=True 改按 Shift+Enter
        （Threads 貼文下方的快速回覆框按 Enter 會直接送出，只能用 Shift+Enter 換行）。"""
        human = db.get_setting("human_typing") != "0"
        lines = text.replace("\r\n", "\n").split("\n")
        for i, line in enumerate(lines):
            if not human:
                if line:
                    self.send("Input.insertText", {"text": line})
            else:
                pos = 0
                while pos < len(line):
                    n = random.randint(4, 12)
                    self.send("Input.insertText", {"text": line[pos:pos + n]})
                    pos += n
                    time.sleep(random.uniform(0.05, 0.25))
            if i < len(lines) - 1:
                self.press_shift_enter() if soft_newline else self.press_enter()
                time.sleep(random.uniform(0.1, 0.3) if human else 0.1)

    def set_files(self, js_input: str, files: list[str]):
        r = self.send("Runtime.evaluate", {"expression": js_input, "returnByValue": False})
        obj = r.get("result", {}).get("objectId")
        if not obj:
            raise CDPError("找不到上傳欄位")
        self.send("DOM.enable")
        self.send("DOM.setFileInputFiles", {"files": files, "objectId": obj})


class Browser:
    """一個帳號對應一個 Chrome 實例。"""

    def __init__(self, account_id: int):
        self.account_id = account_id
        self.port = port_for(account_id)
        self.profile = profile_for(account_id)

    def running(self) -> bool:
        try:
            _http_json(f"http://127.0.0.1:{self.port}/json/version", timeout=1.5)
            return True
        except Exception:
            return False

    def _with_window(self, fn):
        """連到瀏覽器層級的 CDP，找出第一個分頁所在的視窗，呼叫 fn(call, window_id)。"""
        tabs = _http_json(f"http://127.0.0.1:{self.port}/json/list")
        tab = next(t for t in tabs if t.get("type") == "page" and not t.get("url", "").startswith("devtools"))
        info = _http_json(f"http://127.0.0.1:{self.port}/json/version")
        ws = websocket.create_connection(info["webSocketDebuggerUrl"], timeout=5, suppress_origin=True)
        ids = iter(range(1, 1000))

        def call(method, params=None):
            mid = next(ids)
            ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
            for _ in range(100):
                msg = json.loads(ws.recv())
                if msg.get("id") == mid:
                    if "error" in msg:
                        raise CDPError(f"{method}: {msg['error'].get('message')}")
                    return msg.get("result", {})
            raise CDPError(f"{method} 沒有回應")

        try:
            wid = call("Browser.getWindowForTarget", {"targetId": tab["id"]})["windowId"]
            return fn(call, wid, tab)
        finally:
            ws.close()

    @staticmethod
    def _pid(call) -> int:
        """Chrome 主行程的 PID。"""
        return next((p["id"] for p in call("SystemInfo.getProcessInfo").get("processInfo", [])
                     if p.get("type") == "browser"), 0)

    def keep_offscreen(self):
        """背景執行前呼叫：視窗若被縮到工作列，就不搶焦點地還原並移到螢幕外。
        縮小時 Chrome 會把頁面當成「隱藏」，動畫不跑，撰寫視窗、送出鈕都出不來；
        放在螢幕外的一般視窗則照常繪製。使用者自己把視窗拉回螢幕上看時不動它。"""
        def fn(call, wid, _tab):
            if call("Browser.getWindowBounds", {"windowId": wid})["bounds"].get("windowState") != "minimized":
                return
            if not _restore_offscreen_win32(self._pid(call)):
                call("Browser.setWindowBounds", {"windowId": wid, "bounds": {"windowState": "normal"}})
            call("Browser.setWindowBounds", {"windowId": wid, "bounds": {"left": OFFSCREEN[0], "top": OFFSCREEN[1]}})
        try:
            self._with_window(fn)
        except Exception:
            pass

    def show(self):
        """把背景執行中（螢幕外或縮小）的視窗拉回螢幕上並帶到最前面，讓使用者看或操作。"""
        def fn(call, wid, tab):
            st = call("Browser.getWindowBounds", {"windowId": wid})["bounds"].get("windowState")
            if st == "minimized":
                call("Browser.setWindowBounds", {"windowId": wid, "bounds": {"windowState": "normal"}})
                st = "normal"
            if st == "normal":
                call("Browser.setWindowBounds", {"windowId": wid, "bounds": {"left": 80, "top": 60}})
            _http_json(f"http://127.0.0.1:{self.port}/json/activate/{tab['id']}")
            if os.name == "nt":  # 使用者剛在本程式按了按鈕，本程式有權把別的視窗帶到最前面
                import ctypes
                for hwnd in _chrome_windows(self._pid(call)):
                    ctypes.windll.user32.SetForegroundWindow(hwnd)
        try:
            self._with_window(fn)
        except Exception:
            pass

    def launch(self, url: str = "https://www.threads.com/", background: bool = True):
        """background=True：背景執行用，視窗開在螢幕外、不取得焦點（不能縮到工作列，見 keep_offscreen）；
        登入時傳 False，視窗正常顯示在前面讓使用者操作，已開著的話就拉回螢幕上。"""
        if self.running():
            if not background:
                self.show()
            return
        args = [
            find_chrome(),
            f"--remote-debugging-port={self.port}",
            f"--user-data-dir={self.profile}",
            "--remote-allow-origins=*",
            "--no-first-run",
            "--no-default-browser-check",
            "--lang=zh-TW",
            "--window-size=1200,900",
            # 被其他視窗蓋住或在螢幕外時也照常執行，不被 Chrome 降速
            "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding",
            "--disable-backgrounding-occluded-windows",
        ]
        if background:
            args.append(f"--window-position={OFFSCREEN[0]},{OFFSCREEN[1]}")
        args.append(url)
        flags = 0x08000000 if os.name == "nt" else 0  # CREATE_NO_WINDOW（主控台視窗）
        si = None
        if os.name == "nt" and background:
            si = subprocess.STARTUPINFO()
            si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
            # SW_SHOWMINNOACTIVE：先縮小開啟才不會搶焦點（SW_SHOWNOACTIVATE 對 Chrome 無效），
            # 開好後再由 keep_offscreen 不取得焦點地還原到螢幕外
            si.wShowWindow = 7
        subprocess.Popen(args, creationflags=flags, startupinfo=si)
        deadline = time.time() + 20
        while time.time() < deadline:
            if self.running():
                time.sleep(1.5)
                if background:
                    self.keep_offscreen()
                return
            time.sleep(0.5)
        raise CDPError("Chrome 啟動逾時")

    def page(self) -> Page:
        self.launch()
        self.keep_offscreen()
        tabs = _http_json(f"http://127.0.0.1:{self.port}/json/list")
        pages = [t for t in tabs if t.get("type") == "page" and not t.get("url", "").startswith("devtools")]
        if not pages:
            t = _http_json(f"http://127.0.0.1:{self.port}/json/new?about:blank", method="PUT")
            pages = [t]
        tab = pages[0]
        # 不呼叫 /json/activate：那會把 Chrome 視窗拉到最上層搶走焦點
        return Page(tab["webSocketDebuggerUrl"])

    def close(self):
        if not self.running():
            return
        try:
            info = _http_json(f"http://127.0.0.1:{self.port}/json/version")
            ws = websocket.create_connection(info["webSocketDebuggerUrl"], timeout=5, suppress_origin=True)
            ws.send(json.dumps({"id": 1, "method": "Browser.close"}))
            ws.close()
        except Exception:
            pass
