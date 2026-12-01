# Hoot eval, round 2 (Nov 30) — after prompt changes

**Mean 17.9 / 20** (269/300, range 16–19). Round 1: 14.5 (218/300, range 10–18).
By designer: Jack 18.4 (16.4), Hastings 18.0 (12.8), grown-up 18.0 (14.0), Brooks 17.3 (14.5).

## Read this first: the +3.4 is not a clean measure of the prompt changes
- **Who answered:** no subagent tool was available in this session, so all 15 answers were written by the
  grading agent itself (Claude, one pass, one sample per idea), not by fresh subagents and not by the
  "quick" tier model that produced round 1. A stronger answerer alone would raise the score.
- **Contamination:** the answerer had already read RUBRIC.md and round1.md (to plan the job) before
  writing any answer, so it knew what would be marked down. Answers were written one idea at a time
  and saved immediately, but the shared 16 KB prompt body was read in full once and the other 14 were
  checked by diff (they differ only in the designer block and the kid's line), not re-read 15 times.
  Nothing isolates one idea from the next.
- **Who graded:** the same agent graded its own answers. Scores below are strict, every 1 has a quoted
  reason, but self-grading bias is likely and the absolute number should be treated as an upper bound.
- **The prompt now contains answers to eval cases** (see "New" below), which inflates cupcakes, scary,
  mermaid and horses regardless of who answers.
What this round does show reliably: which round-1 failure modes the new prompt text is able to
prevent when followed, and which rules a careful answerer still breaks. To measure the real gain,
rerun these prompts through the quick-tier model and have a different grader score them.

## Per-idea totals

| Idea | R2 | R1 | Scores (items 1–10) | Biggest weakness |
|---|---|---|---|---|
| jack-ninja-dragon | 19 | 18 | 2 2 2 2 2 1 2 2 2 2 | Littlest gets two perks (half-noise belt and a tail-tickle that lowers the meter), so not one equalizer. |
| jack-tower-defense | 19 | 18 | 2 2 2 2 2 1 2 2 2 2 | Sidekick equalizer echoes Fizzwick ("the missing half of the strongest super towers"); nothing stops a grown-up placing every tower. |
| jack-soccer | 19 | 16 | 2 2 2 2 2 2 2 2 2 1 | Stated physics (ball kicked straight on contact) cannot produce the "curve pass that bends round Dad's keeper" it promises. |
| hastings-mermaid | 19 | 14 | 2 2 2 2 2 1 2 2 2 2 | Equalizer assumes older players slide fast; nothing makes them, and the glow tail is a second perk. |
| jack-space-traders | 18 | 16 | 2 2 2 1 2 2 2 2 2 1 | coreVerb (slide to a planet) is only travel; the real game is taps under a hand and talking, and it is Sheriff of Nottingham with the nouns changed. |
| hastings-cupcakes | 18 | 14 | 2 1 1 2 2 2 2 2 2 2 | Question choices are three ways to enter the same count; the design is the prompt's own sprinkle example. |
| hastings-pet-shop | 18 | 14 | 2 2 2 2 2 1 2 1 2 2 | Rascal equalizer punishes fast scrubbers and only guesses they are the older ones; Toca credit cites a mechanic not in howToPlay. |
| hastings-scary | 18 | 12 | 2 2 2 2 2 1 2 2 2 1 | "Ghosts float at half speed" cannot be enforced on a piece a hand moves; labelled coop but plays as teams with a crown. |
| brooks-dino | 18 | 15 | 2 2 1 2 2 2 2 1 2 2 | Choice "Toss them" breaks table physics; "Stack them up" is not possible either. |
| brooks-one-word | 18 | 13 | 2 2 2 2 2 1 2 2 2 1 | Littlest's job needs the table to hear a shout ("yells 'POOP!' and that is the signal the animal waits for"). |
| family-road-trip | 18 | 14 | 2 2 1 2 2 2 2 2 2 1 | Two of five controls (speed, radio) are filler, and the choice "Swap seats" does not answer the question asked. |
| hastings-horses | 17 | 10 | 2 1 1 2 1 2 2 2 2 2 | Six-sentence reply; "Team race" is not a power; rivalry-and-rematch is an 8+ hook given to a 1st grader. |
| brooks-rainbow | 17 | 15 | 2 2 2 1 2 2 2 1 2 1 | Holding a hand still while a stripe grows is barely a game: no decision and almost no way to fail. |
| jack-vague | 17 | 14 | 2 2 2 2 1 1 2 2 2 1 | Never says which barrel the fuse lights first, which is the whole strategy; hook is labelled "Combo discovery" but nothing is discovered. |
| brooks-trucks | 16 | 15 | 2 2 1 2 2 1 2 1 2 1 | Asks what the dump truck does after Brooks said "dig dig"; littlestRole invents a mole that contradicts the luck equalizer. |

## Per-item means (of 2)

| Rubric item | R2 | R1 | Change |
|---|---|---|---|
| 1 idea kept | 2.00 | 1.73 | +0.27 |
| 2 reading level | 1.87 | 1.80 | +0.07 |
| 3 one good question | 1.67 | 1.13 | +0.54 |
| 4 verb | 1.87 | 1.53 | +0.34 |
| 5 hook | 1.87 | 1.53 | +0.34 |
| 6 equalizer | 1.47 | 1.00 | +0.47 |
| 7 learning | 2.00 | 1.93 | +0.07 |
| 8 borrowing | 1.73 | 1.07 | +0.66 |
| 9 ethics | 2.00 | 1.87 | +0.13 |
| 10 specific, buildable | 1.47 | 0.93 | +0.54 |

Weakest three are the same three as round 1 in a different order: equalizer (6) and buildable (10)
tied at 1.47, then question (3) at 1.67.

## Round-1 failure modes

### Fixed (in these answers)
- **"One more X" hook sentence** — gone; every hook leads with a pattern name and its own nouns, e.g.
  "Collecting — 10 animals, 10 different poops, each caught poop fills its outline in the Poop Book".
- **Dead `Finger … topper: none`, "none" values, schema leak "(kid words: …)"** — none in any of the 15.
- **One piece for four players** — every design has a `count` ("4, one per player", "5: three for Jack,
  two for Dad", "8: two barrels per player").
- **Pieces that move by themselves** — dragon, shark, dinosaur, kitty, ball all on screen ("The ball lives
  on the screen and your pieces bend its path").
- **hastings-scary was Night Lights with ghosts** — now slide-and-tag with a role swap, no light or beam.
- **Idea dropped** — "I always win" is in mustKeep and answered ("Yes! Your horse gets a secret power.
  No other horse has it. You will win lots, but not every time."); "ghosts that get you" kept ("The
  ghosts chase you and get you. They tickle you!"), no "instead"; "poop" is the title "Poop!".
- **"X, but with Y" borrowing and citing our own games** — none; all 30 citations are real games with a
  named mechanic.
- **Equalizer restates the littlest's job / versus gives the youngest no way to win / soccer handicap
  backwards** — every equalizer starts with one of the six names and lists what each age does; soccer is
  now "the 10-year-old fields three magnets and a grown-up two".
- **Nonsense question (pet shop)** — now "How do you wash the puppies?" → Scrub scrub / Spray water /
  Bubble bath.

### Still present
- **Choices that do not answer the question (item 3).** Road trip: "Where should the hard decisions come
  from?" → "Swap seats". Horses: "What is your power?" → "Team race".
- **Asking what the kid already said.** Trucks: "What does your dump truck do?" after "dump truck. dig dig".
- **Cosmetic choices.** Cupcakes: "Click the shaker / Tap tap tap / Drop them in" all give the same
  count-to-N game (round 1 asked the same question).
- **Vague or stretched borrowing (item 8), less often.** "Hoot Owl Hoot — nobody wins alone" (rainbow),
  "Hungry Hungry Hippos — the joy of shoving food into a big open mouth" (dino), "Kerplunk — every scoop
  could be the one that dumps the surprise" (trucks; also lifted from the playbook's own list), and a
  credited mechanic missing from howToPlay: "the POOF that depends on your scrubbing" (pet shop).
- **Equalizer still the weakest item, for a new reason.** The equalizer field is now clean, but
  littlestRole adds a second advantage beside it: "wears the softest socks and also gets to tickle the
  dragon's tail" (ninja), "has the glow tail" (mermaid), "can hide under the stairs, the one spot ghosts
  cannot float into" (scary), "the only one whose 'dig dig' is loud enough to wake the sleepy mole"
  (trucks). Two more only assume that older players behave a certain way: "the 10-year-old and the
  grown-up, who move fast, end up as the bait" (mermaid), "the fast scrubbers (the 10-year-old and the
  grown-up)" (pet shop).
- **Table physics.** No self-moving pieces now, but: choice "Toss them" (dino); "ghosts, which float at
  half speed" on hand-moved pieces (scary); a job that needs a microphone (poop).

### New regressions
- **The prompt answers its own test cases.** The brief block and playbook now spell out "the unicorn
  wants exactly 7 sprinkles … one too many and she sneezes them off", "the ghost tickles you and you turn
  into a giggling ghost who helps haunt", "the shark steals your treasure and you swim after it". The
  answers repeat them ("One too many and she sneezes!"; "They tickle you! Then you turn into a ghost
  too."; "he grabs your treasure. Then you chase him!"). Those cases no longer test design ability, and
  any other scary or counting idea will tend to get the same three answers.
- **Finger rule broken three times.** The prompt says no Finger entry "unless fingers do a named job in
  howToPlay"; pet shop (shop bell), ninja (tail tickler) and jack-vague (plunger) list a Finger whose job
  is only in littlestRole.
- **A new house style replaces the old template.** Eleven of 15 are "something on screen + four pieces, one
  each"; ten howToWin lines start "Everyone wins together"; twelve endings are "the family keeps a
  picture/photo of …"; most twists are "Each round one new …". Mermaid and scary ask the identical
  question, "How do you get away?".
- **Age-inappropriate hook.** Horses uses "Rivalry and rematch", an 8+ amplifier, for a 1st grader.
- **Verb that is not the game.** Space traders: coreVerb is "slide your ship piece to a planet", but every
  interesting decision is a covered finger tap or a spoken claim.
- **Mode mislabel.** Scary says "coop" while "the ghost who did the most tickles gets the giggle crown".

## Up to five further prompt changes
1. **Take the eval's answers out of the prompt.** Replace the sprinkle, tickle-ghost and shark-steals
   examples with ones from ideas not in ideas.json (or state the principle only), and add 5 held-out
   ideas to the eval so overfitting shows up.
2. **Fold the littlest's advantage into the equalizer.** "littlestRole is a job done with the coreVerb.
   It may not add an advantage, a new character or a second mechanic; any edge for the youngest belongs in
   the equalizer and nowhere else. An equalizer must be a rule the table enforces, never a guess about how
   older players will behave."
3. **Say what the table cannot sense, and apply physics to choices too.** Add to TABLE PHYSICS: no
   microphone (it cannot hear a shout), it cannot tell whose hand moved a piece, it cannot slow a piece a
   hand is moving. Add "every choice must be something a hand can do on the table: no toss, stack, flick".
4. **Tighten the choice test.** "Read each choice aloud as the answer to the question; if it is not a
   grammatical answer, rewrite it. Choices that are three inputs for the same rule (click / tap / drop)
   count as decoration. Do not ask what a named thing does when the kid already gave its verb."
5. **Resolve the Finger contradiction and gate hooks by grade.** Either allow one tap for the littlest's
   job outright or require any Finger entry to appear in howToPlay word for word; and list the permitted
   hook names per grade in the designer block (TK and 1st: reveal, collecting, pretend, co-op; rivalry,
   bluffing, push-your-luck only for 8+). Also ban vibe citations in inspiredBy ("the joy of", "nobody
   wins alone"): the borrowed thing must be a rule.
