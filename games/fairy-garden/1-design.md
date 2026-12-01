# Fairy Garden — design (stage 1, round 2, after the amp pass)

## 1. Pitch
"We grow magic flowers with just the right water and potions, then everybody freezes so the shy fairy climbs into my lantern!"

## 2. Feelings
**Discovery** (which seed + potion brings whom?), **Fellowship** (nobody grows or welcomes alone), **Expression** (our garden). Lazzaro: **Easy fun**, **People fun** ("it wants PURPLE!", "DAD, hold still!").

## 3. Archetypes
`cozy-terraform` + `combine-and-discover`. Changes: six fixed beds; a guest list gives the toy a goal; failure makes collectible Oops creatures. Needs `grow`, `zone`, `timer` (unbuilt) plus `mix`.

## 4. The five choices
- **Verb — turn to pour, counted in drops** (§A; Fizz Lab, Hi Ho! Cherry-O). Each 45° tick is one drop; turning back within 1 s slurps one back. Hold-to-pour rejected: uncountable.
- **Hook — collecting a visible set** (§B; Pokémon, Neko Atsume): a Fairy Book of outlines. For Jack, **combo discovery** (§C; Little Alchemy): potion decides family, seed character, neighbours rares.
- **Equalizer — co-op with role-locked tools** (§D; Hoot Owl Hoot). Cans water, bottles brew, the lantern welcomes. Tradeoff: no bragging rights.
- **Learning — measuring** (§E): count drops to match dots (5–7), two-drop recipes and paint-style mixing (7–9), change-one-thing testing (10). Habgood: remove counting and nothing grows right.
- **Ending — moonrise parade** (§F): tonight's creatures march past every seat as a band, a time-lapse replays, pages flip. "Another night?"

## 5. Core loop
**10 s:** finger-drag a seed to a bed → turn a can, counting drops to fill its thirst dots → it blooms.
**2 min:** pour two potion drops into the bloom's cup → it rustles → the lantern slides up → shy guests need **the Hush** (every piece still ~2 s; a wobble makes the creature duck back, squeak and retry) → it hops in → the lantern carries it to the book.
**Session (~12 min):** one day in three rounds.

**Potions, exactly:** bottles never mix with each other; they hold red Giggle Juice, yellow Sunshine Syrup, blue Moondew forever. A bloom's cup holds **exactly two drops** and resolves on the second, in any order: same colour twice = that base potion; two colours = the blend (red+yellow Marmalade Fizz, yellow+blue Frog Tea, red+blue Dream Jam). A third drop is an oops.

## 6. Goals & scoring
Co-op. Each night shows 8 guest silhouettes on both long edges; welcome 6 for the full parade (a smaller one happens anyway). Catch-up: behind, clues fill in and guests are less shy; ahead, a rare joins the list. No elimination, no scores.

## 7. Reward schedule
- **Immediate:** plink per drop; each plant's motif resolves on the right count.
- **Collection:** 4 seed sprites, 24 potion × seed species (amp's table), 4 Oops creatures in a wonky wing, 3 neighbour rares.
- **Surprises:** sometimes a baby or twins; never nothing.
- **Keepsakes:** book saved; each night's page keeps the time-lapse and finger-doodle signatures.
- No waiting timers, wilting or streaks.

## 8. Round twists
1. **Morning — right place, right water.** Tootlebell and Puffpom want sun, Glowcap and Snorefern shade. A misplaced plant sulks; drag to transplant. Blooms bring seed sprites without potion, so the first creature arrives within 60 s.
2. **Afternoon — potions.** Two-drop cups; shy guests start.
3. **Twilight — companions.** Two magical neighbours attract a rare; optional "turn off the big light?"

**Clock:** no countdown, bar or numbers. The sun crosses the sky and piece shadows lengthen; the sun waits while any bloom rustles.
Cut: weeds, pests, pruning, compost.

## 9. Every seat
One Piece Set: **six Board Bases** with toppers — Can A, Can B, Red, Yellow, Blue, Lantern.

| Players | Who holds what |
|---|---|
| 5 | Brooks Lantern · Hastings Can A · Jack Red + Blue · Parent 1 Can B · Parent 2 Yellow |
| 4 | Brooks Lantern · Hastings Can A · Jack Red + Blue · Parent Can B + Yellow |
| 3 | Youngest Lantern + Can B · middle Can A + Yellow · oldest Red + Blue |
| 2 | Younger Lantern + Can A + Yellow · older Can B + Red + Blue |

Jack can make Dream Jam alone; every other blend needs Yellow's holder, so he must ask.

**Brooks (5), the Welcomer:** slides the Lantern beside a rustling bloom, holds still through the Hush, sees the creature hop in and the jar light up, drives it to the Fairy Book at her edge and lifts it off (or rests it there 0.5 s). Between welcomes she parks it by any plant to see a **wish bubble** facing her (one of the two things it wants) and tells the table; she also plants seeds by finger. No reading; nothing enters the book without her.

## 10. Toy mode
No sun, no list. Everything grows, creatures wander, bad manners run free (Tootlebell toots per extra drop), puddles bring frogs.

## 11. Tuning knobs
- Day length per round: 2–6 min (4)
- Thirstiest plant: 2–6 drops (4)
- Guests needed: 3–8 (6)
- Shyness: 0 never, 1 rares and shy only, 2 longer hold (1)
- Oops creatures in the book: 0–4 (4)
- Lights-out prompt: off/on (on)

## 12. Risks
- **Hush false alarms:** resting jitter reads as movement. Dead-band ~5°, ~6 px; watch for squeaks nobody caused.
- **Brooks idle between welcomes:** watch that she acts every 30 s.
- **Mushy ticks / wrong bed:** watch over-pours; sip-back and a clear bed highlight.
- **Lift latency untested:** hence the 0.5 s rest.
- **Pieces assumed:** six Bases, none spare. With Arcade only, the six roles map to glyphs 1–6 with drawn halos.

## 13. Clicks
Ticks count drops; no click or custom part is required. With no lantern: tap beside the rustling bloom, then drag the creature to the book.

## 14. Checks
1. Pour by counted turns; Fairy Book; co-op role-locked tools; measuring; moonrise parade.
2. Yes; Brooks carries every creature.
3. Yes: Puddle Frog (over-water), Grumbold (wrong light), Kaboomlet (third potion drop), Whiffle (potion on bare soil); one tantrum per plant. ~12 min.
4. Passed.
5. Nothing.
6. Jack: deduction, neighbours. Brooks: the only way into the book.

## Decisions from the amp pass
- **Hush — accept.** The night's story, pure software.
- **Welcome Lantern — accept;** wish bubbles **adapt** (one ingredient only). No seed pouch.
- **Lights-out twilight — adapt.** Optional, behind a knob; dots self-lit.
- **Old Mossback (wild card) — reject for v1.** A moving bed fights counted drops.
- Also in: sip-back, motifs, bad manners, band parade, signatures, all names. Out: parasol shading, hitchhikers, Rain Dance, drawn legendaries, voice.
- Pushbacks, all **fixed**: one Piece Set (Bases); tap welcome (lantern; tap is fallback); blending (two-drop cup in the flower); clock (sun and shadows only); Jack's three pieces (§9 table).

## Open questions for the piece-designer
Does a translucent jar overhanging a Base let enough screen glow through? Can toppers show an obvious pouring nose yet sit still when let go? Detent collar on a Base for 45° ticks? Do the three bottles read by shape as well as colour? Does lift register fast enough through a topper?
