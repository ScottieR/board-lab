import { Board } from "@board.fun/web-sdk";
import { EDGE_KEYS, startInput, type InputFrame } from "./board/input";
import { createSpace } from "./board/space";
import { createRecipeGame } from "./engine/runtime";
import fizzLab from "./recipes/fizz-lab";
import nightLights from "./recipes/night-lights";
import nightLightsCamera from "./recipes/night-lights-camera";
import peekPark from "./recipes/peek-park";
import { createSandbox } from "./games/sandbox";
import type { Game } from "./games/types";

// Board Lab — a host for quick game prototypes.
// Pick a prototype with the URL hash in the browser (#night-lights,
// #night-lights-camera, #peek-park, #fizz-lab, #sandbox)
// or with the pause menu's custom buttons on the device.

// Recipe games are built from the verb library (src/engine); the sandbox is a
// hand-written contact debugger.
const GAMES: Record<string, () => Game> = {
  "night-lights": () => createRecipeGame(nightLights),
  "night-lights-camera": () => createRecipeGame(nightLightsCamera),
  "peek-park": () => createRecipeGame(peekPark),
  "fizz-lab": () => createRecipeGame(fizzLab),
  sandbox: createSandbox,
};
const NAMES: Record<string, string> = {
  "night-lights": nightLights.title,
  "night-lights-camera": nightLightsCamera.title,
  "peek-park": peekPark.title,
  "fizz-lab": fizzLab.title,
  sandbox: "Sandbox",
};
const DEFAULT_GAME = "night-lights";

const space = createSpace(document.getElementById("game") as HTMLCanvasElement);
const input = startInput(space);

let game: Game = load(location.hash.slice(1));

function load(id: string): Game {
  return (GAMES[id] ?? GAMES[DEFAULT_GAME])();
}
window.addEventListener("hashchange", () => {
  game = load(location.hash.slice(1));
});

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
  game.draw(space.ctx);
  input.simulator?.drawOverlay(space.ctx);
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
