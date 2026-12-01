// The knobs for Fizzwick's Lab. Change `value` to tune the game; `min`/`max`
// are the sensible range (the Studio shows each one as a slider) and `label`
// says what it does in words a kid can read.

export interface Knob {
  value: number;
  min: number;
  max: number;
  label: string;
}

export const tuning = {
  stir: { value: 80, min: 30, max: 180, label: "How far you twist a beaker to pour it (degrees)" },
  reach: { value: 270, min: 180, max: 420, label: "How close two beakers must be to join up" },
  hintAfter: { value: 35, min: 10, max: 120, label: "Seconds before Professor Hoot gives a hint" },
  nudgeAfter: { value: 20, min: 5, max: 90, label: "Quiet seconds before two beakers glow to say “try us!”" },
} satisfies Record<string, Knob>;
