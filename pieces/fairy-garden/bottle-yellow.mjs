// Fairy Garden — Sunshine Syrup (yellow): the SIX-SIDED honey jar (it brings
// the Bumbles). Flat sides you can feel; a hexagon from above.

import jscad from "@jscad/modeling";
import { cylinder, pointer, spout, subtract, tickSocket, translate, union } from "../lib/kit.mjs";

const { cylinderElliptic } = jscad.primitives;

export default function build() {
  const s = tickSocket();
  const z0 = s.top - 0.3;
  const Rc = 22; // corner radius; flats sit just outside the socket
  const wall = 1.6;
  const wc = wall / Math.cos(Math.PI / 6);
  const hPrism = 19;
  const hRoof = 15;
  const neck = 7;
  const zRoof = z0 + hPrism;
  const zNeck = zRoof + hRoof;
  const top = zNeck + 6.5;
  const hex = (r, h, z) => cylinder({ radius: r, height: h, segments: 6, center: [0, 0, z + h / 2] });
  const roof = (r0, r1, h, z) => translate([0, 0, z + h / 2], cylinderElliptic({ height: h, startRadius: [r0, r0], endRadius: [r1, r1], segments: 6 }));
  const round = (r, h, z) => cylinder({ radius: r, height: h, segments: 64, center: [0, 0, z + h / 2] });
  const outer = union(hex(Rc, hPrism, z0), roof(Rc, neck + 1, hRoof, zRoof - 0.01), round(neck, 5.3, zNeck - 0.5), round(neck + 1.2, 1.3, top - 1.3),
    translate([0, 0, top - 2.5 + 0.6], cylinderElliptic({ height: 1.2, startRadius: [neck, neck], endRadius: [neck + 1.2, neck + 1.2], segments: 64 })));
  const inner = union(hex(Rc - wc, hPrism + 0.6, z0 - 0.5), roof(Rc - wc, neck - wall, hRoof, zRoof - 0.01), round(neck - wall, top - zNeck + 1.5, zNeck - 0.5));
  const lip = subtract(spout({ radius: neck + 1.2, z: top, size: 4.5 }), inner);
  const nose = pointer({ radius: s.outer, z: s.top + 1, length: 9 });
  return {
    name: "Fairy Garden potion bottle — Sunshine Syrup (yellow, six-sided)",
    notes: [
      "Print in translucent yellow PETG, 0.2 mm layers, upright, no supports.",
      "Press a Board Base into the foot; three crush ribs make it turn with the bottle. Fit numbers are placeholders until the base is measured.",
      "Copper tape (6 mm): up the inner channel, out through the slit under the pointer, then a band round the six sides.",
      "A flat side, the pointer and the pouring lip all face the nose. Optional click saucer fits under the pointer.",
      "Never add felt or plastic under the Board Base.",
    ],
    parts: [{ file: "body", geom: subtract(union(s.geom, subtract(outer, inner), lip, nose), s.tapeCut) }],
  };
}
