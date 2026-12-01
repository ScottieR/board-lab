// The knobs for Fairy Garden (design section 11, plus the Hush dead-band the
// piece designer asked to keep adjustable). Change `value` to tune the game;
// `min`/`max` are the sensible range (the Studio shows each one as a slider).

export interface Knob {
  value: number;
  min: number;
  max: number;
  label: string;
}

export const tuning = {
  dayLength: { value: 4, min: 2, max: 6, label: "Minutes in each part of the day (morning, afternoon, twilight)" },
  thirstiest: { value: 4, min: 2, max: 6, label: "Drops of water the thirstiest plant needs" },
  guestsNeeded: { value: 6, min: 3, max: 8, label: "Guests to welcome for the full moonrise parade" },
  shyness: { value: 1, min: 0, max: 2, label: "Shy guests: 0 never, 1 shy and rare ones, 2 they need a longer hush" },
  oopsInBook: { value: 4, min: 0, max: 4, label: "How many Oops creatures can join the Fairy Book" },
  lightsOut: { value: 1, min: 0, max: 1, label: "Ask to turn off the big light at twilight (0 off, 1 on)" },
  hushSeconds: { value: 2, min: 1, max: 4, label: "Seconds everyone must hold still for a shy guest" },
  hushDeadPx: { value: 6, min: 2, max: 20, label: "How far a piece may jiggle and still count as still" },
  hushDeadDeg: { value: 5, min: 2, max: 20, label: "How far a piece may turn and still count as still (degrees)" },
  toyMode: { value: 0, min: 0, max: 1, label: "Toy garden: no sun, no guest list, everything grows (0 off, 1 on)" },
} satisfies Record<string, Knob>;
