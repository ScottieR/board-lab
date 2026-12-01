// Fairy Garden — the garden's facts: seeds, potions, creatures, the table layout.
// Pure data and pure helpers only (no canvas, no DOM), so everything here is
// unit-tested in fairy-garden.test.ts.

export const W = 1920;
export const H = 1080;

// ---------------------------------------------------------------- pieces
/** Simulator / Arcade glyph for each role (six Board Bases with toppers). */
export const GLYPHS = { canA: 1, canB: 2, red: 3, yellow: 4, blue: 5, lantern: 6 } as const;
export type RoleId = keyof typeof GLYPHS;
export const ROLE_OF_GLYPH: Record<number, RoleId> = { 1: "canA", 2: "canB", 3: "red", 4: "yellow", 5: "blue", 6: "lantern" };
export const PIECE_NAMES: Record<RoleId, string> = {
  canA: "Sprinkle", canB: "Glug", red: "Giggle Juice", yellow: "Sunshine Syrup", blue: "Moondew", lantern: "Welcome Lantern",
};
/** How far ahead of the piece's centre the water leaves the spout (3-pieces-for-designer.md). */
export const SPOUT: Record<RoleId, number> = { canA: 135, canB: 127, red: 91, yellow: 91, blue: 91, lantern: 0 };

// ---------------------------------------------------------------- seeds
export type SeedId = "tootlebell" | "puffpom" | "glowcap" | "snorefern";
export const SEED_IDS: readonly SeedId[] = ["tootlebell", "puffpom", "glowcap", "snorefern"];

export interface Seed {
  id: SeedId;
  name: string;
  likes: "sun" | "shade";
  /** Drops fewer than the thirstiest plant needs. */
  thirstBelowMax: number;
  /** The plant's own water motif, as ratios of the style's root note; the last one resolves it. */
  motif: readonly number[];
  color: string;
}
export const SEEDS: Record<SeedId, Seed> = {
  tootlebell: { id: "tootlebell", name: "Tootlebell", likes: "sun", thirstBelowMax: 1, motif: [1, 1.25, 1.5, 2, 2.5, 3], color: "#f59a36" },
  puffpom: { id: "puffpom", name: "Puffpom", likes: "sun", thirstBelowMax: 0, motif: [1, 1.125, 1.25, 1.5, 1.875, 2], color: "#fff4df" },
  glowcap: { id: "glowcap", name: "Glowcap", likes: "shade", thirstBelowMax: 2, motif: [0.75, 1, 1.2, 1.5, 1.8, 2], color: "#a98cf0" },
  snorefern: { id: "snorefern", name: "Snorefern", likes: "shade", thirstBelowMax: 1, motif: [0.5, 0.6, 0.75, 1, 1.2, 1.5], color: "#52c0a4" },
};

/** How many drops a plant needs, given the "thirstiest plant" knob. Never fewer than one. */
export function thirstOf(seed: SeedId, thirstiest: number): number {
  return Math.max(1, Math.round(thirstiest) - SEEDS[seed].thirstBelowMax);
}
export function likesBed(seed: SeedId, bedSun: boolean): boolean {
  return (SEEDS[seed].likes === "sun") === bedSun;
}
/** The note (ratio of the root) for the n-th drop (1-based) of a plant that needs `thirst` drops. */
export function motifNote(seed: SeedId, n: number, thirst: number): number {
  const m = SEEDS[seed].motif;
  if (n > thirst) return m[0] * 1.06; // the hiccup: one too many lands a semitone off the root
  if (n === thirst) return 2; // the right count always resolves on the octave
  return m[Math.min(n - 1, m.length - 2)];
}

// ---------------------------------------------------------------- potions
export type PotionId = "red" | "yellow" | "blue";
export const POTION_IDS: readonly PotionId[] = ["red", "yellow", "blue"];
export type FamilyId = "pixie" | "bumble" | "moth" | "dragonlet" | "hopper" | "snoozle";
export const FAMILY_IDS: readonly FamilyId[] = ["pixie", "bumble", "moth", "dragonlet", "hopper", "snoozle"];

export const POTIONS: Record<PotionId, { name: string; color: string; lite: string }> = {
  red: { name: "Giggle Juice", color: "#f0584f", lite: "#ff9c90" },
  yellow: { name: "Sunshine Syrup", color: "#ffd23c", lite: "#fff0a0" },
  blue: { name: "Moondew", color: "#5b9bf0", lite: "#a9d2ff" },
};

export interface Family {
  id: FamilyId;
  /** The two drops that make it (same colour twice, or a blend). */
  recipe: readonly [PotionId, PotionId];
  potion: string;
  plural: string;
  color: string;
}
export const FAMILIES: Record<FamilyId, Family> = {
  pixie: { id: "pixie", recipe: ["red", "red"], potion: "Giggle Juice", plural: "Pixies", color: "#f0584f" },
  bumble: { id: "bumble", recipe: ["yellow", "yellow"], potion: "Sunshine Syrup", plural: "Bumbles", color: "#ffd23c" },
  moth: { id: "moth", recipe: ["blue", "blue"], potion: "Moondew", plural: "Moths", color: "#6aa8ff" },
  dragonlet: { id: "dragonlet", recipe: ["red", "yellow"], potion: "Marmalade Fizz", plural: "Dragonlets", color: "#f59a36" },
  hopper: { id: "hopper", recipe: ["yellow", "blue"], potion: "Frog Tea", plural: "Hoppers", color: "#7cc46a" },
  snoozle: { id: "snoozle", recipe: ["red", "blue"], potion: "Dream Jam", plural: "Snoozles", color: "#a98cf0" },
};

/** Two drops in a cup, in any order, make exactly one family. */
export function blend(a: PotionId, b: PotionId): FamilyId {
  for (const f of FAMILY_IDS) {
    const [x, y] = FAMILIES[f].recipe;
    if ((x === a && y === b) || (x === b && y === a)) return f;
  }
  throw new Error(`no family for ${a}+${b}`);
}

// ---------------------------------------------------------------- creatures
export type SpeciesKind = "sprite" | "species" | "oops" | "rare";
export interface Species {
  id: string;
  name: string;
  kind: SpeciesKind;
  family?: FamilyId;
  seed?: SeedId;
  /** Needs the Hush (every piece still) before it comes out. */
  shy: boolean;
  color: string;
}

const NAMES: Record<FamilyId, Record<SeedId, string>> = {
  pixie: { tootlebell: "Trumpet Pixie", puffpom: "Fluff Pixie", glowcap: "Lantern Pixie", snorefern: "Yawn Pixie" },
  bumble: { tootlebell: "Tuba Bumble", puffpom: "Pompom Bumble", glowcap: "Honeyglow Bumble", snorefern: "Drowsy Bumble" },
  moth: { tootlebell: "Whistle Moth", puffpom: "Wish Moth", glowcap: "Moonbeam Moth", snorefern: "Blanket Moth" },
  dragonlet: { tootlebell: "Kazoo Dragonlet", puffpom: "Popcorn Dragonlet", glowcap: "Candle Dragonlet", snorefern: "Snore Dragonlet" },
  hopper: { tootlebell: "Bagpipe Hopper", puffpom: "Puffball Hopper", glowcap: "Glow Toad", snorefern: "Nap Hopper" },
  snoozle: { tootlebell: "Lullaby Snoozle", puffpom: "Pillow Snoozle", glowcap: "Nightlight Snoozle", snorefern: "Deep-Sleep Snoozle" },
};

export type OopsId = "puddle-frog" | "grumbold" | "kaboomlet" | "whiffle";
export const OOPS_IDS: readonly OopsId[] = ["puddle-frog", "grumbold", "kaboomlet", "whiffle"];
export type RareId = "hummingbird-queen" | "mooncat" | "glimmerfox";
export const RARE_IDS: readonly RareId[] = ["mooncat", "hummingbird-queen", "glimmerfox"];

export const spriteId = (seed: SeedId): string => `sprite-${seed}`;
export const speciesId = (family: FamilyId, seed: SeedId): string => `${family}-${seed}`;

function buildSpecies(): Record<string, Species> {
  const all: Record<string, Species> = {};
  for (const s of SEED_IDS) {
    all[spriteId(s)] = { id: spriteId(s), name: `${SEEDS[s].name} Sprite`, kind: "sprite", seed: s, shy: false, color: SEEDS[s].color };
  }
  for (const f of FAMILY_IDS) {
    for (const s of SEED_IDS) {
      // Snoozles are sleepy and Glowcap's guests peek before they commit: those are the shy ones.
      all[speciesId(f, s)] = { id: speciesId(f, s), name: NAMES[f][s], kind: "species", family: f, seed: s, shy: f === "snoozle" || s === "glowcap", color: FAMILIES[f].color };
    }
  }
  all["puddle-frog"] = { id: "puddle-frog", name: "Puddle Frog", kind: "oops", shy: false, color: "#4fb4dc" };
  all["grumbold"] = { id: "grumbold", name: "Grumbold the Sulk Gnome", kind: "oops", shy: false, color: "#c9552f" };
  all["kaboomlet"] = { id: "kaboomlet", name: "Kaboomlet", kind: "oops", shy: false, color: "#5b5566" };
  all["whiffle"] = { id: "whiffle", name: "Whiffle", kind: "oops", shy: false, color: "#b7c94a" };
  all["hummingbird-queen"] = { id: "hummingbird-queen", name: "The Hummingbird Queen", kind: "rare", shy: true, color: "#ff7ab0" };
  all["mooncat"] = { id: "mooncat", name: "Mooncat", kind: "rare", shy: true, color: "#cfd8ff" };
  all["glimmerfox"] = { id: "glimmerfox", name: "Glimmerfox", kind: "rare", shy: true, color: "#ffb45e" };
  return all;
}
export const SPECIES: Record<string, Species> = buildSpecies();
/** Book order: 4 sprites, the 6 x 4 grid (rows are potions, columns are seeds), 4 Oops, 3 rares. */
export const ALL_SPECIES: readonly string[] = [
  ...SEED_IDS.map(spriteId),
  ...FAMILY_IDS.flatMap((f) => SEED_IDS.map((s) => speciesId(f, s))),
  ...OOPS_IDS,
  ...RARE_IDS,
];

/** What a bloom with this cup brings. */
export function speciesFor(seed: SeedId, a: PotionId, b: PotionId): string {
  return speciesId(blend(a, b), seed);
}

// ---------------------------------------------------------------- the table
export type BedId = "S1" | "S2" | "S3" | "H1" | "H2" | "H3";
export interface BedSpot {
  id: BedId;
  x: number;
  y: number;
  sun: boolean;
}
export const BED_R = 122;
export const BEDS: readonly BedSpot[] = [
  { id: "S1", x: 380, y: 330, sun: true },
  { id: "S2", x: 700, y: 540, sun: true },
  { id: "S3", x: 380, y: 750, sun: true },
  { id: "H1", x: 1220, y: 540, sun: false },
  { id: "H2", x: 1540, y: 330, sun: false },
  { id: "H3", x: 1540, y: 750, sun: false },
];
export const BED_BY_ID = Object.fromEntries(BEDS.map((b) => [b.id, b])) as Record<BedId, BedSpot>;

/** Beds that count as neighbours for the twilight rares. */
export const NEIGHBOURS: readonly (readonly [BedId, BedId])[] = [
  ["S1", "S2"], ["S2", "S3"], ["S1", "S3"],
  ["H1", "H2"], ["H1", "H3"], ["H2", "H3"],
  ["S2", "H1"],
];
/** Two magical neighbours attract: sun + sun the Queen, shade + shade the Mooncat, one of each the Glimmerfox. */
export function rareFor(aSun: boolean, bSun: boolean): RareId {
  if (aSun && bSun) return "hummingbird-queen";
  if (!aSun && !bSun) return "mooncat";
  return "glimmerfox";
}

export const POND = { x: 960, y: 540, r: 58 };
/** Near-side book; the far-side one is the same thing turned 180 degrees about the table centre. */
export const BOOK = { x: 640, y: 932, w: 640, h: 134 };
export const PAD = { x: 520, y: 972, r: 100 };
export const DISH = { x: 66, y: 540, w: 88, h: 316 };
/** Seed places in the left dish, top to bottom (the right dish is the 180-degree twin). */
export const DISH_SEEDS: readonly { seed: SeedId; x: number; y: number }[] = SEED_IDS.map((seed, i) => ({ seed, x: DISH.x, y: DISH.y - 105 + i * 70 }));

/** The same point seen from the far side of the table. */
export const flip = (p: { x: number; y: number }): { x: number; y: number } => ({ x: W - p.x, y: H - p.y });

/** Every place a finger can pick a seed up from: both dishes. */
export function seedPlaces(): { seed: SeedId; x: number; y: number; far: boolean }[] {
  return [...DISH_SEEDS.map((s) => ({ ...s, far: false })), ...DISH_SEEDS.map((s) => ({ seed: s.seed, ...flip(s), far: true }))];
}

const RELEASE_GROW = 40;
function inNearZone(x: number, y: number): boolean {
  const inBook = x >= BOOK.x - RELEASE_GROW && x <= BOOK.x + BOOK.w + RELEASE_GROW && y >= BOOK.y - RELEASE_GROW;
  const onPad = Math.hypot(x - PAD.x, y - PAD.y) <= PAD.r + RELEASE_GROW;
  return inBook || onPad;
}
/** The lantern lets a creature go only here: either book or its lily pad, grown by 40 px. 0 = no, 1 = near side, 2 = far side. */
export function releaseZone(x: number, y: number): 0 | 1 | 2 {
  if (inNearZone(x, y)) return 1;
  if (inNearZone(W - x, H - y)) return 2;
  return 0;
}

/** The collection page that unfolds above a book (near side; the far one is the 180-degree twin). */
export const PANEL = { w: 640, h: 214, gap: 18 };
/** Is a piece standing at (x, y) under an open collection page (its halo counts)? side 0 = near, 1 = far. */
export function underPanel(x: number, y: number, side: 0 | 1): boolean {
  const px = side ? W - x : x, py = side ? H - y : y;
  const top = BOOK.y - 11 - PANEL.gap - PANEL.h;
  return px > BOOK.x - 120 && px < BOOK.x + BOOK.w + 120 && py > top - 120 && py < BOOK.y;
}

/** Where the n-th of tonight's eight guests sits on the near-side book page. */
export function guestPlace(i: number): { x: number; y: number } {
  const left = i < 4;
  return { x: (left ? BOOK.x + 52 : BOOK.x + BOOK.w / 2 + 52) + (i % 4) * 72, y: BOOK.y + 90 };
}

// ---------------------------------------------------------------- tonight's guests
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/**
 * Tonight's eight guests. Night 1 is hand-picked (every role has something to do
 * and it matches the style frame); later nights are dealt from the night number,
 * so a night is the same for everyone who plays it and tests are repeatable.
 * Always: two seed sprites, five potion guests (at least one blend, at least one
 * shy one), and a rare in the last place.
 */
export function tonightsGuests(night: number): string[] {
  if (night <= 1) {
    return ["sprite-tootlebell", "bumble-puffpom", "pixie-tootlebell", "snoozle-glowcap", "moth-snorefern", "hopper-puffpom", "sprite-snorefern", "mooncat"];
  }
  const R = rng(night * 7919 + 13);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(R() * xs.length)];
  const out: string[] = [];
  const add = (id: string): boolean => (out.includes(id) ? false : (out.push(id), true));
  // one sprite that likes sun, one that likes shade: morning has a job on both halves
  add(spriteId(pick(["tootlebell", "puffpom"] as const)));
  add(spriteId(pick(["glowcap", "snorefern"] as const)));
  const singles: FamilyId[] = ["pixie", "bumble", "moth"];
  const blends: FamilyId[] = ["dragonlet", "hopper", "snoozle"];
  add(speciesId(pick(singles), pick(SEED_IDS)));
  add(speciesId(pick(blends), pick(SEED_IDS)));
  // one that is certainly shy
  for (let tries = 0; tries < 40 && !add(speciesId(pick(FAMILY_IDS), "glowcap")); tries++);
  while (out.length < 7) add(speciesId(pick(FAMILY_IDS), pick(SEED_IDS)));
  out.push(RARE_IDS[(night - 1) % RARE_IDS.length]);
  return out;
}
