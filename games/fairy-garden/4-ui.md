# Fairy Garden — UI (stage 4, round 1)

**Status: waiting at Gate S.** Three style frames are rendered; Scottie picks one. Layout, states, juice and
text below are the same for all three. Only the style card (section 2) changes with the pick.

| Frame | File | One-line concept |
|---|---|---|
| A · Paper Dusk | `frames/a-paper-dusk.html` / `.png` | A cut-paper diorama at dusk: flat card layers, each casting a real shadow, vellum glows. |
| B · Gouache Afternoon | `frames/b-gouache-afternoon.html` / `.png` | A sunlit storybook plate: opaque paint on toothy paper, wobbly brushed edges, light painted as lemon dabs. |
| C · Clay Terrarium | `frames/c-clay-terrarium.html` / `.png` | A hand-modelled miniature set: every object a lit lump of clay, UI marks as fairy lights and resin water beads. |

All three show the same moment (afternoon round, second 3 of a Hush): Tootlebell bloomed and waiting for potion,
Puffpom being watered by Can A (2 of 4, third drop in the air), Snorefern at 1 of 3, the Dream Jam Glowcap
rustling with a Nightlight Snoozle climbing out and looking at the one can still moving, the Lantern set down
beside it, 3 of 8 guests in the Fairy Book. The six pieces are drawn as photographed objects on top of the glass.

Rebuild: `node games/fairy-garden/frames/src/build.mjs [a|b|c]` (writes the HTML, then screenshots it with
Playwright at 1920×1080). `src/lib.mjs` holds the shared layout numbers and the piece drawings.

**Pick and comments (Scottie):** _pending_

---

## 1. Concept

The table **is** the garden, seen from straight above, so nobody has a wrong side. One half is in sun and one
half under an old tree; that line is the first rule of the game, and the shade is also where glowing things
look best, so every Hush happens in the dark half with the lantern as the brightest thing on the table.
The interface is made of garden objects: a book lying open on each long edge, a lily leaf to land the jar on,
a seed dish at each short end, dew beads for water. There are no panels, buttons, bars or numerals.

No emoji anywhere. Every plant and creature is drawn (code-drawn SVG paths in the frames; see the art list).

## 2. Style card (three candidates; the picked one goes into `src/engine/art/styles.ts`)

Not added to `styles.ts` yet, on purpose: one card per game, and the pick decides which.

| Token | A · `paper-dusk` | B · `gouache-afternoon` | C · `clay-terrarium` |
|---|---|---|---|
| ground | `#1d3a38` (shade card) | `#d3d89e` (sunlit lawn) | `#5f9254` (moss) |
| ground2 | `#7b9152` (sun card) | `#4868a6` at 50 % multiply (tree shade) | `#5f7fa6` at 78 % multiply (tree shade) |
| accent | `#f2b24c` amber | `#f2ab3c` ochre | `#f59a36` orange clay |
| accent2 | `#9a78d6` dream violet | `#a78ae0` lilac | `#a98cf0` lilac |
| glow | `#ffe6a6` | `#fff3a8` | `#ffeeb0` |
| ink | `#2c2433` | `#3a3350` | `#352c45` |
| shadow | `rgba(5,13,18,0.45)` | `rgba(58,65,143,0.30)` (cobalt, painted) | `rgba(16,28,28,0.42)` |
| soil / stone | `#4a3540` / `#d8c9a8`, `#6f8783` | `#a2674b` / `#f1e8d2` | `#7a4f3c` / `#e6ddcb`, `#b9bfc0` |
| water | `#a9e2df` | `#58add0` | `#4fb4dc` |
| wobble (the only warning colour) | `#ee7f66` | `#e5634a` | `#ff6a50` |
| mood | hushed, crafted, a little brave | sunny, storybook, unhurried | tactile, toy-like, glowing |
| light | low sun from the left; every layer drops a shadow right and down; glows are vellum discs | low sun from the left; long cobalt shadows; light is painted, never blurred | one warm key light upper left; real bevels and speculars; lights are small bulbs |
| root note | G4 (392 Hz) | C5 (523.25 Hz) | A4 (440 Hz) |

**Font voice (all three):** Fraunces, weight 600, soft axis 100 — a round-shouldered serif, embedded in the
frames. It is used for exactly one string. Fallback stack: `'Fraunces','Bitstream Charter',Georgia,serif`.
(This departs from the codex's "rounded sans" on purpose: a soft serif reads as a storybook and avoids the
Fredoka kit. If the engine must stay on `ui-rounded`, the title can be drawn as a path.)

**artPrompt**
- A: `top-down cut-paper diorama, layered matte card with soft cast shadows, deep spruce and olive with amber and one violet accent, raking warm light from the left, visible paper grain, no outlines, no text`
- B: `top-down gouache picture-book illustration, opaque paint on toothy paper, visible dry-brush strokes, sage lawn, terracotta soil, long cobalt shadows from a low sun on the left, cream highlights, no outlines, no text`
- C: `top-down photograph of a handmade plasticine miniature garden, chunky rounded forms, fingerprints and soft bevels, one warm key light from the upper left, glossy river pebbles, tiny warm fairy lights, shallow depth, no text`

How each handles the three rounds (the clock is light, never a number): **Morning** shadows are short and the
sun card/wash is at its widest; **Afternoon** (the frames) shadows are long and warm; **Twilight / lights-out**
the sun side drops to the shade value, every welcomed creature and the lantern become light sources, and each
bottle's pool brightens. A needs the smallest shift for twilight; B needs a second, night palette.

## 3. Table layout (board px, 1920 × 1080, origin top-left)

```
 y=0 ┌──────────────[ Fairy Book (far side, turned 180°) 640–1280 × 14–148 ]──(pad 1400,108)──────┐
     │ tree corner                                                                    tree corner │
     │        S1 (380,330)                                        H2 (1540,330)                   │
     │ seed                                                                                 seed  │
     │ dish            S2 (700,540)   pond (960,540)   H1 (1220,540)                        dish  │
     │ (66,540)                                                                         (1854,540)│
     │        S3 (380,750)                                        H3 (1540,750)                   │
     │ sprig                                                                          tree corner │
1080 └──(pad 520,972)──[ Fairy Book (near side) 640–1280 × 932–1066 ]─────────────────────────────┘
        SUN  x < ~1000                                   SHADE  x > ~1000
```

| Zone | Numbers | Notes |
|---|---|---|
| Beds | six, radius 122 (soil) + 18 stone rim. Sun: S1 (380,330), S2 (700,540), S3 (380,750). Shade: H1 (1220,540), H2 (1540,330), H3 (1540,750) | Nearest neighbours are 366 px apart centre to centre. S2–H1 are the sun/shade neighbours for the Glimmerfox. |
| Sun/shade line | wavy, x ≈ 950–1060 | A soft edge, not a fence. Sun seeds dropped in shade (and the reverse) sulk; the bed tells you, the line does not. |
| Parking | a piece centre sits 205–245 px from its bed's centre | Leaves the 140 px plant clear of an 80 px bottle or 71/85 px can, and of a 112 px saucer. Two pieces fit beside one bed on different sides (frame: red and blue either side of H1, lantern below it). |
| Thirst dots | on an arc 166 px from the bed centre, 17° apart, r 15 | Always placed on the side away from the parked can, ≥ 120 px from any piece centre. Re-seat when a piece parks on top of them (slide round the arc, 200 ms). |
| Potion cup | at the bloom's centre, r 23 | Two drop places. Bed centre is ≥ 205 px from any parked piece. |
| Wish bubble | 170 px from the bed centre, toward the lantern holder's long edge | Not in the frames (the lantern is busy). One picture, r 44. |
| Pond | (960,540), r 58 | The only clock: it reflects the sun, later the moon. Decorative; nothing is ever required there. |
| Fairy Book × 2 | 640 × 134 at (640,932) and its 180° twin at (640,14) | Tonight's guest list and the release zone. Same content on both long edges, each facing its side. |
| Lantern pad × 2 | lily leaf r 100 at (520,972) and (1400,108) | Release zone = pad circle + book rectangle, grown by 40 px. Rest 0.5 s or lift. |
| Seed dish × 2 | 88 × 316 at x 22–110 and 1810–1898, centred y 540 | Four seed kinds per dish, 70 px apart; drag with a finger. Pictures face the short-edge seat. |
| Celebrations | within 260 px of the long edge of whoever acted; never inside the bed hexagon | The book page, not the garden, is where "you got it" happens. |
| Safe margin | 14 px to anything, 24 px to text | |
| Middle 40 % | holds only S2, the pond and H1 | Information lives on the edges. |

Checked against the piece numbers in `3-pieces.md`: every dot, cup and book is ≥ 120 px from every piece centre
in the frame; the first drop leaves Can A 137 px ahead of its centre. Two things are tight and are listed as
risks: bottle halos (r 98) just touch a neighbouring bed's stone rim when a bottle parks between two beds, and
Can B's spout crosses its bed's rim.

## 4. Every piece's digital self

Nothing important is drawn under a footprint (67 px foot; 80 px bottle; 102 px jar; cans hide 150 px ahead and
127 px behind).

| Piece | Resting | Active | Held / moving | During the Hush |
|---|---|---|---|---|
| **Can A "Sprinkle"**, **Can B "Glug"** | Thin cream ring at r 104 (A: tufts of grass bend away from the foot). Breathes ±2 px over 4 s. | On the first tick: the bed it locked to lifts its stone rim 2 px and the ring becomes a **travelled arc** at r 98, starting where the turn began, with a bead every 45°. The arc is relative, so it is right at any saucer angle. Water arcs from the spout tip to the locked bed whichever way the nose points. | Ring follows with 80 ms ease; arc clears 2 s after the last tick. | Still: ring goes to a steady dim glow. Moving: a **coral zigzag ring** at r 128 that jitters. This is the only use of the wobble colour in the game. |
| **Giggle Juice / Sunshine Syrup / Moondew** | A pool of the potion's own colour from 80 to 112 px with a firm ring at r 98. At lights-out the pool doubles in brightness (the bottle itself cannot glow). | Each tick sends one drop of that colour to the locked bloom's cup; the ring flashes once. | Pool trails 60 ms behind like wet paint. | Same still/moving rule as the cans. |
| **Welcome Lantern** | Warm ring of twelve petals (A), rays (B) or bulbs (C) at r 112–122; clear funnel ring 69–95 px filled with soft glow colour, slowly breathing, so the real jar is always faintly lit. | Beside a rustling bloom (≤ 260 px): the glow steps up and the Hush ripples start from it. Creature inside: ring 69–95 fills with the creature's colour and a bright blob circles at 0.5 rev/s; the recognisable creature rides in a halo outside 105 px on the holder's side. | A trail of the creature's light, 400 ms long, follows the jar to the book. | It is the source: three dotted ripples at r 300 / 450 / 620, one every 0.7 s. |

Facing: cans and bottles show their nose only through the water/drop origin and the arc; the lantern has no
facing (its rotation is not read). Arcade-only fallback: the same halos drawn 20 px larger with the role's
silhouette (can, bottle, jar) inside the ring, since there is no topper to say what it is.

## 5. Plants, beds and creatures

- **Bed states:** empty (a seed-shaped hollow) → planted (hollow filled, 2 leaves) → growing (one growth step
  per drop; thirst dots fill) → bloom (cup appears) → rustling (colour of the potion family, shake marks,
  ghost glow r 210–250) → welcomed (bloom settles, keeps a faint tint of what it brought).
- **Wrong light:** the plant leans toward the line and its leaves droop; a small arrow of bent grass points
  the way. No text, no red.
- **Tootlebell** amber six-lobed trumpet from above, rust throat. **Puffpom** jagged rosette, cream bud that
  becomes a pom. **Glowcap** one big spotted cap and two small, lit spots. **Snorefern** fiddleheads that
  uncurl one frond per drop.
- **Creatures** are 80–110 px, drawn from above-and-a-bit, and turn to look at each long edge in turn when they
  come out. The frames show the Nightlight Snoozle (cream fleece, sleepy dark face, violet nightcap with a lit
  tip) half out of the cap, eyes on the can that moved.
- **Oops creatures** use the same construction with a tilted, wonky silhouette; their book wing has a crooked frame.

## 6. The Fairy Book

- An open book lying on each long edge, spine at x 960. Left page: the one line of text and four guests. Right
  page: four guests and the **moonrise meter** (six dots and a moon that fills; six welcomed = full parade).
  The meter is the non-reader's progress display.
- **Guest places:** not yet welcomed = the creature's shape pressed or cut into the page (pale silhouette);
  arriving = dotted amber ring pulsing at 1 Hz; welcomed = the creature in colour, popped in with overshoot.
- **Release:** lantern in the zone 0.5 s (a ring on the pad fills clockwise) or lifted there → the creature
  tumbles out along a short arc onto its place, the place inks in over 400 ms, the moon gains a sliver. Its
  name is spoken, not printed.
- **Paging:** tap the ribbon to turn to the whole collection (4 seed sprites, 24 species as a 6 × 4 grid whose
  rows are potions and columns are seeds, 4 Oops, 3 rares). That grid is the deduction board for the oldest
  player. Tap again to return to tonight.
- **Keepsake:** tonight's page keeps the time-lapse thumbnail and the finger-doodle signatures.

## 7. The Hush

1. **Rustle (0 s).** The bloom shakes; its guest place in both books starts to pulse.
2. **Lantern arrives.** Music drops to one held note at the root. Three dotted ripples leave the lantern. The
   garden's ambient motion (grass, pond, breathing halos) slows to a stop over 600 ms: the screen itself holds
   its breath.
3. **Checking.** Every still piece's halo settles to a dim steady ring. Any piece past the dead-band (5°, 6 px)
   gets the coral zigzag ring within 100 ms. A piece that drops out of tracking keeps its calm ring.
4. **Peek.** Two eyes, then the head. If anything wobbles: the creature looks straight at that piece, squeaks,
   ducks (200 ms), and the count restarts at once. No fail state, no text.
5. **All still for 2 s.** The ripples stop one at a time, like crickets. The creature climbs out, looks at each
   long edge, floats to the lantern.
6. **In the jar.** The jar ring floods with the creature's colour; chime (root + fifth); the garden's motion
   comes back with a small bounce.

The Hush never dims the screen or draws an overlay; it is told entirely by stillness, the ripples and one
warning colour.

## 8. Juice spec

All responses start within 100 ms. Sounds are tuned to the style's root note; this is a cozy game, so no
shake and no confetti.

| Action | Visual | Sound | Timing |
|---|---|---|---|
| Piece set down | Halo blooms from the foot with 8 % overshoot; grass or paper around it ruffles outward | soft "tok" (root, 1 octave down) | 0–180 ms |
| Finger picks a seed | Seed lifts 6 px with a shadow, dish place stays as a hollow | pluck | 0–80 ms |
| Seed dropped on a bed | Hollow closes, two leaves pop | "pat" + rising 2-note | 0–250 ms |
| Can tick (one drop) | Bead added to the arc, drop leaves the spout tip, lands, splash ring, plant grows one step with squash and stretch | plink on the plant's own motif; the right count lands on the resolving note | drop flight 350 ms; growth 300 ms |
| Sip-back | Drop flies back up the arc, last dot empties | straw slurp, falling | 250 ms |
| One drop too many | Puddle ring; the plant does its tantrum (toot / sneeze / hiccup / snore) | the motif's hiccup note | 400 ms |
| Bottle tick | Coloured drop to the cup, cup half fills; on the second the cup swirls to the blend colour | glassy plink a third above the water plink | swirl 500 ms |
| Lantern near a plant (no rustle) | Wish bubble grows toward the holder | soft "hm?" | 300 ms |
| Wobble in the Hush | Coral zigzag ring; creature ducks | squeak, never a buzzer | 100 ms / 200 ms |
| Creature into the jar | Jar ring floods with colour | chime, root + fifth | 300 ms |
| Release at the book | Creature tumbles to its place, place inks in, moon gains a sliver | three-note rise, name spoken | 700 ms |
| Sixth guest | Moon completes and glows on both books | the parade motif starts under the garden | 1.2 s |
| Idle | Plants sway ±1.5°, pond glints, halos breathe, creatures in the book blink | crickets or bees by time of day | continuous |

## 9. Text budget

One string, shown twice (once facing each long side): **"Tonight's guests"** (2 words; 4 on screen).

| Moment | String | Where | Picture alternative |
|---|---|---|---|
| Always | Tonight's guests | left page of each book | the silhouettes themselves |
| Round 3 start | Turn off the big light? | above each book, 6 s | a ceiling lamp with a moon beside it |
| After the parade | Another night? | above each book | a moon with a looping arrow |
| First 30 s only | none | — | one pulsing seed in the dish and a ghost finger path to S1 |

Never more than 8 words at once (the lights-out prompt, twice, is exactly 8 and replaces the title while it
shows). Creature names are spoken. No numerals anywhere: counts are dots, drops and the moon.

## 10. Art list

| Asset | Source | Notes |
|---|---|---|
| Ground, sun/shade, pond, stones, tree corners | code-drawn | Shade edge and dapples are seeded; the frames' generator is the reference. |
| Beds and the six bed states | code-drawn | |
| 4 plants × ~5 growth steps | code-drawn from the frame paths (petal, jagged leaf, fiddlehead, scalloped cap) | Growth = more of the same parts, so steps stay consistent. |
| 35 creatures (4 sprites, 24 species, 4 Oops, 3 rares) | **family body code-drawn (6 bodies), seed trait as a swap-in part (4 traits)**; rares and Oops are one-offs | Generated images only if the picked style is B or C and the code-drawn set looks thin: use the style's `artPrompt` plus the approved Snoozle as the reference image. Keep: top-down three-quarter view, light from the upper left, no outlines, eyes always two white dots with dark pupils. |
| Book, pad, seed dish, guest silhouettes | code-drawn | |
| Halos, arcs, ripples, drops | code-drawn | |
| Kid drawings (legendaries, later) | their own strokes, tinted with the style's ink and given the style's shadow | |

Must stay consistent between assets: one light direction (upper left), one shadow colour, the palette tokens
above, no black outlines, and the same eye construction on every creature.

Engine work the pick implies: A needs a per-shape drop-shadow + grain pass (cheap on canvas: offset fill, then
shape); B needs displaced edges and a paper overlay (pre-render sprites to offscreen canvases, do not filter
per frame); C needs lit bevels (pre-rendered sprites only; live SVG lighting filters will not hold 60 fps).
All three frames use SVG filters that are fine for a still and too slow for the device if applied live.

## 11. Before / after

- **Start of a night:** six bare beds, an empty right-hand moon, eight pale shapes in the book, a quiet lawn.
- **End of a night:** six blooms tinted by what they brought, creatures awake in the book, a full moon in the
  pond, and at twilight the garden lit only by them and the lantern.
- **Replay:** a 12-second time-lapse from a fixed top-down camera plays on the pond's side of each book as the
  parade passes, then shrinks into tonight's page as its thumbnail.

## 12. Honest notes on the frames

- The layout is dense in the middle band: with a bottle parked between two beds its halo touches a stone rim.
  Either shrink beds to r 112 or let halos tuck under rims. To settle after the pick.
- The pieces are drawn from the STL silhouettes and the stage-3 colours, not photographed; real PETG will be
  cloudier and the lantern glow dimmer than drawn (existing risk).
- The piece drawings are identical in all three frames on purpose, so the comparison is about the screen.
- Taste check against `docs/TASTE_REFERENCES.md`: A is closest to Monument Valley's "one material is the whole
  aesthetic"; B is closest to Sago Mini; C is closest to the Studio v2 workbench (real materials). None uses
  the default kids' kit: no rounded sans, no white cards, no pills, no emoji.
