// Board Lab piece kit — parametric building blocks for 3D-printed toppers.
//
// Rules every piece follows (from docs/research/PIECES_AND_CONTROLS.md):
//  1. The official base's underside stays bare and flat on the glass. Sockets
//     are open at the bottom and never add plastic under the base.
//  2. A copper-tape channel runs from the grip down to the official piece's
//     conductive body, so Board still knows when a hand is on it (isTouched).
//  3. Every piece shows which way its "nose" faces — rotation is a control.
//  4. Loose parts stay bigger than the small-parts cylinder (Ø31.7 × 57 mm).
//  5. Felt only on the outer rim of shells, never under the base.

import jscad from "@jscad/modeling";
import { readFileSync } from "node:fs";

const { cylinder, cuboid, cylinderElliptic, torus } = jscad.primitives;
const { subtract, union } = jscad.booleans;
const { translate, rotateX } = jscad.transforms;
const { polygon } = jscad.primitives;
const { extrudeLinear } = jscad.extrusions;

export const M = JSON.parse(readFileSync(new URL("../measurements.json", import.meta.url), "utf8"));

/** Fit numbers for a base type, with clearance applied. */
export function fitFor(baseType = "board-base") {
  const b = M.bases[baseType];
  if (!b) throw new Error(`Unknown base type "${baseType}" — add it to pieces/measurements.json`);
  const { clearance, wall } = M.fit;
  return { ...b, inner: b.diameter / 2 + clearance, outer: b.diameter / 2 + clearance + wall, wall };
}

/**
 * Socket: a press-fit sleeve around an official base, open at the bottom.
 * Its top deck is where a topper sits. A vertical slot on the inside wall
 * holds a strip of copper tape that wraps over the deck to the grip.
 */
export function socket({ baseType = "board-base", sleeve = 1.2, deck = 2.0 } = {}) {
  const f = fitFor(baseType);
  const height = f.height * sleeve + deck;
  const body = cylinder({ radius: f.outer, height, segments: 96, center: [0, 0, height / 2] });
  // hollow for the base (open bottom), stops under the deck
  const cavity = cylinder({ radius: f.inner, height: height - deck, segments: 96, center: [0, 0, (height - deck) / 2 - 0.01] });
  // copper channel: a shallow slot up the inside wall and across the deck
  const w = M.fit.copperChannelWidth;
  const slotWall = cuboid({ size: [w, 0.8, height + 0.1], center: [0, f.inner + 0.3, height / 2] });
  const slotDeck = cuboid({ size: [w, f.outer, 0.6], center: [0, f.outer / 2, height - 0.29] });
  return { geom: subtract(body, cavity, slotWall, slotDeck), top: height, outer: f.outer };
}

/** A nose wedge on the rim showing which way the piece faces (+Y). */
export function nose({ radius, z, length = 7, width = 8, height = 3 }) {
  const tri = polygon({ points: [[-width / 2, 0], [width / 2, 0], [0, length]] });
  return translate([0, radius - 1, z], extrudeLinear({ height }, tri));
}

/**
 * Detent collar: a ring that grips a socket and turns with it inside a fixed
 * outer track. Bumps give clicky stops every `360/detents` degrees, so a
 * twist "lands" — the game snaps orientation to the same steps.
 */
export function detentCollar({ baseType = "board-base", detents = 8, ringWidth = 6, height = 6 } = {}) {
  const f = fitFor(baseType);
  const rIn = f.outer + 0.3;
  const rOut = rIn + ringWidth;
  const ring = subtract(
    cylinder({ radius: rOut, height, segments: 120, center: [0, 0, height / 2] }),
    cylinder({ radius: rIn, height: height + 1, segments: 120, center: [0, 0, height / 2] }),
  );
  const bumps = [];
  for (let i = 0; i < detents; i++) {
    const a = (i / detents) * Math.PI * 2;
    bumps.push(translate([Math.cos(a) * rOut, Math.sin(a) * rOut, height / 2], cylinder({ radius: 1.1, height, segments: 24 })));
  }
  return { geom: union(ring, ...bumps), outer: rOut + 1.1, height };
}

/** Rounded vessel shell (beaker, jar, cauldron) sitting on a socket deck. */
export function vessel({ radius, height, wall = 1.6, lip = 1.5, z = 0 }) {
  const outer = cylinder({ radius, height, segments: 96, center: [0, 0, height / 2] });
  const inner = cylinder({ radius: radius - wall, height, segments: 96, center: [0, 0, height / 2 + wall] });
  const rim = torus({ innerRadius: lip / 2, outerRadius: radius, innerSegments: 16, outerSegments: 96 });
  return translate([0, 0, z], union(subtract(outer, inner), translate([0, 0, height], rim)));
}

/** A spout on the vessel rim at the nose (+Y): pouring direction = facing. */
export function spout({ radius, z, size = 6 }) {
  const s = rotateX(-Math.PI / 5, cylinderElliptic({ height: size * 1.4, startRadius: [size * 0.8, size * 0.5], endRadius: [size * 0.3, size * 0.2], segments: 32 }));
  return translate([0, radius - 1, z - size * 0.6], s);
}

export { union, subtract, translate, cylinder, cuboid };
