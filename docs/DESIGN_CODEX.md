# Board Lab Design Codex

The rules the Studio's AI designer follows, and that every game in this repo is reviewed against. They're
distilled from `docs/research/FUN_RESEARCH.md` (MDA, Lazzaro, Koster, Meier, Swink, Toca Boca, Apple Design
Award winners, cozy builders) and from building the first three games. The bar: **something that could win an
Apple Design Award for Delight and Fun — made with and for our kids.**

---

> Pair this with `docs/GAME_DYNAMICS.md`: the codex says *how it should feel and look*, the playbook says
> *which proven game patterns to use* (verb, hook, equalizer, learning, ending).

## 1. Start from feelings, not mechanics

1. **Name 2–3 target feelings first** (from Sensation, Fantasy, Narrative, Challenge, Fellowship, Discovery,
   Expression, Submission). Every mechanic has to earn its place against them. Cut anything that doesn't.
2. **People fun is mandatory.** Every game must create moments that happen *between* the players: crossing
   beams, "it's over here!", a shared gasp at the reveal.
3. **One verb a 5-year-old gets in 5 seconds** sits at the center of the game. The depth comes from combining it,
   not from adding more verbs. Fizz Lab is "twist to pour"; Peek Park is "slide to look"; Night Lights is "turn to
   shine."
4. **Discovery beats instruction.** Players find secrets and combinations, and a visible collection (a Lab Book,
   found critters glowing) records what they've found.

## 2. Make it a Board game

5. **Use a physical superpower:** place, lift, turn, hold (hand on or off), slide, or several hands together. If
   the game plays the same with a mouse, redesign it.
6. **Rotation should matter.** It's the most underused input. Use it to aim, sweep, dial, pour, steer, or set "which
   way is up" for a player.
7. **The table has four sides.** Personal text faces its seat. Shared text appears twice, once facing each long
   side. Nothing important sits only in the middle under people's arms.
8. **The middle of the table is for play, the edges are for information.** Cards, scores and the Lab Book live on
   the edges. Celebrations pop up near each player's side, not over the action.
9. **Pieces are characters.** Name them, give them a facing "nose," and draw a halo or rim around them so the
   piece and its digital self read as one thing.
10. **The screen referees and reveals; people decide and persuade.** Automate the bookkeeping and leave the
    talking to the humans.

## 2b. Board's own piece rules (docs.dev.board.fun/guides/piece-interaction-design)

Checked against our rules in Dec 2026; these were missing and now apply to every game, preview and build.
- **Pace for hands, not reflexes.** Moving a piece takes longer than tapping. Make the game understandable with the screen off: the pieces alone show what is happening.
- **Sort every piece into Pawn, Action or Reaction** and let its shape say which: characters are Pawns (place and slide, never require twist or shake), tools are Actions (one affordance, stateless, fire on the frame "touched" turns true, visible and audible reaction), terrain is Reaction (placed once, consequences show on screen).
- **Introduce Place, then Slide.** Keep Twist, Shake and Trace for after about ten minutes of play. Never require two interactions at once.
- **Placement is the key signifier.** Glowing target, not a thin outline; confirm with sight and sound; about 200 ms hold-to-confirm; never snap mid-slide; never add smoothing on top of the SDK's; never auto-correct a player's piece.
- **Invalid moves explain themselves** (red outline or X plus a few words: "Already occupied", "Not your turn"). Silent rejection feels like a bug.
- **Rotation:** 5 degrees tolerance on a 90 degree snap is forgiving, 1 degree reads as broken; show deadbands at cardinal angles; the piece's shape must show its axis. A twist is a gesture (rate of change), rotation is a value.
- **Hold:** about 200 ms is comfortable, over 1.5 s feels stuck; give continuous feedback while holding (meter, rising tone). There is no touch edge event: diff the flag per frame, and only trust it on pieces (some, like Strata blocks, never report touched).
- **Shake and trace:** shake = rapid direction reversals for one contact (reset on lift, give audio since eyes are on the hand); trace = show a faint stencil, accept about 70% match, score while tracing.
- **Icons:** one silhouette icon per piece used everywhere and at every scale; show state by colour, fill or outline, not by swapping the icon. Fade action hints once the player shows understanding.
- **Tutorial in the first 30 seconds:** you pick the first interaction (an easy Place of the most important pawn), over-confirm the first success, let failure teach.
- **Design thresholds for drift:** a few millimetres and a few degrees; tracking drops on fast moves, angled lifts and hands covering the piece. Prototype on hardware early; simulators miss piece inertia and hand effects.
- **If a player would wish for a mouse, the mechanic is not native to Board.**
- **Our own pieces:** keep one glyph name table per game (never bake piece names into shared code); glyph ids are 1-based for pieces, 0 for fingers; a game can only use the glyph ids of the piece sets we own.

## 3. Everyone at the table plays, all ages

11. **The youngest player contributes something the team needs, without reading:** a finger glow for shy owls, the
    bell that delivers orders, the big reveal button.
12. **Teach by doing within 30 seconds.** No rules screen. The empty table shows one pulsing hint, and the first
    action is the tutorial.
13. **Players set difficulty through play, not menus:** a bigger lens, warm/cold hints, shy creatures that need two
    lights.
14. **Catch-up is invisible.** Raise the stakes in the last round, give the leader a harder target, and make busts
    soft. Never single out the leader visibly.
15. **No elimination, and nobody waits more than about 30 seconds.** Prefer simultaneous play.
16. **Failure is funny and quick to recover from.** A fizzle and a puff of smoke beat a buzzer. No game-over
    screens for under-8s.
17. **Every game has a toy mode:** the same world with no goal.
18. **Prevent quarterbacking in co-op** with private info, real time pressure, or role-locked powers.

## 4. Feel: juice with restraint

19. **Every touch, lift, slide and turn gets a visible and audible response within 100 ms.** Silence reads as
    broken.
20. **Polish the most-repeated action the most.** In Fizz Lab, the stir arc fills, the ticks rise in pitch, and the
    pour bursts.
21. **Things come alive:** idle bob, a tremble when you're close, pop-in with overshoot, settle with ease-out. Never
    teleport, never sit perfectly still.
22. **Scale the juice to the mood.** Party games get shakes and confetti. Cozy games get soft glows and chimes.
    Remove any effect that competes with the thing you just did.
23. **Sound is musical.** All effects are tuned to the style's root note, so stacking them sounds like a melody, not
    noise. Keep it soft and short, with no harsh buzzers.

## 5. Look: taste rules for every pixel

24. **One style card per game:** a small palette (ground, ground-2, two accents, glow, ink), one light source and
    glow color, and one rounded type voice. Never use default blue on white, pure black, or rainbow soup.
25. **Light is a material.** Decide where it comes from. Glows, beams, rim lights and soft shadows do more than
    detail does.
26. **Top-down, readable from any side.** Characters and props must look right when rotated. Lenses and cards turn
    content upright for whoever is looking.
27. **Every frame should be worth framing.** Leave negative space, give each screen one focal point, and keep
    background detail quieter than foreground.
28. **Consistency beats fidelity.** A simple, coherent style (flat shapes, gouache, chunky 3D) beats mixed
    high-detail assets. Generated images always include the style card's `artPrompt` and a reference image of an
    approved asset.
29. **Text is rare, big and rounded.** About 8 words at most on screen at once. Prefer icons and pictures, and
    narration for the youngest.
30. **Start from a world, not from components.** Every screen begins as a concept rooted in the subject's own
    materials and objects (a wooden workbench with a clipboard, a game box and brass dials; a potion shelf; a
    moonlit garden), then the UI is built from those objects. A layout of generic cards is not a concept.
31. **Avoid AI tells:** purple-blue gradients by default, emoji used as the *final* art for hero characters,
    centered walls of text, inconsistent outline weights, stock "glassmorphism," and generic sparkle on everything.
    Emoji are fine as placeholders and particles; hero characters get real art (code-drawn or generated in style).
    The "default kids' app kit" is an AI tell too: Fredoka/Nunito, a pastel background, identical white rounded
    cards with soft shadows, pill chips and emoji icons. (Learned from Studio v1, Nov 2026.)
32. **Show a before-and-after.** Worlds should visibly transform: a dark garden full of glowing friends, an empty
    Lab Book now full, barren land now in bloom. Replay it at the end.

## 6. Structure: sessions that end well

33. **Sessions run 5–20 minutes with a natural ending** (a full Lab Book, all critters found, the journey's end).
34. **Each round adds a twist before mastery turns to boredom:** a bigger crowd, decoys, a shy creature, a moving
    target, a new rule.
35. **Keepsakes carry over:** discoveries, a saved island, trail diaries, named characters. Use `Board.save`.
36. **No dark patterns:** no streak pressure, no loot boxes, no purchase prompts. Ever.

## 7. Kid-designed games: Studio rules

37. **The kid's idea is the design brief.** Keep their names, their silly twist and their drawings, even when a
    "better" design exists. Suggest improvements as options, one at a time.
38. **Use their own content:** their drawings as sprites, their recorded voices as sound effects, family names and
    inside jokes.
39. **Guarantee it plays.** Every change passes the check loop below before a kid sees it. If a change fails, the
    kid sees the last working version and a friendly "the gremlins are fixing it" moment.
40. **Ask one good question at a time,** like a game designer would. Offer picture choices to non-readers.
41. **After each playtest, suggest one "make it more fun" change** grounded in what happened ("nobody found the
    owl — make it glow a little?").

---

## The fun audit (run on every generated or edited game)

**Automated, in the headless simulator:**

- [ ] Typechecks, builds, and runs 60 s of scripted play with zero errors. Frame time stays under 16 ms on a mid
      laptop, as a stand-in for the device.
- [ ] Every input in the scripted playtest (place, lift, turn, hold, tap) changes the frame within 100 ms. This is
      checked by diffing screenshots.
- [ ] The empty table shows a prompt. The first goal is reachable by a scripted "naive player" within 60 s.
- [ ] Shared HUD text renders for both long sides. Nothing important sits in the middle 40% of the table for longer
      than 4 s.
- [ ] The palette uses only style-card colors (sampled from screenshots), and text stays under the word budget.

**Claude review, from screenshots and a short gameplay GIF, against this codex:**

- [ ] Can I say the target feelings and the one core verb? Does a physical superpower matter?
- [ ] What does the youngest player do? Is there a toy mode, and a twist per round?
- [ ] Is it frame-worthy: one focal point, coherent style, light used well?
- [ ] Is failure funny? Does it end naturally? Does anything feel like an AI tell?
