// Fairy Garden — click saucer (optional upgrade, print up to five): a flat
// flower-shaped ring that lies on the glass around a can's or bottle's foot.
// Its two spring arms ride over the eight bumps on the foot, so every 45°
// turn lands with a click and the piece stays put when let go.
//
// The game does NOT need it: drops are counted from rotation either way.
// One hand holds the petals, the other turns the piece. Untested on hardware.

import { detentRotor, detentTrack, fitFor } from "../lib/kit.mjs";

export default function build() {
  const f = fitFor("board-base");
  const rotor = detentRotor({ radius: f.outer });
  const track = detentTrack({ rotorTip: rotor.tip, socketRadius: f.outer, detents: 8, height: rotor.height });
  return {
    name: "Fairy Garden click saucer (optional 45° detent)",
    notes: [
      "OPTIONAL, needs hardware test. Print in PETG (springier than PLA), 0.2 mm layers, flat, no supports, 3 perimeters. Print one per can/bottle (up to 5); not for the lantern.",
      "Fit: slide the saucer up over the piece's foot from below with the two spring bumps between foot bumps, then press the Board Base in. It rests on the glass and is held down by the pointer/belly above it. It comes off when the piece is lifted.",
      `Each spring arm bends ${track.travel.toFixed(1)} mm per click. Too stiff or too soft: change 'beam' in detentTrack().`,
      "Hold the petals with one hand and turn the piece with the other. A strip of felt under the PETALS only (outer rim) is fine; nothing goes under the Board Base.",
      "The saucer is free to sit at any angle, so its clicks do not line up with the screen: the game must count turns from where the pour started, not from absolute angles.",
      `Size: Ø${(track.outer * 2).toFixed(0)} mm, well over the small-parts cylinder.`,
    ],
    parts: [{ file: "saucer", geom: track.geom }],
  };
}
