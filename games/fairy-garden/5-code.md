# Fairy Garden — code (stage 5, round 1)

Built in the picked style, frame C "clay terrarium". Plays start to finish in the simulator with pieces 1–6.
Screens: `5-screens/mid-game.png` (the frame's own moment: a Hush with one can still moving), plus
`planted`, `in-the-jar`, `wish-bubble`, `collection`, `twilight`, `parade` (.jpg).

## What was built

`src/games/fairy-garden/`

| File | What it is |
|---|---|
| `index.ts` | `meta` (six roles on glyphs 1–6, style `clay-terrarium`) and `createGame(meta, …)` returning two behaviours: the garden and its view. Exposes `window.__fairy` beside `window.__world`. |
| `data.ts` | Pure data: 4 seeds, 3 potions, 6 families, all 35 creatures with the design's names, the table layout from 4-ui.md, tonight's guest list (night 1 hand-picked, later nights dealt from the night number). |
| `logic.ts` | The rules as pure functions: beds (water, bloom, brim, sulk, cups, Oops creatures, rares), the position-locked pour with relative ticks and sip-back, stillness tracking and the Hush, the day's phases and light, catch-up pace, wish bubbles, where thirst dots may sit. |
| `tuning.ts` | The six knobs from the design plus `hushSeconds`, the Hush dead-band (px and degrees) and `toyMode`. |
| `garden.ts` | The behaviour (a `VerbInstance`): input → rules → state, sound for every action, play log. |
| `render.ts` | Drawing. One background blit and a few hundred 1:1 sprite stamps per frame. |
| `art.ts` | The clay kit: lights any SVG-path shape as a lump of clay on an offscreen canvas (bevel from the upper left, thumbed noise, cast shadow), fairy-light beads, glows, the moss floor. |
| `sprites.ts` | Every drawing: floor, beds, 4 plants × 5 growth steps, 35 creatures (6 family bodies × 4 seed traits, 4 sprites, 4 Oops, 3 rares), the Fairy Book, dishes, pads, piece tokens. Shapes ported from `frames/src/c.mjs`. |
| `fairy-garden.test.ts` | 62 unit tests of the data and rules. |

Also: `e2e/fairy-garden.json` (one night for three guests, 29 assertions), a Fairy Garden check in
`scripts/touch_test.py` (plant with a finger, pour with a two-finger twist, tap and carry a sprite to the book),
registration in `src/main.ts`, the `clay-terrarium` style card in `src/engine/art/styles.ts`.

**How it plays**
- **Seeds:** finger-drag from either dish to a bed. A plant in the wrong light leans toward the light it wants
  and will not bloom; drag it to another bed (it keeps its water). Dragging a plant onto a dish clears the bed.
- **Water:** each 45° of a can is one drop. The first tick locks the bed nearest the piece; the lock holds until
  the piece slides 70 px or 2 s pass with no tick. Turning back within 1 s sips a drop back (it catches a drop
  in flight first). Each plant plays its own motif and the right count lands on the octave. One drop too many
  brims for 1 s (sip it back) and then a Puddle Frog arrives, once per plant; after that extra drops are a tantrum sound.
- **Potions:** two drops into a bloom's cup, any order: same colour twice or the blend. A third drop is a
  Kaboomlet; potion on bare soil is a Stinkweed and a Whiffle; a plant left sulking with a full drink gets Grumbold.
- **Welcoming:** the lantern within 260 px of a rustling bloom calls the guest. Shy guests (Snoozles, anything
  from a Glowcap, rares) need the Hush: every piece inside its dead-band for 2 s, measured against an anchor
  pose so jitter is ignored and a slow creep is not. A wobble makes the creature duck and squeak and the count
  restarts. A piece that drops out of tracking is simply not counted. The lantern's rotation is never read and
  `isTouched` is never read.
- **Carrying:** the creature is a coloured ring 69–95 px under the jar with a blob circling at half a turn a
  second, and the recognisable creature in a halo 152 px out on the holder's side. It is released only in a
  book zone (book or lily pad, grown 40 px): rest 0.5 s, or lift there. Lifted anywhere else it stays in the lantern.
- **No lantern:** tap beside the rustling bloom (same Hush), then finger-drag the creature to a book.
- **Wish bubbles:** the empty lantern beside a quiet plant shows one thing it wants (drops left, sun or shade,
  or one of a wanted guest's two potions), turned toward the lantern holder's long edge.
- **The day:** three parts of `dayLength` minutes. No numbers: the sun crosses the pond, piece shadows
  lengthen, the light warms, then twilight falls and the lantern, the bottles' pools and every glow carry the
  screen. The clock waits while anything rustles or is being carried. Then the moonrise parade (a band, at most
  four voices) and "Another night?"; touching a book starts the next night.
- **Catch-up:** judged when a round starts. Behind: the book's silhouettes show their potion beads and the Hush
  is half as long. Ahead: rares may come before twilight.
- **Book:** tonight's eight on both long edges, each facing its side; a moon that fills. Tap the ribbon for the
  whole collection. The collection is kept between sessions.

**Feedback within 100 ms:** set-down (tok, ruffle, halo pop), seed pick (pluck), plant (pat + two notes),
tick (drop leaves the spout, plink, bead on the travelled arc), sip (slurp, drop flies back), potion (glassy
plink), wobble (coral ring), tap (ring). The e2e harness checks a visible change within 150 ms on every
drop, rotate, drag and click in the scenario.

**Play log** (`world.log`): `planted`, `seed-returned`, `transplanted`, `uprooted`, `pour`, `sip`, `bloom`,
`sulk`, `brim`, `tantrum`, `brewed`, `oops`, `rare`, `rustle`, `wish`, `welcome-start`, `hush-start`,
`hush-wobble` (with the piece that moved and how far the count had got), `hush-done`, `welcome-cancelled`,
`in-lantern`, `lantern-lifted-away`, `welcomed`, `moon-full`, `phase`, `parade`, `another-night`, `book-page`,
`click-welcome`, `art-ready`. These answer the design's "watch for" questions: squeaks nobody caused
(`hush-wobble` by role), water nobody meant (`pour` with its bed), whether Brooks acts every 30 s (lantern events).

## Performance

- Every clay object is lit once on an offscreen canvas. The frame's SVG lighting filters are not used at all.
- A frame is one 1920×1080 blit plus unscaled sprite stamps. Rotated or scaled draws happen only during short
  animations; piece tokens are composed once per 2° of angle; glows are pre-sized.
- The time of day is baked into the floor in steps (10 for dusk) instead of blending the whole screen each frame.
- The floor is built in small steps, about 5 ms a frame, so the table is playable from the first frame and the
  garden settles in over the first second or two. Tonight's sprites are warmed one per frame after that.
- Measured in headless Chrome at 1920×1080 with six pieces down: median frame 16.7 ms, the same as the other
  games in this repo. Floor build: 110 frames, 1.1 s of work in total. **Not measured on the Board.**

## Deviations from the design, and why

1. **Potions and the Hush work from the morning.** The design holds potions for the afternoon. Gating them
   would leave three bottle holders with nothing to do for four minutes and a silent piece reads as broken.
   The rounds still differ (light, catch-up, lights-out prompt, rares at twilight). To gate: one check in
   `garden.ts` `land()`. Wants a designer decision.
2. **Near-ties between two beds go to the bed that can use the pour** (a thirsty plant for a can, a bloom for a
   bottle), by up to 70 px. The frame itself parks the blue bottle 224 px from an empty bed and 230 px from the
   bloom it is meant for; nearest-only poured Moondew on bare soil. Still chosen by position, never by the nose.
3. **The collection page is transposed** (potions across the top, seeds down the side) and unfolds as a
   paper page above the book, folding away after 20 s. Six rows of creatures do not fit a 134 px book.
4. **Any piece parked by a rustling bloom can be clicked to call its guest** (printed button, or a finger tap
   beside the piece with custom pieces off). The design needs no clicks; this makes the tap fallback work
   through `input.clicks` as well as a tap beside the bloom.
5. **A plant can be removed** by dragging it onto a seed dish. Compost was cut, but six beds need a way to
   make room.
6. **Names are spoken with the browser's speech synthesis where it exists**, and always written to the play
   log. Whether the Board's WebView can speak is unknown.
7. **Saving uses `localStorage`**, not `Board.save` (which needs a player roster and services this build never
   starts). The collection and the night number are kept.
8. **Toy mode is a knob** (`toyMode`), not a way in from the table.
9. **Twilight darkens whether or not the prompt is shown**; the knob only hides the question.
10. **The moon meter has one dot per guest needed** (the knob), six by default.
11. **Shadows:** piece shadows lengthen with the day; clay objects keep their one baked shadow.
12. **Fraunces is embedded** in the bundle as a data URL (33 KB) so the single-file player still works.

**Not built** (all additive; none blocks a night): the time-lapse replay and tonight's keepsake page with
finger signatures; kid-drawn legendaries; ambient crickets and bees; per-plant tantrum animations (the sounds
are there); Puffpom fluff on halos; creatures blinking in the book; a "baby" surprise (twins are in);
conducting the parade and the lift-to-reveal ending.

## Changes outside the game folder

- `src/engine/sfx.ts`: `Sfx.note(ratio, …)` and `Sfx.hiss(…)`, so a game can play its own motifs in key.
- `src/engine/art/styles.ts`: the `clay-terrarium` card.
- `src/board/sim.ts`: a finger that goes down and up inside one frame was never reported to the game (it
  arrived only as Ended). It is now reported once and ends on the next frame. Found because quick taps were
  being lost; it affects every game's taps in the simulator, not on the device.
- `scripts/touch_test.py`: the Fairy Garden check.

## Known risks

- **Nothing has run on a Board.** Frame rate, the art build time on the Genio 700, speech, lift latency, the
  jar's glow through PETG and the Hush dead-band are all untested on hardware.
- **Sound has not been listened to.** Headless Chrome plays nothing; the notes are tuned by arithmetic only.
- **Wrong bed.** A can between two thirsty plants still picks the nearer one; the travelled arc and the water
  stream are the only tell. The `pour` log line records the bed for every drop.
- **The pads sit close to S3 and H2.** A lantern parked on the pad side of those beds is inside the release
  zone (unit test pins it at 4 of 12 directions at worst). A creature that hops in there is released at once.
- **Layout is dense**, as 4-ui.md warned: a bottle between two beds puts its pool on a stone rim, a can's
  spout crosses its own bed's rim, and the open collection page covers pieces parked below S2 and H1.
- **Twilight and the parade were reached with `__fairy.skipTo`**, not by playing twelve minutes. Rares, the
  Puddle Frog, Grumbold, Kaboomlet and Whiffle are unit-tested and their sprites checked on the collection
  page, but only Whiffle was seen arriving in play.
- **Prompts overlap pieces** parked just above a book ("Turn off the big light?" over Can A in `twilight.jpg`).
- **Text:** three strings in all, two on screen at once at most, each shown facing both long sides.
- **`mid-game.png` is 3.7 MB**; the other screens are JPEGs to keep the repo small.

## Checks (this round)

- `npm run check`: tsc clean; 3 test files, 85 tests passed (62 Fairy Garden); build ok.
- `python3 scripts/e2e.py`: PASS fairy-garden, fizz-lab, night-lights-camera, night-lights, peek-park (5 of 5).
- `python3 scripts/touch_test.py`: 20 PASS, 0 FAIL ("ALL PASSED (built app)").
- `npm run player && python3 scripts/touch_test.py --player`: 21 PASS, 0 FAIL. `player/index.html` was then
  restored: the kids' page should only change after Gate C.
