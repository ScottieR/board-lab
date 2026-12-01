# Fairy Garden — design (stage 1, round 3, after the amp and piece passes)

## 1. Pitch
"We grow magic flowers with just the right water and potions, then everybody freezes so the shy fairy climbs into my lantern!"

## 2. Feelings
**Discovery** (which seed + potion brings whom?), **Fellowship** (nobody grows or welcomes alone), **Expression** (our garden). Lazzaro: **Easy fun**, **People fun** ("it wants PURPLE!", "DAD, hold still!").

## 3. Archetypes
`cozy-terraform` + `combine-and-discover`. Changes: six fixed beds, a guest list as goal, failures become collectible Oops creatures. Needs `grow`, `zone`, `timer`, `mix`.

## 4. The five choices
- **Verb — turn to pour, counted in drops** (§A; Fizz Lab, Hi Ho! Cherry-O). Each 45° of travel is one drop; turning back within 1 s slurps one back.
- **Hook — collecting a visible set** (§B; Pokémon, Neko Atsume): a Fairy Book of outlines. For Jack, **combo discovery** (§C; Little Alchemy): potion decides family, seed character, neighbours rares.
- **Equalizer — co-op with role-locked tools** (§D; Hoot Owl Hoot). Cans water, bottles brew, the lantern welcomes. Tradeoff: no bragging rights.
- **Learning — measuring** (§E): count drops to dots (5–7), two-drop recipes (7–9), change-one-thing testing (10). Habgood: remove counting and nothing grows right.
- **Ending — moonrise parade** (§F): tonight's creatures march past every seat as a band, a time-lapse replays. "Another night?"

## 5. Core loop
**10 s:** finger-drag a seed to a bed → park a can beside the bed and turn it, counting drops to fill its thirst dots → it blooms.
**2 min:** pour two potion drops into the bloom's cup → it rustles → the lantern slides up → shy guests need **the Hush** (every piece still ~2 s; a wobble makes the creature duck, squeak and retry) → it hops in → the lantern carries it to the book.
**Session (~12 min):** one day in three rounds.

**Potions, exactly:** bottles hold red Giggle Juice, yellow Sunshine Syrup, blue Moondew forever. A bloom's cup holds **exactly two drops** and resolves on the second, in any order: same colour twice = that potion; two colours = the blend (red+yellow Marmalade Fizz, yellow+blue Frog Tea, red+blue Dream Jam). A third drop is an oops.

## 6. Goals & scoring
Co-op. Each night shows 8 guest silhouettes on both long edges; welcome 6 for the full parade (a smaller one happens anyway). Catch-up: behind, clues fill in and guests are less shy; ahead, a rare joins. No elimination, no scores.

## 7. Reward schedule
- **Immediate:** plink per drop; each plant's motif resolves on the right count.
- **Collection:** 4 seed sprites, 24 potion × seed species, 4 Oops creatures, 3 neighbour rares.
- **Surprises:** sometimes a baby or twins; never nothing.
- **Keepsakes:** book saved; each night's page keeps the time-lapse and doodle signatures.
- No waiting timers, wilting or streaks.

## 8. Round twists
1. **Morning — right place, right water.** Tootlebell and Puffpom want sun, Glowcap and Snorefern shade. A misplaced plant sulks; drag to transplant. Blooms bring seed sprites without potion: first creature within 60 s.
2. **Afternoon — potions.** Two-drop cups; shy guests start.
3. **Twilight — companions.** Two magical neighbours attract a rare; optional "turn off the big light?"

**Clock:** no countdown or numbers. The sun crosses the sky and shadows lengthen; it waits while any bloom rustles.
Cut: weeds, pests, pruning, compost, Old Mossback, seed pouch, parasol shading, hitchhikers, Rain Dance, voice.

## 9. Every seat
One Piece Set: **six Board Bases** with toppers — Can A, Can B, Red, Yellow, Blue, Lantern.

| Players | Who holds what |
|---|---|
| 5 | Brooks Lantern · Hastings Can A · Jack Red + Blue · Parent 1 Can B · Parent 2 Yellow |
| 4 | Brooks Lantern · Hastings Can A · Jack Red + Blue · Parent Can B + Yellow |
| 3 | Youngest Lantern + Can B · middle Can A + Yellow · oldest Red + Blue |
| 2 | Younger Lantern + Can A + Yellow · older Can B + Red + Blue |

Jack can make Dream Jam alone; every other blend needs Yellow's holder, so he must ask.

**Brooks (5), the Welcomer:** slides the Lantern beside a rustling bloom, holds still through the Hush, sees the jar glow the creature's colour, drives it to the Fairy Book at her edge and rests it there 0.5 s (or lifts it off). Between welcomes she parks it by any plant to see a **wish bubble** facing her (one thing it wants) and tells the table; she also plants seeds. No reading; nothing enters the book without her.

## 10. Toy mode
No sun, no list. Everything grows, creatures wander, Tootlebell toots per extra drop, puddles bring frogs.

## 11. Tuning knobs
- Day length per round: 2–6 min (4)
- Thirstiest plant: 2–6 drops (4)
- Guests needed: 3–8 (6)
- Shyness: 0 never, 1 rares and shy only, 2 longer hold (1)
- Oops creatures in the book: 0–4 (4)
- Lights-out prompt: off/on (on)

## 12. Risks
- **Hush false alarms:** resting jitter reads as a wobble (dead-band ~5°, ~6 px). Watch for squeaks nobody caused.
- **Wrong bed:** the lock picks a neighbour. Watch for water nobody meant.
- **Brooks idle between welcomes:** watch that she acts every 30 s.
- **Jar glow too dim:** clear PETG unmeasured; the halo carries it.
- **Lift latency, drop-outs and Base fit untested;** sizes are placeholders.
- **Pieces assumed:** six Bases, none spare. Arcade only: roles map to glyphs 1–6 with drawn halos.

## 13. Clicks
Ticks count drops; no click or custom part is required (the saucer is an upgrade). No lantern: tap beside the rustling bloom, then drag the creature to the book.

## 14. Checks
1. Counted pour; Fairy Book; role-locked co-op; measuring; moonrise parade.
2. Yes; Brooks carries every creature.
3. Yes: Puddle Frog (over-water), Grumbold (wrong light), Kaboomlet (third drop), Whiffle (potion on soil). ~12 min.
4. Passed.
5. Nothing.
6. Jack: deduction. Brooks: the only way into the book.

## Rules the pieces impose
All seven changes and the layout numbers are **accepted**; none adapted.
1. **Bed by position.** A pour's first tick locks the bed nearest the piece's centre, until the piece moves away or 2 s pass with no tick. Water arcs to the locked bed whichever way the nose faces.
2. **Relative ticks.** A tick is 45° of travel since the last tick. Never read screen angles; no fixed 8-stop dial unless it re-zeroes on set-down.
3. **Vanished is still.** In the Hush a can or bottle that drops out of tracking counts as still; only a position or angle change beyond the dead-band is a wobble.
4. **Release only in the book zone.** Rest 0.5 s is primary, lift the faster extra. Lifted or lost elsewhere, the creature stays in the lantern or waits at the bloom.
5. **No lantern rotation, no `isTouched`.** The lantern gives ID, position and lift only; "hands off" Hush waits for a hardware test.
6. **Only the lantern lights up.** At lights-out each opaque bottle's colour is a screen pool beyond 80 px from its centre.
7. **Creature in the jar = colour and motion.** Fill the ring 69–95 px from the lantern's centre with the creature's colour and a circling bright blob; the recognisable creature sits in a halo outside 105 px, on Brooks's side.

**Layout:** thirst dots, cups and wish bubbles stay ≥120 px from a parked piece's centre (cans hide 150 px ahead, 127 px behind). The first drop starts 135 px ahead of Can A's centre, 127 px ahead of Can B's. Each bed has parking for a can or bottle (plus 112 px saucer) and the lantern (102 px) beside the same bloom at once, neither covering the plant.

## Open questions for creativity-amp and piece-designer
Do six beds with two parking spots each fit the screen? Is the jar ring visible in a lit room? How fast is lift, and how often does an untouched piece drop out?
