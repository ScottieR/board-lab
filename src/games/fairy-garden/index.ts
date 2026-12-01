import { createGame } from "../../engine/runtime";
import type { GameMeta } from "../../engine/types";
import type { Game } from "../types";
import { GLYPHS, PIECE_NAMES } from "./data";
import { garden, type Garden } from "./garden";
import { gardenView } from "./render";
import { tuning } from "./tuning";

// Fairy Garden — "We grow magic flowers with just the right water and potions,
// then everybody freezes so the shy fairy climbs into my lantern!"
//
// A co-op garden for the whole table. Drag a seed to a bed with a finger, park a
// watering can beside it and turn it, counting drops to the plant's thirst dots;
// pour two potion drops into the bloom's cup; then the youngest slides the
// Welcome Lantern up, everyone holds still (the Hush), the creature hops in, and
// the lantern carries it to the Fairy Book.
//
//   index.ts     this file: what the game is made of
//   data.ts      seeds, potions, the 35 creatures, the table layout (pure data)
//   logic.ts     the rules as pure functions (pour lock, cups, the Hush, the day)
//   tuning.ts    the knobs
//   garden.ts    the garden's behaviour: input -> rules -> state, sound, play log
//   render.ts    drawing that state
//   art.ts       the clay kit (lit sprites, rendered once)
//   sprites.ts   every drawing: floor, beds, plants, creatures, book, tokens
//
// Pieces: six Board Bases with toppers. In the simulator (and with an Arcade
// set) the roles are glyphs 1-6, in this order.

export const meta: GameMeta = {
  id: "fairy-garden",
  title: "Fairy Garden",
  pitch: "We grow magic flowers with just the right water and potions, then everybody freezes so the shy fairy climbs into my lantern!",
  ages: [5, 99],
  players: [2, 5],
  mode: "coop",
  style: "clay-terrarium",
  pieces: [
    { glyphs: [GLYPHS.canA], role: "canA", name: PIECE_NAMES.canA },
    { glyphs: [GLYPHS.canB], role: "canB", name: PIECE_NAMES.canB },
    { glyphs: [GLYPHS.red], role: "red", name: PIECE_NAMES.red },
    { glyphs: [GLYPHS.yellow], role: "yellow", name: PIECE_NAMES.yellow },
    { glyphs: [GLYPHS.blue], role: "blue", name: PIECE_NAMES.blue },
    { glyphs: [GLYPHS.lantern], role: "lantern", name: PIECE_NAMES.lantern },
  ],
};

export { tuning };

export default function create(): Game {
  return createGame(meta, (world) => {
    // The garden keeps the night's state and runs the rules; the view draws it.
    const g = garden(world);
    // For playtests (e2e scenarios, screenshots): the garden's state next to window.__world.
    (window as unknown as { __fairy?: Garden }).__fairy = g;
    return [g, gardenView(world, g)];
  });
}
