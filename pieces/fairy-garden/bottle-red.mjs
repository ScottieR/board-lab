// Fairy Garden — Giggle Juice (red): the ROUND bottle, a bubble flask.
// Shape code for the three potions (works for colour-blind players and in the
// dark): red = ball, yellow = six-sided honey jar, blue = tall dewdrop.

import { latheShell, pointer, spout, subtract, tickSocket, union } from "../lib/kit.mjs";

export default function build() {
  const s = tickSocket();
  const R = s.outer;
  const z0 = s.top - 0.3;
  const Rb = 21; // ball radius
  const zc = z0 + Math.sqrt(Rb * Rb - R * R);
  const a0 = -Math.asin((zc - z0) / Rb);
  const profile = [];
  for (let i = 0; i <= 14; i++) {
    const a = a0 + ((Math.PI / 4 - a0) * i) / 14; // stop at 45° so the top prints
    profile.push([Rb * Math.cos(a), zc + Rb * Math.sin(a)]);
  }
  const neck = 7.5;
  const [r45, z45] = profile[profile.length - 1];
  const zn = z45 + (r45 - neck);
  profile.push([neck, zn], [neck, zn + 4], [neck + 1.2, zn + 5.2], [neck + 1.2, zn + 6.5]);
  const top = zn + 6.5;
  const body = latheShell(profile);
  const lip = subtract(spout({ radius: neck + 1.2, z: top, size: 4.5 }), body.inner);
  const nose = pointer({ radius: R, z: s.top + 1, length: 9 });
  return {
    name: "Fairy Garden potion bottle — Giggle Juice (red, round)",
    notes: [
      "Print in translucent red PETG, 0.2 mm layers, upright, no supports.",
      "Press a Board Base into the foot; three crush ribs make it turn with the bottle. Fit numbers are placeholders until the base is measured.",
      "Copper tape (6 mm): up the inner channel, out through the slit under the pointer, then a band round the ball.",
      "The pointer and the pouring lip both face the nose. Optional click saucer fits under the pointer.",
      "Never add felt or plastic under the Board Base.",
    ],
    parts: [{ file: "body", geom: subtract(union(s.geom, body.geom, lip, nose), s.tapeCut) }],
  };
}
