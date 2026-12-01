// Fairy Garden — Watering Can B ("Glug"): the round-bellied can with a bare
// gooseneck spout (no rose). The grown-up's / second waterer's piece.
// Same foot, same sensing as Can A; a different silhouette from every seat.

import { handleLoop, latheShell, subtract, tickSocket, tubeSpout, union } from "../lib/kit.mjs";

export default function build() {
  const s = tickSocket();
  const R = s.outer;
  const z = s.top;
  const body = latheShell([
    [R, z - 0.3],
    [R + 4.2, z + 5],
    [R + 5, z + 10],
    [R + 3, z + 16],
    [R - 2.5, z + 22.5],
    [R - 2.5, z + 24],
    [R - 1.3, z + 25.2],
    [R - 1.3, z + 26.5],
  ]);
  const sp = tubeSpout({ y: R + 2.5, z: z + 7, length: 20, radius: 3.2 });
  const handle = handleLoop({ radius: R + 2.5, z: z + 13, loop: 8 });
  const extras = subtract(union(sp.geom, handle), body.inner);
  return {
    name: "Fairy Garden watering can B (round belly, gooseneck)",
    notes: [
      "Print in PLA or PETG (copper or teal suggested, clearly not Can A's green), 0.2 mm layers, upright. Tree supports touching the build plate only, under the spout and handle.",
      "Press a Board Base into the foot until both sit flat on the glass; three crush ribs make it turn with the can. Fit numbers are placeholders until the base is measured.",
      "Copper tape (6 mm): up the inner channel, out through the slit under the spout, then a band round the belly.",
      "Optional click saucer fits under the belly (drop it on before the base goes in).",
      `Water leaves the spout about ${Math.round(sp.tip[1])} mm ahead of the piece centre.`,
      "Never add felt or plastic under the Board Base.",
    ],
    parts: [{ file: "body", geom: subtract(union(s.geom, body.geom, extras), s.tapeCut) }],
  };
}
