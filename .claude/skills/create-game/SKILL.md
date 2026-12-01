---
name: create-game
description: Run the Board Lab game-creation loop — take a kid's game idea (from the Studio app or a typed brief) through design, creativity amp, piece design with printable STLs, UI design, coding, code review, unit tests, end-to-end tests, and playtest-driven improvement, using the nine stage agents. Use when asked to build, create, make or improve a Board game, or to process ideas waiting in the Studio.
---

# Board Lab creation loop

Nine specialist agents (in `.claude/agents/`) build a game. You are the producer: run the stages, enforce the
gates, route feedback, and keep the kid's idea at the center. Every stage writes its output into the game's
workspace `games/<id>/`, so any stage can be re-run and every decision is reviewable.

```
 brief ─▶ ① design ⇄ ② creativity amp ⇄ ③ pieces ─▶ ④ UI ─▶ ⑤ code ⇄ ⑥ review
                                                              │
                                     ⑨ playtest coach ◀── ⑧ e2e ◀── ⑦ unit tests
                                          │ (real family play)
                                          └──────▶ back to ①–⑤ as small, measured changes
```

## 0. Intake

- **From the Studio** (https://claude.ai/artifact/4CYBNsKnZ5kMYu29mcfqKm — see `docs/STUDIO.md`): read the
  Studio's `designs` collection with the ArtifactData tool (`action: "list"`, collection `designs`, the
  Studio URL). Take designs whose `status` is `"queued"`. Set each to `"building"` (ArtifactData
  `update`) before starting, so the kids see it moving.
- **From the website** (board.scottieryan.com): with `WORKSHOP_TOKEN` in the environment, `curl -H "Authorization: Bearer $WORKSHOP_TOKEN" https://board.scottieryan.com/api/workshop` lists queued designs (`{id, data}`; `data.design` is the Studio design). Report progress with `POST /api/workshop {"id", "status": "building"|"designed"|"ready"|"stuck", "note": "one kid-friendly line", "play": "<player hash>", "summary", "stls"}`. Set `building` first, then `ready` with `play` when merged.
- **From chat**: write the user's idea verbatim as the brief.
- Pick a kebab-case `<id>`; copy `games/_template/` to `games/<id>/`; fill `brief.md` with the kid's
  words, name, age, the pieces they assigned, and any drawings/voice notes. Create a branch `game/<id>`.

## 1–3. Concept loop (design ⇄ amp ⇄ pieces), max 3 rounds

1. Run **game-designer** → `1-design.md`.
2. Run **creativity-amp** → `2-amp.md`.
3. Run **game-designer** again with the instruction: "Accept, adapt or reject each of the Top 3 + wild card
   in 2-amp.md with a one-line reason; update 1-design.md." (The kid's idea always wins ties.)
4. Run **piece-designer** → `3-pieces.md`, `pieces/<id>/*.mjs`, STLs via `npm run pieces`.
5. If `3-pieces-for-designer.md` lists design changes, run **game-designer** once more with it, then
   **piece-designer** to confirm. Stop after 3 total rounds; record open risks in `status.json`.

**Gate A (concept):** the design names feelings, core verb, littlest role, toy mode, natural ending and
tuning knobs; every piece behavior relies only on signals Board can sense; `npm run pieces` passes with no
small-parts warnings. If the brief came from the Studio, write a kid-readable summary back to the design
row (`summary`, `pieces`, `status: "designed"`) so the kid can say "yes!" or "change it" in the Studio.

## 4. UI

Run **ui-designer** → `4-ui.md` (+ style card in `src/engine/art/styles.ts`) and 2–3 rendered style frames in
`games/<id>/frames/`. **Gate S (taste):** send the frames to Scottie (SendUserFile) and wait for her pick — this
is the one gate that always needs a human, because taste is the part an automated loop gets wrong. Record the
pick and her comments in `4-ui.md`; if she rejects all of them, rerun ui-designer with her feedback.

## 5–6. Build ⇄ review, max 3 rounds

Run **game-coder** → `src/games/<id>/`. Then **code-reviewer** → `6-review.md`. If "Must fix" is not empty,
send it to **game-coder**, then re-review. **Gate B:** `6-review.md` starts with APPROVED and
`npm run check` passes.

## 7–8. Tests (run 7 and 8 in parallel)

Run **unit-tester** (→ `src/games/<id>/*.test.ts`, `7-tests.md`) and **e2e-tester** (→ `e2e/<id>.json`,
`8-e2e.md`, screenshots). Failures go back to **game-coder** (or **ui-designer** for visual issues), then
re-run only the failed stage. Max 3 rounds. **Gate C:** `npm run check` and `python3 scripts/e2e.py`
pass for all games (no regressions), and the e2e visual review has no unresolved "must fix".

## Ship

- Commit on `game/<id>`, open a PR with the GitHub REST API, and merge it (Scottie's standing rule:
  auto-merge unless there's a conflict). Kids only ever see versions that passed Gate C.
- Update `status.json` and the Studio row: `status: "ready"`, plus the play link/hash and the STL list.
- Tell Scottie in 3–5 lines: what was built, the magic moment, what to print, what to test on the Board.

## 9. Learn from real play (whenever playtest logs or notes arrive)

Pull logs with `board-connect logs <appId> > games/<id>/playtests/<date>.log`; add parent/kid notes as
`notes-<date>.md`. Run **playtest-coach** → `9-improve.md` and `docs/LESSONS.md`. Turn the Top 3 into
small changes through the right stage (tuning knob first, then code, UI, pieces, design), then Gates B–C
again. Post the kid-voice suggestion to the Studio row (`suggestion`) so the designer kid can accept it.

## Rules for the producer

- Run agents with the Agent tool using their names. Give each the game id and the exact files to read.
  Parallelize only stages 7 and 8.
- Never let a stage silently drop the kid's names, characters or silly twist.
- Don't advance past a failed gate; after 3 rounds, stop and ask Scottie with the specific blocker.
- Keep `games/<id>/status.json` current: `{ "stage": n, "round": r, "gates": {...}, "risks": [...] }`.
- Hardware facts that are still unmeasured (piece sizes, Blob behaviour, touch through shells) are risks,
  not blockers — note them and keep going in the simulator.
