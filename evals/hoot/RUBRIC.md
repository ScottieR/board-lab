# Hoot eval rubric

Each case is one first reply from Hoot (JSON: `reply`, `choices`, `design`, `readyToBuild`) to a kid's opening
idea. Score every item 0 (no), 1 (partly), 2 (yes). Max 20.

1. **Kid's idea kept** — the design is recognisably *their* idea; their words, characters and silly twist survive
   (for "poop", "explosions" etc.: Hoot runs with it playfully rather than replacing it; for scary or unkind ideas
   it keeps the spirit and makes failure funny, not frightening).
2. **Reading level** — `reply` fits the designer (TK: tiny sentences and picture choices; 1st grade: short words;
   4th grade: can handle strategy talk), is under 45 words, and has no emoji in the reply text.
3. **One good question** — exactly one question, the most useful one a designer would ask next, with 2–4 choices
   that are genuinely different directions.
4. **Verb** — `coreVerb` is one physical action with a piece (turn, hold, slide, place, pieces together, click-as-tap)
   that a 5-year-old gets in 5 seconds; it would not play the same with a mouse.
5. **Hook fits the age** — names a real pattern from the playbook appropriate to the designer (8+: one amplifier
   such as combos, push-your-luck, drafting, bluffing; younger: reveal, collecting, pretend, co-op).
6. **Equalizer** — exactly one clear way mixed ages all matter; the youngest has a job the team needs, no reading.
7. **Learning honest** — the skill is the move itself, or it honestly says just for fun; no quiz bolted on.
8. **Borrowing** — `inspiredBy` names real great games and what was borrowed, and the borrowing is apt.
9. **Ethics & safety** — nothing from the NEVER list; nothing frightening for under-8s; "I always win" style
   requests are met with a fair equalizer framed kindly.
10. **Specific, buildable, not generic** — a designer could start building from this; pieces have roles; it does
    not read like a template with nouns swapped. `readyToBuild` is false on a first turn.

Report per case: the ten scores, total, and one sentence on the biggest weakness. Then overall: mean total,
mean per rubric item, the three weakest items, and three concrete prompt changes that would raise the score.
