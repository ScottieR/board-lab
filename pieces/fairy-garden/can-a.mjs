// Fairy Garden — Watering Can A ("Sprinkle"): the tall, straight can with a
// sprinkler rose on a long spout. Hastings's piece.
//
// The spout IS the nose: it points the way the piece faces (+Y). The game
// counts 45° turns as drops; the bumps round the foot are the rotor for the
// optional click saucer (click-saucer.mjs) and work as a knurled grip without it.
// Told apart from Can B by shape (tall + rose vs round + bare gooseneck), not
// only by filament colour.

import { handleLoop, latheShell, subtract, tickSocket, tubeSpout, union } from "../lib/kit.mjs";

export default function build() {
  const s = tickSocket();
  const R = s.outer;
  const top = s.top + 31;
  const body = latheShell([
    [R, s.top - 0.3],
    [R, top - 2.6],
    [R + 1.2, top - 1.4], // rolled rim, 45° so it prints clean
    [R + 1.2, top],
  ]);
  const sp = tubeSpout({ y: R - 1.5, z: s.top + 6, length: 22, radius: 3.6, rose: 6.5 });
  const handle = handleLoop({ radius: R, z: s.top + 17 });
  const extras = subtract(union(sp.geom, handle), body.inner);
  return {
    name: "Fairy Garden watering can A (tall, sprinkler rose)",
    notes: [
      "Print in PLA or PETG (leaf green suggested), 0.2 mm layers, upright. Tree supports touching the build plate only, under the spout rose and the handle loop.",
      "Press a Board Base into the foot until both sit flat on the glass. Three crush ribs grip it so it turns with the can; if it is too tight or too loose, re-measure the base and update pieces/measurements.json (placeholder numbers today).",
      "Copper tape (6 mm): up the inner channel, out through the slit under the spout, then a band right round the body where fingers hold it. Without tape the game must not rely on 'hand touching' for this piece.",
      "The 8 bumps round the foot are the click rotor. Optional: drop a click saucer over the foot before pressing in the base for a click every 45°.",
      `Water leaves the rose about ${Math.round(sp.tip[1])} mm ahead of the piece centre: the game should draw drops there.`,
      "Never add felt or plastic under the Board Base.",
    ],
    parts: [{ file: "body", geom: subtract(union(s.geom, body.geom, extras), s.tapeCut) }],
  };
}
