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
const { subtract, union, intersect } = jscad.booleans;
const { translate, rotateX, rotateY, rotateZ } = jscad.transforms;
const { polygon } = jscad.primitives;
const { extrudeLinear, extrudeRotate } = jscad.extrusions;
const { hull } = jscad.hulls;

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
export function socket({ baseType = "board-base", sleeve = 1.2, deck = 2.0, gripRibs = 0, ribBite = 0.1 } = {}) {
  const f = fitFor(baseType);
  const height = f.height * sleeve + deck;
  const body = cylinder({ radius: f.outer, height, segments: 96, center: [0, 0, height / 2] });
  // hollow for the base (open bottom), stops under the deck
  const cavity = cylinder({ radius: f.inner, height: height - deck, segments: 96, center: [0, 0, (height - deck) / 2 - 0.01] });
  // copper channel: a shallow slot up the inside wall and across the deck
  const w = M.fit.copperChannelWidth;
  const slotWall = cuboid({ size: [w, 0.8, height + 0.1], center: [0, f.inner + 0.3, height / 2] });
  const slotDeck = cuboid({ size: [w, f.outer, 0.6], center: [0, f.outer / 2, height - 0.29] });
  let geom = subtract(body, cavity, slotWall, slotDeck);
  // Optional crush ribs: the default fit is a sliding fit (clearance), so a
  // twist can slip and a lift can leave the base behind. `gripRibs` thin
  // vertical ribs bite `ribBite` mm into the base so it turns and lifts with
  // the topper but still pulls out by hand. Ribs avoid the copper channel (+Y).
  if (gripRibs > 0) {
    const ribR = 0.5;
    const ribs = [];
    for (let i = 0; i < gripRibs; i++) {
      const a = -Math.PI / 2 + (i / gripRibs) * Math.PI * 2;
      const r = f.inner + ribR - (M.fit.clearance + ribBite);
      ribs.push(cylinder({ radius: ribR, height: height - deck - 1, segments: 16, center: [Math.cos(a) * r, Math.sin(a) * r, 1 + (height - deck - 1) / 2] }));
    }
    geom = union(geom, ...ribs);
  }
  return { geom, top: height, outer: f.outer, inner: f.inner, deck };
}

/**
 * Cutter that keeps the socket's copper-tape exit open (the 0.6 mm slit where
 * the deck channel leaves the front wall at +Y) when a body wider than the
 * socket is unioned on top. Subtract it from the finished piece.
 */
export function tapeExit(s, reach = 10) {
  const w = M.fit.copperChannelWidth;
  return cuboid({ size: [w, reach, 0.6], center: [0, s.outer - 1 + reach / 2, s.top - 0.29] });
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

/** Revolve a closed [radius, z] outline around the vertical axis (a lathe). */
export function lathe(points, segments = 96) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % points.length];
    area += x0 * y1 - x1 * y0;
  }
  const pts = area < 0 ? [...points].reverse() : points;
  return extrudeRotate({ segments }, polygon({ points: pts }));
}

/**
 * Hollow turned shell from an OUTER silhouette: `profile` is [radius, z]
 * points from bottom to top. The wall is offset inward by `wall` (true
 * thickness, mitred at corners); both ends are cut flat and left open, so
 * the shell sits on a socket deck and has an open mouth. Returns the shell
 * and `inner`, the solid of its hollow — subtract `inner` from spouts and
 * handles so they do not poke into the vessel.
 * Keep every segment within 45° of vertical and it prints without supports.
 */
export function latheShell(profile, { wall = 1.6, segments = 96 } = {}) {
  const n = profile.length;
  const normals = [];
  for (let i = 0; i < n - 1; i++) {
    const dr = profile[i + 1][0] - profile[i][0];
    const dz = profile[i + 1][1] - profile[i][1];
    const l = Math.hypot(dr, dz);
    normals.push([-dz / l, dr / l]);
  }
  const inner = profile.map(([r, z], i) => {
    if (i === 0 || i === n - 1) {
      const nr = normals[i === 0 ? 0 : n - 2][0];
      return [Math.max(0.01, r + wall / nr), z]; // same z: flat-cut end
    }
    const [a, b] = [normals[i - 1], normals[i]];
    const k = wall / (1 + a[0] * b[0] + a[1] * b[1]);
    return [Math.max(0.01, r + (a[0] + b[0]) * k), z + (a[1] + b[1]) * k];
  });
  const shell = lathe([...profile, ...[...inner].reverse()], segments);
  const zb = profile[0][1];
  const zt = profile[n - 1][1];
  const hollow = lathe([[0, zb - 0.5], [inner[0][0], zb - 0.5], ...inner, [inner[n - 1][0], zt + 0.5], [0, zt + 0.5]], segments);
  return { geom: shell, inner: hollow, innerProfile: inner };
}

/**
 * Support-free pointer on a wall at the nose (+Y): a triangle seen from
 * above, with a 45° underside so it prints in mid-air. `z` is where its
 * underside meets the wall — keep that above any collar or saucer.
 */
export function pointer({ radius, z, length = 8, width = 8, height = 2 }) {
  const root = cuboid({ size: [width, 0.6, length + height], center: [0, radius - 1, z + (length + height) / 2] });
  const tip = cuboid({ size: [0.8, 0.6, height], center: [0, radius - 1 + length, z + length + height / 2] });
  return hull(root, tip);
}

/**
 * Long watering-can spout: a tube rising at 45° toward the nose (+Y) from
 * the point [y, z] on the body, with an optional sprinkler rose on the end.
 * Returns the geometry and where the water "leaves" (tip), so the game can
 * draw drops from the same spot.
 */
export function tubeSpout({ y, z, length = 24, radius = 3.6, rose = 0 }) {
  const parts = [cylinder({ radius, height: length, segments: 32, center: [0, 0, length / 2] })];
  let end = length;
  if (rose > 0) {
    parts.push(cylinderElliptic({ height: 5, startRadius: [radius, radius], endRadius: [rose, rose], segments: 32, center: [0, 0, length + 2.5] }));
    parts.push(cylinder({ radius: rose, height: 1.2, segments: 32, center: [0, 0, length + 5.6] }));
    end = length + 6.2;
  }
  const g = translate([0, y, z], rotateX(-Math.PI / 4, union(...parts)));
  const k = Math.SQRT1_2;
  return { geom: g, tip: [0, y + end * k, z + end * k] };
}

/** Loop handle on the back of a vessel (-Y), standing upright. */
export function handleLoop({ radius, z, loop = 9, thick = 2.4 }) {
  const ring = rotateY(Math.PI / 2, torus({ innerRadius: thick, outerRadius: loop, innerSegments: 16, outerSegments: 48 }));
  return translate([0, -(radius + loop * 0.45), z], ring);
}

/**
 * Detent rotor: bumps moulded onto the outside of a socket so the topper
 * itself is the clicking part (nothing can slip). Pairs with detentTrack().
 * Harmless on its own — it reads as a knurled grip.
 */
export function detentRotor({ radius, detents = 8, height = 5.5, bump = 1.1 }) {
  const bumps = [];
  for (let i = 0; i < detents; i++) {
    const a = (i / detents) * Math.PI * 2;
    bumps.push(cylinder({ radius: bump, height, segments: 24, center: [Math.cos(a) * radius, Math.sin(a) * radius, height / 2] }));
  }
  return { geom: union(...bumps), tip: radius + bump, height };
}

/**
 * Detent track ("click saucer"): the stationary half of a detent. A flat ring
 * that lies on the glass around a socket carrying detentRotor() bumps. Two
 * cantilever spring arms, cut into the ring, ride over the bumps and drop
 * between them, so a twist lands every 360/detents degrees and the piece
 * stays put when let go. Petals on the outside are the finger grip (hold the
 * saucer, turn the piece) and mark the stops.
 * It is a loose part: keep it bigger than the small-parts cylinder.
 */
export function detentTrack({ rotorTip, socketRadius, detents = 8, height = 5.5, beam = 1.6, slot = 1.0, rim = 3.4, petal = 5, sweepDeg = 62, pawl = 1.2 } = {}) {
  const rIn = rotorTip + 0.4;
  const rSlotIn = rIn + beam;
  const rSlotOut = rSlotIn + slot;
  const rOut = rSlotOut + rim;
  const disc = (r, h = height) => cylinder({ radius: r, height: h, segments: 120, center: [0, 0, height / 2] });
  const lobes = [];
  for (let i = 0; i < detents; i++) {
    const a = (i / detents) * Math.PI * 2;
    lobes.push(cylinder({ radius: petal, height, segments: 32, center: [Math.cos(a) * rOut, Math.sin(a) * rOut, height / 2] }));
  }
  let ring = subtract(union(disc(rOut), ...lobes), disc(rIn, height + 2));
  const step = (Math.PI * 2) / detents;
  const cuts = [];
  const pawls = [];
  for (const k of [0, 1]) {
    const tipA = step / 2 + k * Math.PI; // rests between two rotor bumps
    const sweep = (sweepDeg * Math.PI) / 180;
    const endA = tipA + (5 * Math.PI) / 180; // free end, just past the pawl
    const startA = endA - sweep;
    const wedgePts = [[0, 0]];
    for (let j = 0; j <= 16; j++) {
      const a = startA + (sweep * j) / 16;
      wedgePts.push([Math.cos(a) * (rOut + 20), Math.sin(a) * (rOut + 20)]);
    }
    const wedge = translate([0, 0, -1], extrudeLinear({ height: height + 2 }, polygon({ points: wedgePts })));
    cuts.push(intersect(subtract(disc(rSlotOut, height + 2), disc(rSlotIn, height + 4)), wedge));
    const rc = (rIn - 0.5 + rSlotOut) / 2;
    cuts.push(rotateZ(endA, cuboid({ size: [rSlotOut - rIn + 1, slot, height + 2], center: [rc, 0, height / 2] })));
    pawls.push(cylinder({ radius: pawl, height, segments: 24, center: [Math.cos(tipA) * rIn, Math.sin(tipA) * rIn, height / 2] }));
  }
  ring = subtract(union(ring, ...pawls), ...cuts);
  // never let a pawl reach the socket wall itself
  if (socketRadius) ring = subtract(ring, disc(socketRadius + 0.3, height + 2));
  return { geom: ring, inner: rIn, outer: rOut + petal, height, travel: rotorTip - (rIn - pawl) };
}

/**
 * Tick socket: the standard foot for any piece the game reads by counted
 * turns. A socket with crush ribs (so the base cannot slip inside it) and
 * detent-rotor bumps low on the outside, ready for an optional click saucer.
 * Keep noses, spouts and handles above `clearZ` so the saucer fits under them.
 */
export function tickSocket({ baseType = "board-base", detents = 8, gripRibs = 3 } = {}) {
  const s = socket({ baseType, gripRibs });
  const rotor = detentRotor({ radius: s.outer, detents });
  return { ...s, geom: union(s.geom, rotor.geom), rotorTip: rotor.tip, clearZ: rotor.height + 0.7, tapeCut: tapeExit(s) };
}

export { union, subtract, intersect, translate, cylinder, cuboid };
