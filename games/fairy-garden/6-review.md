APPROVED

# Fairy Garden — code review (stage 6, round 2)

Re-reviewed `git diff bc8510c..HEAD -- src e2e` (commits 8371d47, f9d6d91) against the three round-1 must-fix
items and the should-fixes the coder took on, and traced each fix for regressions. All three must-fix items
are fixed, in pure functions with unit tests and e2e steps. Must fix is empty.

## Checks (run by the reviewer at f9d6d91)

- `npm run check`: tsc clean; 3 test files, 96 tests passed (73 Fairy Garden); vite build ok.
- `python3 scripts/e2e.py`: PASS fairy-garden, fizz-lab, night-lights-camera, night-lights, peek-park (5 of 5).
- `python3 scripts/touch_test.py`: 20 PASS, 0 FAIL ("ALL PASSED (built app)").
- Reviewer's own sweep of `hopOutSpot` over the whole table and 50 px beyond it, every 10 px: 0 landings in a
  release zone or within 100 px of an edge.
- Not run: the `--player` variant. Nothing measured on a Board.

## Must fix

None.

## Round-1 must-fix items: verified

1. **Lantern gone with a guest inside** (`garden.ts` `carry`, `logic.ts` `lanternGone`, `hopOutSpot`): fixed.
   After 8 s off the table the guest becomes a `Loose` at the lantern's last seen place, clamped at least
   140-160 px in from the edges and walked out of the book zones, so it is clear of the seed dishes and not
   released by accident. A finger can carry it; a returning lantern within 160 px takes it back. A tracking
   flicker shorter than 8 s changes nothing. The loose guest still holds the clock, as every waiting guest
   does, but someone at the table can now always clear it.
2. **Tap and click bypass** (`tapMayWelcome`, `needsLantern`, `drawNudge`): fixed. No tap or click welcome
   while the lantern is on the table or was seen in the last 2.5 s; the tap is answered with a rustle, a ring
   and lights running to the lantern. Regression asked about: when the lantern really is gone the fallback
   opens 2.5 s later, and with a lantern that was never placed `seenAt` is `-Infinity`, so it is open from
   the start (the first e2e welcome and the touch run rely on this and pass). `seenAt` survives `resetNight`.
3. **Instant release on a pad** (`restStep`, `REST_ARM_PX`): fixed. Resting counts only once the lantern has
   moved 80 px from where the guest hopped in. Regression asked about: a deliberate rest is still possible
   everywhere. `armed` latches, so the lantern does not have to leave the zone, only move 80 px (the zones are
   280 px wide or more) and it may come back to the same pad; lifting inside the zone still releases at once.

## Should-fix items taken on: verified

- 1 ("Another night?" needs a quick tap after the prompt and one lap; stragglers go into the collection),
  2 (welcome survives a 0.5 s lantern drop-out, distance measured from the last seen place), 4 (`canMove`
  before `uproot`), 5 (Kaboomlet drops the running welcome and bumps the book), 6 (a piece set down, moved or
  ticked under an open page folds it; a piece merely parked there does not), 7 (next night saved when the
  parade starts, `Math.max` keeps it from going backwards), and `Object.hasOwn` in `loadSave`. All correct.

## Should fix (new or still open; none blocks Gate B)

1. **Resting on a pad while not yet armed is silent.** `garden.ts` `carry` / `render.ts` `drawCarried`.
   With the guest picked up inside a zone (lantern parked on the pad side of S3 or H2), a child who simply
   waits sees no ring and nothing happens until the lantern is moved or lifted. Not stuck, but it reads as
   broken (codex 19). After about 1.5 s in a zone unarmed, show a hint: a run of lights from the lantern to
   the book, like `drawNudge`.
2. **"Another night?" is shown from 4 s but only works from 16 s.** `garden.ts` `enterPhase`, `logic.ts`
   `anotherNightTap`. For twelve seconds a tap on the prompt does nothing but a tap ring. Show the prompt
   when it starts working (`from: st.time + PARADE_LAP_S`), or answer early taps with a sound.
3. **Lift inside a zone still releases at once, armed or not.** `garden.ts` `carry` (the `lifted` loop). A lift
   is an `Ended` contact, which is also what a tracking drop-out looks like, so on hardware a flicker of a
   lantern parked on the pad side of S3/H2 could still put the guest straight in the book. Wait for the
   lift-latency and drop-out measurements on the Board; if drop-outs happen, require `armed` (or the lantern
   still absent after 0.5 s) for a lift release too.
4. **Carried over from round 1, not done:** show the target bed before the first drop (round-1 should fix 3);
   per-frame garbage (round-1 should fix 8); the "Another night?" prompt over a piece parked above the book.

## Nice

- During the parade every finger down in a book zone is taken by the "Another night?" check before anything
  else (`garden.ts` `finger`), so a loose guest sitting in a zone can only be picked up by touching its edge
  outside the zone. A tap-welcomed guest from S3 spawns at (410, 900), just inside the near pad zone. Check
  loose guests before the book tap.
- Stragglers at "Another night?" are added to the collection but not to tonight's count or the parade; fine.
- With custom pieces ON and the lantern down, every grab-and-release of a can or bottle within 300 px of a
  rustling bloom plays the `needs-lantern` nudge. Harmless; listen for it on the Board.
- `hushActive` in `render.ts` moves the Hush ripples to the bed for the frames the lantern flickers out.
- Round-1 Nice items other than `Object.hasOwn` stand.

## For the game-designer (unchanged from round 1)

Deviation 1, potions and the Hush from the morning, is accepted. Design §8 needs amending, and the afternoon
needs a twist of its own.

---

# Round 1

Round 1 verdict: CHANGES REQUESTED
# Fairy Garden — code review (stage 6, round 1)

Reviewed: all of `src/games/fairy-garden/`, and `git diff origin/main` for `src/board/sim.ts`, `src/engine`,
`scripts/touch_test.py`, `src/main.ts`, against `1-design.md`, `3-pieces-for-designer.md`, `4-ui.md`, `5-code.md`
and the codex. The build is careful and close to the spec: the rules are pure and tested, the seven piece rules
are all honoured (bed by position, relative ticks, vanished is still, release only in the zone, no lantern
rotation, no `isTouched`, jar as colour and motion). Three things break the design's promises to the youngest
player or can stall a night; they are small fixes.

## Checks (run by the reviewer on `fairy-garden-build` at 768c1db)

- `npm run check`: tsc clean; 3 test files, 85 tests passed (62 Fairy Garden); vite build ok.
- `python3 scripts/e2e.py`: PASS fairy-garden, fizz-lab, night-lights-camera, night-lights, peek-park (5 of 5).
- `python3 scripts/touch_test.py`: 20 PASS, 0 FAIL ("ALL PASSED (built app)").
- Not run: `npm run player` + `touch_test.py --player` (it rewrites `player/index.html`). Nothing measured on a Board.

## Must fix

1. **A lantern that leaves the table with a creature inside freezes the night.**
   `garden.ts:640-672` (`carry`), `logic.ts:384-386` (`clockRuns`), `garden.ts:719-721`.
   Lifted outside the book zone the creature rightly stays in the lantern (piece rule 4), but nothing ever
   brings it back if the lantern does not return: `carry` returns at `if (!l) return`, `clockRuns` is false
   while `carrying`, so the sun stops, the parade never comes, and if that guest was on tonight's list the
   list can never be finished either. A five-year-old walking off with the lantern does exactly this. Every
   other waiting state (rustling bloom, loose creature) can be cleared by someone still at the table; this
   one cannot.
   *Fix:* when `carrying` and the lantern has been off the table for about 8 s, let the creature hop out as a
   `Loose` at the lantern's last position (clamped onto the table, outside the release zone) so a finger can
   carry it; log it (`lantern-gone`). Add a unit or e2e step for it.

2. **Taps and piece clicks welcome guests while the lantern is on the table, bypassing the Welcomer.**
   `garden.ts:469-474` (tap beside a rustling bloom) and `garden.ts:480-486` (click on any piece).
   Design §9: "nothing enters the book without her"; §13 gives the tap only for "No lantern". As built,
   anyone can tap a rustling bloom and finger-drag the creature to the book while Brooks is still sliding
   the lantern over, and with custom pieces ON simply grabbing and letting go of a can or bottle parked by
   the bloom (a click) calls the guest out as a loose creature. That removes the role lock that is the
   game's equalizer (design §4) and the littlest role.
   *Fix:* in both paths, do not start a tap welcome while the lantern is on the table (allow a short grace,
   e.g. seen within the last 2-3 s, so a tracking drop-out does not open the bypass). Still answer the tap:
   a rustle and a glow toward the lantern, so it is not silent. The e2e and touch scenarios already use the
   tap only with no lantern down, so they should keep passing.

3. **A creature that hops in while the lantern stands in a release zone is put in the book at once.**
   `garden.ts:663-671` (rest release), `data.ts:207-217` (zone), flagged in 5-code.md.
   Example: lantern parked 225 px below-right of S3 at about (539, 909) is 66 px from the pad centre, well
   inside the 140 px zone; the same on the far side for H2 at about (1381, 171). `restT` starts counting on
   the frame the creature arrives, so 0.5 s later it is released: Brooks never sees the jar fill or drives it
   home, which is her whole turn (design §9, piece rule 4 treats rest as a deliberate act).
   *Fix:* remember the lantern's position at `intoLantern` and arm the rest-release only once it has moved
   about 80 px from there (lift inside the zone can stay immediate: lifting is deliberate). Replace the unit
   test that pins "4 of 12 directions at worst" with one that asserts no release until the lantern has moved.

## Decision on the coder's deviation 1 (potions and the Hush work from the morning): ACCEPT

Not a must-fix. Reasons, from the design itself:
- The seat table (§9) gives Jack only bottles at 4 and 5 players and a parent only Yellow at 5. Gating potions
  until the afternoon leaves them with no piece action for the whole first round (4 minutes by default), which
  breaks codex 15 (nobody waits more than about 30 s) and codex 19 (a piece that does nothing reads as broken).
- The morning's own goal survives: seed sprites need no potion and are not shy, so "first creature within 60 s"
  holds, and a bloom's cup ignores potion until its sprite has been welcomed (`addPotion` fizzles while a
  guest is in the bed), so the morning still teaches plant, water, welcome in that order.
- Six beds need 2-4 drops each: two cans finish the morning's work in about a minute. With potions gated the
  round would be mostly waiting.
What is lost is the afternoon's twist (design §8.2, codex 34): morning and afternoon now differ only by light
and catch-up. That is a design question, not a code defect. **For the game-designer:** amend §8 to match, and
decide what the afternoon adds instead. The gate is one check in `land()` if the answer is to put it back.

## The other flagged risks

- **A can between two thirsty plants** (`logic.ts:282-295`, `garden.ts:413-419`): accept for now. The nearer
  bed wins, the lock holds, and the result of a wrong pour is soft (a neighbour grows, or a brim that can be
  sipped back, at worst a Puddle Frog). See Should fix 3 for showing the target before the first drop.
- **Prompts and the collection page over parked pieces:** not a blocker; nothing becomes unusable and input
  under the page still works. See Should fix 6.
- **`sim.ts` change** (`src/board/sim.ts:284-287`): accept. Before, a finger that went down and up inside one
  frame reached games only as `Ended` (never `Began`), so the tap was lost. Now it stays in `fingers` with
  `until = now`, is reported once as `Began`, and the existing `until` sweep ends it on the next frame; the
  sweep's `!fg.isNew` guard is what makes that safe. Other games only gain taps that were being dropped; a
  one-frame finger cannot start a hold (0.45 s) or a drag. All five e2e scenarios and the touch run pass.
  Simulator only; nothing on the device changes. One edge: a `pointercancel` inside the same frame is now also
  reported as a tap; harmless.
- **State across nights** (`resetNight`, `garden.ts:223-245`): beds, bed effects, drops, welcomes, lantern,
  loose, arrivals, drags, list, prompt, parade and moon are all reset. What survives is harmless or intended:
  `collection`, `firstPlanted` (the hint stays off), `pieces` with their `pour`/`still` (the pour lock has
  expired by then), `page`/`pageAt` (an open page still folds after 20 s), `rolls`, `calm`.
- **localStorage:** both uses are inside try/catch (`garden.ts:141-152`, `201-207`); so is the engine's flag.
- **Getting stuck:** pieces left on the table across nights, all pieces lifted (the Hush then simply passes,
  per piece rule 3), mashed taps, mashed ticks, duplicate glyphs and dragging a plant during a pour were all
  traced; none dead-ends apart from Must fix 1.

## Should fix

1. **"Another night?" can be triggered before it is shown, and by a resting hand.** `garden.ts:438-445`.
   Any new finger in a book zone after `parade.t > 3` restarts the night; the prompt appears at 4 s, and the
   books are on the long edges where arms rest. The parade is the ending (design §4). Accept the tap only
   once the prompt is visible and the band has gone round once (about 16 s), or on the prompt itself.
   The same reset silently drops a creature still in the lantern or loose; put those in the book first.
2. **A lantern drop-out cancels the welcome and restarts the Hush.** `garden.ts:579-584`. `!lantern` for a
   single frame deletes the welcome. Piece rule 3 exists because untouched pieces may flicker during a Hush;
   give the lantern the same grace (keep the welcome for about 0.5 s of absence).
3. **Show which bed a can or bottle will pour into before the first drop.** The lock target is only visible
   after a tick (rim lift, stream). When a can or bottle is parked, mark the bed `nearestBed(..., useful)`
   would pick (the rim highlight 4-ui.md already specifies for the lock, dimmer). Answers the "wrong bed" risk.
4. **`uproot` on a dish drop skips the `canMove` check.** `garden.ts:545-548`. If a guest arrives in the bed
   during the drag (brim timer, Grumbold, a rare) the plant is removed and the guest is left rustling in an
   empty hollow. Guard with `canMove(from)`.
5. **Kaboomlet replaces the guest mid-welcome without anyone being told.** `garden.ts:391-395`, `754-766`.
   The running welcome keeps the old guest's `hold`, no `rustle` is logged and `bookVersion` is not bumped,
   so the book keeps the old silhouette lit. Drop the welcome and bump the book when the species changes.
6. **The collection page hides halos, arcs and dots of pieces parked below S2/H1 (and above their twins) for
   up to 20 s** (`render.ts:714-741`, panel at x 640-1280, y 689-903). Fold the page as soon as a piece is set
   down, moved or ticked inside its rectangle. The prompts (`render.ts:796-823`) sit at y 888 over the same
   strip; fine for 6 s, but "Another night?" stays, so nudge it clear of a piece parked there or rely on the
   far-side copy.
7. **The night number is saved only on the "Another night?" tap.** `garden.ts:439-440`. A family that stops
   after the parade gets the same guest list next time. Save `night + 1` when the parade starts.
8. **Per-frame garbage.** None is large, but it is steady: `onTable()` / `pieces()` build a filtered array
   about eight times a frame (`garden.ts:294`, `render.ts:85`); `syncPieces` makes a Set (`garden.ts:263`);
   `st.drops` is filtered twice (`garden.ts:829-830`); `[...st.welcomes.values()]` (`573`); `tickBed` returns a
   new array per bed (`logic.ts:168`); `rares()` builds two Sets and a Map every frame for the whole of
   twilight (`garden.ts:744-752`, `logic.ts:251-253`); `drawBooks` builds two Sets (`render.ts:760`, `777`);
   `light()` is recomputed three times. Compute the on-table list and the light once per frame and skip
   `rares()` unless a bed changed.

## Nice

- `loadSave` filters with `x in SPECIES` (`garden.ts:146`), which accepts `"constructor"`; use `Object.hasOwn`.
- The travelled arc's span is taken modulo 360 (`render.ts:391`), so it vanishes on the eighth drop of one pour.
- `frogCame` / `grumboldCame` are per bed per night, not per plant as 5-code.md says (`plant()` does not reset them).
- Dusk re-bakes the 1920x1080 floor and re-tints every ground sprite on each of its ten steps
  (`render.ts:113-149`): expect one long frame every few seconds at twilight on the device. Measure on the Board.
- Up to about ten "screen"-blended glows of 300-500 px a frame (`drawNight`, lantern, pools); cheap in desktop
  Chrome, unmeasured on the Genio 700. First thing to cut if the Board drops frames.
- Sprite and glow caches are never emptied; they are bounded (a few hundred small canvases at most).
- `speechSynthesis` may use a network voice in desktop Chrome; prefer a `localService` voice. A WebView will
  probably have none, so names may be unheard on the Board (already a listed risk).
- The full and the small parade look the same; only the moon and the log differ (design §6).
- A shy guest whose Hush keeps failing waits for ever with the clock stopped. That is the design, but consider
  shortening the hold after a few ducks (codex 13, 16). For the designer and the playtest.
