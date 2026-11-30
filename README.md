# Board Lab

Family game prototypes for [Board](https://board.fun), the tabletop console that tracks physical pieces on a 24" touchscreen. Built on the official [`@board.fun/web-sdk`](https://docs.dev.board.fun/web/getting-started/quick-start) (TypeScript + Vite).

## Run it (no Board needed)

```bash
npm install
npm run dev
```

Open the URL Vite prints. The **Piece Simulator** fakes Board input in the browser with the exact contact shape the SDK sends:

| Do | Control |
|---|---|
| Drop a piece with glyph id N | press `1`–`9` |
| Move | drag |
| Rotate | mouse wheel (`Shift` = fine) |
| Hand resting on piece (`isTouched`) | `H` |
| Lift a piece | right-click or `Backspace` |
| Finger touch | click empty space |
| Click the piece under the mouse | hold `K` |
| Custom (printed clicky) pieces on/off | `P` (or `?custom-pieces=1`) |
| Clear / hide help | `C` / `?` |

Games: `#night-lights` (default) · `#peek-park` · `#fizz-lab` · `#sandbox` (contact debugger).

| Game | Try it in the simulator |
|---|---|
| **Night Lights** — find critters in the dark | drop pieces (`1`–`9`) and scroll to turn their beams; owls need two beams |
| **Peek Park** — Where's Waldo with a magnifier | drop a piece and drag it over the park; centre a wanted character and hold |
| **Night Lights: Camera** — spot, then click to snap | spot a critter with a lantern, then hold `K` on the lantern (or tap beside it) |
| **Fizzwick's Lab** — mad-scientist discovery | drop `1` (water) next to `2` (fire), scroll over one to pour → steam |

## Make a new game

- **Kids design in the Studio:** https://claude.ai/artifact/4CYBNsKnZ5kMYu29mcfqKm (see `docs/STUDIO.md`).
- **The creation loop builds it:** ask Claude Code to "run the create-game loop" (`.claude/skills/create-game`).
  Nine agents in `.claude/agents/`: ① game-designer ② creativity-amp ③ piece-designer (STL files)
  ④ ui-designer ⑤ game-coder ⑥ code-reviewer ⑦ unit-tester ⑧ e2e-tester ⑨ playtest-coach, with gates between
  them. Each game's work lives in `games/<id>/`.
- Checks: `npm run check` (types + unit tests + build) · `python3 scripts/e2e.py` (play every game in the
  simulator) · `npm run pieces` (generate printable STLs into `pieces/out/`).

## Run it on the Board

1. Download a **Piece Set Model** from the [developer portal](https://dev.board.fun) and save it as `public/model.tflite` (never committed).
2. Install Board Connect: `curl -fsSL https://dev.board.fun/connect/install | sh`
3. ```bash
   npm run pack                                  # → board-lab.webapp.zip
   board-connect pair <board-ip>                 # once; tap Approve on the Board
   board-connect install board-lab.webapp.zip --launch
   board-connect logs <appId> --follow           # appId is in board.config.json after first pack
   ```
On the device, switch prototypes from the pause menu.

## Layout

```
src/board/space.ts   1920×1080 board space, letterboxing, px-per-inch
src/board/sim.ts     desktop Piece Simulator
src/board/input.ts   one input source (device or sim) + placed/lifted/grabbed/released/tap events
src/engine/          the game engine: world, juice (fx), sound (sfx), seats, art kit + style cards
src/engine/verbs/    the verb library (beam, find, loupe, hunt, mix, …) — 11 built, 25 designed
src/engine/archetypes.ts   19 game archetypes: loop, Board hook, fun targets, littlest role, skeleton
src/recipes/         games built from verbs
src/games/           hand-written games (sandbox)
scripts/e2e.py       scenario playtests (e2e/*.json) in headless Chrome
pieces/              parametric 3D-printable pieces (JSCAD) + measurements.json
studio/index.html    the kids' design app (published artifact)
.claude/agents/      the nine creation-loop agents · .claude/skills/create-game: the orchestrator
games/               one workspace per game in the loop (games/_template)
docs/GAME_IDEAS.md   38 ideas ranked by fun × Board fit × doability (from docs/ideas.json)
docs/DESIGN_CODEX.md taste + fun rules every game is reviewed against
docs/GAME_DYNAMICS.md the five choices + patterns from 74 great games (Hoot and the designer use it)
docs/CLICKY_PIECES.md clicky printed pieces: 4 mechanisms, click events, fallback taps
docs/research/FUN_RESEARCH.md   what makes games fun — sources and findings
docs/PIECES_AND_PRINTING.md     custom pieces & 3D-printed shells
docs/research/PIECES_AND_CONTROLS.md   research: existing pieces, SDK limits, custom piece catalog, test plan
```

Add a game: write a recipe in `src/recipes/` (or a hand-written `Game` in `src/games/`) and register it in `GAMES` in `src/main.ts`. Check it with `npm run check` and `python3 scripts/e2e.py`.
