"""一鍵啟動：檢查套件（缺才安裝），然後以無主控台模式開啟脆自動助手。

主程式在背景執行看不到錯誤，所以啟動後會盯一段時間：
主程式回報「已就緒」就關掉黑窗；中途結束就把錯誤印出來並停住，方便截圖。
"""
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REQ = os.path.join(HERE, "requirements.txt")
DATA = os.path.join(HERE, "data")
READY = os.path.join(DATA, "ready.flag")
LOG = os.path.join(DATA, "app.log")
WAIT = 60  # 秒


# requirements.txt 套件對應的 import 名稱
MODULES = ["fastapi", "uvicorn", "websocket", "webview", "anthropic", "openai"]


def missing_packages() -> list:
    """實際 import 一次，回傳缺少的模組（比 pip --dry-run 可靠）。"""
    code = ("import importlib.util,sys;"
            f"print(','.join(m for m in {MODULES!r} if importlib.util.find_spec(m) is None))")
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    if r.returncode != 0:
        return list(MODULES)
    return [m for m in r.stdout.strip().split(",") if m]


def install() -> bool:
    pip = [sys.executable, "-m", "pip"]
    if subprocess.run(pip + ["--version"], capture_output=True).returncode != 0:
        print("找不到 pip，嘗試安裝 pip…")
        subprocess.run([sys.executable, "-m", "ensurepip", "--upgrade"])
    r = subprocess.run(pip + ["install", "-r", REQ, "--disable-pip-version-check",
                              "--progress-bar", "on"])
    return r.returncode == 0


def read_since(offset: int, n: int = 40) -> str:
    """讀 app.log 這次啟動後新增的最後 n 行。"""
    try:
        with open(LOG, "rb") as f:
            f.seek(offset)
            text = f.read().decode("utf-8", errors="replace")
    except OSError:
        return ""
    return "\n".join(text.strip().splitlines()[-n:]) or "（沒有錯誤訊息）"


def fail(msg: str):
    print()
    print(msg)
    print()
    input("請截圖這個畫面傳給開發者。按 Enter 關閉…")


def main():
    print("脆自動助手 啟動中…")
    print(f"Python {sys.version.split()[0]}  {sys.executable}")
    missing = missing_packages()
    if missing:
        print(f"缺少套件：{', '.join(missing)}，開始安裝（約 1～2 分鐘）…")
        if not install():
            fail("套件安裝失敗。")
            return
        missing = missing_packages()
        if missing:
            fail(f"安裝後仍然找不到：{', '.join(missing)}。")
            return
        print("套件安裝完成")
    else:
        print("套件已就緒")

    os.makedirs(DATA, exist_ok=True)
    try:
        os.remove(READY)
    except OSError:
        pass
    offset = os.path.getsize(LOG) if os.path.exists(LOG) else 0

    pyw = os.path.join(os.path.dirname(sys.executable), "pythonw.exe")
    exe = pyw if os.path.exists(pyw) else sys.executable
    flags = 0x00000008 if os.name == "nt" else 0  # DETACHED_PROCESS
    print("開啟主程式…")
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUNBUFFERED="1")
    with open(LOG, "ab") as log:  # 主程式的輸出與錯誤都寫進 data/app.log
        proc = subprocess.Popen([exe, "-X", "faulthandler", os.path.join(HERE, "main.py")],
                                cwd=HERE, creationflags=flags, stdout=log, stderr=log, env=env)

    start = time.time()
    while time.time() - start < WAIT:
        if os.path.exists(READY):
            print("視窗已開啟，這個黑色視窗會自動關閉。")
            time.sleep(1)
            return
        code = proc.poll()
        if code is not None:
            fail(f"主程式意外結束（代碼 {code}）。錯誤內容：\n\n{read_since(offset)}")
            return
        time.sleep(0.5)
    fail("主程式超過 60 秒還沒開好視窗，可能卡住了。錯誤內容：\n\n"
         + read_since(offset))


if __name__ == "__main__":
    main()
