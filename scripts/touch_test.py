"""Touch playtest: drive the Piece Simulator with real touch events, like fingers on an iPad.

Usage:  npm run build  && python3 scripts/touch_test.py            (the built app, own vite preview on :4181)
        npm run player && python3 scripts/touch_test.py --player   (the single-file player/index.html)

Uses a touch-enabled browser context and CDP Input.dispatchTouchEvent, so every
gesture goes through the same pointer events a finger produces. Prints PASS/FAIL
per check and exits non-zero if anything failed. Screenshots go to playtest/.

--player loads player/index.html the way the host does: the file is an HTML
*fragment*, wrapped here in a minimal document, with no server at all — so any
network request is a failure.
"""
import asyncio
import math
import os
import subprocess
import sys
import time

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "playtest")
PORT = int(os.environ.get("TOUCH_PORT", "4181"))
URL = f"http://localhost:{PORT}/"
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
PLAYER = os.path.join(ROOT, "player", "index.html")
WRAP_HEAD = ('<!doctype html><html><head><meta charset=utf8><meta name=viewport '
             'content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>')
WRAP_TAIL = "</body></html>"
BIG = {"width": 1180, "height": 820}
SMALL = {"width": 400, "height": 800}

PIECES = "window.__world.input.pieces.map(p => ({g: p.glyphId, x: p.x, y: p.y, o: p.orientation}))"
CRITTER = ("(() => { const t = window.__world.withTag('hidden').find(t => !t.tags.has('shy') && !t.data.found);"
           " return [Math.max(130, t.x - 220), t.y]; })()")


class Fingers:
    """Several simultaneous touch points, sent as CDP touch events."""

    def __init__(self, cdp, pg):
        self.cdp, self.pg, self.pts = cdp, pg, {}

    async def _send(self, kind):
        pts = [{"x": round(x, 2), "y": round(y, 2), "id": i, "radiusX": 8, "radiusY": 8, "force": 1}
               for i, (x, y) in self.pts.items()]
        await self.cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": pts})

    async def down(self, i, x, y):
        self.pts[i] = (x, y)
        await self._send("touchStart")

    async def move(self, i, x, y):
        self.pts[i] = (x, y)
        await self._send("touchMove")

    async def up(self, i):
        del self.pts[i]
        await self._send("touchEnd")

    async def tap(self, x, y, ms=60, i=9):
        await self.down(i, x, y)
        await self.pg.wait_for_timeout(ms)
        await self.up(i)

    async def slide(self, i, x, y, steps=10, ms=30):
        x0, y0 = self.pts[i]
        for k in range(1, steps + 1):
            await self.move(i, x0 + (x - x0) * k / steps, y0 + (y - y0) * k / steps)
            await self.pg.wait_for_timeout(ms)


class Run:
    def __init__(self, pg, cdp, label):
        self.pg, self.f, self.label = pg, Fingers(cdp, pg), label
        self.failed = 0
        self.errors, self.requests = [], []
        pg.on("pageerror", lambda e: self.errors.append(str(e)))
        pg.on("request", lambda r: self.requests.append(r.url))

    def report(self, name, ok, detail=""):
        self.failed += 0 if ok else 1
        print(("PASS " if ok else "FAIL ") + f"[{self.label}] {name}" + (f" — {detail}" if detail and not ok else ""))
        return ok

    async def check(self, name, fn):
        try:
            detail = await fn()
            return self.report(name, detail is None, detail or "")
        except Exception as e:  # a crashed check is a failed check
            return self.report(name, False, f"{type(e).__name__}: {e}")

    # ---- helpers ------------------------------------------------------------
    async def js(self, expr, arg=None):
        return await self.pg.evaluate(expr, arg) if arg is not None else await self.pg.evaluate(expr)

    async def client(self, x, y):
        c = await self.js("([x, y]) => window.__space.toClient(x, y)", [x, y])
        return c["x"], c["y"]

    async def piece(self, glyph):
        for p in await self.js(PIECES):
            if p["g"] == glyph:
                return p
        return None

    async def chip_xy(self, glyph):
        box = await self.pg.locator(".sim-chip").nth(glyph - 1).bounding_box()
        return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

    async def tap_chip(self, glyph):
        await self.f.tap(*await self.chip_xy(glyph))
        await self.pg.wait_for_timeout(120)

    async def dom_tap(self, selector):
        box = await self.pg.locator(selector).first.bounding_box()
        await self.f.tap(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        await self.pg.wait_for_timeout(150)

    async def clear(self):
        await self.dom_tap(".sim-menu-btn")
        await self.dom_tap(".sim-panel-row:has-text('Clear table')")

    async def twist(self, glyph, degrees, radius=150, start_deg=180.0, hold_extra=None):
        """Finger 1 holds the piece; finger 2 circles its centre by `degrees`."""
        p = await self.piece(glyph)
        await self.f.down(1, *await self.client(p["x"], p["y"]))
        await self.pg.wait_for_timeout(80)
        a = math.radians(start_deg)
        await self.f.down(2, *await self.client(p["x"] + radius * math.cos(a), p["y"] + radius * math.sin(a)))
        await self.pg.wait_for_timeout(60)
        steps = max(1, int(abs(degrees) / 9))
        for k in range(1, steps + 1):
            a = math.radians(start_deg + degrees * k / steps)
            await self.f.move(2, *await self.client(p["x"] + radius * math.cos(a), p["y"] + radius * math.sin(a)))
            await self.pg.wait_for_timeout(35)
        if hold_extra:
            await hold_extra()
        await self.f.up(2)
        await self.f.up(1)
        await self.pg.wait_for_timeout(120)

    async def goto_game(self, game_id):
        if self.label.startswith("player"):
            await self.js("id => { location.hash = id; }", game_id)
        else:
            await self.pg.goto(URL + "#" + game_id)
        await self.pg.wait_for_timeout(400)

    # ---- checks -------------------------------------------------------------
    async def c_loads(self):
        if self.errors:
            return "page errors: " + "; ".join(self.errors[:3])
        colours = await self.js("""() => { const c = document.getElementById('game');
            const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seen = new Set();
            for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
            return seen.size; }""")
        if colours < 8:
            return f"canvas looks blank ({colours} colours)"
        if await self.js("typeof window.__world") != "object":
            return "no window.__world"
        return None

    async def c_layout(self):
        """Overlays on screen, big enough for small fingers, not on top of each other or the board."""
        v = self.pg.viewport_size
        if await self.js("document.documentElement.scrollWidth") > v["width"]:
            return "page scrolls sideways"
        boxes = {}
        for name, sel in (("tray", ".sim-tray"), ("menu button", ".sim-menu-btn"), ("badge", ".sim-badge")):
            boxes[name] = await self.pg.locator(sel).bounding_box()
        chips = [await self.pg.locator(".sim-chip").nth(i).bounding_box() for i in range(8)]
        if len(chips) != 8:
            return "expected 8 chips"
        for i, b in enumerate(chips):
            boxes[f"chip {i + 1}"] = b
            if b["width"] < 48 or b["height"] < 48:
                return f"chip {i + 1} is {b['width']}x{b['height']} (< 48px)"
        if boxes["menu button"]["width"] < 48 or boxes["menu button"]["height"] < 48:
            return "menu button smaller than 48px"
        for name, b in boxes.items():
            if b is None:
                return f"{name} is not visible"
            if b["x"] < 0 or b["y"] < 0 or b["x"] + b["width"] > v["width"] + 0.5 or b["y"] + b["height"] > v["height"] + 0.5:
                return f"{name} is off-screen: {b}"

        def overlap(a, b):
            return a["x"] < b["x"] + b["width"] and b["x"] < a["x"] + a["width"] and a["y"] < b["y"] + b["height"] and b["y"] < a["y"] + a["height"]

        for a, b in (("tray", "badge"), ("tray", "menu button"), ("badge", "menu button")):
            if overlap(boxes[a], boxes[b]):
                return f"{a} overlaps {b}"
        help_box = await self.pg.locator(".sim-help").bounding_box()
        if help_box is not None and await self.js("matchMedia('(pointer: coarse)').matches"):
            return "keyboard help is showing on a touch device"
        # the board itself must sit clear of the tray
        _, board_bottom = await self.client(0, 1080)
        if board_bottom > boxes["tray"]["y"] + 0.5:
            return f"the board (bottom {board_bottom:.0f}) runs under the tray (top {boxes['tray']['y']:.0f})"
        # overlays must not swallow touches outside their own boxes
        cx, cy = await self.client(960, 540)
        hit = await self.js("([x, y]) => document.elementFromPoint(x, y)?.id", [cx, cy])
        if hit != "game":
            return f"something covers the middle of the table: {hit!r}"
        return None

    async def c_chip_adds(self):
        await self.tap_chip(1)
        p = await self.piece(1)
        if not p:
            return "piece 1 is not on the table after tapping its chip"
        if not (84 <= p["x"] <= 1836 and 84 <= p["y"] <= 996):
            return f"piece 1 landed off the table: {p}"
        if not await self.js("document.querySelectorAll('.sim-chip')[0].classList.contains('is-on')"):
            return "chip 1 is not lit"
        return None

    async def c_drag(self):
        p = await self.piece(1)
        tx, ty = p["x"] + 320, p["y"] - 260
        await self.f.down(1, *await self.client(p["x"], p["y"]))
        await self.pg.wait_for_timeout(60)
        await self.f.slide(1, *await self.client(tx, ty))
        await self.f.up(1)
        await self.pg.wait_for_timeout(120)
        q = await self.piece(1)
        if not q:
            return "piece 1 vanished during the drag"
        if math.hypot(q["x"] - tx, q["y"] - ty) > 6:
            return f"expected piece 1 near ({tx:.0f},{ty:.0f}), got ({q['x']:.0f},{q['y']:.0f})"
        return None

    async def c_twist(self):
        before = await self.piece(1)
        await self.twist(1, 90)
        after = await self.piece(1)
        turned = ((after["o"] - before["o"] + 540) % 360) - 180
        if abs(turned - 90) > 8:
            return f"twisted 90°, piece turned {turned:.1f}°"
        if math.hypot(after["x"] - before["x"], after["y"] - before["y"]) > 6:
            return "the piece slid while being twisted"
        await self.twist(1, -45)
        again = await self.piece(1)
        back = ((again["o"] - after["o"] + 540) % 360) - 180
        if abs(back + 45) > 8:
            return f"twisted -45°, piece turned {back:.1f}°"
        return None

    async def c_fingers(self):
        await self.f.down(5, *await self.client(300, 300))
        await self.f.down(6, *await self.client(1500, 300))
        await self.pg.wait_for_timeout(120)
        n = await self.js("window.__world.input.fingers.length")
        await self.f.up(5)
        await self.f.up(6)
        await self.pg.wait_for_timeout(120)
        left = await self.js("window.__world.input.fingers.length")
        if n != 2:
            return f"two fingers on the table gave {n} finger contacts"
        if left != 0:
            return f"{left} finger contacts left after lifting"
        return None

    async def c_chip_lifts(self):
        await self.tap_chip(1)
        if await self.piece(1):
            return "piece 1 is still on the table after tapping its chip again"
        if await self.js("document.querySelectorAll('.sim-chip')[0].classList.contains('is-on')"):
            return "chip 1 is still lit"
        return None

    async def c_drag_to_tray(self):
        await self.tap_chip(3)
        p = await self.piece(3)
        if not p:
            return "piece 3 not placed"
        await self.f.down(1, *await self.client(p["x"], p["y"]))
        await self.pg.wait_for_timeout(60)
        await self.f.slide(1, *await self.chip_xy(5), steps=8)
        hot = await self.js("document.querySelector('.sim-tray').classList.contains('is-hot')")
        await self.f.up(1)
        await self.pg.wait_for_timeout(120)
        if not hot:
            return "the tray did not light up under the dragged piece"
        if await self.piece(3):
            return "piece 3 is still on the table after being dropped on the tray"
        return None

    async def c_menu_switch(self):
        await self.dom_tap(".sim-menu-btn")
        if not await self.pg.locator(".sim-panel").is_visible():
            return "menu panel did not open"
        titles = await self.pg.locator(".sim-panel-game").all_inner_texts()
        if "Fizzwick's Lab" not in titles or len(titles) < 5:
            return f"menu games: {titles}"
        box = await self.pg.locator(".sim-panel").bounding_box()
        v = self.pg.viewport_size
        if box["x"] < 0 or box["x"] + box["width"] > v["width"] or box["y"] + box["height"] > v["height"]:
            return f"menu panel is off-screen: {box}"
        await self.pg.screenshot(path=os.path.join(OUT, f"{self.label}-menu.png"))
        await self.dom_tap(".sim-panel-game:has-text('Peek Park')")
        await self.pg.wait_for_timeout(300)
        got = await self.js("window.__world.recipe.id")
        if got != "peek-park":
            return f"picked Peek Park, game is {got}"
        if await self.pg.locator(".sim-panel").is_visible():
            return "menu stayed open after picking a game"
        if "peek-park" not in await self.js("location.hash"):
            return "hash was not set by the menu"
        return None

    async def c_fizz(self):
        await self.goto_game("fizz-lab")
        if await self.js("window.__world.recipe.id") != "fizz-lab":
            return "#fizz-lab did not load Fizz Lab"
        await self.clear()
        await self.tap_chip(1)
        await self.tap_chip(2)
        a, b = await self.piece(1), await self.piece(2)
        if not a or not b:
            return "beakers 1 and 2 not on the table"
        if math.hypot(a["x"] - b["x"], a["y"] - b["y"]) > 260:
            return "tray pieces 1 and 2 did not land near each other"
        if await self.js("window.__world.teamScore") != 0:
            return "score before any pour is not 0"
        # second finger on the far side from beaker 2 (a finger *on* beaker 2 would drag it)
        await self.twist(1, 130, start_deg=180.0)
        await self.pg.wait_for_timeout(400)
        score = await self.js("window.__world.teamScore")
        await self.pg.screenshot(path=os.path.join(OUT, f"{self.label}-fizz.png"))
        if score < 1:
            return f"two-finger twist poured nothing (teamScore {score})"
        return None

    async def c_fairy(self):
        """Fairy Garden by touch alone: plant with one finger, pour with a two-finger twist, welcome with a tap."""
        await self.goto_game("fairy-garden")
        if await self.js("window.__world.recipe.id") != "fairy-garden":
            return "#fairy-garden did not load Fairy Garden"
        await self.clear()
        await self.pg.wait_for_timeout(1500)
        bed = "window.__fairy.state.beds.find(b => b.id === 'S3')"
        # one finger carries a Tootlebell seed from the dish to the bed nearest the tray
        await self.f.down(3, *await self.client(66, 435))
        await self.pg.wait_for_timeout(80)
        await self.f.slide(3, *await self.client(380, 750), steps=12)
        await self.f.up(3)
        await self.pg.wait_for_timeout(200)
        if await self.js(bed + ".seed") != "tootlebell":
            return "a one-finger drag from the seed dish did not plant the seed"
        await self.tap_chip(1)
        can = await self.piece(1)
        if not can or math.hypot(can["x"] - 380, can["y"] - 750) > 300:
            return "Can A from the tray did not land beside the bed"
        await self.twist(1, 150, start_deg=180.0)
        await self.pg.wait_for_timeout(600)
        if not await self.js(bed + ".bloomed"):
            return f"a two-finger twist of 150 degrees should pour three drops and bloom it (water {await self.js(bed + '.water')})"
        # no lantern on the table: tap beside the rustling bloom, then carry the sprite to the book
        await self.f.tap(*await self.client(380 + 130, 750 - 60))
        await self.pg.wait_for_timeout(1400)
        loose = await self.js("window.__fairy.state.loose.map(l => [l.x, l.y])")
        if len(loose) != 1:
            return "tapping beside the rustling bloom did not call the sprite out"
        await self.f.down(4, *await self.client(*loose[0]))
        await self.pg.wait_for_timeout(80)
        await self.f.slide(4, *await self.client(800, 1000), steps=12)
        await self.f.up(4)
        await self.pg.wait_for_timeout(900)
        await self.pg.screenshot(path=os.path.join(OUT, f"{self.label}-fairy.png"))
        if await self.js("window.__world.teamScore") != 1:
            return "dragging the sprite to the Fairy Book did not welcome it"
        return None

    async def c_camera(self):
        await self.goto_game("night-lights-camera")
        if await self.js("window.__world.recipe.id") != "night-lights-camera":
            return "#night-lights-camera did not load"
        await self.clear()
        await self.dom_tap(".sim-menu-btn")
        if not await self.js("window.__features.customPieces"):
            await self.dom_tap(".sim-panel-toggle")
        await self.dom_tap(".sim-menu-btn")
        if not await self.js("window.__features.customPieces"):
            return "the menu toggle did not turn custom pieces ON"
        try:
            await self.tap_chip(1)
            p = await self.piece(1)
            tx, ty = await self.js(CRITTER)
            await self.f.down(1, *await self.client(p["x"], p["y"]))
            await self.pg.wait_for_timeout(60)
            await self.f.slide(1, *await self.client(tx, ty), steps=10, ms=30)
            await self.f.up(1)
            await self.pg.wait_for_timeout(1100)
            if await self.js("window.__world.withTag('hidden').filter(t => t.data.spotted).length") < 1:
                return "the lantern did not spot the critter"
            if await self.js("window.__world.teamScore") != 0:
                return "spotting alone scored (dragging must not count as a click)"
            p = await self.piece(1)
            await self.f.tap(*await self.client(p["x"], p["y"]), ms=70)
            await self.pg.wait_for_timeout(600)
            score = await self.js("window.__world.teamScore")
            await self.pg.screenshot(path=os.path.join(OUT, f"{self.label}-camera.png"))
            if score < 1:
                return f"a short tap on the lantern did not click (teamScore {score})"
            q = await self.piece(1)
            if not q or math.hypot(q["x"] - p["x"], q["y"] - p["y"]) > 1:
                return "the tap moved or lifted the lantern"
            return None
        finally:
            await self.dom_tap(".sim-menu-btn")
            if await self.js("window.__features.customPieces"):
                await self.dom_tap(".sim-panel-toggle")
            await self.dom_tap(".sim-menu-btn")

    async def c_quiet(self):
        if self.errors:
            return "page errors: " + "; ".join(self.errors[:3])
        if self.label.startswith("player"):
            net = [u for u in self.requests if not u.startswith(("about:", "data:", "blob:"))]
            if net:
                return "network requests: " + ", ".join(net[:3])
        return None


async def open_page(browser, viewport, label, player):
    ctx = await browser.new_context(viewport=viewport, has_touch=True)
    pg = await ctx.new_page()
    cdp = await ctx.new_cdp_session(pg)
    run = Run(pg, cdp, label)
    if player:
        await pg.set_content(WRAP_HEAD + open(PLAYER, encoding="utf8").read() + WRAP_TAIL)
    else:
        await pg.goto(URL)
    await pg.wait_for_timeout(500)
    return ctx, run


async def full(browser, player):
    """Every check, at iPad size."""
    label = ("player" if player else "touch") + "-1180x820"
    ctx, r = await open_page(browser, BIG, label, player)
    await r.check("loads: no page errors, canvas is drawn", r.c_loads)
    await r.check("overlays are on-screen, 48px+, clear of each other and the board", r.c_layout)
    await r.pg.screenshot(path=os.path.join(OUT, f"{label}.png"))
    if await r.check("tray chip puts piece 1 on the table", r.c_chip_adds):
        await r.check("one-finger drag moves the piece", r.c_drag)
        await r.check("two-finger twist turns the piece by the twist angle", r.c_twist)
        await r.pg.screenshot(path=os.path.join(OUT, f"{label}-piece.png"))
        await r.check("tapping the chip again lifts the piece", r.c_chip_lifts)
    await r.check("fingers on the empty table are finger contacts (two at once)", r.c_fingers)
    await r.check("dragging a piece onto the tray lifts it", r.c_drag_to_tray)
    await r.check("menu lists the games and switches game", r.c_menu_switch)
    await r.check("#fizz-lab: two beakers + a two-finger twist make a reaction", r.c_fizz)
    await r.check("#fairy-garden: plant with a finger, pour with a two-finger twist, tap and carry the sprite to the book", r.c_fairy)
    await r.check("#night-lights-camera, custom pieces ON: a short tap on the lantern clicks", r.c_camera)
    await r.check("no page errors" + (" and no network requests" if player else ""), r.c_quiet)
    await ctx.close()
    return r.failed


async def small(browser, player):
    """Phone-width smoke test: it loads, nothing is clipped, the tray still works."""
    label = ("player" if player else "touch") + "-400x800"
    ctx, r = await open_page(browser, SMALL, label, player)
    await r.check("loads: no page errors, canvas is drawn", r.c_loads)
    await r.check("overlays are on-screen, 48px+, clear of each other and the board", r.c_layout)
    if await r.check("tray chip puts piece 1 on the table", r.c_chip_adds):
        await r.check("one-finger drag moves the piece", r.c_drag)
    await r.pg.screenshot(path=os.path.join(OUT, f"{label}.png"))
    await r.check("menu lists the games and switches game", r.c_menu_switch)
    await r.goto_game("fizz-lab")
    await r.check("#fizz-lab loads Fizz Lab",
                  lambda: _expect(r, "window.__world.recipe.id", "fizz-lab"))
    await r.check("no page errors" + (" and no network requests" if player else ""), r.c_quiet)
    await ctx.close()
    return r.failed


async def _expect(r, expr, want):
    got = await r.js(expr)
    return None if got == want else f"{expr} is {got!r}, expected {want!r}"


def check_fragment():
    """The player file must be a self-contained fragment in the shape the host expects."""
    problems = []
    if not os.path.exists(PLAYER):
        return ["player/index.html does not exist — run `npm run player`"]
    html = open(PLAYER, encoding="utf8").read()
    low = html.lower()
    if not html.startswith("<title>Board Lab Player</title>"):
        problems.append("must start with <title>Board Lab Player</title>")
    rest = html[len("<title>Board Lab Player</title>"):].lstrip()
    if not rest.startswith('<meta name="claude:viewport-fit-sides" content="cover">'):
        problems.append("the viewport-fit-sides meta must come right after the title")
    elif not rest[len('<meta name="claude:viewport-fit-sides" content="cover">'):].lstrip().startswith("<style>"):
        problems.append("a <style> block must follow the meta")
    for tag in ("<!doctype", "<html", "<head", "<body", "</html", "</head", "</body"):
        if tag in low:
            problems.append(f"contains {tag}> — it must be a fragment")
    if low.count("<script") != 1 or '<script type="module">' not in html:
        problems.append('must contain exactly one inline <script type="module">')
    if low.count("</script") != 1:
        problems.append("stray </script inside the bundle (not escaped)")
    if " src=" in low.split("<script", 1)[0] or "<link" in low:
        problems.append("references an external file")
    if "100vh" in html.split("</style>", 1)[0]:
        problems.append("uses 100vh")
    return problems


async def main(player):
    os.makedirs(OUT, exist_ok=True)
    failed = 0
    server = None
    if player:
        problems = check_fragment()
        print(("PASS " if not problems else "FAIL ") + "[player] file is a self-contained HTML fragment in the host's shape")
        for p in problems:
            print("   - " + p)
        failed += len(problems)
        if not os.path.exists(PLAYER):
            return 1
    else:
        server = subprocess.Popen(["npx", "vite", "preview", "--port", str(PORT), "--strictPort"], cwd=ROOT,
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(2.5)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(**({"executable_path": CHROME} if CHROME else {}))
            failed += await full(b, player)
            failed += await small(b, player)
            await b.close()
    finally:
        if server:
            server.terminate()
    print(f"\n{'ALL PASSED' if not failed else str(failed) + ' FAILED'} ({'player/index.html' if player else 'built app'})")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main("--player" in sys.argv[1:])))
