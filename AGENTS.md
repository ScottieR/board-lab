# board-lab — agent guide

This is a Board web game. Board is a 23.8" 1080p touch-display gaming console
that tracks physical Pieces on the screen alongside finger touches. The game
runs in a WebView on the device; the `@board.fun/web-sdk` package wraps the
JavaScript bridges the OS injects.

The canonical SDK guide for coding agents ships with the SDK package — read
`node_modules/@board.fun/web-sdk/AGENTS.md` for the full API surface, critical
constraints, and common patterns. Human docs: https://docs.dev.board.fun/

Project facts:

- `npm run dev` previews in a browser (`Board.isOnDevice` is false there; the
  Piece Simulator in `src/board/sim.ts` fakes pieces and fingers from mouse,
  keyboard and touch — piece tray, two-finger twist, menu button).
- Games are code-first: `src/games/fizz-lab/` is the example to copy —
  `index.ts` (`createGame(meta, build)` from `src/engine/runtime.ts`, kit pieces
  such as `scene`/`mix`/`prompt` called as functions), `elements.ts` (typed data
  + pure helpers), `tuning.ts` (knobs), `nudge.ts` (the game's own behaviour as a
  `VerbInstance`), `fizz-lab.test.ts`. Register games in `GAMES`/`NAMES` in
  `src/main.ts`. The older recipe games in `src/recipes/` still run through
  `createRecipeGame`, a thin wrapper over `createGame`.
- Checks: `npm run check` (tsc + unit tests + build), `python3 scripts/e2e.py`
  (mouse/keyboard scenarios in `e2e/`), `python3 scripts/touch_test.py` (touch),
  and `npm run player && python3 scripts/touch_test.py --player` (builds and
  tests `player/index.html`, the single-file page for playing on an iPad).
  Tests address the table in board px; convert with `window.__space.toClient`
  (the simulator letterboxes the board above its tray).
- `npm run pack` builds and packs `board-lab.webapp.zip` for the device. It
  requires `public/model.tflite` (downloaded from https://dev.board.fun, never
  committed or fetched at runtime).
- `vite.config.ts` sets `base: "./"`. Do not remove it: root-absolute asset
  URLs white-screen on the device.
- `board.config.json` carries the game's `packageId` and (after the first pack)
  its `appId`. Commit it; the appId scopes saves on the device.
- Deploy and observe with the `board-connect` CLI: `install <zip> --launch`,
  `logs <appId> --follow`, `screenshot --out shot.png`.
