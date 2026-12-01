# Fairy Garden — changes after review

Full notes and tests for each item are in `5-code.md`, section "Round 2".

## Round 2 (from 6-review.md, round 1)

- Must fix 1: a lantern gone 8 s with a guest inside lets the guest hop back out on the table (`lantern-gone`).
- Must fix 2: no tap or click welcome while the lantern is on the table or was seen in the last 2.5 s; the bloom glows toward the lantern instead (`needs-lantern`).
- Must fix 3: resting in a book zone releases only after the lantern has moved 80 px from where the guest hopped in.
- Should fix 1: "Another night?" takes a quick tap on a book after the prompt shows and the band has done a lap; stragglers go into the collection first.
- Should fix 2: a welcome survives the lantern dropping out of tracking for 0.5 s.
- Should fix 4: a plant cannot be dropped on a dish while a guest is in its bed.
- Should fix 5: a Kaboomlet mid-welcome restarts the welcome and updates the book.
- Should fix 6: a piece acting under an open collection page folds it.
- Should fix 7: the next night is saved when the parade starts.
- Nice: `loadSave` uses `Object.hasOwn`.
- Deviation 1 (potions from the morning) was accepted; 5-code.md now says the designer must amend design section 8.
