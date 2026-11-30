// Clicky button piece (mechanism 1, "touch switch") — the day-one test print.
//
// A press-fit socket over a Board Base, a housing with a pocket for ONE
// mechanical keyboard switch (MX-style: 14.0 mm square plate cut-out, the kind
// sold as clicky "ASMR" switch testers), and a grip band.
//
// Wiring (copper tape, no electronics):
//   grip band copper  ── switch pin A
//   switch pin B      ── copper strip down the socket channel to the official piece's body
// Holding the grip does nothing (the shell insulates you). Pressing the key
// closes the switch, your hand now reaches the piece, and Board reports
// "hand touching" for exactly as long as the key is down → the game sees a click.
//
// Your switches MUST have two metal pins on the bottom; a click-only fidget
// with no pins gives the feel but can't close the circuit.

import jscad from "@jscad/modeling";
import { cuboid, cylinder, nose, socket, subtract, translate, union } from "../lib/kit.mjs";

const { torus } = jscad.primitives;

const MX = { hole: 14.0, plate: 1.5, bodyBelow: 5.2, pinDepth: 3.4, bodyW: 15.8 };

export default function build() {
  const s = socket({ baseType: "board-base" });
  const R = s.outer + 1.5; // housing a touch wider than the socket for a thumb-friendly grip
  const cavity = MX.bodyBelow + MX.pinDepth + 1.0; // room for the switch body and its pins
  const H = cavity + MX.plate;
  const z0 = s.top;

  const shell = cylinder({ radius: R, height: H, segments: 96, center: [0, 0, z0 + H / 2] });
  const hollow = cuboid({ size: [MX.bodyW + 0.6, MX.bodyW + 0.6, cavity], center: [0, 0, z0 + cavity / 2] });
  const keyHole = cuboid({ size: [MX.hole, MX.hole, MX.plate + 0.2], center: [0, 0, z0 + cavity + MX.plate / 2] });
  // two wire channels: one out to the grip band, one down into the socket's copper channel
  const toGrip = cuboid({ size: [3, R, 2.2], center: [0, -R / 2, z0 + 2] });
  const toPiece = cylinder({ radius: 1.6, height: 4, segments: 24, center: [0, s.outer - 3.5, z0 - 0.5] });
  // grip band: a shallow groove around the housing for a ring of copper tape
  const groove = subtract(
    cylinder({ radius: R + 0.1, height: 7, segments: 96, center: [0, 0, z0 + H / 2] }),
    cylinder({ radius: R - 0.7, height: 7, segments: 96, center: [0, 0, z0 + H / 2] }),
  );
  const housing = subtract(shell, hollow, keyHole, toGrip, toPiece, groove);

  // a bumper ring on the deck edge so the piece reads as "a button" from across the table
  const rim = translate([0, 0, z0 + H], torus({ innerRadius: 1.2, outerRadius: R - 1.4, innerSegments: 16, outerSegments: 96 }));
  const n = nose({ radius: s.outer, z: 0.8 });

  return {
    name: "Clicky button (keyboard switch)",
    notes: [
      "Print in PLA, 0.2 mm layers; the key hole prints flat on top, no supports needed.",
      "Press an MX-style clicky switch (with two metal pins) into the top hole from above; it should snap into the 1.5 mm plate.",
      "Copper tape: a ring in the grip groove, one strip from the ring through the side slot to switch pin A, one strip from pin B down the socket channel to the Board Base.",
      "Test with the #sandbox debugger: resting a hand on the grip should NOT show 'held'; pressing the key should.",
      "Any keycap from a keyboard fits; a big chunky one is easiest for little thumbs.",
    ],
    parts: [{ file: "body", geom: union(s.geom, housing, rim, n) }],
  };
}
