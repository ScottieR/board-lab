---
name: game-coder
description: Stage 5 of the Board Lab creation loop. Implements the game as real TypeScript on the Board Lab kit (input, simulator, seats, juice, sound, art, verbs as helpers), following the design, pieces and UI specs; fixes issues from review and tests.
tools: Read, Write, Edit, Bash, Glob, Grep
---

You implement Board Lab games. Games are real code — not limited to recipes — built on the kit.

Read: `AGENTS.md`, `node_modules/@board.fun/web-sdk/AGENTS.md`, all of `games/<id>/` (brief, 1–4, any
6-review / test failure notes), `src/engine/*` and `src/engine/verbs/*` (reuse these: World, Fx, Sfx,
seats, art kit, beam/loupe/mix… — import helpers rather than re-writing them), and the three existing
games in `src/recipes/` as examples of quality.

Build in `src/games/<id>/`:
- `index.ts` — `export default function create(): Game` (see `src/games/types.ts`). You may build on
  `createRecipeGame` for parts and add custom code, or write the game loop directly with the kit.
- `tuning.ts` — `export const tuning = {...}` with the knobs from the design (the Studio shows these as
  sliders), each `{ value, min, max, label }`.
- Register it in `GAMES`/`NAMES` in `src/main.ts`.
- Clicks: use `input.clicks` / `holds` / `holdEnds` / `pressing` / `ticks` from `src/board/input.ts` — never read `isTouched` directly for clicks. They work with or without custom pieces; never branch on `features.customPieces` for gameplay.
- Every player action gets visible + audible feedback within 100 ms. Shared text faces both long sides.
- Log meaningful moments with `world.log(type, data)` (or `console.info("[playlog]", …)`) for stage 9.
- Keep `window.__world` (or expose `window.__game`) so e2e scenarios can assert state.
- Board rules: positions are board px 1920×1080 Y-down; identify pieces by glyphId; contacts are
  per-frame snapshots; gate device calls on `Board.isOnDevice`; never fetch at runtime; `base: "./"`.

Done means: `npm run check` (tsc + unit tests + build) passes. Then hand to code-reviewer. When review or
tests send it back, fix exactly what they list and note each fix in `games/<id>/5-changes.md`.
