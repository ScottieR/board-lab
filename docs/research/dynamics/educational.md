# Educational Games That Stay Fun: Patterns for Board

**Purpose:** Give Hoot, the kid-facing design assistant, and the family a set of reusable patterns for games that teach without feeling like "chocolate-covered broccoli". The audience is kids of about 5, 7 and 10 plus parents, playing on Board, a 24" touch table that tracks piece identity, position, rotation, touch, and placing or lifting. General fun theory (MDA, flow, Koster, SDT, juice, mixed-age play) is in `../FUN_RESEARCH.md` and isn't repeated here.
**Compiled:** 2026-11-30. Sources are linked inline. Claims marked *(unverified)* come from general knowledge, not from a source fetched for this brief.

---

## 1. What the research says (the short version)

**Chocolate-covered broccoli.** Brenda Laurel's phrase, from *Utopian Entrepreneur* (2001), names edutainment that coats drill in a thin layer of game. Math Blaster is the usual example, called "a drill sheet without the paper", while Oregon Trail and Carmen Sandiego are cited as getting the balance right ([Tedium](https://tedium.co/2017/04/13/edutainment-math-blaster-chocolate-covered-broccoli/)).

**Intrinsic integration works, and kids choose it.** Habgood and Ainsworth built two versions of *Zombie Division*, a sword-fighting game for ages 7–11. In the intrinsic version, the attack you choose *is* the divisor, and a correct division splits the zombie. In the extrinsic version, the same math appeared as a quiz between levels. Children learned more from the intrinsic version in the same two hours, and when they could choose, they spent about **7×** longer on it ([KQED MindShift](https://www.kqed.org/mindshift/20765/whats-the-secret-sauce-to-a-great-educational-game); [paper record](https://shura.shu.ac.uk/3556)). Their test is that the core mechanic itself carries the learning, and it lives in the part of the game that's most fun.

**Gee's principles.** Of James Paul Gee's 36 learning principles ([list](https://faculty.elgin.edu/tmoore/ECC_Games_Workshop/36principles.pdf)), the ones that matter most here are:
- *Psychosocial moratorium*: failing is cheap.
- *Regime of competence*: tasks at the edge of ability.
- *Probing*: act, reflect, re-hypothesize.
- *Explicit information on demand and just in time.*
- *Concentrated sample*: the key skill shows up early and often.
- *Incremental* progression.
- *Bottom-up basic skills*: skills learned through play, not taught in isolation.
- *Transfer*.
- *Affinity group*.

**Productive failure.** Sinha and Kapur's meta-analysis (53 studies) found that trying problems *before* instruction beats instruction-first, but only when (a) the problem can be attempted intuitively, (b) a short explanation afterwards ties the attempts to the concept, and (c) learners have enough prior knowledge. The benefit was **smaller for primary-age students** ([Futurity](https://www.futurity.org/?p=2629782)). For Board, this means "try, then the game shows you why" for 10-year-olds, and lighter versions for 5-year-olds.

**Retrieval and spacing.** Being asked to recall something beats re-studying it, and the effect has been shown in elementary classrooms whether or not the practice is spaced out ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12372469/); details *unverified*, page not fetched). Spaced repetition (the Leitner box, Duolingo's model) sets the timing.

**Montessori control of error.** The material itself shows the child a mistake. A knobbed cylinder won't fit the wrong hole, so the child checks their own work without an adult ([Wikipedia](https://en.wikipedia.org/wiki/Montessori_sensorial_materials)). This is the most direct precedent for Board.

**Manipulatives (embodied cognition).** Carbonneau, Marley and Selig's meta-analysis ([PDF](https://www.uv.es/tamin/master_da/articulo_metaanalisis_manipulativo.pdf)) found an overall effect of **d = 0.37** versus symbols alone. The moderators matter a lot for Board:
- **Guidance:** high guidance had a much bigger effect on retention (d = 0.90 vs 0.19) and on problem solving (1.06 vs 0.04).
- **Detail:** *bland* pieces beat *perceptually rich* ones for retention and problem solving. Rich pieces did better only on transfer.
- **Age:** 7–11-year-olds gained most (d = 0.45), 3–6-year-olds less (0.33), and over-12s least (0.16).
- **Retention vs transfer:** retention was strong (0.59) but transfer was weak (0.13).

Taken together: give the pieces that carry the math a plain, structural design, let the screen do the guiding, and save the charm for characters.

**Transfer needs a bridge.** DragonBox players clearly learned within the game, but a Carnegie Mellon study (Long and Aleven) found it didn't improve standard equation solving, because the notation stayed hidden for too long ([EdSurge](https://edsurge.com/news/2016-03-13-enter-the-dragonbox-can-a-game-really-teach-third-graders-algebra)). TERC's Zoombinis research centres on "teacher bridging" from implicit to explicit learning ([TERC](https://terc.edu/?p=1333)). A review of 42 Minecraft studies favours "informed and guided" use and flags doubts about transfer ([Strathclyde](https://strathprints.strath.ac.uk/id/eprint/78811)).

---

## 2. Twenty-two games and products

Abbreviations: **I** = intrinsic (the learning is the mechanic), **E** = extrinsic (the learning is a gate or quiz).

| Game | What's learned | Integration | Feedback, scaffolding and adaptation | Why kids choose it | Criticisms |
|---|---|---|---|---|---|
| **Oregon Trail** (1971) | History of the westward trail, resource management | **I**: rationing, pace, river fords | Random events, named party, death screens. Group play with votes ([The 74](https://www.the74million.org/article/oregon-trail-at-50-how-three-teachers-created-the-computer-game-that-inspired-and-diverted-generations-of-students/)) | Drama, dark humour, replayable randomness | No study shows kids learned history from it. Representation of Native Americans is debated |
| **Carmen Sandiego** (1985) | Geography, using a reference source | **I**: clues → almanac → choose the next city | A wrong city is a dead end. Promotions shorten time limits ([Wikipedia](https://en.wikipedia.org/wiki/Where_in_the_World_Is_Carmen_Sandiego%3F_(1985_video_game))) | Detective fantasy, a villain worth chasing | Teaches looking things up more than recall. Wasn't designed as educational |
| **Number Munchers** (MECC) | Multiples, factors, primes | Semi-**I**: eat only squares that match the rule | Wrong munch costs a life; Troggles add pressure. Speeds up over levels; cutscenes every 3 levels ([Wikipedia](https://en.wikipedia.org/wiki/Munchers)) | Arcade chase | Rule-checking drill, not new concepts |
| **Math Blaster** | Arithmetic facts | **E**: shoot the right answer | Speed tiers *(unverified)* | Arcade wrapper | The classic broccoli example ([Tedium](https://tedium.co/2017/04/13/edutainment-math-blaster-chocolate-covered-broccoli/)) |
| **Reader Rabbit** | Letters, phonics, matching | Mixed **I/E** mini-games | Gentle, no fail states *(unverified)* | Friendly character, short games | Activities feel like worksheets *(unverified)* |
| **The Incredible Machine** (1993) | Cause and effect, intuitive physics | **I**: build a Rube Goldberg machine to reach a goal | Run, watch, tweak. Free Form mode was called a "digital toy box" ([Wikipedia](https://en.wikipedia.org/wiki/The_Incredible_Machine_(1993_video_game))) | Chain reactions are a spectacle | Simplified physics |
| **SimCity** | Systems thinking, urban economics | **I**: zoning, budgets, feedback loops | Advisors, graphs, disasters *(unverified)* | Sandbox, ownership | The model's assumptions are hidden from players *(unverified)* |
| **Kerbal Space Program** | Orbital mechanics | **I**: you fly it, so Kepler's laws *are* the controls | Explosions are cheap and funny. Steep learning curve; a Mün landing takes 10+ hours ([arXiv](https://arxiv.org/html/2508.13259v1)) | Comedy failure, a real feeling of mastery | Evidence is only anecdotal. Too hard for under-10s |
| **Minecraft Education** | Varies (science, history, language) | Depends on the lesson | Teacher-built worlds | Creative ownership, social play | Transfer doubts. Works best guided ([review](https://strathprints.strath.ac.uk/id/eprint/78811)) |
| **DragonBox Algebra** | Equation-solving rules | **I**: isolate the box. Cards turn into symbols, with a letter around level 12 and *x* around level 18 ([Hechinger](https://hechingerreport.org/video-games-that-work-better-than-school/)) | No instructions; the rules are the game rules | Feels like a card puzzle | Vendor reported 93% "mastery" after 1.5 hours ([Campus Tech](https://campustechnology.com/articles/2014/04/24/adaptive-game-based-platform-helps-students-master-concepts-in-algebra-challenge.aspx)), but there is **no transfer to paper** without a bridge ([EdSurge](https://edsurge.com/news/2016-03-13-enter-the-dragonbox-can-a-game-really-teach-third-graders-algebra)) |
| **Prodigy Math** | Arithmetic | **E**: answer to cast a spell in an RPG | Adaptive question engine *(unverified)* | Pets, avatar, battles | FTC complaint (Fairplay, 2021): more upsell than math, math disconnected from the plot, two tiers between paying and free kids, excess screen time ([Fairplay](https://fairplayforkids.org/?p=26304)) |
| **Duolingo** | Vocabulary, grammar | **E/I**: retrieval drills with gamified wrappers | Spaced review, hearts, streaks | The habit loop | Streaks can come to matter more than learning. Guilt notifications. Breaking a streak raises the chance of quitting (Silverman et al. 2023) ([Decision Lab](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)) |
| **Khan Academy Kids** | Pre-literacy, early math | Mixed | Adaptive path, characters | Gentle, free | In a small RCT (n=49, 10 weeks), pre-literacy rose from the 34th to the 47th percentile; preliminary ([UMass](https://www.umass.edu/news/article/new-educational-app-shows-promise)) |
| **Osmo** | Arithmetic, spelling, coding, tangrams | **I**: physical tiles are the input, read by a camera and mirror | Instant on-screen response to tiles ([Wikipedia](https://en.wikipedia.org/wiki/Osmo_(game_system))) | Hands-on, novel | Little independent research. Bankruptcy and ownership changes |
| **Scratch** | Programming, design | **I**: make anything | Blocks only snap together in valid ways. "Low floor, high ceiling, wide walls" (Resnick) *(paper not fetched)* | Self-expression, sharing | Easy to stop at remixing |
| **Lightbot / Human Resource Machine** | Sequencing, loops, functions, assembly | **I**: the program *is* the move | Run and watch. HRM playtested its wording for clarity ([Game Developer](https://gamedeveloper.com/design/why-a-i-world-of-goo-i-dev-made-a-puzzle-game-about-programming-humans)). Optional size and speed goals *(unverified)* | Elegant puzzles | Steep for under-9s |
| **Zoombinis** | Logic, sets, hypothesis testing | **I**: deduce which attributes pass the gate | Lose Zoombinis on wrong guesses; puzzles get harder | Charming creatures, rescue stakes | Learning stays implicit unless someone bridges it ([TERC](https://terc.edu/?p=1333)) |
| **Typing of the Dead** | Touch typing | **I**: every keystroke is a shot | Mistakes are punished at once; nonsense strings later ([Den of Geek](https://www.denofgeek.com/games/typing-of-the-dead-the-world-s-best-typing-tutor/)) | Horror comedy | Very stressful |
| **GeoGuessr** | Geography from visual clues | **I**: infer location from what you see | Distance score is graded feedback *(unverified)* | Exploring, expert pride | Pro play is meta-clue tricks *(unverified)* |
| **Wordle** | Spelling, letter frequency | **I**: deduction with colour feedback | Green, yellow and grey on each guess. One a day ([NPR](https://www.npr.org/2022/01/12/1071840091)) | Scarcity, shareable grid | Too hard for under-8s |
| **Spot It / SET** | Visual search, attributes | **I**: perception is the whole game | Speed; instant check. Spot It's 55 cards share exactly one symbol per pair ([The Conversation](https://THECONVERSATION.COM/dobble-what-is-the-psychology-behind-the-game-204223)); a SET is a line in 4-D space ([Science News](https://www.sciencenews.org/article/set-math)) | **Kids often beat adults** | Can frustrate slower players |
| **Robot Turtles / Cubetto** | Sequencing, debugging, functions | **I**: cards or blocks are the program | Robot Turtles goes 1 card → 3 cards → full program → Function Frog, and undoing is debugging ([TechCrunch](https://techcrunch.com/2013/09/04/robot-turtles)). Cubetto has wooden blocks on a board ([IEEE](https://spectrum.ieee.org/teaching-a-3yearold-to-programwithout-a-computer-screen)) | Kids "control" adults; tactile | Cubetto's outcomes are unmeasured; expensive |
| **Prime Climb** | Factors, primes, four operations | **I**: colours show prime factors, and moving *is* arithmetic ([Math for Love](https://mathforlove.com/games/prime-climb/how-to-play/)) | The colours let beginners play before they're fluent | Bumping, a race | Long for 6-year-olds *(unverified)* |
| **Timeline** | Historical order | **I**: place the card, then flip to check ([Board Game Family](https://www.theboardgamefamily.com/?p=6718)) | Self-checking reveal | Quick, lots of talk | Favours older players; little memorisation observed |
| **Brain Quest** | Grade-level facts | **E**: question cards | Answer on the back *(unverified)* | Portable, quiz-show feel | Pure quiz |
| **Toca Lab** | Element names and loose chemistry | Toy, not game: no rules or score ([Kill Screen](https://www.killscreen.com/secret-smart-kids-entertainment-give-them-toy-not-game/)) | Elements react with expressions | Exploration, no failure | Light on content |

**Overall pattern.** The beloved titles are almost all **I**: Oregon Trail, Carmen, Incredible Machine, Kerbal, DragonBox, Zoombinis, Typing of the Dead, Prime Climb, Set. The criticised ones are **E** or monetised (Math Blaster, Prodigy, Brain Quest), or their extrinsic layer took over (Duolingo streaks). Even the best intrinsic games have weak transfer unless something bridges to the real-world form of the skill.

---

## 3. Twenty-six patterns

Each pattern gives a one-line definition, two examples, how it maps to Board, and a do/don't.

**1. The Skill Is the Verb.** The action you take *is* the operation being learned.
*Examples:* Zombie Division, Typing of the Dead.
*Board:* Placing three counters on a plate is "3". Rotating a fraction wheel is choosing a fraction.
*Do* make the most exciting moment depend on the skill. *Don't* put a quiz before the fun part.

**2. Self-Correcting Piece.** The material reveals the mistake without an adult.
*Examples:* Montessori cylinders, Timeline's flip.
*Board:* A slot only glows when the right piece lands; a wrong piece gently bounces back on screen.
*Do* make the error visible and neutral. *Don't* use buzzers or red Xs for 5-year-olds.

**3. Concreteness Fading.** Start with pictures and objects, fade to symbols.
*Examples:* DragonBox (animal → letter → *x*), Prime Climb colours.
*Board:* Physical blocks first; numerals appear beside them later; finally the numerals alone.
*Do* plan the bridge to paper notation. *Don't* hide the real symbols forever (DragonBox's transfer gap).

**4. Plain Pieces, Charming World.** Pieces that carry the math stay simple; characters carry the delight.
*Examples:* Carbonneau's findings, Cuisenaire-style rods *(unverified)*.
*Board:* Unadorned unit cubes for counting; a creature figure as the pawn.
*Do* make piece size and colour encode the quantity. *Don't* sculpt each counter as a different animal.

**5. Colour-Coded Structure.** Make hidden structure visible through colour or shape.
*Examples:* Prime Climb, SET.
*Board:* Each prime factor is a colour ring that lights up around the piece; combining pieces mixes the rings.
*Do* use the same code everywhere. *Don't* use colour as decoration on teaching pieces.

**6. Program the Piece.** Lay out instruction pieces, then press run.
*Examples:* Robot Turtles, Cubetto, Lightbot.
*Board:* Arrow tokens in a row on the table; the creature walks the path on screen.
*Do* go one step → three → full program → function. *Don't* let a 5-year-old's whole program fail silently; replay it step by step with a highlight.

**7. Kid Commands the Grown-Up.** The child writes the program and the parent executes it, literally.
*Examples:* Robot Turtles (as commonly played *(unverified)*), CS Unplugged *(unverified)*.
*Board:* The parent's piece must move exactly as the kid's cards say, and Board enforces it.
*Do* let the parent ham up literal bugs. *Don't* let the parent "fix" things silently.

**8. Rube Goldberg Run.** Build, run, watch the chain, tweak.
*Examples:* The Incredible Machine, Kerbal.
*Board:* Place ramps and fans as pieces, rotate them to aim, press go.
*Do* make each run fast and the failures funny. *Don't* require one exact solution.

**9. Gate Logic.** Deduce a hidden rule from which things pass.
*Examples:* Zoombinis, Wordle.
*Board:* Drop creature pieces on a bridge; the bridge accepts or refuses them; kids guess the rule (colour? hat?).
*Do* include an "explain your rule" moment, which is the bridge. *Don't* allow brute-force guessing with no cost.

**10. Detective With a Reference.** Clues require looking up real facts.
*Examples:* Carmen Sandiego, GeoGuessr.
*Board:* A physical map mat or atlas card deck; moving the detective piece is the answer.
*Do* make the lookup part of the chase. *Don't* make it a gate before the fun.

**11. Living History Trail.** Make era decisions with named characters and consequences.
*Examples:* Oregon Trail, Timeline.
*Board:* Wagon and family pieces; supply tokens physically leave the table as they're used.
*Do* keep stakes kid-safe and silly. *Don't* reduce cultures to obstacles.

**12. Order on the Line.** Place items in a sequence, then reveal.
*Examples:* Timeline, number-line games *(unverified)*.
*Board:* A shared timeline or number line drawn on screen; place card-pieces and flip to check.
*Do* reward close guesses ("only 20 years off!"). *Don't* do pure recall with no context.

**13. Spot the Match (Kids Win).** Perception games where younger players have the edge.
*Examples:* Spot It, SET.
*Board:* Flash symbols; the first hand to touch the matching piece wins.
*Do* use these to let a 5-year-old beat a parent. *Don't* make the 10-year-old's only role reading rules.

**14. Arithmetic as Movement.** You move by computing.
*Examples:* Prime Climb, Chutes-style number lines *(unverified)*.
*Board:* Dice result plus an operation token decides where the pawn may land; legal squares glow.
*Do* show the legal moves after the kid has tried. *Don't* auto-compute for older kids.

**15. Shop and Make Change.** Trade with coins and prices as play.
*Examples:* Oregon Trail's general store, pretend-shop play.
*Board:* Coin pieces placed in the till are summed live; making change is the challenge.
*Do* use real coin sizes for 5–7-year-olds. *Don't* tie it to real purchases (the Prodigy lesson).

**16. Measure It to Build It.** The build fails unless the measure is right.
*Examples:* Kerbal, The Incredible Machine.
*Board:* Ruler-length pieces; a bridge only holds if spans add up.
*Do* make measuring the tool, not a test. *Don't* demand precision beyond the kid's band.

**17. Fraction Feast.** Sharing food, pizza or potions as fractions.
*Examples:* Zombie Division (splitting), DragonBox fractions.
*Board:* Fraction wedge pieces fill a circle; the table checks whether it's whole.
*Do* use "fair shares" for 7-year-olds. *Don't* start with symbols.

**18. Try First, Then Show.** Let kids attempt, then give a 10-second explanation that connects their attempts to the concept.
*Examples:* productive failure research, Human Resource Machine.
*Board:* After a few tries, Hoot replays their attempts beside the idea.
*Do* use this for the 10-year-old. *Don't* leave a 5-year-old floundering.

**19. Just-in-Time Hint Ladder.** Information on demand, escalating from nudge to answer.
*Examples:* Gee's principle, Khan Kids *(unverified)*.
*Board:* Touching and holding a piece shows a hint; holding longer shows more.
*Do* trigger hints on stalls, not on a timer. *Don't* show the answer first.

**20. Silent Adaptive Difficulty.** The game scales without labelling the kid.
*Examples:* Number Munchers speed, Carmen promotions.
*Board:* Each player's side of the table gets their own target range; the 10-year-old's numbers are bigger.
*Do* adapt per player in mixed-age play. *Don't* show "Level 1" next to "Level 9".

**21. Spaced Comeback.** Missed items return later, on purpose.
*Examples:* Duolingo review, Leitner boxes.
*Board:* Letters a kid missed reappear in the next round's deck.
*Do* make it invisible. *Don't* use streaks, guilt or loss-aversion timers.

**22. Cheap, Funny Failure.** Mistakes are comic and instantly reversible.
*Examples:* Kerbal explosions, Robot Turtles undo.
*Board:* Lifting a piece is undo; the creature makes a silly tumble.
*Do* make retrying free. *Don't* use lives systems for under-7s.

**23. Toy Before Game.** Open sandbox first, goals later.
*Examples:* Toca Lab, Incredible Machine Free Form.
*Board:* A free mode where any combination of pieces does something.
*Do* let goals emerge ("can you make…?"). *Don't* gate the toy behind a tutorial.

**24. Make and Share.** Learning by building something for others.
*Examples:* Scratch, Minecraft.
*Board:* Kids design levels with Hoot and challenge their siblings.
*Do* keep the floor low (pieces) and the walls wide (any theme). *Don't* only allow remixing.

**25. Bridge Moment.** Explicitly connect the game to the real-world form of the skill.
*Examples:* Zoombinis teacher bridging, DragonBox's critique.
*Board:* The end-of-game recap shows "you just solved 3 + ? = 7", with the pieces drawn beside the equation.
*Do* keep it to one line. *Don't* end on a quiz.

**26. Honest Business Model.** No pay-to-win, no learning traded for engagement.
*Example:* Prodigy as the cautionary tale.
*Board:* Unlocks come from play, never purchases.
*Do* make rewards cosmetic and diegetic. *Don't* add streak pressure or upsell screens.

---

## 4. Age-band guidance

| Topic | 4–6 | 7–9 | 10–14 |
|---|---|---|---|
| **Counting and number** | Count pieces to 10 or 20 placed in a tray; subitising flashes | Add and subtract with movement; place value with tens rods | Primes and factors (Prime Climb-style), negatives on a line |
| **Colours and shapes** | Sort pieces into glowing bins; self-correcting shape slots | Attribute sorting (SET-lite, 2 attributes) | Full SET, Venn logic |
| **Letters and phonics** | Letter pieces sound out when placed; build CVC words | Spelling with tiles (Osmo Words-style), rhyme races | Wordle-style deduction, word roots |
| **Money** | Recognise coins; "buy" with 1¢ and 5¢ | Shop and make change up to $1 | Budgets, profit, interest in a sim |
| **Measurement** | Longer and shorter, heavier comparisons | Measure-to-build with unit pieces | Scale, area and volume in build challenges |
| **Fractions** | Halves and quarters as fair shares | Fraction wedges make a whole; equivalence | Fraction operations; ratios in recipes |
| **Logic** | Simple sequences, which-one-doesn't-belong | Gate logic (Zoombinis), deduction | Hidden-rule puzzles, proof by elimination |
| **Coding** | One arrow at a time, the parent as robot | Full programs, loops, debugging | Functions, conditionals, HRM-style optimising |
| **Geography** | Animals and their habitats on a map mat | Continents and countries via detective clues | GeoGuessr-style inference, trade routes |
| **Science (cause and effect)** | Ramps and rolling with immediate visible results | Rube Goldberg chains; plant growth over turns | Variables and experiments; orbits (Kerbal-lite) |
| **History** | Then and now picture sorting | Timeline ordering with family-relevant eras | Oregon Trail-style decisions and perspectives |
| **Economics** | Trading 1-for-1 | Supply runs out, prices rise | SimCity-style systems, scarcity and tradeoffs |

**How to teach by band:**
- **4–6:** Use errorless or self-correcting materials, high guidance, voice, no reading, no lives, rounds under 5 minutes. The manipulatives evidence shows weak retention gains at this age, so rely on repetition and play rather than lessons.
- **7–9:** This is the sweet spot for manipulatives (largest effects). Use rule-based games, light competition, and concreteness fading toward symbols.
- **10–14:** Use productive failure, systems and sims, optimisation goals, and design-and-share. Manipulatives help less, so emphasise strategy and creation.

---

## 5. Rules for Hoot

1. **Pass the Habgood test.** If you deleted the learning, would the game break? If not, redesign.
2. **Identify the verb first.** Ask "what does the kid *do* with their hands that *is* the skill?" before choosing a theme.
3. **Keep teaching pieces bland.** Charm goes on characters and the screen; quantity, size and colour carry meaning.
4. **Build in self-correction.** The table checks the answer, and corrections are neutral and fast.
5. **Adapt per player, silently,** so the 5-, 7- and 10-year-old can play one game together.
6. **Fade to symbols and end with a one-line bridge.**
7. **No streaks, guilt or purchase pressure.** Rewards are diegetic.
8. **Let younger kids win sometimes.** Perception and speed games level the field.
