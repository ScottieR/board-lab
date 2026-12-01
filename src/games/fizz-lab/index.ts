import { createGame } from "../../engine/runtime";
import type { GameMeta } from "../../engine/types";
import { prompt, scene } from "../../engine/verbs/core";
import { mix } from "../../engine/verbs/mix";
import type { Game } from "../types";
import { BASE, COMBOS, ELEMENTS, GOALS, STARTERS } from "./elements";
import { idleNudge } from "./nudge";
import { tuning } from "./tuning";

// Fizzwick's Lab — the Mad Scientist game, and the example of a CODE-FIRST
// game: real TypeScript that uses the engine as a toolkit.
//
// Every piece is a beaker that starts with one element. Bring two together,
// twist one to pour, and discover what they make: 25 discoveries, chains of
// reactions, and a Professor who asks for specific creations.
//
//   index.ts     this file: what the game is made of, in order
//   elements.ts  the elements and combos (data + pure helpers)
//   tuning.ts    the knobs
//   nudge.ts     behaviour that only this game has
//
// To make a new game, copy this folder, change `meta`, and return your own list
// from `build`: kit pieces called as functions, plus any object with
// update/draw/onRound that you write yourself.

export const meta: GameMeta = {
  id: "fizz-lab",
  title: "Fizzwick's Lab",
  pitch: "Pour your beakers into each other to discover steam, rainbows, dragons and 22 other surprises!",
  ages: [4, 99],
  players: [1, 4],
  mode: "coop",
  style: "candy-lab",
  pieces: [{ glyphs: "any", role: "beaker", name: "Beaker" }],
};

const ROLE = "beaker";

export default function create(): Game {
  return createGame(meta, (world) => {
    // The bench: beakers, pouring, the Lab Book and the Professor's requests.
    const lab = mix(world, {
      role: ROLE,
      reach: tuning.reach.value,
      stir: tuning.stir.value,
      hintAfter: tuning.hintAfter.value,
      elements: ELEMENTS,
      combos: COMBOS,
      base: BASE,
      baseCycle: STARTERS,
      goals: GOALS,
    });
    // Behaviours update and draw in this order.
    return [
      scene(world, { kind: "lab" }),
      lab,
      idleNudge(world, { lab, role: ROLE, after: tuning.nudgeAfter.value, reach: tuning.reach.value }),
      prompt(world, { text: "Put two beakers together and twist one to pour!" }),
    ];
  });
}
