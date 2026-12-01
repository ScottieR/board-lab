// Fairy Garden — Moondew (blue): the TALL DEWDROP, fat at the bottom and
// tapering to a thin neck. The tallest of the three bottles.

import { latheShell, pointer, spout, subtract, tickSocket, union } from "../lib/kit.mjs";

export default function build() {
  const s = tickSocket();
  const R = s.outer;
  const z = s.top;
  const neck = 6.5;
  const top = z + 46;
  const body = latheShell([
    [R, z - 0.3],
    [R + 2.3, z + 4],
    [R + 2.8, z + 9],
    [R + 1.2, z + 15],
    [R - 3.5, z + 23],
    [R - 8.3, z + 32],
    [neck, z + 40],
    [neck, top - 2.5],
    [neck + 1.2, top - 1.3],
    [neck + 1.2, top],
  ]);
  const lip = subtract(spout({ radius: neck + 1.2, z: top, size: 4 }), body.inner);
  const nose = pointer({ radius: R, z: s.top + 1, length: 9 });
  return {
    name: "Fairy Garden potion bottle — Moondew (blue, tall dewdrop)",
    notes: [
      "Print in translucent blue PETG, 0.2 mm layers, upright, no supports.",
      "Press a Board Base into the foot; three crush ribs make it turn with the bottle. Fit numbers are placeholders until the base is measured.",
      "Copper tape (6 mm): up the inner channel, out through the slit under the pointer, then a band round the fat part of the drop.",
      "The pointer and the pouring lip both face the nose. Optional click saucer fits under the pointer.",
      "Tallest piece in the set: check it does not rock when let go (see the stability numbers in 3-pieces.md).",
      "Never add felt or plastic under the Board Base.",
    ],
    parts: [{ file: "body", geom: subtract(union(s.geom, body.geom, lip, nose), s.tapeCut) }],
  };
}
