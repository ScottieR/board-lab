// Fairy Garden — the rules, as pure functions over plain data. garden.ts feeds
// them input and time; render.ts draws the result. Nothing here touches the
// canvas, the DOM or the engine, so the whole rulebook is unit-tested.

import {
  BEDS, BED_R, BOOK, DISH, FAMILIES, H, NEIGHBOURS, PAD, POND, SPECIES, W,
  likesBed, rareFor, releaseZone, speciesFor, spriteId, thirstOf,
  type BedId, type BedSpot, type PotionId, type SeedId,
} from "./data";

// ---------------------------------------------------------------- beds
export interface Guest {
  species: string;
  shy: boolean;
  /** Sometimes two come at once. Never nothing. */
  twins: boolean;
}

export interface Bed extends BedSpot {
  seed: SeedId | null;
  water: number;
  bloomed: boolean;
  /** Potion drops waiting in the bloom's cup (two resolve it). */
  cup: PotionId[];
  /** A creature rustling in this bed, waiting to be welcomed. */
  guest: Guest | null;
  /** Seconds since one drop too many landed (-1: not brimming). A sip-back in time saves it. */
  brim: number;
  /** Seconds this plant has been fully watered in the wrong light. */
  sulkFull: number;
  /** Colour of the last creature it brought (the bloom keeps a faint tint). */
  tint: string | null;
  /** It has brought a potion creature tonight: counts for the twilight rares. */
  magical: boolean;
  /** A Stinkweed (potion poured on bare soil). */
  stink: boolean;
  spriteCame: boolean;
  frogCame: boolean;
  grumboldCame: boolean;
}

export function newBed(spot: BedSpot): Bed {
  return {
    ...spot, seed: null, water: 0, bloomed: false, cup: [], guest: null, brim: -1, sulkFull: 0,
    tint: null, magical: false, stink: false, spriteCame: false, frogCame: false, grumboldCame: false,
  };
}
export const newBeds = (): Bed[] => BEDS.map(newBed);

export interface Rules {
  thirstiest: number;
  /** How many of the four Oops creatures may appear (in OOPS order: frog, Grumbold, Kaboomlet, Whiffle). */
  oops: number;
  toy: boolean;
}

/** Seconds a brimming plant waits before the puddle forms (the sip-back window). */
export const BRIM_S = 1;
/** Seconds a fully watered plant sulks in the wrong light before Grumbold comes to complain. */
export const SULK_S = 12;

const OOPS_ORDER = ["puddle-frog", "grumbold", "kaboomlet", "whiffle"];
export const oopsOn = (id: string, r: Rules): boolean => OOPS_ORDER.indexOf(id) < r.oops;

export const isEmpty = (b: Bed): boolean => !b.seed && !b.stink && !b.guest;
export const isSulking = (b: Bed, r: Rules): boolean => !!b.seed && !r.toy && !likesBed(b.seed, b.sun);

const guestOf = (species: string, twins = false): Guest => ({ species, shy: SPECIES[species].shy, twins });

export function plant(b: Bed, seed: SeedId): boolean {
  if (!isEmpty(b)) return false;
  b.seed = seed;
  b.water = 0;
  b.bloomed = false;
  b.cup = [];
  b.brim = -1;
  b.sulkFull = 0;
  b.spriteCame = false;
  return true;
}

/** A plant can be dug up unless something is rustling in it. */
export const canMove = (b: Bed): boolean => !!b.seed && !b.guest;

/** Move a plant to an empty bed, keeping its water (and its bloom). */
export function transplant(from: Bed, to: Bed): boolean {
  if (!canMove(from) || !isEmpty(to) || from === to) return false;
  to.seed = from.seed;
  to.water = from.water;
  to.bloomed = from.bloomed;
  to.cup = from.cup;
  to.spriteCame = from.spriteCame;
  to.frogCame = from.frogCame;
  to.grumboldCame = from.grumboldCame;
  to.tint = from.tint;
  to.magical = from.magical;
  to.brim = -1;
  to.sulkFull = 0;
  uproot(from);
  return true;
}
export function uproot(b: Bed): void {
  b.seed = null;
  b.water = 0;
  b.bloomed = false;
  b.cup = [];
  b.brim = -1;
  b.sulkFull = 0;
  b.tint = null;
  b.magical = false;
}

function bloom(b: Bed): void {
  b.bloomed = true;
  // The first bloom brings the plant's own seed sprite, no potion needed.
  if (!b.spriteCame && !b.guest && b.seed) {
    b.spriteCame = true;
    b.guest = guestOf(spriteId(b.seed));
  }
}

/** Which of the five growth drawings to show: 0 just planted .. 3 fully watered, 4 in bloom. */
export function stageOf(water: number, thirst: number, bloomed: boolean): number {
  if (bloomed) return 4;
  if (water <= 0) return 0;
  return Math.min(3, Math.round(1 + (2 * (water - 1)) / Math.max(1, thirst - 1)));
}

export type WaterResult = "mud" | "grew" | "bloom" | "full-sulk" | "brim" | "splash";

/** One drop of water lands on a bed. */
export function addWater(b: Bed, r: Rules): WaterResult {
  if (!b.seed) return "mud";
  const thirst = thirstOf(b.seed, r.thirstiest);
  if (b.water < thirst) {
    b.water++;
    if (b.water < thirst) return "grew";
    if (isSulking(b, r)) return "full-sulk";
    bloom(b);
    return "bloom";
  }
  // One drop too many. It brims for a moment (sip it back!) and then it's a puddle.
  if (b.brim < 0 && !b.guest && (r.toy || !b.frogCame) && oopsOn("puddle-frog", r)) {
    b.brim = 0;
    return "brim";
  }
  return "splash";
}

export type SipResult = "unbrim" | "sip" | "none";

/** Turning the can back within a second slurps one drop back, until the puddle forms or the plant blooms. */
export function sipWater(b: Bed): SipResult {
  if (b.brim >= 0) {
    b.brim = -1;
    return "unbrim";
  }
  if (b.seed && !b.bloomed && b.water > 0) {
    b.water--;
    return "sip";
  }
  return "none";
}

export type BedEvent = "puddle" | "grumbold" | "bloom";

/** Time passing on one bed: puddles form, sulks get noticed, a transplanted plant finally blooms. */
export function tickBed(b: Bed, dt: number, r: Rules): BedEvent[] {
  const out: BedEvent[] = [];
  if (b.brim >= 0) {
    b.brim += dt;
    if (b.brim >= BRIM_S) {
      b.brim = -1;
      if (!b.guest) {
        b.frogCame = true;
        b.guest = guestOf("puddle-frog");
        out.push("puddle");
      }
    }
  }
  if (b.seed && !b.bloomed && b.water >= thirstOf(b.seed, r.thirstiest)) {
    if (isSulking(b, r)) {
      b.sulkFull += dt;
      if (b.sulkFull >= SULK_S && !b.grumboldCame && !b.guest && oopsOn("grumbold", r)) {
        b.grumboldCame = true;
        b.guest = guestOf("grumbold");
        out.push("grumbold");
      }
    } else {
      bloom(b);
      out.push("bloom");
    }
  }
  return out;
}

export type PotionResult = "whiffle" | "fizzle" | "half" | "resolved" | "kaboom";

/** One drop of potion lands on a bed. */
export function addPotion(b: Bed, potion: PotionId, r: Rules, twins = false): PotionResult {
  if (!b.seed) {
    // Potion on bare soil grows a Stinkweed, and Whiffle moves in.
    if (b.stink || b.guest || !oopsOn("whiffle", r)) return "fizzle";
    b.stink = true;
    b.guest = guestOf("whiffle");
    return "whiffle";
  }
  if (!b.bloomed) return "fizzle";
  if (b.guest) {
    // A third drop on a cup that already resolved: soot everywhere.
    if (b.cup.length === 2 && oopsOn("kaboomlet", r) && b.guest.species !== "kaboomlet") {
      b.guest = guestOf("kaboomlet");
      return "kaboom";
    }
    return "fizzle";
  }
  b.cup.push(potion);
  if (b.cup.length < 2) return "half";
  b.guest = guestOf(speciesFor(b.seed, b.cup[0], b.cup[1]), twins);
  return "resolved";
}

/** Turning a bottle back takes the first drop out again (before the second resolves it). */
export function sipPotion(b: Bed): boolean {
  if (b.cup.length !== 1 || b.guest) return false;
  b.cup.pop();
  return true;
}

/** The creature has left the bed (into the lantern, or out to a finger). */
export function guestLeaves(b: Bed): Guest | null {
  const g = b.guest;
  if (!g) return null;
  b.guest = null;
  b.cup = [];
  const sp = SPECIES[g.species];
  if (b.stink) {
    b.stink = false;
    return g;
  }
  if (sp.kind === "species") {
    b.magical = true;
    b.tint = sp.color;
  } else if (sp.kind === "sprite" && !b.tint) {
    b.tint = sp.color;
  }
  return g;
}

/** Two magical neighbours attract a rare. Returns the bed it will rustle in. */
export function rareCandidate(beds: readonly Bed[], already: ReadonlySet<string>): { bed: BedId; species: string } | null {
  const by = new Map(beds.map((b) => [b.id, b]));
  const waiting = new Set(beds.map((b) => b.guest?.species).filter(Boolean) as string[]);
  for (const [ia, ib] of NEIGHBOURS) {
    const a = by.get(ia)!;
    const b = by.get(ib)!;
    if (!a.magical || !b.magical || !a.bloomed || !b.bloomed) continue;
    const species = rareFor(a.sun, b.sun);
    if (already.has(species) || waiting.has(species)) continue;
    const host = !a.guest ? a : !b.guest ? b : null;
    if (host) return { bed: host.id, species };
  }
  return null;
}
export function seatRare(b: Bed, species: string): void {
  b.guest = guestOf(species);
}

// ---------------------------------------------------------------- pouring
/** A piece closer than this to a bed's centre can pour into it. */
export const POUR_REACH = 330;
/** A locked pour lets go when the piece slides further than this... */
export const LOCK_MOVE = 70;
/** ...or when this long passes with no tick. */
export const LOCK_S = 2;
/** Turning back within this long slurps a drop back. */
export const SIP_S = 1;

/** A bed that can use this pour wins a near-tie against one that cannot (a bottle parked between two beds). */
export const USEFUL_BIAS = 70;

export function nearestBed<T extends { x: number; y: number }>(x: number, y: number, beds: readonly T[], reach: number, useful?: (b: T) => boolean): T | null {
  let best: T | null = null;
  let bestD = Infinity;
  for (const b of beds) {
    const d = Math.hypot(b.x - x, b.y - y);
    if (d > reach) continue;
    const eff = d - (useful?.(b) ? USEFUL_BIAS : 0);
    if (eff < bestD) {
      bestD = eff;
      best = b;
    }
  }
  return best;
}

export interface Pour {
  /** The bed this pour locked to on its first tick (null: nothing in reach, it waters the moss). */
  bed: BedId | null;
  x0: number;
  y0: number;
  lastTick: number;
  /** +1 or -1: the way the piece was turning when the pour began. */
  dir: number;
  /** Drops poured in this pour (for the travelled arc). */
  drops: number;
}
export type PourAction = "pour" | "sip";

/**
 * One 45-degree tick from a can or bottle. The bed is chosen by where the piece
 * stands (never by where the nose points) and stays chosen until the piece
 * moves away or two seconds pass with no tick. Ticks are relative: turning the
 * same way pours, turning back within a second sips.
 */
export function pourTick(prev: Pour | undefined, at: { x: number; y: number }, step: number, now: number, beds: readonly BedSpot[] = BEDS, useful?: (b: BedSpot) => boolean): { pour: Pour; action: PourAction; fresh: boolean } {
  const dir = step < 0 ? -1 : 1;
  const live = prev && now - prev.lastTick <= LOCK_S && Math.hypot(at.x - prev.x0, at.y - prev.y0) <= LOCK_MOVE;
  if (!prev || !live) {
    const bed = nearestBed(at.x, at.y, beds, POUR_REACH, useful);
    return { pour: { bed: bed ? bed.id : null, x0: at.x, y0: at.y, lastTick: now, dir, drops: 1 }, action: "pour", fresh: true };
  }
  if (dir === prev.dir) return { pour: { ...prev, lastTick: now, drops: prev.drops + 1 }, action: "pour", fresh: false };
  if (now - prev.lastTick <= SIP_S) return { pour: { ...prev, lastTick: now, drops: Math.max(0, prev.drops - 1) }, action: "sip", fresh: false };
  // Turning back after a pause is simply pouring the other way.
  return { pour: { ...prev, lastTick: now, dir, drops: prev.drops + 1 }, action: "pour", fresh: false };
}

// ---------------------------------------------------------------- the Hush
export interface Pose {
  x: number;
  y: number;
  /** Degrees; ignored for the lantern (its rotation is never read). */
  a: number;
}
export interface Still {
  anchor: Pose;
  /** When it last left the dead-band (-Infinity: never). */
  movedAt: number;
}
export const angleGap = (a: number, b: number): number => Math.abs(((b - a + 540) % 360) - 180);

/**
 * Is this piece holding still? Compared against an anchor pose, not the last
 * frame, so resting jitter inside the dead-band never counts and a slow creep
 * still does. A piece that vanishes simply isn't tracked: vanished is still.
 */
export function trackStill(prev: Still | undefined, pose: Pose, now: number, deadPx: number, deadDeg: number, useAngle = true): { still: Still; wobbled: boolean } {
  if (!prev) return { still: { anchor: pose, movedAt: -Infinity }, wobbled: false };
  const moved = Math.hypot(pose.x - prev.anchor.x, pose.y - prev.anchor.y) > deadPx || (useAngle && angleGap(pose.a, prev.anchor.a) > deadDeg);
  if (moved) return { still: { anchor: pose, movedAt: now }, wobbled: true };
  return { still: prev, wobbled: false };
}
/** A piece keeps its jittery ring this long after its last wobble. */
export const MOVING_S = 0.4;
export const isMoving = (s: Still | undefined, now: number): boolean => !!s && now - s.movedAt < MOVING_S;

/** One frame of the Hush: the count only runs while everything is still, and any wobble restarts it. */
export function hushStep(progress: number, wobble: boolean, anyMoving: boolean, dt: number, hold: number): { progress: number; ducked: boolean; done: boolean } {
  if (wobble) return { progress: 0, ducked: progress > 0.25, done: false };
  if (anyMoving) return { progress: 0, ducked: false, done: false };
  const p = progress + dt;
  return { progress: p, ducked: false, done: p >= hold };
}

/** Does this guest need the Hush, and for how long? Behind on the night, guests are less shy. */
export function hushHold(shy: boolean, shyness: number, seconds: number, behind: boolean): number {
  if (!shy || shyness <= 0) return 0;
  const base = shyness >= 2 ? seconds * 1.5 : seconds;
  return behind ? base / 2 : base;
}

// ---------------------------------------------------------------- the lantern
/** A lantern gone from the table this long with a creature inside lets it hop out again. */
export const LANTERN_GONE_S = 8;
/** A lantern seen this recently still counts as "on the table" for who may welcome (tracking can flicker). */
export const LANTERN_GRACE_S = 2.5;
/** A welcome survives the lantern dropping out of tracking for this long. */
export const LANTERN_FLICKER_S = 0.5;
/** The lantern must travel this far from where the creature hopped in before resting can release it. */
export const REST_ARM_PX = 80;
export const REST_S = 0.5;

/** Has the lantern walked off with a guest? (Then the guest comes back to the table for a finger to carry.) */
export const lanternGone = (carrying: boolean, onTable: boolean, absentS: number): boolean => carrying && !onTable && absentS >= LANTERN_GONE_S;

/**
 * Where a creature lands when it hops out of a lantern that left: the lantern's
 * last place, pulled onto the table and out of the book zones (so it is not
 * welcomed by accident and a finger can reach it).
 */
export function hopOutSpot(x: number, y: number): { x: number; y: number } {
  let px = Math.max(160, Math.min(W - 160, x));
  let py = Math.max(140, Math.min(H - 140, y));
  for (let i = 0; i < 40 && releaseZone(px, py); i++) {
    px += (W / 2 - px) * 0.08;
    py += (H / 2 - py) * 0.12 + (py > H / 2 ? -6 : 6);
  }
  return { x: px, y: py };
}

/**
 * Nothing enters the book without the Welcomer: while the lantern is on the
 * table (or was a moment ago) a tap or a click does not call a guest out.
 */
export const tapMayWelcome = (lanternOn: boolean, sinceSeenS: number): boolean => !lanternOn && sinceSeenS > LANTERN_GRACE_S;

/** Does a welcome by lantern carry on? It survives a short drop-out; it ends if the lantern is really gone or slid away. */
export const lanternStillThere = (onTable: boolean, absentS: number, distance: number, reach: number): boolean =>
  distance <= reach && (onTable || absentS <= LANTERN_FLICKER_S);

export interface Jar {
  /** Where the lantern stood when the creature hopped in. */
  gotX: number;
  gotY: number;
  /** It has been driven somewhere since: resting in a book zone may now release. */
  armed: boolean;
  restT: number;
}
/**
 * One frame of a carrying lantern on the table. Resting releases only after the
 * lantern has been moved from where the creature got in: parked on a lily pad
 * beside a bloom, the creature must not go straight into the book.
 */
export function restStep(j: Jar, x: number, y: number, inZone: boolean, moving: boolean, dt: number): { jar: Jar; release: boolean } {
  const armed = j.armed || Math.hypot(x - j.gotX, y - j.gotY) >= REST_ARM_PX;
  const restT = armed && inZone && !moving ? j.restT + dt : 0;
  return { jar: { ...j, armed, restT }, release: restT >= REST_S };
}

/** "Another night?" takes a deliberate tap, once the band has been round: not an arm resting on the book. */
export const PARADE_LAP_S = 16;
export const QUICK_TAP_S = 0.6;
export const anotherNightTap = (paradeT: number, promptShown: boolean, heldS: number, movedPx: number): boolean =>
  promptShown && paradeT >= PARADE_LAP_S && heldS <= QUICK_TAP_S && movedPx <= 40;

// ---------------------------------------------------------------- the day
export type Phase = "morning" | "afternoon" | "twilight" | "parade";
export function phaseAt(clock: number, dayS: number): Phase {
  if (clock < dayS) return "morning";
  if (clock < dayS * 2) return "afternoon";
  if (clock < dayS * 3) return "twilight";
  return "parade";
}
export const roundOf = (p: Phase): number => ({ morning: 1, afternoon: 2, twilight: 3, parade: 3 })[p];

/** The clock waits while any bloom rustles or a creature is on its way to the book. */
export function clockRuns(beds: readonly Bed[], carrying: boolean, toy: boolean): boolean {
  return !toy && !carrying && !beds.some((b) => b.guest);
}

/** The light, from the clock. No numbers on screen: the sun crosses, shadows lengthen, then it is dark. */
export function lightAt(clock: number, dayS: number): { sun: number; shadow: number; dark: number; warm: number } {
  const t = Math.max(0, Math.min(3, clock / dayS)); // 0..3 over the day
  const sun = Math.min(1, t / 2.4);
  const shadow = 0.6 + 0.9 * Math.min(1, t / 2); // short in the morning, long by late afternoon
  const dark = t <= 2 ? 0 : Math.min(1, (t - 2) / 0.25); // twilight falls over the first quarter of round 3
  const warm = t < 1 ? 0 : Math.min(1, t - 1) * (1 - dark);
  return { sun, shadow, dark, warm };
}

export type Pace = "behind" | "even" | "ahead";
/** Invisible catch-up: how tonight is going, judged when each round starts. */
export function paceOf(phase: Phase, welcomedOnList: number): Pace {
  if (phase === "afternoon") return welcomedOnList < 1 ? "behind" : welcomedOnList >= 3 ? "ahead" : "even";
  if (phase === "twilight" || phase === "parade") return welcomedOnList < 3 ? "behind" : welcomedOnList >= 5 ? "ahead" : "even";
  return "even";
}

// ---------------------------------------------------------------- wish bubbles
export type Wish =
  | { kind: "water"; drops: number }
  | { kind: "light"; want: "sun" | "shade" }
  | { kind: "potion"; potion: PotionId }
  | { kind: "happy" };

/**
 * What a plant dreams of when the lantern sits beside it: ONE thing. For a
 * bloom that is one of the two drops a wanted guest needs (never both: the
 * youngest holds half the secret, the bottle holders work out the rest).
 */
export function wishFor(b: Bed, r: Rules, wanted: readonly string[], salt: number): Wish | null {
  if (!b.seed) return null;
  if (isSulking(b, r)) return { kind: "light", want: b.sun ? "shade" : "sun" };
  if (!b.bloomed) return { kind: "water", drops: thirstOf(b.seed, r.thirstiest) - b.water };
  for (const id of wanted) {
    const sp = SPECIES[id];
    if (sp.kind !== "species" || sp.seed !== b.seed || !sp.family) continue;
    const [p, q] = FAMILIES[sp.family].recipe;
    if (b.cup.length === 1) {
      if (b.cup[0] === p) return { kind: "potion", potion: q };
      if (b.cup[0] === q) return { kind: "potion", potion: p };
      continue;
    }
    return { kind: "potion", potion: salt % 2 ? q : p };
  }
  return { kind: "happy" };
}

// ---------------------------------------------------------------- layout helpers
export const DOT_RING = BED_R + 44;
export const DOT_STEP = 17;
const PREFERRED: Record<BedId, number> = { S1: 180, S2: -90, S3: 180, H1: -90, H2: 0, H3: 0 };

/** How much room a mark of radius `r` has at this point (negative: something is in the way). */
export function clearance(x: number, y: number, r: number, pieces: readonly { x: number; y: number }[], selfBed?: BedId, marks: readonly { x: number; y: number; r: number }[] = []): number {
  let c = Math.min(x, y, W - x, H - y) - r - 14;
  for (const m of marks) c = Math.min(c, Math.hypot(m.x - x, m.y - y) - m.r - r);
  for (const p of pieces) c = Math.min(c, Math.hypot(p.x - x, p.y - y) - 120 - r);
  for (const b of BEDS) if (b.id !== selfBed) c = Math.min(c, Math.hypot(b.x - x, b.y - y) - (BED_R + 22) - r);
  c = Math.min(c, Math.hypot(POND.x - x, POND.y - y) - (POND.r + 24) - r);
  for (const [px, py] of [[x, y], [W - x, H - y]]) {
    // the near-side book, pad and left dish; the far-side twins by symmetry
    const dx = Math.max(BOOK.x - 14 - px, 0, px - (BOOK.x + BOOK.w + 14));
    const dy = Math.max(BOOK.y - 12 - py, 0);
    c = Math.min(c, Math.hypot(dx, dy) - r);
    c = Math.min(c, Math.hypot(PAD.x - px, PAD.y - py) - PAD.r - r);
    const ex = Math.max(px - (DISH.x + DISH.w / 2 + 4), 0);
    const ey = Math.max(DISH.y - DISH.h / 2 - py, 0, py - (DISH.y + DISH.h / 2));
    c = Math.min(c, Math.hypot(ex, ey) - r);
  }
  return c;
}

/**
 * Where a bed's thirst dots sit: on an arc 166 px out, on the side away from
 * parked pieces. Keeps its place while that place is clear (no twitching), and
 * otherwise slides to the clearest side, preferring the bed's usual one.
 */
export function dotArc(bed: BedSpot, n: number, pieces: readonly { x: number; y: number }[], current?: number): number {
  const score = (centre: number): number => {
    let c = Infinity;
    for (let i = 0; i < n; i++) {
      const a = ((centre + (i - (n - 1) / 2) * DOT_STEP) * Math.PI) / 180;
      c = Math.min(c, clearance(bed.x + DOT_RING * Math.cos(a), bed.y + DOT_RING * Math.sin(a), 15, pieces, bed.id));
    }
    return c;
  };
  if (current !== undefined && score(current) >= 0) return current;
  const pref = PREFERRED[bed.id];
  let best = pref;
  let bestS = -Infinity;
  for (let k = 0; k < 24; k++) {
    // walk outward from the preferred side: 0, +15, -15, +30, ...
    const off = Math.ceil(k / 2) * 15 * (k % 2 ? 1 : -1);
    const s = Math.min(score(pref + off), 30) - Math.abs(off) * 0.02;
    if (s > bestS) {
      bestS = s;
      best = pref + off;
    }
  }
  return best;
}

export function dotPositions(bed: BedSpot, n: number, centre: number): { x: number; y: number }[] {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((centre + (i - (n - 1) / 2) * DOT_STEP) * Math.PI) / 180;
    out.push({ x: bed.x + DOT_RING * Math.cos(a), y: bed.y + DOT_RING * Math.sin(a) });
  }
  return out;
}
