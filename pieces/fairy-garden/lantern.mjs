// Fairy Garden — the Welcome Lantern (Brooks's piece): a fat, clear jar that
// overhangs its Board Base on every side.
//
// How it lights up: the game draws the creature's glow on the screen in the
// ring just outside the base. The jar's floor is a clear 45° funnel standing
// over that ring, so the light comes up through the floor, fills the jar and
// shows through the walls and the open mouth. Nothing optical is sensed; the
// game only uses where the lantern is and when it is lifted.
//
// No rotor bumps and no saucer: this piece is slid and lifted, not turned.
// The crush ribs matter most here — the base must come up with the jar.

import { latheShell, pointer, socket, subtract, tapeExit, union } from "../lib/kit.mjs";

export default function build() {
  const s = socket({ baseType: "board-base", gripRibs: 3 });
  const R = s.outer;
  const J = 28; // jar radius: 9.75 mm of clear overhang all round the socket
  const zf = 2; // funnel floor leaves the socket wall 2 mm above the glass
  const zWall = zf + (J - R);
  const jar = latheShell(
    [
      [R, zf],
      [J, zWall],
      [J, zWall + 20],
      [J - 9, zWall + 29], // shoulder: something for a small hand to lift by
      [J - 9, zWall + 32.5],
      [J - 7.6, zWall + 33.9],
      [J - 7.6, zWall + 35.5],
    ],
    { wall: 1.8 },
  );
  const door = pointer({ radius: J, z: zWall + 3, length: 6, width: 10 });
  const glowInner = Math.round(R + 0.5);
  const glowOuter = Math.round(J - 1.8);
  return {
    name: "Fairy Garden Welcome Lantern (clear jar)",
    notes: [
      "Print in CLEAR PETG (natural/transparent, not white), 0.2 mm layers, upright, no supports: floor and shoulder are 45° cones. For the clearest walls print slow and hot with 2 perimeters and 0% infill.",
      `The screen glow shows through the ring between ${glowInner} mm and ${glowOuter} mm from the piece centre (the clear funnel floor). Brightness through printed PETG is unmeasured: hardware test.`,
      "Press a Board Base into the foot until the base sits flat on the glass. Hold the lantern up by the jar and shake gently: the base must stay in. If it drops out, the lift will not register — re-measure and reprint, or add one wrap of tape round the base's rim (never under it).",
      "Copper tape is optional (the game does not need 'hand touching' for the lantern): up the inner channel, out of the slit into the jar's moat, up the inside wall and over the lip.",
      "The little wedge on the wall is the lantern's door: it marks the front. The game does not read the lantern's rotation.",
      "Never add felt or plastic under the Board Base. The jar's floor stands clear of the glass; only the foot touches.",
    ],
    parts: [{ file: "jar", geom: subtract(union(s.geom, jar.geom, door), tapeExit(s, 6)) }],
  };
}
