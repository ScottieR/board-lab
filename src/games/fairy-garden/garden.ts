// Fairy Garden — the garden itself: Fairy Garden's own behaviour, written as a
// VerbInstance like fizz-lab/nudge.ts. It reads the table (pieces, fingers,
// ticks), asks logic.ts what the rules say, keeps the night's state, and gives
// every action a sight and a sound. render.ts draws that state.

import type { BoardContact } from "@board.fun/web-sdk";
import type { VerbInstance } from "../../engine/types";
import type { World } from "../../engine/world";
import {
  BEDS, BED_BY_ID, BED_R, DISH, FAMILIES, H, POTIONS, ROLE_OF_GLYPH, SEEDS, SPECIES, SPOUT, W,
  likesBed, motifNote, releaseZone, seedPlaces, thirstOf, tonightsGuests, underPanel,
  type BedId, type PotionId, type RoleId, type SeedId,
} from "./data";
import {
  addPotion, addWater, anotherNightTap, canMove, hopOutSpot, lanternGone, lanternStillThere, restStep, tapMayWelcome, clearance, clockRuns, dotArc, dotPositions, guestLeaves, hushHold, hushStep, isMoving, isSulking, lightAt, nearestBed, newBeds,
  paceOf, phaseAt, plant, pourTick, rareCandidate, roundOf, seatRare, sipPotion, sipWater, tickBed, trackStill, transplant, uproot, wishFor,
  type Bed, type Guest, type Pace, type Phase, type Pour, type Rules, type Still, type Wish,
} from "./logic";
import { tuning } from "./tuning";

export interface PieceState {
  glyph: number;
  role: RoleId | null;
  x: number;
  y: number;
  /** Degrees, 0 = nose along +x. */
  a: number;
  on: boolean;
  placedAt: number;
  still?: Still;
  pour?: Pour;
  /** When its last tick happened, and the angle where this pour's turn began (for the travelled arc). */
  tickAt: number;
  arcFrom: number;
  /** Halo position: follows the piece with a little ease. */
  hx: number;
  hy: number;
}

export interface Drop {
  kind: "water" | "potion";
  potion?: PotionId;
  color: string;
  x0: number; y0: number; cx: number; cy: number; x1: number; y1: number;
  t: number;
  dur: number;
  bed: BedId | null;
  glyph: number;
  /** A sip: the drop flies back up to the spout and nothing lands. */
  back: boolean;
}

export interface Welcome {
  bed: BedId;
  via: "lantern" | "tap";
  /** Seconds of stillness this guest needs (0: it comes straight out). */
  hold: number;
  progress: number;
  stage: "hush" | "out" | "fly";
  t: number;
  duckAt: number;
  /** The piece that wobbled last: the creature looks straight at it. */
  lookAt: number;
}

/** A creature out of its bloom with no lantern to ride in: drag it to the book with a finger. */
export interface Loose {
  guest: Guest;
  x: number;
  y: number;
  finger: number | null;
  born: number;
}
/** A creature tumbling from the lantern (or a finger) onto its page. */
export interface Arrival {
  guest: Guest;
  fromX: number;
  fromY: number;
  side: 1 | 2;
  index: number;
  t: number;
}

type Drag =
  | { kind: "seed"; seed: SeedId; x: number; y: number }
  | { kind: "plant"; bed: BedId; x: number; y: number; x0: number; y0: number; active: boolean }
  | { kind: "creature"; loose: Loose };

export interface BedFx {
  grewAt: number;
  rustleAt: number;
  splashAt: number;
  swirlAt: number;
  sulkAt: number;
  hadGuest: boolean;
  /** Where the thirst dots sit (degrees round the bed), and where they are drawn while sliding there. */
  dotAngle: number;
  dotShown: number;
}

export interface GardenState {
  night: number;
  clock: number;
  phase: Phase;
  pace: Pace;
  toy: boolean;
  rules: Rules;
  beds: Bed[];
  bedFx: Record<string, BedFx>;
  pieces: Map<number, PieceState>;
  drops: Drop[];
  welcomes: Map<BedId, Welcome>;
  /**
   * The lantern's jar. `seenAt` / `x` / `y`: when and where it was last on the table (it may flicker out of
   * tracking, or walk off). `gotX` / `gotY` / `armed`: where the creature hopped in, and whether the lantern has
   * been driven anywhere since (resting only releases after that).
   */
  lantern: { carrying: Guest | null; restT: number; gotAt: number; seenAt: number; x: number; y: number; gotX: number; gotY: number; armed: boolean };
  /** A tap that the lantern must answer instead: the bloom glows toward the lantern for a moment. */
  nudge: { bed: BedId; at: number } | null;
  loose: Loose[];
  arrivals: Arrival[];
  drags: Map<number, Drag>;
  guests: string[];
  welcomed: Set<string>;
  /** Welcomed tonight but not on the list (Oops creatures, repeats): they still march. */
  extras: string[];
  collection: Set<string>;
  /** Is the whole-collection page open, near side and far side. */
  page: [boolean, boolean];
  prompt: { kind: "lights" | "again"; from: number; until: number } | null;
  parade: { t: number; beat: number } | null;
  firstPlanted: boolean;
  /** 0..1: how hushed the garden is (ambient motion slows to a stop). */
  calm: number;
  wish: { bed: BedId; wish: Wish; x: number; y: number; far: boolean } | null;
  moonFullAt: number;
  /** Bumped whenever the book pages need redrawing. */
  bookVersion: number;
  rolls: number;
  time: number;
}

const newJar = (): GardenState["lantern"] => ({ carrying: null, restT: 0, gotAt: 0, seenAt: -Infinity, x: 0, y: 0, gotX: 0, gotY: 0, armed: false });

const SAVE_KEY = "boardlab.fairy-garden.v1";
const LANTERN_REACH = 260;
const TAP_REACH = 190;

function loadSave(): { collection: string[]; night: number } {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const v = JSON.parse(raw) as { collection?: unknown; night?: unknown };
      return { collection: Array.isArray(v.collection) ? v.collection.filter((x): x is string => typeof x === "string" && Object.hasOwn(SPECIES, x)) : [], night: typeof v.night === "number" && v.night >= 1 ? Math.floor(v.night) : 1 };
    }
  } catch {
    /* no saved book: start a fresh one */
  }
  return { collection: [], night: 1 };
}

export interface Garden extends VerbInstance {
  state: GardenState;
  /** For playtests and the Studio: jump the clock to the start of a part of the day. */
  skipTo(phase: Phase): void;
  newNight(): void;
}

export function garden(world: World): Garden {
  const saved = loadSave();
  const dayS = (): number => tuning.dayLength.value * 60;
  const st: GardenState = {
    night: saved.night,
    clock: 0,
    phase: "morning",
    pace: "even",
    toy: tuning.toyMode.value >= 1,
    rules: { thirstiest: tuning.thirstiest.value, oops: tuning.oopsInBook.value, toy: tuning.toyMode.value >= 1 },
    beds: newBeds(),
    bedFx: {},
    pieces: new Map(),
    drops: [],
    welcomes: new Map(),
    lantern: newJar(),
    nudge: null,
    loose: [],
    arrivals: [],
    drags: new Map(),
    guests: tonightsGuests(saved.night),
    welcomed: new Set(),
    extras: [],
    collection: new Set(saved.collection),
    page: [false, false],
    prompt: null,
    parade: null,
    firstPlanted: false,
    calm: 0,
    wish: null,
    moonFullAt: -1,
    bookVersion: 1,
    rolls: 0,
    time: 0,
  };
  const sfx = world.sfx;
  const fx = world.fx;
  const glowCol = world.style.palette.glow;
  const bedOf = (id: BedId): Bed => st.beds.find((b) => b.id === id)!;
  const fxOf = (id: string): BedFx => (st.bedFx[id] ??= { grewAt: -9, rustleAt: -9, splashAt: -9, swirlAt: -9, sulkAt: -9, hadGuest: false, dotAngle: NaN, dotShown: NaN });

  /** The night to come back to: once tonight's parade has begun, that is the next one. */
  let savedNight = saved.night;
  const save = (): void => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ collection: [...st.collection], night: Math.max(st.night, savedNight) }));
    } catch {
      /* the book just isn't kept this time */
    }
  };
  const speak = (name: string): void => {
    // Names are spoken, never printed. Not every WebView can speak; that's fine.
    try {
      const synth = window.speechSynthesis;
      if (!synth || typeof SpeechSynthesisUtterance === "undefined") return;
      const u = new SpeechSynthesisUtterance(name);
      u.volume = 0.7;
      u.rate = 0.95;
      u.pitch = 1.3;
      synth.speak(u);
    } catch {
      /* silent */
    }
  };

  function resetNight(): void {
    st.beds = newBeds();
    st.bedFx = {};
    st.clock = 0;
    st.phase = "morning";
    st.pace = "even";
    st.drops = [];
    st.welcomes.clear();
    st.lantern = { ...newJar(), seenAt: st.lantern.seenAt, x: st.lantern.x, y: st.lantern.y };
    st.nudge = null;
    st.loose = [];
    st.arrivals = [];
    st.drags.clear();
    st.guests = tonightsGuests(st.night);
    st.welcomed = new Set();
    st.extras = [];
    st.prompt = null;
    st.parade = null;
    st.moonFullAt = -1;
    st.wish = null;
    st.bookVersion++;
    world.round = 1;
    world.teamScore = 0;
  }

  // ------------------------------------------------------------ sounds
  const plink = (ratio: number): void => sfx.note(ratio * 2, 0.22, "sine", 0.32);
  const glassy = (ratio: number): void => sfx.note(ratio * 2.5, 0.2, "triangle", 0.24);
  const slurp = (): void => sfx.note(2.4, 0.22, "sine", 0.22, 0, 1.1);
  const squeak = (): void => sfx.note(5, 0.11, "sine", 0.2, 0, 7.5);
  const tantrum = (seed: SeedId): void => {
    if (seed === "tootlebell") sfx.note(0.5, 0.32, "sawtooth", 0.12); // a tuba toot, in tune
    else if (seed === "puffpom") sfx.hiss(0.22, 0.2, 3600); // a sneeze
    else if (seed === "glowcap") { sfx.note(3, 0.07, "sine", 0.25); sfx.note(4, 0.07, "sine", 0.2, 0.09); } // hiccup
    else sfx.note(0.375, 0.5, "triangle", 0.14, 0, 0.3); // a snore
  };

  /** A piece set down, moved or turned under an open collection page folds the page: its halo and dots matter more. */
  function foldPageOver(x: number, y: number): void {
    for (const side of [0, 1] as const) {
      if (st.page[side] && underPanel(x, y, side)) {
        st.page[side] = false;
        st.bookVersion++;
        world.log("book-page", { side, open: false, why: "piece" });
      }
    }
  }

  // ------------------------------------------------------------ pieces
  const wobblers: PieceState[] = [];
  function syncPieces(now: number, dt: number): void {
    wobblers.length = 0;
    const seen = new Set<number>();
    for (const c of world.input.pieces) {
      if (seen.has(c.glyphId)) continue;
      seen.add(c.glyphId);
      let p = st.pieces.get(c.glyphId);
      if (!p) {
        p = { glyph: c.glyphId, role: ROLE_OF_GLYPH[c.glyphId] ?? null, x: c.x, y: c.y, a: c.orientation, on: false, placedAt: -9, tickAt: -9, arcFrom: 0, hx: c.x, hy: c.y };
        st.pieces.set(c.glyphId, p);
      }
      if (!p.on) {
        p.on = true;
        p.placedAt = now;
        p.hx = c.x;
        p.hy = c.y;
        // set down: a soft "tok" and the moss ruffles outward
        sfx.note(0.5, 0.16, "triangle", 0.3);
        fx.burst(c.x, c.y, "#86c468", 9, 170);
        fx.ring(c.x, c.y, glowCol, 150);
      }
      p.x = c.x;
      p.y = c.y;
      p.a = c.orientation;
      const k = Math.min(1, dt / 0.08);
      p.hx += (p.x - p.hx) * k;
      p.hy += (p.y - p.hy) * k;
      const r = trackStill(p.still, { x: c.x, y: c.y, a: c.orientation }, now, tuning.hushDeadPx.value, tuning.hushDeadDeg.value, p.role !== "lantern");
      p.still = r.still;
      if (r.wobbled) wobblers.push(p);
      if (p.role === "lantern") {
        st.lantern.seenAt = now;
        st.lantern.x = c.x;
        st.lantern.y = c.y;
      }
      if (r.wobbled || p.placedAt === now) foldPageOver(c.x, c.y);
    }
    for (const p of st.pieces.values()) if (p.on && !seen.has(p.glyph)) p.on = false;
  }
  const onTable = (): PieceState[] => [...st.pieces.values()].filter((p) => p.on);
  const lanternPiece = (): PieceState | undefined => onTable().find((p) => p.role === "lantern");

  // ------------------------------------------------------------ pouring
  function spawnDrop(p: PieceState, c: BoardContact, pour: Pour): void {
    const role = p.role!;
    const a = (c.orientation * Math.PI) / 180;
    const x0 = c.x + Math.cos(a) * SPOUT[role], y0 = c.y + Math.sin(a) * SPOUT[role];
    const bed = pour.bed ? bedOf(pour.bed) : null;
    const jx = ((st.rolls * 37) % 21) - 10, jy = ((st.rolls * 53) % 17) - 8;
    st.rolls++;
    const x1 = bed ? bed.x + jx : c.x + Math.cos(a) * (SPOUT[role] + 120), y1 = bed ? bed.y + jy : c.y + Math.sin(a) * (SPOUT[role] + 120);
    // the water arcs: bow the path sideways, away from the piece's centre
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const ox = mx - c.x, oy = my - c.y, ol = Math.hypot(ox, oy) || 1;
    const water = role === "canA" || role === "canB";
    const potion = water ? undefined : (role as PotionId);
    st.drops.push({
      kind: water ? "water" : "potion", potion, color: water ? "#4fb4dc" : POTIONS[potion!].color,
      x0, y0, cx: mx + (ox / ol) * 60, cy: my + (oy / ol) * 60, x1, y1, t: 0, dur: 0.35, bed: bed?.id ?? null, glyph: p.glyph, back: false,
    });
    if (water) {
      if (bed?.seed) {
        const thirst = thirstOf(bed.seed, st.rules.thirstiest);
        const pending = st.drops.filter((d) => d.kind === "water" && d.bed === bed.id && !d.back).length;
        plink(motifNote(bed.seed, bed.water + pending, thirst));
      } else plink(1);
    } else glassy(potion === "red" ? 1 : potion === "yellow" ? 1.25 : 1.5);
    world.log("pour", { role, bed: bed?.id ?? null, drops: pour.drops });
  }

  function sip(p: PieceState, c: BoardContact, pour: Pour): void {
    const role = p.role!;
    const a = (c.orientation * Math.PI) / 180;
    const sx = c.x + Math.cos(a) * SPOUT[role], sy = c.y + Math.sin(a) * SPOUT[role];
    slurp();
    const flying = [...st.drops].reverse().find((d) => d.glyph === p.glyph && !d.back);
    if (flying) {
      flying.back = true;
      world.log("sip", { role, bed: pour.bed, caught: "in-flight" });
      return;
    }
    const bed = pour.bed ? bedOf(pour.bed) : null;
    if (!bed) return;
    const water = role === "canA" || role === "canB";
    const took = water ? sipWater(bed) !== "none" : sipPotion(bed);
    if (took) {
      const color = water ? "#4fb4dc" : POTIONS[role as PotionId].color;
      st.drops.push({ kind: water ? "water" : "potion", color, x0: sx, y0: sy, cx: (sx + bed.x) / 2, cy: (sy + bed.y) / 2 - 40, x1: bed.x, y1: bed.y, t: 0.25, dur: 0.25, bed: null, glyph: p.glyph, back: true });
      fxOf(bed.id).grewAt = st.time;
    }
    world.log("sip", { role, bed: bed.id, took });
  }

  function onBloom(bed: Bed): void {
    const f = fxOf(bed.id);
    f.grewAt = st.time;
    fx.burst(bed.x, bed.y, SEEDS[bed.seed!].color, 16, 260);
    fx.ring(bed.x, bed.y, glowCol, 200);
    [2, 2.5, 3, 4].forEach((m, i) => sfx.note(m, 0.3, "sine", 0.16, i * 0.07));
    world.log("bloom", { bed: bed.id, seed: bed.seed, clock: Math.round(st.clock) });
  }

  function land(d: Drop): void {
    if (d.back) return;
    const bed = d.bed ? bedOf(d.bed) : null;
    fx.ring(d.x1, d.y1, d.kind === "water" ? "#dff6ff" : d.color, 46);
    if (!bed) return;
    const f = fxOf(bed.id);
    f.splashAt = st.time;
    if (d.kind === "water") {
      const r = addWater(bed, st.rules);
      if (r === "grew") f.grewAt = st.time;
      else if (r === "bloom") onBloom(bed);
      else if (r === "full-sulk") {
        f.grewAt = st.time;
        f.sulkAt = st.time;
        sfx.note(0.75, 0.3, "triangle", 0.16, 0, 0.6);
        world.log("sulk", { bed: bed.id, seed: bed.seed });
      } else if (r === "brim") {
        sfx.note(1.06, 0.12, "sine", 0.26);
        world.log("brim", { bed: bed.id });
      } else if (r === "splash" && bed.seed) {
        tantrum(bed.seed);
        fx.burst(bed.x, bed.y, "#bfeeff", 8, 200);
        world.log("tantrum", { bed: bed.id, seed: bed.seed });
      }
      return;
    }
    const twins = st.rolls % 5 === 4;
    const r = addPotion(bed, d.potion!, st.rules, twins);
    if (r === "half") sfx.note(3, 0.18, "sine", 0.14);
    else if (r === "resolved") {
      f.swirlAt = st.time;
      sfx.note(2, 0.5, "sine", 0.2);
      sfx.note(3, 0.5, "sine", 0.16, 0.1);
      world.log("brewed", { bed: bed.id, species: bed.guest!.species, cup: bed.cup.join("+") });
    } else if (r === "kaboom") {
      fx.burst(bed.x, bed.y, "#4a4455", 24, 380);
      sfx.play("thud");
      sfx.hiss(0.4, 0.2, 900);
      // whoever was coming out is gone: any welcome under way starts over for the Kaboomlet, and the book is told
      st.welcomes.delete(bed.id);
      st.bookVersion++;
      world.log("oops", { species: "kaboomlet", bed: bed.id });
      world.log("rustle", { bed: bed.id, species: "kaboomlet", shy: false, onList: false });
    } else if (r === "whiffle") {
      fx.burst(bed.x, bed.y, "#b7c94a", 14, 220);
      sfx.note(0.6, 0.4, "triangle", 0.14, 0, 0.45);
      world.log("oops", { species: "whiffle", bed: bed.id });
    } else {
      // nothing to pour it on yet: a puff, and it soaks away
      fx.burst(d.x1, d.y1, d.color, 6, 140);
      sfx.hiss(0.16, 0.1, 5000);
    }
  }

  function ticks(now: number): void {
    for (const t of world.input.ticks) {
      const p = st.pieces.get(t.contact.glyphId);
      if (!p || !p.role || p.role === "lantern") continue;
      const dir = t.steps < 0 ? -1 : 1;
      for (let i = 0; i < Math.abs(t.steps); i++) {
        // A can wants a thirsty plant, a bottle wants a bloom: that settles near-ties between two beds.
        const water = p.role === "canA" || p.role === "canB";
        const useful = (spot: { id: BedId }): boolean => {
          const b = bedOf(spot.id);
          return water ? !!b.seed && !b.bloomed : b.bloomed && !b.stink;
        };
        const r = pourTick(p.pour, t.contact, dir, now, BEDS, useful);
        if (r.fresh) p.arcFrom = t.contact.orientation - dir * 45;
        p.pour = r.pour;
        p.tickAt = now;
        foldPageOver(t.contact.x, t.contact.y);
        if (r.action === "pour") spawnDrop(p, t.contact, r.pour);
        else sip(p, t.contact, r.pour);
      }
    }
  }

  // ------------------------------------------------------------ fingers
  /** Fingers that went down on a book during the parade: a quick tap there, once the band has been round, is "yes". */
  const againTaps = new Map<number, { at: number; x: number; y: number; moved: number }>();
  function anotherNight(): void {
    // nobody is left behind: a creature still in the lantern or waiting on the table goes into the book first
    const stragglers = [...st.loose.map((l) => l.guest), ...(st.lantern.carrying ? [st.lantern.carrying] : [])];
    for (const g of stragglers) st.collection.add(g.species);
    st.night++;
    savedNight = st.night;
    save();
    world.log("another-night", { night: st.night, stragglers: stragglers.length });
    sfx.note(2, 0.4, "sine", 0.2);
    againTaps.clear();
    resetNight();
  }
  /** A tap or click that the Welcomer must answer: never silent, but the guest stays put. */
  function needsLantern(bed: Bed, how: string): void {
    const f = fxOf(bed.id);
    f.rustleAt = st.time;
    st.nudge = { bed: bed.id, at: st.time };
    sfx.hiss(0.25, 0.12, 2600);
    sfx.note(1.5, 0.12, "sine", 0.12);
    fx.ring(bed.x, bed.y, SPECIES[bed.guest!.species].color, 170);
    world.log("needs-lantern", { bed: bed.id, species: bed.guest!.species, how });
  }
  const tapsWelcome = (now: number): boolean => tapMayWelcome(!!lanternPiece(), now - st.lantern.seenAt);

  /** When each side's collection page was opened (it folds itself away again, so it never blocks the garden for long). */
  const pageAt = [0, 0];
  const PAGE_S = 20;
  function finger(now: number): void {
    for (const t of world.input.taps) {
      fx.ring(t.x, t.y, glowCol, 44);
      if (st.drags.has(t.contactId)) continue;
      // "Another night?": a tap on either book, judged when the finger lifts (see below)
      if (st.parade && releaseZone(t.x, t.y)) {
        againTaps.set(t.contactId, { at: now, x: t.x, y: t.y, moved: 0 });
        continue;
      }
      // the ribbon turns the book to the whole collection and back
      const side: 0 | 1 | null = Math.abs(t.x - W / 2) < 36 ? (t.y > 905 ? 0 : t.y < H - 905 ? 1 : null) : null;
      if (side !== null) {
        st.page[side] = !st.page[side];
        pageAt[side] = now;
        st.bookVersion++;
        sfx.hiss(0.12, 0.12, 5200);
        world.log("book-page", { side, open: st.page[side] });
        continue;
      }
      const loose = st.loose.find((l) => l.finger === null && Math.hypot(l.x - t.x, l.y - t.y) < 85);
      if (loose) {
        loose.finger = t.contactId;
        st.drags.set(t.contactId, { kind: "creature", loose });
        sfx.note(3, 0.1, "sine", 0.2);
        continue;
      }
      const place = seedPlaces().find((s) => Math.hypot(s.x - t.x, s.y - t.y) < 44);
      if (place) {
        st.drags.set(t.contactId, { kind: "seed", seed: place.seed, x: t.x, y: t.y });
        sfx.note(1.5, 0.1, "triangle", 0.25); // pluck
        continue;
      }
      // no lantern needed: a tap beside a rustling bloom welcomes its guest
      const rustling = nearestBed(t.x, t.y, st.beds.filter((b) => b.guest && !st.welcomes.has(b.id)), TAP_REACH);
      if (rustling) {
        if (tapsWelcome(now)) startWelcome(rustling, "tap");
        else needsLantern(rustling, "tap");
        continue;
      }
      const grab = nearestBed(t.x, t.y, st.beds.filter(canMove), BED_R - 10);
      if (grab) st.drags.set(t.contactId, { kind: "plant", bed: grab.id, x: t.x, y: t.y, x0: t.x, y0: t.y, active: false });
    }
    // A click on a piece parked by a rustling bloom calls its guest out too: a printed
    // button when custom pieces are on, a finger tap beside the piece when they are off.
    for (const c of world.input.clicks) {
      const rustling = nearestBed(c.contact.x, c.contact.y, st.beds.filter((b) => b.guest && !st.welcomes.has(b.id)), LANTERN_REACH + 40);
      if (!rustling) continue;
      if (tapsWelcome(now) && !st.lantern.carrying) {
        startWelcome(rustling, "tap");
        world.log("click-welcome", { glyph: c.contact.glyphId, via: c.via, bed: rustling.id });
      } else if (!st.nudge || st.nudge.bed !== rustling.id || now - st.nudge.at > 0.2) needsLantern(rustling, "click");
    }
    for (const [id, tap] of againTaps) {
      const f = world.input.fingers.find((c) => c.contactId === id);
      if (f) {
        tap.moved = Math.max(tap.moved, Math.hypot(f.x - tap.x, f.y - tap.y));
        continue;
      }
      againTaps.delete(id);
      const shown = !!st.prompt && st.prompt.kind === "again" && now >= st.prompt.from;
      if (st.parade && anotherNightTap(st.parade.t, shown, now - tap.at, tap.moved)) {
        anotherNight();
        return;
      }
    }
    for (const [id, d] of st.drags) {
      const f = world.input.fingers.find((c) => c.contactId === id);
      if (f) {
        if (d.kind === "creature") {
          d.loose.x = f.x;
          d.loose.y = f.y;
        } else {
          d.x = f.x;
          d.y = f.y;
          if (d.kind === "plant" && !d.active && Math.hypot(f.x - d.x0, f.y - d.y0) > 40) {
            d.active = true;
            sfx.note(1.5, 0.1, "triangle", 0.25);
          }
        }
        continue;
      }
      st.drags.delete(id);
      if (d.kind === "seed") dropSeed(d.seed, d.x, d.y);
      else if (d.kind === "plant") dropPlant(d);
      else {
        d.loose.finger = null;
        const zone = releaseZone(d.loose.x, d.loose.y);
        if (zone) {
          st.loose.splice(st.loose.indexOf(d.loose), 1);
          intoBook(d.loose.guest, d.loose.x, d.loose.y, zone, "finger");
        }
      }
    }
  }

  function dropSeed(seed: SeedId, x: number, y: number): void {
    const bed = nearestBed(x, y, st.beds, BED_R + 30);
    if (bed && plant(bed, seed)) {
      st.firstPlanted = true;
      fxOf(bed.id).grewAt = st.time;
      sfx.note(0.75, 0.08, "triangle", 0.3); // pat
      sfx.note(1, 0.14, "sine", 0.22, 0.08);
      sfx.note(1.5, 0.18, "sine", 0.22, 0.18);
      fx.burst(bed.x, bed.y, "#8c5c46", 8, 150);
      world.log("planted", { seed, bed: bed.id, rightLight: likesBed(seed, bed.sun) });
    } else {
      // nowhere to plant it: the seed just goes back to its dish
      sfx.note(0.75, 0.1, "sine", 0.12);
      world.log("seed-returned", { seed, x: Math.round(x), y: Math.round(y) });
    }
  }
  function dropPlant(d: Extract<Drag, { kind: "plant" }>): void {
    if (!d.active) return;
    const from = bedOf(d.bed);
    const to = nearestBed(d.x, d.y, st.beds, BED_R + 30);
    const inDish = (px: number, py: number): boolean => Math.abs(px - DISH.x) < DISH.w / 2 + 30 && Math.abs(py - DISH.y) < DISH.h / 2 + 20;
    const seed = from.seed;
    if (to && transplant(from, to)) {
      fxOf(to.id).grewAt = st.time;
      sfx.note(1, 0.14, "sine", 0.22);
      sfx.note(1.5, 0.18, "sine", 0.22, 0.1);
      fx.burst(to.x, to.y, "#8c5c46", 8, 150);
      world.log("transplanted", { seed, from: from.id, to: to.id, rightLight: !!seed && likesBed(seed, to.sun) });
    } else if (canMove(from) && (inDish(d.x, d.y) || inDish(W - d.x, H - d.y))) {
      uproot(from);
      sfx.note(0.75, 0.12, "sine", 0.18);
      world.log("uprooted", { seed, from: from.id });
    }
  }

  // ------------------------------------------------------------ welcoming
  function startWelcome(bed: Bed, via: "lantern" | "tap"): void {
    const g = bed.guest!;
    const hold = st.toy ? 0 : hushHold(g.shy, tuning.shyness.value, tuning.hushSeconds.value, st.pace === "behind");
    st.welcomes.set(bed.id, { bed: bed.id, via, hold, progress: 0, stage: hold > 0 ? "hush" : "out", t: 0, duckAt: -9, lookAt: 0 });
    if (hold > 0) {
      sfx.note(1, 2.4, "sine", 0.1); // the music drops to one held note
      world.log("hush-start", { bed: bed.id, species: g.species, hold, via });
    } else {
      sfx.note(2, 0.14, "sine", 0.18);
      world.log("welcome-start", { bed: bed.id, species: g.species, via });
    }
  }

  function welcomes(now: number, dt: number): void {
    const lantern = lanternPiece();
    if (lantern && !st.lantern.carrying) {
      const near = nearestBed(lantern.x, lantern.y, st.beds.filter((b) => b.guest), LANTERN_REACH);
      if (near && !st.welcomes.has(near.id)) startWelcome(near, "lantern");
    }
    let hushing = false;
    for (const w of [...st.welcomes.values()]) {
      const bed = bedOf(w.bed);
      if (!bed.guest) {
        st.welcomes.delete(w.bed);
        continue;
      }
      // (a lantern that flickers out of tracking for a moment is still there: vanished is still)
      const there = lanternStillThere(!!lantern, now - st.lantern.seenAt, Math.hypot(st.lantern.x - bed.x, st.lantern.y - bed.y), LANTERN_REACH + 40);
      if (w.via === "lantern" && w.stage !== "fly" && (!there || st.lantern.carrying)) {
        // the lantern went away: the creature tucks back in and waits
        st.welcomes.delete(w.bed);
        world.log("welcome-cancelled", { bed: bed.id, species: bed.guest.species });
        continue;
      }
      if (w.stage === "hush") {
        hushing = true;
        const moving = onTable().some((p) => isMoving(p.still, now));
        const r = hushStep(w.progress, wobblers.length > 0, moving, dt, w.hold);
        if (wobblers.length) w.lookAt = wobblers[0].glyph;
        if (r.ducked) {
          w.duckAt = now;
          squeak();
          world.log("hush-wobble", { bed: bed.id, glyph: w.lookAt, role: st.pieces.get(w.lookAt)?.role ?? null, after: Math.round(w.progress * 10) / 10 });
        }
        w.progress = r.progress;
        if (r.done) {
          w.stage = "out";
          w.t = 0;
          sfx.note(2, 0.3, "sine", 0.16);
          world.log("hush-done", { bed: bed.id, species: bed.guest.species });
        }
      } else if (w.stage === "out") {
        w.t += dt;
        if (w.t >= (w.hold > 0 ? 1.4 : 0.7)) {
          if (w.via === "lantern") {
            w.stage = "fly";
            w.t = 0;
          } else {
            const g = guestLeaves(bed)!;
            st.welcomes.delete(w.bed);
            // it hops out toward the nearer long edge and waits to be carried
            st.loose.push({ guest: g, x: bed.x + 30, y: bed.y + (bed.y > H / 2 ? 1 : -1) * 150, finger: null, born: now });
            sfx.note(3, 0.2, "sine", 0.2);
            world.log("out", { bed: bed.id, species: g.species, via: "tap" });
          }
        }
      } else {
        w.t += dt;
        if (w.t >= 0.5) {
          st.welcomes.delete(w.bed);
          const g = guestLeaves(bed)!;
          intoLantern(g, now);
          world.log("in-lantern", { bed: bed.id, species: g.species, shy: g.shy });
        }
      }
    }
    st.calm += ((hushing ? 1 : 0) - st.calm) * Math.min(1, dt / 0.6);
  }

  function intoLantern(g: Guest, now: number): void {
    st.lantern.carrying = g;
    st.lantern.restT = 0;
    st.lantern.gotAt = now;
    st.lantern.gotX = st.lantern.x;
    st.lantern.gotY = st.lantern.y;
    st.lantern.armed = false;
    sfx.note(2, 0.6, "sine", 0.26); // root + fifth
    sfx.note(3, 0.6, "sine", 0.22, 0.05);
    const l = lanternPiece();
    if (l) fx.ring(l.x, l.y, SPECIES[g.species].color, 190);
  }

  function carry(now: number, dt: number): void {
    const l = lanternPiece();
    if (l && !st.lantern.carrying) {
      const i = st.loose.findIndex((c) => c.finger === null && Math.hypot(c.x - l.x, c.y - l.y) < 160);
      if (i >= 0) {
        const [c] = st.loose.splice(i, 1);
        intoLantern(c.guest, now);
        world.log("in-lantern", { species: c.guest.species, from: "loose" });
      }
    }
    const g = st.lantern.carrying;
    if (!g) return;
    // Lifted: only inside the book zone does that let the creature go.
    for (const c of world.input.lifted) {
      if (ROLE_OF_GLYPH[c.glyphId] !== "lantern") continue;
      const zone = releaseZone(c.x, c.y);
      if (zone) {
        st.lantern.carrying = null;
        intoBook(g, c.x, c.y, zone, "lift");
        return;
      }
      world.log("lantern-lifted-away", { species: g.species });
    }
    if (!l) {
      // The lantern has left the table with a guest inside. After a while the guest hops back out where
      // the lantern last stood, so someone still at the table can carry it and the night goes on.
      if (lanternGone(true, false, now - st.lantern.seenAt)) {
        const spot = hopOutSpot(st.lantern.x, st.lantern.y);
        st.lantern.carrying = null;
        st.loose.push({ guest: g, x: spot.x, y: spot.y, finger: null, born: now });
        sfx.note(3, 0.2, "sine", 0.2);
        fx.ring(spot.x, spot.y, SPECIES[g.species].color, 150);
        world.log("lantern-gone", { species: g.species, x: Math.round(spot.x), y: Math.round(spot.y) });
      }
      return;
    }
    const zone = releaseZone(l.x, l.y);
    // Resting releases only once the lantern has been driven away from where the creature hopped in.
    const r = restStep(st.lantern, l.x, l.y, !!zone, isMoving(l.still, now), dt);
    st.lantern.armed = r.jar.armed;
    st.lantern.restT = r.jar.restT;
    if (zone && r.release) {
      st.lantern.carrying = null;
      st.lantern.restT = 0;
      intoBook(g, l.x, l.y, zone, "rest");
    }
  }

  function intoBook(g: Guest, x: number, y: number, side: 1 | 2, how: string): void {
    const sp = SPECIES[g.species];
    const index = st.guests.indexOf(g.species);
    const onList = index >= 0 && !st.welcomed.has(g.species);
    if (onList) st.welcomed.add(g.species);
    else if (st.extras.length < 12) st.extras.push(g.species);
    const isNew = !st.collection.has(g.species);
    st.collection.add(g.species);
    save();
    st.arrivals.push({ guest: g, fromX: x, fromY: y, side, index: onList ? index : -1, t: 0 });
    [2, 2.5, 3].forEach((m, i) => sfx.note(m, 0.3, "sine", 0.22, i * 0.09));
    speak(sp.name);
    world.teamScore = st.welcomed.size;
    world.emit("scored", { points: 1 });
    world.log("welcomed", { species: g.species, name: sp.name, kind: sp.kind, onList, isNew, twins: g.twins, how, tonight: st.welcomed.size, extras: st.extras.length });
    if (onList && st.welcomed.size === tuning.guestsNeeded.value) {
      st.moonFullAt = st.time;
      [1, 1.5, 2, 3].forEach((m, i) => sfx.note(m, 0.9, "triangle", 0.16, 0.3 + i * 0.14));
      world.log("moon-full", { clock: Math.round(st.clock) });
    }
    st.bookVersion++;
  }

  // ------------------------------------------------------------ the day
  function enterPhase(ph: Phase): void {
    st.phase = ph;
    world.round = roundOf(ph);
    st.pace = paceOf(ph, st.welcomed.size);
    st.bookVersion++;
    world.log("phase", { phase: ph, pace: st.pace, welcomed: st.welcomed.size, night: st.night });
    if (ph === "twilight" && tuning.lightsOut.value >= 1) st.prompt = { kind: "lights", from: st.time, until: st.time + 6 };
    if (ph === "parade") {
      st.parade = { t: 0, beat: 0 };
      // tonight is done: a family that stops here comes back to a new guest list
      savedNight = st.night + 1;
      save();
      st.prompt = { kind: "again", from: st.time + 4, until: Infinity };
      world.log("parade", { marchers: st.welcomed.size + st.extras.length, onList: st.welcomed.size, full: st.welcomed.size >= tuning.guestsNeeded.value });
    }
  }

  function day(dt: number): void {
    if (st.toy) {
      // toy garden: no sun, no list; it is always a warm afternoon
      st.clock = dayS() * 1.2;
      st.phase = "afternoon";
      return;
    }
    if (!st.parade) {
      const busy = st.welcomes.size > 0 || st.loose.length > 0 || st.arrivals.length > 0;
      if (clockRuns(st.beds, !!st.lantern.carrying, st.toy) && !busy) st.clock += dt;
      // everyone on the list is in: no need to wait for dark
      if (st.welcomed.size >= st.guests.length && st.arrivals.length === 0) st.clock = Math.max(st.clock, dayS() * 3);
      const ph = phaseAt(st.clock, dayS());
      if (ph !== st.phase) enterPhase(ph);
      return;
    }
    // The moonrise parade is a band: each family has its own note, at most four voices at once.
    const p = st.parade;
    p.t += dt;
    const marchers = [...st.guests.filter((g) => st.welcomed.has(g)), ...st.extras];
    const beat = Math.floor(p.t / 0.42);
    if (beat !== p.beat && marchers.length) {
      p.beat = beat;
      const voices = marchers.slice(0, 4 + (beat >> 3) % Math.max(1, marchers.length - 3)).slice(-4);
      const id = voices[beat % voices.length];
      const fam = SPECIES[id].family;
      const tune = [1, 1.25, 1.5, 2, 1.5, 1.25, 1.5, 1];
      const voice = fam ? Object.keys(FAMILIES).indexOf(fam) : 6;
      sfx.note(tune[beat % tune.length] * (voice % 2 ? 2 : 1), 0.3, voice % 3 === 0 ? "triangle" : "sine", 0.14);
    }
  }

  function rares(): void {
    if (!(st.toy || st.phase === "twilight" || st.pace === "ahead") || st.parade) return;
    const already = new Set<string>([...st.welcomed, ...st.extras, ...st.loose.map((l) => l.guest.species)]);
    if (st.lantern.carrying) already.add(st.lantern.carrying.species);
    const c = rareCandidate(st.beds, already);
    if (!c) return;
    seatRare(bedOf(c.bed), c.species);
    world.log("rare", { species: c.species, bed: c.bed });
  }

  function layout(dt: number): void {
    const pieces = onTable();
    for (const bed of st.beds) {
      const f = fxOf(bed.id);
      if (!!bed.guest !== f.hadGuest) {
        f.hadGuest = !!bed.guest;
        st.bookVersion++;
        if (bed.guest) {
          f.rustleAt = st.time;
          sfx.hiss(0.3, 0.12, 2600);
          world.log("rustle", { bed: bed.id, species: bed.guest.species, shy: bed.guest.shy, onList: st.guests.includes(bed.guest.species) });
        }
      }
      if (!bed.seed || bed.bloomed) continue;
      const n = thirstOf(bed.seed, st.rules.thirstiest);
      f.dotAngle = dotArc(BED_BY_ID[bed.id], n, pieces, Number.isNaN(f.dotAngle) ? undefined : f.dotAngle);
      if (Number.isNaN(f.dotShown)) f.dotShown = f.dotAngle;
      const gap = ((f.dotAngle - f.dotShown + 540) % 360) - 180;
      f.dotShown += gap * Math.min(1, dt / 0.2);
    }
    // the wish bubble: only while the lantern sits by a plant with nothing else going on
    const l = lanternPiece();
    let wish: GardenState["wish"] = null;
    if (l && !st.lantern.carrying && st.welcomes.size === 0) {
      const bed = nearestBed(l.x, l.y, st.beds.filter((b) => b.seed && !b.guest), LANTERN_REACH);
      const w = bed ? wishFor(bed, st.rules, st.guests.filter((g) => !st.welcomed.has(g)), st.night + st.beds.indexOf(bed)) : null;
      if (bed && w) {
        const far = l.y < H / 2; // toward whoever holds the lantern
        const base = far ? -90 : 90;
        // keep off this bed's own thirst dots
        const f = fxOf(bed.id);
        const marks = bed.bloomed || Number.isNaN(f.dotShown) ? [] : dotPositions(bed, thirstOf(bed.seed!, st.rules.thirstiest), f.dotAngle).map((d) => ({ ...d, r: 18 }));
        let best = base, bestC = -Infinity;
        for (const off of [0, 40, -40, 75, -75, 110, -110, 145, -145, 180]) {
          const a = ((base + off) * Math.PI) / 180;
          const c = clearance(bed.x + 170 * Math.cos(a), bed.y + 170 * Math.sin(a), 44, pieces, bed.id, marks);
          if (c > bestC + 6) {
            bestC = c;
            best = base + off;
          }
          if (c >= 0) break;
        }
        const a = (best * Math.PI) / 180;
        wish = { bed: bed.id, wish: w, x: bed.x + 170 * Math.cos(a), y: bed.y + 170 * Math.sin(a), far };
      }
    }
    if (wish && (!st.wish || st.wish.bed !== wish.bed || st.wish.wish.kind !== wish.wish.kind)) {
      sfx.note(1.5, 0.14, "sine", 0.14, 0, 1.9); // a soft "hm?"
      world.log("wish", { bed: wish.bed, ...wish.wish });
    }
    st.wish = wish;
  }

  const api: Garden = {
    state: st,
    skipTo(phase) {
      const i = ["morning", "afternoon", "twilight", "parade"].indexOf(phase);
      st.clock = dayS() * i + 0.01;
    },
    newNight() {
      anotherNight();
    },
    onRound() {
      // The runtime starts round 1; later "rounds" are parts of one day, which the garden runs itself.
    },
    update(dt) {
      st.time = world.time;
      const now = world.time;
      st.toy = tuning.toyMode.value >= 1;
      st.rules = { thirstiest: tuning.thirstiest.value, oops: tuning.oopsInBook.value, toy: st.toy };
      syncPieces(now, dt);
      finger(now);
      ticks(now);
      for (const d of st.drops) d.t += d.back ? -dt : dt;
      const landed = st.drops.filter((d) => !d.back && d.t >= d.dur);
      st.drops = st.drops.filter((d) => (d.back ? d.t > 0 : d.t < d.dur));
      for (const d of landed) land(d);
      for (const bed of st.beds) {
        for (const e of tickBed(bed, dt, st.rules)) {
          if (e === "bloom") onBloom(bed);
          else if (e === "puddle") {
            fx.ring(bed.x, bed.y, "#bfeeff", 170);
            sfx.note(0.75, 0.12, "square", 0.06);
            sfx.note(0.6, 0.16, "square", 0.06, 0.14); // ribbit
            world.log("oops", { species: "puddle-frog", bed: bed.id });
          } else world.log("oops", { species: "grumbold", bed: bed.id, seed: bed.seed });
        }
      }
      rares();
      welcomes(now, dt);
      carry(now, dt);
      for (const a of st.arrivals) a.t += dt;
      if (st.arrivals.some((a) => a.t >= 0.7)) {
        st.arrivals = st.arrivals.filter((a) => a.t < 0.7);
        st.bookVersion++;
      }
      day(dt);
      layout(dt);
      if (st.prompt && now > st.prompt.until) st.prompt = null;
      for (const side of [0, 1] as const) {
        if (st.page[side] && now - pageAt[side] > PAGE_S) {
          st.page[side] = false;
          st.bookVersion++;
        }
      }
    },
  };
  return api;
}

/** Is this plant leaning toward the light it wants? (render.ts asks.) */
export const sulking = (b: Bed, r: Rules): boolean => isSulking(b, r);
export { lightAt };
