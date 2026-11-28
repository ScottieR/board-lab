// Fizzwick's Lab beaker: a socket over a Board Base, a glass-like vessel with
// a pouring spout at the nose, and a clicky collar so a "pour" twist lands.
// Print the vessel in translucent PETG so the screen's liquid glow shows
// through the walls (light pipe). Copper tape goes up the socket's channel
// and over the deck to the vessel's grip band.

import { detentCollar, nose, socket, spout, translate, union, vessel } from "../lib/kit.mjs";

export default function build() {
  const s = socket({ baseType: "board-base" });
  const v = vessel({ radius: s.outer, height: 34, z: s.top });
  const sp = spout({ radius: s.outer, z: s.top + 34 });
  const n = nose({ radius: s.outer, z: 0.8 });
  const collar = detentCollar({ baseType: "board-base", detents: 8 });
  return {
    name: "Fizz Lab beaker",
    notes: [
      "Print 'beaker-body' in translucent PETG, 0.2 mm layers, no supports.",
      "Print 'pour-collar' in PLA; it slides over the socket and clicks every 45°.",
      "Run 6 mm copper tape up the inner channel and over the deck so a hand on the beaker still reads as touching.",
      "Never add felt or plastic under the Board Base.",
    ],
    parts: [
      { file: "beaker-body", geom: union(s.geom, v, sp, n) },
      { file: "pour-collar", geom: translate([0, 0, 0], collar.geom) },
    ],
  };
}
