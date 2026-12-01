"""End-to-end playtests: run scenario files against the real build in headless Chrome.

Usage:  npm run build && python3 scripts/e2e.py [e2e/fizz-lab.json ...]
        (no args = every e2e/*.json)

A scenario is a list of steps that drive the Piece Simulator exactly as a
player would. Positions are board pixels (1920x1080), or "js:<expr>" evaluated
in the page (e.g. to find a wanted character), returning [x, y].

  {"goto": "#fizz-lab"}                      load a game (clears the table)
  {"drop": 1, "at": [800, 520]}              put piece with glyph 1 down
  {"drag": [800, 520], "to": [900, 560]}     slide a piece (hand on it while moving)
  {"rotate": [800, 520], "steps": 6}         turn the piece under that point (15° per step; negative = back)
  {"hand": [800, 520]}                       toggle a resting hand on a piece (isTouched)
  {"lift": [800, 520]}                       pick a piece up
  {"tap": [400, 300]}                        finger tap
  {"click": [800, 520]}                      click the piece there (printed button if custom pieces are
                                             ON, finger tap beside it if OFF); "hold": ms for a long press
  {"customPieces": true}                     turn custom (printed mechanical) pieces ON/OFF
  {"wait": 500}                              let time pass (ms)
  {"expect": "<js expr>", "atLeast": 1}      also "equals", "truthy"; "why": "..." explains it
  {"screenshot": "name"}                     saved to playtest/<scenario>-<name>.png

Automatic checks on every scenario (from docs/DESIGN_CODEX.md):
  - zero page errors
  - every drop / rotate / tap / drag visibly changes the frame within ~150 ms
"""
import asyncio
import glob
import hashlib
import json
import os
import subprocess
import sys
import time

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "playtest")
PORT = int(os.environ.get("E2E_PORT", "4179"))
URL = f"http://localhost:{PORT}/"
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
FEEDBACK_ACTIONS = {"drop", "rotate", "tap", "drag", "click"}


async def frame_hash(pg):
    data = await pg.evaluate("document.getElementById('game').toDataURL('image/jpeg', 0.4)")
    return hashlib.md5(data.encode()).hexdigest()


async def point(pg, p):
    """Board px (or a js: expression giving board px) -> page px for the mouse.

    The simulator letterboxes the board above its piece tray, so board px are
    not page px even in a 1920x1080 window."""
    if isinstance(p, str) and p.startswith("js:"):
        p = await pg.evaluate(p[3:])
    c = await pg.evaluate("([x, y]) => window.__space.toClient(x, y)", [p[0], p[1]])
    return c["x"], c["y"]


async def run(pg, path):
    name = os.path.splitext(os.path.basename(path))[0]
    steps = json.load(open(path))["steps"]
    errors, failures, slow = [], [], []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    for i, st in enumerate(steps):
        kind = next(iter(st))
        before = await frame_hash(pg) if kind in FEEDBACK_ACTIONS else None
        if kind == "goto":
            await pg.keyboard.press("c")
            await pg.goto(URL + st["goto"])
            await pg.wait_for_timeout(400)
        elif kind == "drop":
            x, y = await point(pg, st["at"])
            await pg.mouse.move(x, y)
            await pg.keyboard.press(str(st["drop"]))
        elif kind == "drag":
            x, y = await point(pg, st["drag"])
            tx, ty = await point(pg, st["to"])
            await pg.mouse.move(x, y)
            await pg.mouse.down()
            await pg.mouse.move(tx, ty, steps=st.get("moves", 12))
            if not st.get("keepHolding"):
                await pg.mouse.up()
        elif kind == "rotate":
            x, y = await point(pg, st["rotate"])
            await pg.mouse.move(x, y)
            n = st.get("steps", 1)
            for _ in range(abs(n)):
                await pg.mouse.wheel(0, 100 if n > 0 else -100)
                await pg.wait_for_timeout(40)
        elif kind == "hand":
            x, y = await point(pg, st["hand"])
            await pg.mouse.move(x, y)
            await pg.keyboard.press("h")
        elif kind == "lift":
            x, y = await point(pg, st["lift"])
            await pg.mouse.click(x, y, button="right")
        elif kind == "tap":
            x, y = await point(pg, st["tap"])
            await pg.mouse.click(x, y)
        elif kind == "click":
            x, y = await point(pg, st["click"])
            await pg.mouse.move(x, y)
            await pg.keyboard.down("k")
            await pg.wait_for_timeout(st.get("hold", 90))
            await pg.keyboard.up("k")
        elif kind == "customPieces":
            on = await pg.evaluate("window.__features.customPieces")
            if bool(on) != bool(st["customPieces"]):
                await pg.keyboard.press("p")
        elif kind == "wait":
            await pg.wait_for_timeout(st["wait"])
        elif kind == "screenshot":
            await pg.screenshot(path=os.path.join(OUT, f"{name}-{st['screenshot']}.png"))
        elif kind == "expect":
            val = await pg.evaluate(st["expect"])
            ok = (val >= st["atLeast"]) if "atLeast" in st else (val == st["equals"]) if "equals" in st else bool(val)
            if not ok:
                failures.append(f"step {i}: expected {st['expect']} {'>= ' + str(st['atLeast']) if 'atLeast' in st else '== ' + json.dumps(st.get('equals', True))}, got {json.dumps(val)}" + (f" — {st['why']}" if st.get("why") else ""))
        else:
            failures.append(f"step {i}: unknown step {kind}")
        if before is not None:
            await pg.wait_for_timeout(150)
            if await frame_hash(pg) == before:
                slow.append(f"step {i} ({kind}) showed no visible response within 150 ms")
    if errors:
        failures.append("page errors: " + "; ".join(errors[:3]))
    failures += slow
    return name, failures


async def main(paths):
    os.makedirs(OUT, exist_ok=True)
    server = subprocess.Popen(["npx", "vite", "preview", "--port", str(PORT), "--strictPort"], cwd=ROOT,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(2.5)
        async with async_playwright() as p:
            b = await p.chromium.launch(**({"executable_path": CHROME} if CHROME else {}))
            total = 0
            for path in paths:
                pg = await b.new_page(viewport={"width": 1920, "height": 1080})
                await pg.goto(URL)
                await pg.wait_for_timeout(300)
                name, failures = await run(pg, path)
                await pg.close()
                total += len(failures)
                print(("PASS " if not failures else "FAIL ") + name)
                for f in failures:
                    print("   - " + f)
            await b.close()
        return 1 if total else 0
    finally:
        server.terminate()


if __name__ == "__main__":
    files = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, "e2e", "*.json")))
    sys.exit(asyncio.run(main(files)))
