import type { Element } from "../../engine/verbs/mix";

// Fizzwick's Lab — what's in the lab and what makes what. Plain typed data plus
// a few pure helpers, so the tests (and the idle nudge) can reason about the
// game without running it. To add a discovery: add the element here, then a
// combo that makes it out of two things you can already reach.

const E = (name: string, emoji: string, color: string): Element => ({ name, emoji, color });

export const ELEMENTS = {
  // the 8 starting elements, one per piece
  water: E("Water", "💧", "#4fb3ff"),
  fire: E("Fire", "🔥", "#ff7a3d"),
  rock: E("Rock", "🪨", "#a39383"),
  air: E("Air", "💨", "#cfe8ff"),
  seed: E("Seed", "🌱", "#7ed957"),
  ice: E("Ice", "🧊", "#aeeaff"),
  sugar: E("Sugar", "🍬", "#ff9ccf"),
  sparkle: E("Sparkle", "✨", "#ffe066"),
  // the 25 discoveries
  steam: E("Steam", "♨️", "#e6e6f0"),
  mud: E("Mud", "🟤", "#8a5a3b"),
  lava: E("Lava", "🌋", "#ff4d2e"),
  bubbles: E("Bubbles", "🫧", "#b8f0ff"),
  cloud: E("Cloud", "☁️", "#f2f6ff"),
  rain: E("Rain", "🌧️", "#7aa7d9"),
  rainbow: E("Rainbow", "🌈", "#ff6fb5"),
  sprout: E("Sprout", "🌿", "#5cc58a"),
  tree: E("Tree", "🌳", "#3e9a52"),
  flower: E("Flower", "🌸", "#ffa8d2"),
  fairy: E("Fairy", "🧚", "#e0a8ff"),
  firework: E("Firework", "🎆", "#ffb84d"),
  snow: E("Snow", "❄️", "#e8f7ff"),
  snowman: E("Snowman", "⛄", "#ffffff"),
  icecream: E("Ice Cream", "🍦", "#ffe3c2"),
  candyfloss: E("Candy Floss", "🍭", "#ff8ad8"),
  star: E("Star", "⭐", "#ffd43b"),
  shootingstar: E("Shooting Star", "🌠", "#9fb7ff"),
  island: E("Island", "🏝️", "#ffd59a"),
  frog: E("Frog", "🐸", "#62c462"),
  fish: E("Fish", "🐟", "#4fc3f7"),
  unicorn: E("Unicorn", "🦄", "#f6a8ff"),
  dragon: E("Dragon", "🐉", "#4caf50"),
  campfire: E("Campfire", "🏕️", "#ff9f43"),
  bean: E("Magic Bean", "🫘", "#c0703b"),
} satisfies Record<string, Element>;

export type ElementId = keyof typeof ELEMENTS;
export type Combo = [a: ElementId, b: ElementId, result: ElementId];

/** What each piece (by glyph id) starts with. Pieces 9+ go round again. */
export const STARTERS: ElementId[] = ["water", "fire", "rock", "air", "seed", "ice", "sugar", "sparkle"];
export const BASE: Record<string, ElementId> = Object.fromEntries(STARTERS.map((id, i) => [String(i + 1), id]));

/** a + b -> result (either way round). Every pair makes exactly one thing. */
export const COMBOS: Combo[] = [
  ["water", "fire", "steam"],
  ["water", "rock", "mud"],
  ["fire", "rock", "lava"],
  ["water", "air", "bubbles"],
  ["steam", "air", "cloud"],
  ["cloud", "water", "rain"],
  ["rain", "sparkle", "rainbow"],
  ["water", "seed", "sprout"],
  ["sprout", "rock", "tree"],
  ["sprout", "rain", "flower"],
  ["flower", "sparkle", "fairy"],
  ["fire", "air", "firework"],
  ["ice", "air", "snow"],
  ["snow", "rock", "snowman"],
  ["sugar", "ice", "icecream"],
  ["sugar", "air", "candyfloss"],
  ["sparkle", "fire", "star"],
  ["star", "air", "shootingstar"],
  ["lava", "water", "island"],
  ["mud", "sparkle", "frog"],
  ["water", "sparkle", "fish"],
  ["cloud", "sparkle", "unicorn"],
  ["lava", "sparkle", "dragon"],
  ["tree", "fire", "campfire"],
  ["seed", "sparkle", "bean"],
];

/** What Professor Hoot asks for, in order. */
export const GOALS: ElementId[] = ["steam", "rainbow", "snowman", "dragon", "unicorn"];

/** Everything that can be discovered (each result once). */
export const RESULTS: ElementId[] = [...new Set(COMBOS.map((c) => c[2]))];

/** What two things make together, if anything. Order doesn't matter. */
export function react(a: string, b: string): ElementId | undefined {
  return COMBOS.find((c) => (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a))?.[2];
}

/** The two ingredients for a result. */
export function recipeFor(result: string): [ElementId, ElementId] | undefined {
  const c = COMBOS.find((x) => x[2] === result);
  return c ? [c[0], c[1]] : undefined;
}

/** Everything you can end up holding if you start with these and keep mixing. */
export function reachableFrom(start: readonly string[]): Set<string> {
  const have = new Set<string>(start);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [a, b, r] of COMBOS) {
      if (have.has(a) && have.has(b) && !have.has(r)) {
        have.add(r);
        grew = true;
      }
    }
  }
  return have;
}
