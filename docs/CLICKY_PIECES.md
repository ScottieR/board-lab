# Clicky pieces

How a 3D-printed piece can give Board a **click** — and how games use clicks today, before we can print and
test our own mechanical pieces. Status: **designed, untested on hardware.** The feature is OFF by default
(`features.customPieces`); every game works without it.

## What Board can sense (the constraint)

Board reports, per piece: identity (glyph), position, rotation (~1°), whether a hand is touching it, and when
it's placed or lifted. There is no "button" signal, so a click has to change one of those. Board only
recognizes official glyphs, so every clicky piece is built **around an official piece or Board Base** whose
underside stays bare on the glass (see `docs/research/PIECES_AND_CONTROLS.md`).

## The four mechanisms

| # | Mechanism | What Board sees | Click feel | Best for | Risk | Status |
|---|---|---|---|---|---|---|
| 1 | **Touch switch** — a keyboard switch closes a copper path from the grip to the piece | "hand touching" on only while pressed | real keyboard-switch click | clicks, double-clicks, long press, rapid tapping | how fast "touching" flips on/off; shell must insulate the grip | **Test print ready**: `pieces/clicky/button.mjs` |
| 2 | **Detent collar / ratchet** — a clicky ring that turns the piece in fixed steps | rotation, in steps | detent clicks every 45° | counting, cranks, dials, combination locks | none known (rotation is Board's most precise signal) | Collar ready: `detentCollar()` in the kit; **works without custom pieces** |
| 3 | **Press-to-drop plunger** — pressing lowers the base onto the glass, a spring lifts it | "placed" / "lifted" | a satisfying *thunk* | slow, deliberate actions (stamp, ring a bell) | Board may take a moment to re-recognize the piece | Spec only |
| 4 | **Nib poke** — pressing pushes a conductive nib onto the glass beside the base | a touch right next to the piece | soft click | a cheap button on a piece that already uses mechanism 1 for something else | Board might filter it as a palm or stray contact | Spec only |

### 1. Touch switch (our first test) — uses the clicky keyboard switches we already have

```
 keycap ─┐
 MX switch (2 metal pins) ── pin A ── copper ring in the grip groove  (your fingers always touch this)
                          └─ pin B ── copper strip down the socket channel ── Board Base body
 printed shell (PLA) insulates the hand everywhere else
```
- Holding the grip: Board sees **no** hand. Pressing the key: the circuit closes, Board sees a hand →
  the input layer reports `presses` → `clicks` (or `holds` after 0.45 s).
- The switches **must have two metal pins** underneath. Click-only fidget toys give the sound but can't close
  the circuit.
- Print notes, fit and wiring are in the piece file's `notes` and print with `npm run pieces`.

### 2. Detent collar
Already in the kit (`detentCollar`, 8 clicks per turn). The input layer turns rotation into `ticks`
(±1 per 45°, `features.detentDeg`). This needs no custom pieces, so games can use ticks now. A one-way
ratchet variant (spring pawl) turns it into a forward-only clicker or crank: *to do*.

### 3. Press-to-drop plunger (spec)
A printed sleeve holds the Board Base 2–3 mm above the glass on a printed leaf spring (or an enclosed metal
spring). Pressing the cap lowers it until the base touches. *Measure first:* how long Board takes to report a
newly placed piece. If it's under ~150 ms it can be a button; otherwise use it only for deliberate "stamp"
actions.

### 4. Nib poke (spec)
A spring-loaded conductive nib (conductive filament or a conductive-rubber stylus tip) beside the base, wired
to the grip with copper. Pressing touches the glass and shows up as a finger touch next to the piece. That is
exactly the fallback gesture below, so no game changes are needed. *Measure first:* whether Board's palm
filtering drops it.

## How games use clicks (works today)

The input layer (`src/board/input.ts`) gives every game the same events, whatever made the click:

| event | meaning |
|---|---|
| `presses` | a button went down on a piece |
| `clicks` | a short press was released; `count` = 1, 2, 3… for single/double/triple |
| `holds` | a press passed 0.45 s (fires once, while still held): charge, aim, wind up |
| `holdEnds` | the long press was released; `seconds` = how long (slingshot power) |
| `pressing` | glyphs currently pressed (for "two kids press together") |
| `ticks` | detent steps from turning a piece |

**Custom pieces OFF (default):** a click is a **finger tap on or right next to the piece** (within 135 px,
about 1.5"). A finger held there is a long press. **ON:** clicks come from mechanism 1 (and 4). Games never
check which. The simulator shows the mode in its corner badge: **K** clicks the piece under the mouse, **P**
flips the mode. Add `?custom-pieces=1` to the URL to start with it on.

**Prototype:** *Night Lights: Camera* (`#night-lights-camera`) vs *Night Lights* (`#night-lights`). The camera
version adds a second step: the beam *spots* a critter (eyes shine), then you **click your lantern to snap its
photo** into an album that persists across rounds. Clicking an empty beam gives a funny "Too blurry!". The
e2e scenario `e2e/night-lights-camera.json` plays it both ways.

## Gameplay ideas (by what the click does)

- **Count**: dropper (1 click = 1 drop), candy press, wagon-wheel crank (ticks = miles), blood-pressure pump.
- **Capture**: camera shutter (Night Lights, Peek Park), butterfly net, "snap" a fairy for the collection.
- **Switch & trigger**: Circuit Maker switches and push-buttons, Twig & Leaf's spring-loaded "go" twig,
  lantern on/off to save battery.
- **Race & bluff**: a "Liar!" buzzer where the first click wins, and a bluffing game built on *audible* clicks.
- **Teamwork timing**: two kids press within 0.2 s to open the vault (`pressing`), Spirit Board knocks.
- **Hold vs tap**: hold to charge a slingshot, release to fire (`holdEnds.seconds`); rapid clicking winds a
  dynamo flashlight (the littlest player's favorite job).
- **Listen & feel**: safe-cracking by listening for the one detent with a different sound, or a pepper grinder.

## Rules for clicky pieces
- Springs and snap domes are fully enclosed; no small loose metal. Every part stays bigger than the
  small-parts cylinder (Ø31.7 × 57.1 mm), and the build script checks this.
- Buttons at least 14 mm across (keycap size) for 5-year-old thumbs.
- The game plays a click sound on every press, so feedback is instant even before the screen responds.
- Never make a click the *only* way to do something important; the fallback tap must always work.

## Day-one hardware tests (add to the 13 in the research report)
1. Mechanism 1: grip held → no "touching"; key pressed → "touching". Measure on→off latency and whether
   fast double-clicks (≤ 0.35 s apart) register as two.
2. Mechanism 3: time from base touching glass to `placed` (needs ≤ ~150 ms to be a button).
3. Mechanism 4: does a nib beside the base appear as a finger, a Blob, or nothing?
4. Does copper tape down the socket channel reliably reach the Board Base's conductive body?
