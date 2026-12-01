import { Board } from "@board.fun/web-sdk";
import { EDGE_KEYS, startInput, type InputFrame } from "./board/input";
import { BOARD_H, BOARD_W, createSpace } from "./board/space";
import { createRecipeGame } from "./engine/runtime";
import nightLights from "./recipes/night-lights";
import nightLightsCamera from "./recipes/night-lights-camera";
import peekPark from "./recipes/peek-park";
import createFairyGarden, { meta as fairyGarden } from "./games/fairy-garden";
import createFizzLab, { meta as fizzLab } from "./games/fizz-lab";
import { createSandbox } from "./games/sandbox";
import { createPreview } from "./games/preview";
import type { Game } from "./games/types";

// Board Lab — a host for quick game prototypes.
// Pick a prototype with the URL hash in the browser (#night-lights,
// #night-lights-camera, #peek-park, #fizz-lab, #fairy-garden, #sandbox)
// or with the pause menu's custom buttons on the device.

// Three ways to write a game, all on the same engine (src/engine):
//  - code-first (src/games/<id>/): real TypeScript using the engine as a kit —
//    Fizzwick's Lab is the example new games copy;
//  - recipes (src/recipes/): a JSON-shaped list of verbs;
//  - by hand: the sandbox contact debugger.
const GAMES: Record<string, () => Game> = {
  "night-lights": () => createRecipeGame(nightLights),
  "night-lights-camera": () => createRecipeGame(nightLightsCamera),
  "peek-park": () => createRecipeGame(peekPark),
  "fizz-lab": createFizzLab,
  "fairy-garden": createFairyGarden,
  sandbox: createSandbox,
};
const NAMES: Record<string, string> = {
  "night-lights": nightLights.title,
  "night-lights-camera": nightLightsCamera.title,
  "peek-park": peekPark.title,
  "fizz-lab": fizzLab.title,
  "fairy-garden": fairyGarden.title,
  sandbox: "Sandbox",
};
const DEFAULT_GAME = "night-lights";

// The Studio's "Play a preview": a sandboxed iframe posts the sketch's code, and it runs here.
const preview = createPreview();
window.addEventListener("message", (e) => {
  const d = e.data as { type?: string; code?: unknown } | null;
  if (!d || d.type !== "board-preview" || typeof d.code !== "string" || e.source !== window.parent) return;
  preview.load(d.code);
  game = preview; currentId = "preview";
});

const space = createSpace(document.getElementById("game") as HTMLCanvasElement);
const input = startInput(space);

// For automated playtests: map board px <-> page px (see scripts/e2e.py).
(window as unknown as { __space?: typeof space }).__space = space;

let currentId = DEFAULT_GAME;
let game: Game = load(location.hash.slice(1));

function load(id: string): Game {
  currentId = id in GAMES ? id : DEFAULT_GAME;
  showMenu();
  return GAMES[currentId]();
}
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (id === menuPick) {
    menuPick = null; // the menu already loaded it
    return;
  }
  game = load(id);
});

// The simulator's menu (browser only) lists the games; picking one sets the
// hash like a link would. It also loads the game directly, so switching works
// where the page can't navigate (an embedded or sandboxed player page).
let menuPick: string | null = null;
function showMenu(): void {
  input.simulator?.setGames(
    Object.keys(GAMES).map((id) => ({ id, title: NAMES[id] ?? id })),
    currentId,
    (id) => {
      if (id === currentId) return;
      game = load(id);
      menuPick = id;
      try {
        if (location.hash.slice(1) !== id) location.hash = id;
        else menuPick = null;
      } catch {
        menuPick = null;
      }
      window.setTimeout(() => { if (menuPick === id) menuPick = null; }, 500);
    },
  );
}

// Input frames (~60/s) and draw frames don't line up one-to-one, so keep the
// latest contacts but *accumulate* one-shot events until the game consumes them
// — otherwise a click that lands between two draws would be lost.
let pending: InputFrame = input.latest;
input.onFrame((f) => {
  const next = { ...f } as InputFrame;
  for (const k of EDGE_KEYS) (next[k] as unknown[]) = [...(pending[k] as unknown[]), ...(f[k] as unknown[])];
  pending = next;
});

let last = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(pending, dt);
  // Edge events (placed/lifted/clicks/...) are one-shot; don't replay them next frame.
  const cleared = { ...pending } as InputFrame;
  for (const k of EDGE_KEYS) (cleared[k] as unknown[]) = [];
  pending = cleared;
  space.begin();
  // Keep the game inside the board: when the window is letterboxed (browser,
  // iPad) confetti and shake must not spill into the bars or under the tray.
  const ctx = space.ctx;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BOARD_W, BOARD_H);
  ctx.clip();
  game.draw(ctx);
  input.simulator?.drawOverlay(ctx);
  ctx.restore();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (Board.isOnDevice) {
  Board.pause.setContext({
    gameName: "Board Lab",
    offerSaveOption: false,
    customButtons: Object.keys(GAMES).map((id) => ({ id, title: NAMES[id] ?? id, icon: "" })),
  });
  Board.pause.onResult((result) => {
    if (result.action === "custom_button" && result.customButtonId) {
      game = load(result.customButtonId);
    } else if (result.action === "quit" || result.action === "save_and_quit") {
      Board.application.quit();
    }
  });
}
