// Fairy Garden — every drawing in the game, as clay sprites: the garden floor,
// the six beds, plants at each growth step, the 35 creatures, the Fairy Book,
// the seed dishes and the pieces' own tokens. Everything is rendered once (or
// on first use) to an offscreen canvas by art.ts; the game loop only stamps.
//
// The shapes come from style frame C (games/fairy-garden/frames/src/c.mjs).

import {
  blob, canvas, circ, clay, ctxOf, ell, fiddle, glow, jagLeaf, mossGround, petal, pol, renderClay, rngF, rrect, scallop, smooth, softShape, f,
  type Ctx, type Lump, type RenderOpts, type Shape,
} from "./art";
import { BEDS, BED_R, BOOK, DISH, FAMILIES, H, PAD, POND, SEEDS, SPECIES, W, type FamilyId, type PotionId, type RoleId, type SeedId } from "./data";

export const C = {
  moss: "#5f9254", moss2: "#74a65e", mossD: "#55894f", soil: "#7a4f3c", soil2: "#5e3a2c",
  peb: "#e6ddcb", peb2: "#b9bfc0", leaf: "#58a862", leafD: "#3d8558", leafL: "#9fd070",
  fern: "#52c0a4", fernL: "#a9f0d2", orange: "#f59a36", yolk: "#ffc655", rust: "#c9552f",
  cream: "#fff4df", lilac: "#a98cf0", lilacD: "#6a52c0", lilacL: "#dccdff", water: "#4fb4dc",
  coral: "#f07a62", wobble: "#ff6a50", glow: "#ffeeb0", ink: "#352c45", kraft: "#bb8450", wood: "#8f5f3c",
  skin: "#ffd9b8",
};
export const FONT = "'Fraunces','Bitstream Charter',Georgia,serif";

const S = (d: string, fill: string, tr?: Shape["tr"], alpha?: number): Shape => ({ d, fill, tr, alpha });
const L = (d: string, stroke: string, sw: number, alpha?: number, tr?: Shape["tr"]): Shape => ({ d, stroke, sw, alpha, tr });
const groove = (d: string, sw = 3, o = 0.4): Shape[] => [L(d, "#1b2a22", sw, o), L(d, "#ffffff", sw * 0.5, o * 0.45, { x: 1.2, y: 1.6 })];

// ---------------------------------------------------------------- creatures
interface Body {
  lumps: Lump[];
  eyes: { x: number; y: number; r: number }[];
  /** Where a seed's trait (flower, pom, cap, curl) sits. */
  top: [number, number];
}

function familyBody(f0: FamilyId | "sprite", seedColor: string): Body {
  switch (f0) {
    case "sprite":
      return {
        lumps: [
          { lvl: 1, shapes: [S(ell(0, 0, 10, 5.5), C.leafL, { x: -14, y: 4, rot: 30 }), S(ell(0, 0, 10, 5.5), C.leafL, { x: 14, y: 4, rot: -30 })] },
          { lvl: 2, shapes: [S("M0,-4C14,2 12,20 0,25C-12,20 -14,2 0,-4Z", seedColor)] },
          { lvl: 1, shapes: [S(circ(0, -11, 9.5), "#ffe9c2"), S("M0,-19C2,-26 8,-28 12,-26C10,-21 6,-19 0,-19Z", seedColor)] },
        ],
        eyes: [{ x: -3.6, y: -10.5, r: 2.5 }, { x: 3.6, y: -10.5, r: 2.5 }],
        top: [-5, -20],
      };
    case "bumble":
      return {
        lumps: [
          { lvl: 1, shapes: [S(circ(-12, -12, 10), "#ffffff"), S(circ(12, -12, 10), "#ffffff")] },
          { lvl: 2, shapes: [S(ell(0, 5, 18, 16), C.yolk), L("M-15.5,4Q0,11 15.5,4M-13,13Q0,20 13,13", "#6a3f2a", 5)] },
        ],
        eyes: [{ x: -6, y: -3.5, r: 2.8 }, { x: 6, y: -3.5, r: 2.8 }],
        top: [0, -13],
      };
    case "pixie":
      return {
        lumps: [
          { lvl: 1, shapes: [S(petal(27, 15, 0.9), C.lilacL, { rot: -125 }), S(petal(27, 15, 0.9), C.lilacL, { rot: -55 })] },
          { lvl: 2, shapes: [S("M0,-6L13,21Q0,27 -13,21Z", "#f0584f")] },
          { lvl: 1, shapes: [S(circ(0, -12, 8.5), C.skin)] },
        ],
        eyes: [{ x: -3.2, y: -12, r: 2.3 }, { x: 3.2, y: -12, r: 2.3 }],
        top: [0, -21],
      };
    case "snoozle":
      return {
        lumps: [
          { lvl: 1, shapes: [S(ell(-7, 19, 4, 3), C.ink), S(ell(7, 19.5, 4, 3), C.ink)] },
          { lvl: 2, shapes: [S(scallop(0, 6, 15, 8, 0.4, rngF(5), 0), C.cream)] },
          { lvl: 1, shapes: [S(ell(-1, 7.5, 9.5, 7.5), "#4a4064")] },
          { lvl: 0, shapes: [S(circ(-9, 10.5, 1.9), C.coral, undefined, 0.85), S(circ(7, 10.5, 1.9), C.coral, undefined, 0.85)] },
          { lvl: 1, shapes: [S("M-11,-5Q-1,-15 10,-7Q22,-13 23,-2Q15,-8 7,-2Q-1,-5 -11,-5Z", C.lilacD)] },
          { lvl: 0, shapes: [S(circ(23, -1, 3.4), "#fffbe6")] },
        ],
        eyes: [{ x: -5, y: 6.5, r: 2.8 }, { x: 2.8, y: 6.5, r: 2.8 }],
        top: [-9, -9],
      };
    case "moth":
      return {
        lumps: [
          { lvl: 1, shapes: [S(ell(0, 0, 14, 11), "#bcd4ff", { x: -13, y: -4, rot: 20 }), S(ell(0, 0, 14, 11), "#bcd4ff", { x: 13, y: -4, rot: -20 }), S(ell(0, 0, 9, 8), "#dfeaff", { x: -9, y: 13, rot: -15 }), S(ell(0, 0, 9, 8), "#dfeaff", { x: 9, y: 13, rot: 15 })] },
          { lvl: 0, shapes: [S(circ(-14, -4, 3.4), "#6aa8ff", undefined, 0.8), S(circ(14, -4, 3.4), "#6aa8ff", undefined, 0.8)] },
          { lvl: 1, shapes: [S(ell(0, 4, 4.4, 14), "#5b6aa8"), S(circ(0, -9, 6.4), "#5b6aa8"), L("M-2,-14Q-6,-23 -11,-24M2,-14Q6,-23 11,-24", "#5b6aa8", 2.2)] },
        ],
        eyes: [{ x: -2.6, y: -9.5, r: 2.1 }, { x: 2.6, y: -9.5, r: 2.1 }],
        top: [0, -17],
      };
    case "hopper":
      return {
        lumps: [
          { lvl: 2, shapes: [S(ell(0, 11, 21, 13), "#7cc46a"), S(circ(-10, 0, 6.5), "#7cc46a"), S(circ(10, 0, 6.5), "#7cc46a")] },
          { lvl: 0, shapes: [S(ell(0, 15, 11, 6), "#d5f2b8", undefined, 0.9), L("M-5,12Q0,15 5,12", "#2f5a35", 1.6)] },
          { lvl: 1, shapes: [S("M-19,-7Q0,-27 19,-7Q0,-13 -19,-7Z", C.leafD), L("M0,-17Q2,-24 7,-25", C.leafD, 2.5)] },
        ],
        eyes: [{ x: -10, y: 0.5, r: 3 }, { x: 10, y: 0.5, r: 3 }],
        top: [-2, -23],
      };
    case "dragonlet":
      return {
        lumps: [
          { lvl: 1, shapes: [S("M-3,2L-13,-21L9,-7Z", C.yolk)] },
          { lvl: 2, shapes: [L("M-16,15C-22,-4 -2,-3 0,6C2,15 20,12 14,-7", "#f0703a", 9), S(circ(14, -12, 8.5), "#f0703a"), S("M-16,15L-25,13L-19,23Z", "#f0703a")] },
        ],
        eyes: [{ x: 11, y: -13, r: 2.4 }, { x: 17.4, y: -13, r: 2.4 }],
        top: [14, -22],
      };
  }
}

function oneOff(id: string): Body {
  switch (id) {
    case "mooncat":
      return {
        lumps: [
          { lvl: 1, shapes: [L("M12,16C28,16 28,-3 19,-4", "#aab6ee", 5)] },
          { lvl: 2, shapes: [S("M-14,-5L-12,-24L-1,-11ZM14,-5L12,-24L1,-11Z", "#cfd8ff"), S(circ(0, 4, 15.5), "#cfd8ff")] },
          { lvl: 0, shapes: [S("M0,-8a5,5 0 1 0 4,8a4,4 0 1 1 -4,-8Z", "#fff6c8"), S("M-1.5,8L1.5,8L0,10Z", "#f29bb0"), L("M-12,8L-19,7M-12,10L-18,12M12,8L19,7M12,10L18,12", "#8f9ad6", 1)] },
        ],
        eyes: [{ x: -6, y: 3.5, r: 2.9 }, { x: 6, y: 3.5, r: 2.9 }],
        top: [0, -30],
      };
    case "hummingbird-queen":
      return {
        lumps: [
          { lvl: 1, shapes: [S(petal(27, 15, 0.6), "#bff0e0", { x: -3, y: -2, rot: 200 }), S(petal(27, 15, 0.6), "#bff0e0", { x: 3, y: -2, rot: -20 }), S(petal(17, 10, 0.4), "#3fb7a0", { y: 15, rot: 90 })] },
          { lvl: 2, shapes: [S(ell(0, 5, 9, 14), "#ff7ab0"), S(circ(0, -12, 7.6), "#ff7ab0")] },
          { lvl: 0, shapes: [L("M0,-19L0,-31", C.ink, 2.2), S(ell(0, 8, 5, 8), "#ffd0e2", undefined, 0.9)] },
          { lvl: 1, shapes: [S("M-7,-17L-5,-25L-2,-19L0,-26L2,-19L5,-25L7,-17Z", C.yolk)] },
        ],
        eyes: [{ x: -3.2, y: -11.5, r: 2.2 }, { x: 3.2, y: -11.5, r: 2.2 }],
        top: [0, -40],
      };
    case "glimmerfox":
      return {
        lumps: [
          { lvl: 1, shapes: [L("M13,15C29,17 30,-3 22,-6", "#ffb45e", 8), S(circ(22, -6, 5), C.cream)] },
          { lvl: 2, shapes: [S("M-17,-8L-15,-26L-4,-13ZM17,-8L15,-26L4,-13Z", "#f59a36"), S("M-17,-8Q0,-18 17,-8Q14,12 0,20Q-14,12 -17,-8Z", "#ffb45e")] },
          { lvl: 0, shapes: [S("M-7,6Q0,2 7,6Q4,16 0,20Q-4,16 -7,6Z", C.cream), S(circ(0, 17, 2.4), C.ink), S(circ(-11, 7, 2), "#fff6c8", undefined, 0.9), S(circ(11, 7, 2), "#fff6c8", undefined, 0.9)] },
        ],
        eyes: [{ x: -7, y: 0, r: 2.8 }, { x: 7, y: 0, r: 2.8 }],
        top: [0, -30],
      };
    case "puddle-frog":
      return {
        lumps: [
          { lvl: 1, shapes: [S(ell(-17, 18, 7.5, 4), "#3fa893"), S(ell(17, 19, 7.5, 4), "#3fa893")] },
          { lvl: 2, shapes: [S(ell(0, 8, 20, 14), "#57c2b0"), S(circ(-9, -5, 7.2), "#57c2b0"), S(circ(9, -6, 7.2), "#57c2b0")] },
          { lvl: 0, shapes: [S(ell(0, 12, 11, 7), "#c8f1e4", undefined, 0.9), L("M-7,6Q0,11 7,5", "#1f5f58", 1.8)] },
        ],
        eyes: [{ x: -9, y: -5.5, r: 3.4 }, { x: 9, y: -6.5, r: 3.4 }],
        top: [0, -30],
      };
    case "grumbold":
      return {
        lumps: [
          { lvl: 2, shapes: [S("M-13,8Q0,34 13,8Z", C.cream)] },
          { lvl: 1, shapes: [S(circ(0, 3, 11), C.skin)] },
          { lvl: 2, shapes: [S("M-15,-3L4,-31L15,-4Q0,-9 -15,-3Z", C.rust)] },
          { lvl: 0, shapes: [L("M-8.5,-1.5L-2,1.5M8.5,-1.5L2,1.5", C.ink, 2.2), L("M-4,11Q0,8.5 4,11", C.ink, 1.6), S(circ(0, 7, 2.6), "#f0a58a")] },
        ],
        eyes: [{ x: -5, y: 3.5, r: 2.1 }, { x: 5, y: 3.5, r: 2.1 }],
        top: [0, -40],
      };
    case "kaboomlet":
      return {
        lumps: [
          { lvl: 2, shapes: [S(scallop(0, 5, 16, 9, 0.5, rngF(9), 0.25), "#4a4455")] },
          { lvl: 0, shapes: [L("M2,-10Q5,-21 12,-22", "#8a7f6a", 2.4), S(circ(12.5, -22.5, 3.6), C.yolk), S(circ(12.5, -22.5, 1.6), "#fffbe6"), L("M-4,13Q0,15.5 4,13", "#d8d2e0", 1.6)] },
        ],
        eyes: [{ x: -5.5, y: 3.5, r: 3.7 }, { x: 5.5, y: 3.5, r: 3.7 }],
        top: [0, -40],
      };
    default: // whiffle
      return {
        lumps: [
          { lvl: 0, shapes: [L("M-17,-6q-5,-6 0,-11q4,-5 0,-9M18,-8q5,-6 0,-11q-4,-5 0,-9", "#8fa33a", 2.4, 0.9)] },
          { lvl: 2, shapes: [S("M0,-18C12,-6 16,6 12,14C8,22 -8,22 -12,14C-16,6 -12,-6 0,-18Z", "#b7c94a")] },
          { lvl: 1, shapes: [S(petal(13, 8, 0.7), C.leafD, { y: -17, rot: -40 })] },
          { lvl: 0, shapes: [L("M-8,1.2L-1.5,2.4M8,1.2L1.5,2.4", "#55641c", 1.8), L("M-4,13Q0,10.5 4,13", "#55641c", 1.6)] },
        ],
        eyes: [{ x: -4.8, y: 5, r: 2.6 }, { x: 4.8, y: 5, r: 2.6 }],
        top: [0, -40],
      };
  }
}

function trait(seed: SeedId, [x, y]: [number, number]): Lump[] {
  switch (seed) {
    case "tootlebell":
      return [{ lvl: 1, tr: { x, y }, shapes: [S(scallop(0, 0, 6.2, 5, 0.55, rngF(3), 0), C.orange), S(circ(0, 0, 2.6), C.rust)] }];
    case "puffpom":
      return [{ lvl: 1, tr: { x, y }, shapes: [S(scallop(0, 0, 6.4, 8, 0.42, rngF(2), 0), "#fffaf0")] }];
    case "glowcap":
      return [
        { lvl: 1, tr: { x, y: y + 2 }, shapes: [S("M-8.5,2Q0,-13 8.5,2Q0,-1.5 -8.5,2Z", C.lilac)] },
        { lvl: 0, tr: { x, y: y + 2 }, shapes: [S(circ(-2.5, -3.5, 1.6), "#fffaff"), S(circ(3, -2, 1.2), "#fffaff")] },
      ];
    case "snorefern":
      return [{ lvl: 1, tr: { x, y: y + 2 }, shapes: [L("M0,3C-1,-6 8,-9 9,-3C9,1 4,2 4,-2", C.fern, 3)] }];
  }
}

function eyes(b: Body, sleepy: boolean): Lump {
  const shapes: Shape[] = [];
  for (const e of b.eyes) {
    if (sleepy) {
      // always half asleep: two closed lids
      shapes.push(S(circ(e.x, e.y, e.r), "#ffffff"), L(`M${f(e.x - e.r)},${f(e.y)}Q${f(e.x)},${f(e.y + e.r * 1.1)} ${f(e.x + e.r)},${f(e.y)}`, "#16101f", e.r * 0.5), S(`M${f(e.x - e.r - 0.2)},${f(e.y + 0.2)}A${f(e.r + 0.2)},${f(e.r + 0.2)} 0 0 1 ${f(e.x + e.r + 0.2)},${f(e.y + 0.2)}Z`, "#e9dcc8"));
    } else {
      shapes.push(S(circ(e.x, e.y, e.r), "#ffffff"), S(circ(e.x - e.r * 0.2, e.y + e.r * 0.2, e.r * 0.56), "#16101f"), S(circ(e.x - e.r * 0.45, e.y - e.r * 0.15, e.r * 0.2), "#ffffff"));
    }
  }
  return { lvl: 0, shapes };
}

/** The lumps that make a creature, drawn inside about +-28 px of the origin. */
export function creatureLumps(id: string): Lump[] {
  const sp = SPECIES[id];
  if (sp.kind === "sprite") {
    const b = familyBody("sprite", sp.color === C.cream ? "#f4dfb0" : sp.color);
    return [...b.lumps, eyes(b, sp.seed === "snorefern"), ...trait(sp.seed!, b.top)];
  }
  if (sp.kind === "species") {
    const b = familyBody(sp.family!, sp.color);
    return [...b.lumps, eyes(b, sp.seed === "snorefern"), ...trait(sp.seed!, b.top)];
  }
  const b = oneOff(id);
  const lumps = [...b.lumps, eyes(b, false)];
  // Oops creatures share the construction but sit wonky.
  return sp.kind === "oops" ? lumps.map((l) => wonk(l, id === "grumbold" ? -9 : 8)) : lumps;
}
function wonk(l: Lump, deg: number): Lump {
  // rotate a whole lump about the creature's middle
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const tx = l.tr?.x ?? 0, ty = l.tr?.y ?? 0;
  return { lvl: l.lvl, shapes: l.shapes, tr: { x: tx * c - ty * s, y: tx * s + ty * c, rot: (l.tr?.rot ?? 0) + deg, s: l.tr?.s } };
}

const sprites = new Map<string, HTMLCanvasElement>();
function cached(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
  let c = sprites.get(key);
  if (!c) {
    c = make();
    sprites.set(key, c);
  }
  return c;
}

/** A creature in colour. `far` = turned to face the far long edge (the light does not turn with it). */
export function creatureSprite(id: string, scale = 2, far = false): HTMLCanvasElement {
  const k = Math.round(scale * 20) / 20;
  return cached(`cr|${id}|${k}|${far}`, () => clay(creatureLumps(id), 44 * k + 14, { scale: k, rot: far ? 180 : 0 }));
}
/** Not yet welcomed: the creature's shape pressed into the page. */
export function silhouetteSprite(id: string, scale: number, far: boolean, hot = false): HTMLCanvasElement {
  return cached(`sil|${id}|${scale}|${far}|${hot}`, () => {
    const half = 44 * scale + 6;
    const c = canvas(half * 2, half * 2);
    const g = ctxOf(c);
    const lumps = creatureLumps(id).filter((l) => l.lvl !== 0);
    renderClay(g, lumps, half, half, half, { scale, rot: far ? 180 : 0, recolor: "#b39c6c" });
    renderClay(g, lumps, half + 1.8, half + 2.2, half, { scale, rot: far ? 180 : 0, recolor: hot ? "#ecd9a6" : "#dccba4" });
    return c;
  });
}

// ---------------------------------------------------------------- plants
export const PLANT_HALF = 160;
const GROW = [0.4, 0.58, 0.74, 0.9, 1];

function tootlebell(stage: number): Lump[] {
  const g = GROW[stage];
  const out: Lump[] = [];
  const n = [2, 3, 5, 5, 5][stage];
  for (let i = 0; i < n; i++) {
    out.push({ lvl: stage >= 2 ? 3 : 2, tr: { rot: (i * 360) / n + 20 }, shapes: [S(petal(118 * g, 60 * g, 0.5), i % 2 ? C.leafD : C.leaf), ...groove(`M${f(16 * g)},0L${f(102 * g)},0`, 4, 0.4)] });
  }
  if (stage < 2) out.push({ lvl: 1, shapes: [S(circ(0, 0, 7 + stage * 3), C.leafL)] });
  if (stage === 2) out.push({ lvl: 2, shapes: [S(scallop(0, 0, 19, 6, 0.3, rngF(8), 0), C.orange)] }, { lvl: 1, shapes: [S(circ(0, 0, 8), C.yolk)] });
  if (stage === 3) {
    for (let i = 0; i < 6; i++) out.push({ lvl: 2, tr: { rot: i * 60 + 8 }, shapes: [S(petal(54, 46, 0.12, 0.3), C.orange)] });
    out.push({ lvl: 2, shapes: [S(circ(0, 0, 21), C.rust)] }, { lvl: 1, shapes: [S(circ(0, 0, 12), C.yolk)] });
  }
  if (stage === 4) {
    for (let i = 0; i < 6; i++) out.push({ lvl: 3, tr: { rot: i * 60 + 8 }, shapes: [S(petal(84, 70, 0.12, 0.3), C.orange)] });
    for (let i = 0; i < 6; i++) out.push({ lvl: 2, tr: { rot: i * 60 + 38 }, shapes: [S(petal(52, 42, 0.2, 0.3), C.yolk)] });
    out.push({ lvl: 2, shapes: [S(circ(0, 0, 31), C.rust)] });
  }
  return out;
}

function puffpom(stage: number): Lump[] {
  const g = GROW[stage];
  const out: Lump[] = [];
  const n = [2, 4, 6, 7, 7][stage];
  for (let i = 0; i < n; i++) {
    const len = (i % 2 ? 78 : 96) * g;
    out.push({ lvl: 2, tr: { rot: (i * 360) / n + 12 }, shapes: [S(jagLeaf(len, 42 * g, 4), i % 2 ? C.leaf : C.leafD), ...groove(`M${f(10 * g)},0L${f(len * 0.85)},0`, 3, 0.35)] });
  }
  if (stage >= 2) for (let i = 0; i < 5; i++) out.push({ lvl: 2, tr: { rot: i * 72 + 40 }, shapes: [S(petal(28 * g, 21 * g, 0.6), C.leafL)] });
  if (stage < 4) out.push({ lvl: 2, shapes: [S(scallop(0, 0, 9 + 5 * g, 7, 0.4, rngF(2), 0), C.cream)] });
  else {
    out.push({ lvl: 3, shapes: [S(scallop(0, 0, 50, 14, 0.26, rngF(2), 0.1), C.cream)] });
    out.push({ lvl: 2, shapes: [S(scallop(0, 0, 36, 10, 0.3, rngF(6), 0.1), "#fffaf0")] });
  }
  return out;
}

function glowcap(stage: number): Lump[] {
  const g = GROW[stage];
  const out: Lump[] = [];
  if (stage >= 1) out.push({ lvl: 3, shapes: [S(scallop(0, 0, 96 * g, 13, 0.22, rngF(4), 0.1), "#3f8a66")] });
  const cap = (x: number, y: number, r: number, seed: number, big: boolean): void => {
    const R = rngF(seed);
    out.push({ lvl: big ? 3 : 2, shapes: [S(scallop(x, y, r, 14, 0.06, R, 0.03), C.lilacD)] });
    out.push({ lvl: 2, shapes: [S(blob(x, y, r * 0.86, 12, 0.02, R), C.lilac)] });
    const spots: [number, number, number][] = [[0.02, -0.62, 0.1], [-0.58, -0.24, 0.09], [0.6, -0.1, 0.1], [-0.4, 0.5, 0.09], [0.36, 0.54, 0.08], [-0.1, -0.08, 0.15], [0.26, -0.3, 0.07], [-0.3, 0.14, 0.06]];
    out.push({ lvl: 0, shapes: spots.flatMap(([sx, sy, sr]) => [S(circ(x + sx * r, y + sy * r, sr * r + 4), "#fff3ff", undefined, 0.3), S(circ(x + sx * r, y + sy * r, sr * r), stage === 4 ? "#fffaff" : "#e6dcff")]) });
  };
  if (stage === 0) cap(0, 0, 17, 8, false);
  else {
    if (stage >= 2) cap(70 * g, -58 * g, 30 * g, 3, false);
    if (stage >= 3) cap(-78 * g, 30 * g, 24 * g, 6, false);
    cap(-4 * g, -6 * g, 70 * g, 8, true);
  }
  return out;
}

function snorefern(stage: number): Lump[] {
  const out: Lump[] = [];
  const frond = (a: number, len: number, open: boolean): void => {
    if (!open) {
      out.push({ lvl: 2, tr: { rot: a }, shapes: [L(fiddle(len, 1.5, Math.min(17, len * 0.36)), C.fern, Math.min(12, 6 + len * 0.12))] });
      return;
    }
    const shapes: Shape[] = [];
    for (let k = 1; k <= 6; k++) {
      const x = (len * k) / 7, l = 30 * Math.sin((k / 7) * Math.PI * 0.9) + 10;
      shapes.push(S(petal(l, 14, 0.75), C.fern, { x, rot: -62 }), S(petal(l, 14, 0.75), C.fern, { x, rot: 62 }));
    }
    shapes.push(L(`M0,0L${len},0`, C.fernL, 7), L(`M${len - 6},0q14,-2 12,10q-3,8 -10,3`, C.fernL, 7));
    out.push({ lvl: 2, tr: { rot: a }, shapes });
  };
  const plan: [number, number, boolean][][] = [
    [[80, 34, false], [262, 30, false]],
    [[80, 42, false], [150, 36, false], [262, 40, false], [18, 34, false]],
    [[205, 74, true], [322, 62, false], [80, 48, false], [150, 42, false], [262, 44, false]],
    [[205, 96, true], [322, 90, true], [80, 50, false], [150, 44, false], [262, 46, false], [18, 42, false]],
    [[205, 96, true], [322, 90, true], [86, 84, true], [150, 46, false], [262, 48, false], [18, 44, false]],
  ];
  for (const [a, len, open] of plan[stage]) frond(a, len, open);
  out.push({ lvl: 2, shapes: [S(circ(0, 0, 9 + stage * 1.5), "#2f8272")] });
  if (stage === 4) {
    for (let i = 0; i < 5; i++) out.push({ lvl: 1, tr: { rot: i * 72 + 15 }, shapes: [S(petal(30, 20, 0.25, 0.3), C.fernL)] });
    out.push({ lvl: 1, shapes: [S(circ(0, 0, 13), "#2f8272")] });
  }
  return out;
}

function stinkweed(): Lump[] {
  const out: Lump[] = [];
  for (let i = 0; i < 6; i++) out.push({ lvl: 2, tr: { rot: i * 60 + 9 }, shapes: [S(jagLeaf(i % 2 ? 62 : 80, 34, 3), i % 2 ? "#8fa33a" : "#6f8a3a")] });
  out.push({ lvl: 2, shapes: [S(scallop(0, 0, 20, 7, 0.45, rngF(12), 0.2), "#b7c94a")] });
  out.push({ lvl: 0, shapes: [L("M-34,-40q-7,-9 0,-17q6,-8 0,-15M30,-46q7,-9 0,-17q-6,-8 0,-15", "#c9d86a", 4, 0.8)] });
  return out;
}

/** A plant at growth step 0 (just planted) to 4 (in bloom). */
export function plantSprite(seed: SeedId | "stinkweed", stage: number): HTMLCanvasElement {
  const st = Math.max(0, Math.min(4, Math.round(stage)));
  return cached(`plant|${seed}|${st}`, () => {
    const lumps = seed === "tootlebell" ? tootlebell(st) : seed === "puffpom" ? puffpom(st) : seed === "glowcap" ? glowcap(st) : seed === "snorefern" ? snorefern(st) : stinkweed();
    return clay(lumps, PLANT_HALF);
  });
}

/** Where the two drops sit in a cup, and the drop shape (tail along -x). */
export const CUP_PLACES = [{ x: -5.5, y: -5, rot: 215 }, { x: 5.5, y: 5, rot: 35 }] as const;
const DROP_D = "M-11,0C-4,-3.5 0,-6.5 4,-6.5A6.5,6.5 0 0 1 4,6.5C0,6.5 -4,3.5 -11,0Z";

/** The bloom's cup: a small clay saucer with two thumb-dimples that take one drop each. */
export function cupSprite(): HTMLCanvasElement {
  return cached("cup", () =>
    clay([
      { lvl: 1, shapes: [S(circ(0, 0, 23), C.cream)] },
      { lvl: 0, shapes: [S(circ(0, 0, 17.5), "#d9c9a8")] },
      // two drop-shaped places, head to tail, so the cup reads as a dish and never as a face
      { lvl: 0, shapes: CUP_PLACES.flatMap((c) => [S(DROP_D, "#b9a78a", { x: c.x, y: c.y, rot: c.rot }), S(DROP_D, "#efe4cc", { x: c.x + 1, y: c.y + 1.4, rot: c.rot, s: 0.8 })]) },
    ], 40),
  );
}
/** One potion drop sitting in a cup dimple (or the whole cup swirled to a blend). */
export function cupFill(color: string, whole: boolean): HTMLCanvasElement {
  return cached(`cupfill|${color}|${whole}`, () =>
    clay(whole ? [{ lvl: "g", shapes: [S(circ(0, 0, 18), color)] }] : [{ lvl: "g", shapes: [S(DROP_D, color, { s: 0.92 })] }], whole ? 34 : 24, { noShadow: true }),
  );
}

/** A bare bed's seed-shaped hollow. */
export function hollowSprite(): HTMLCanvasElement {
  return cached("hollow", () => {
    const c = canvas(90, 90);
    const g = ctxOf(c);
    g.drawImage(glow("#2c1b15", 30, 0.95), 15, 19, 60, 52);
    g.strokeStyle = "rgba(176,132,104,0.6)";
    g.lineWidth = 3;
    g.lineCap = "round";
    g.beginPath();
    g.arc(45, 45, 22, 0.35, 2.6);
    g.stroke();
    return c;
  });
}

// ---------------------------------------------------------------- seeds
function seedShapes(kind: SeedId): Shape[] {
  switch (kind) {
    case "tootlebell":
      return [S("M0,-17C12,-8 15,6 9,15C4,19 -4,19 -9,15C-15,6 -12,-8 0,-17Z", C.yolk), L("M-3,-9C-8,-2 -9,6 -6,12", "#fff0c8", 2.5, 0.7)];
    case "puffpom":
      return [...[0, 45, 90, 135, 180, 225, 270, 315].flatMap((a) => { const [x, y] = pol(15, a, 0, -3); return [L(`M0,6L${f(x)},${f(y)}`, C.cream, 2), S(circ(x, y, 2.6), C.cream)]; }), S(ell(0, 8, 5, 9), "#3f2a1c")];
    case "glowcap":
      return [S(circ(0, 0, 15), C.lilac), S(circ(-5, -5, 4), "#fffaff"), S(circ(6, -2, 2.6), "#fffaff"), S(circ(-1, 7, 3), "#fffaff")];
    case "snorefern":
      return [L("M-12,12C-14,-6 2,-16 12,-6C18,2 10,12 2,8C-3,5 0,-3 5,-1", C.fernL, 6.5)];
  }
}
/** A seed, turned to face a seat (degrees). `lifted` = bigger, with a longer shadow, for a seed on a fingertip. */
export function seedSprite(kind: SeedId, rot: number, lifted = false): HTMLCanvasElement {
  return cached(`seed|${kind}|${rot}|${lifted}`, () => clay([{ lvl: lifted ? 2 : 1, shapes: seedShapes(kind) }], lifted ? 54 : 36, { rot, scale: lifted ? 1.6 : 1.15 }));
}

// ---------------------------------------------------------------- water and marks
/** A filled thirst dot: a bead of resin water. */
export function waterBead(): HTMLCanvasElement {
  return cached("waterbead", () => {
    const c = clay([{ lvl: "g", shapes: [S(circ(0, 0, 15), C.water)] }], 30);
    const g = ctxOf(c);
    g.globalCompositeOperation = "destination-over";
    g.drawImage(glow("#bfeeff", 26, 0.5), 4, 4);
    return c;
  });
}
/** An empty thirst dot: a thumb-press in the moss, with a pale rim so it reads in shade and at night. */
export function emptyDot(): HTMLCanvasElement {
  return cached("emptydot", () => {
    const c = canvas(44, 44);
    const g = ctxOf(c);
    g.fillStyle = "rgba(34,56,44,0.75)";
    g.beginPath(); g.arc(22, 22, 15, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#3c5c42";
    g.beginPath(); g.arc(23.5, 24, 12.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(233,247,200,0.75)";
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(22, 22, 15.5, 0, Math.PI * 2); g.stroke();
    return c;
  });
}
/** A falling drop (points along +x; turn it to its flight direction). */
export function dropSprite(color: string): HTMLCanvasElement {
  return cached(`drop|${color}`, () => clay([{ lvl: "g", shapes: [S("M22,0C7,10 -2,15 -8,15A15,15 0 0 1 -8,-15C-2,-15 7,-10 22,0Z", color)] }], 44));
}

// ---------------------------------------------------------------- piece tokens
// What the screen draws under each piece. A real topper hides it; in the
// simulator and with bare Bases it is how you can tell a can from a bottle.
export function tokenBody(role: RoleId): HTMLCanvasElement {
  return cached(`tok|${role}`, () => {
    switch (role) {
      case "canA":
        return clay([{ lvl: 3, shapes: [S(circ(0, 0, 70), "#3c9b74")] }, { lvl: 2, shapes: [S(circ(0, 0, 60), "#1f5d47")] }, { lvl: 1, shapes: [S(circ(0, 0, 47), "#0f3229")] }, { lvl: 0, shapes: [S(ell(0, 0, 21, 11), "#9fe8ff", { x: -10, y: -12, rot: -30 }, 0.22)] }], 110);
      case "canB":
        return clay([{ lvl: 3, shapes: [S(circ(0, 0, 72), "#d88645")] }, { lvl: 2, shapes: [S(circ(0, 0, 52), "#eaa767")] }, { lvl: 1, shapes: [S(circ(0, 0, 40), "#3a1c0c")] }, { lvl: 0, shapes: [S(ell(0, 0, 17, 9), "#9fe8ff", { x: -8, y: -10, rot: -30 }, 0.2)] }], 110);
      case "red":
        return clay([{ lvl: 3, shapes: [S(circ(0, 0, 72), "#f0584f")] }, { lvl: "g", shapes: [S(circ(0, 0, 27), "#ff9c90")] }, { lvl: 1, shapes: [S(circ(0, 0, 17), "#7d1220")] }], 110);
      case "blue":
        return clay([{ lvl: 3, shapes: [S(circ(0, 0, 72), "#5b9bf0")] }, { lvl: "g", shapes: [S(circ(0, 0, 25), "#a9d2ff")] }, { lvl: 1, shapes: [S(circ(0, 0, 16), "#152f7a")] }], 110);
      case "yellow": {
        const hex = (r: number): string => "M" + [0, 1, 2, 3, 4, 5].map((i) => pol(r, 30 + i * 60).map(f).join(",")).join("L") + "Z";
        return clay([{ lvl: 3, shapes: [S(hex(80), "#f6c531")] }, { lvl: 2, shapes: [S(hex(54), "#ffe680")] }, { lvl: 1, shapes: [S(circ(0, 0, 21), "#8a6408")] }], 116);
      }
      default:
        // the lantern: just the Board Base seen through the jar; its light is drawn live
        return clay([{ lvl: 2, shapes: [S(circ(0, 0, 60), "#4a4d56")] }, { lvl: 1, shapes: [S(circ(0, 0, 30), "#33363d")] }], 96);
    }
  });
}
/** The part that shows which way the nose points (spout and handle, or a bottle's pip). Points along +x. */
export function tokenNose(role: RoleId): HTMLCanvasElement | null {
  if (role === "lantern") return null;
  return cached(`nose|${role}`, () => {
    if (role === "canA") return clay([{ lvl: 2, shapes: [S(rrect(-128, -9, 70, 18, 9), "#2a7c5e"), S("M56,-17L128,-10L128,10L56,17Z", "#2f8866"), S(ell(137, 0, 13, 25), "#57b78d")] }], 170);
    if (role === "canB") return clay([{ lvl: 2, shapes: [S(rrect(-128, -9, 62, 18, 9), "#b9682f"), L("M70,4Q96,-30 126,-4", "#b9682f", 16)] }], 170);
    const col = role === "red" ? "#d7343a" : role === "blue" ? "#2f66cc" : "#e0a81c";
    return clay([{ lvl: 1, shapes: [S("M62,-15L92,0L62,15Z", col)] }], 110);
  });
}

// ---------------------------------------------------------------- the garden floor
function shadePath(): string {
  const R = rngF(3);
  const pts: [number, number][] = [];
  for (let y = -80; y <= H + 80; y += 90) pts.push([1050 + Math.sin(y / 140) * 50 + (R() - 0.5) * 40 - Math.abs(y - 540) * 0.12, y]);
  let d = smooth(pts, false, 1) + `L${W + 80},${H + 80}L${W + 80},-80Z`;
  const Rf = rngF(15);
  for (let i = 0; i < 26; i++) {
    const x = 1100 + Rf() * 780, y = 30 + Rf() * 1020, r = 22 + Rf() * 30;
    if (Math.hypot(x - 1220, y - 600) < 300) continue;
    d += blob(x, y, r, 6, 0.3, Rf, 0.6);
  }
  return d;
}

function world(g: Ctx, lump: Lump, cx: number, cy: number, half: number, opts?: RenderOpts): void {
  renderClay(g, [lump], cx, cy, half, opts);
}

type Task = () => void;

function bedTasks(g: Ctx, b: { x: number; y: number }): Task[] {
  const R = rngF(Math.round(b.x * 7 + b.y));
  const soil = blob(0, 0, BED_R + 2, 11, 0.035, R);
  const crumbs: Shape[] = [];
  for (let i = 0; i < 34; i++) {
    const [x, y] = pol(Math.sqrt(R()) * (BED_R - 22), R() * 360);
    crumbs.push(S(blob(x, y, 4 + R() * 6, 5, 0.3, R), R() > 0.5 ? "#8c5c46" : C.soil2));
  }
  const stones: { x: number; y: number; d: string; fill: string }[] = [];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n + R() * 9;
    const [x, y] = pol(BED_R + 3 + R() * 5, a, b.x, b.y);
    stones.push({ x, y, d: blob(0, 0, 14 + R() * 6, 6, 0.14, R, 0.84), fill: i % 3 === 0 ? C.peb2 : i % 3 === 1 ? C.peb : "#d2c4a8" });
  }
  return [
    () => {
      // a pressed dish: dark lip, then crumbly soil domed inside it
      g.save();
      g.globalAlpha = 0.5;
      g.drawImage(glow("#2a1a16", BED_R + 26, 1), b.x - BED_R - 26, b.y - BED_R - 20);
      g.restore();
      world(g, { lvl: 3, shapes: [S(soil, C.soil)] }, b.x, b.y, BED_R + 50);
    },
    () => world(g, { lvl: 1, shapes: crumbs }, b.x, b.y, BED_R + 20),
    ...[0, 5, 10].map((k) => (): void => {
      for (const st of stones.slice(k, k + 5)) world(g, { lvl: "g", shapes: [S(st.d, st.fill)] }, st.x, st.y, 40);
    }),
  ];
}

function foliageTasks(g: Ctx): Task[] {
  const tasks: Task[] = [];
  const fan = (cx: number, cy: number, n: number, a0: number, a1: number, len: number, cols: string[], seed: number): void => {
    const R = rngF(seed);
    for (let layer = 0; layer < cols.length; layer++) {
      const m = n - layer * 2;
      for (let i = 0; i < m; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5 + (R() - 0.5) * 0.5)) / m;
        const l = len * (1 - layer * 0.22) * (0.8 + R() * 0.35);
        const [mx, my] = pol(l / 2, a, cx, cy);
        const col = cols[layer];
        tasks.push(() => world(g, { lvl: 3, tr: { x: cx - mx, y: cy - my, rot: a }, shapes: [S(petal(l, l * 0.44, 0.7), col), ...groove(`M${f(l * 0.12)},0L${f(l * 0.88)},0`, 4, 0.45)] }, mx, my, l / 2 + 44));
      }
    }
  };
  fan(1960, -30, 9, 95, 178, 330, ["#2f6a52", "#3d8560", "#52a06c"], 3);
  fan(1965, 1110, 9, 182, 262, 310, ["#2f6a52", "#3d8560", "#52a06c"], 7);
  fan(-36, 1112, 6, 276, 352, 210, ["#5fa35c", "#86c468"], 12);
  fan(-30, -30, 6, 6, 86, 190, ["#5fa35c", "#86c468"], 14);
  return tasks;
}

/** The seed dish at the left short edge (rot 180 gives the right one). Seeds are drawn live. */
function drawDish(g: Ctx, far: boolean): void {
  const cx = far ? W - DISH.x : DISH.x, cy = far ? H - DISH.y : DISH.y;
  const o: RenderOpts = { rot: far ? 180 : 0 };
  world(g, { lvl: 3, shapes: [S(rrect(-46, -160, 92, 320, 46), C.wood)] }, cx, cy, 200, o);
  world(g, { lvl: 0, shapes: [S(rrect(-33, -147, 66, 294, 33), "#5c3a26"), S(rrect(-30, -142, 62, 288, 31), "#6e4730")] }, cx, cy, 200, o);
}

function drawPad(g: Ctx, far: boolean): void {
  const cx = far ? W - PAD.x : PAD.x, cy = far ? H - PAD.y : PAD.y;
  const o: RenderOpts = { rot: far ? 180 : 0 };
  const shapes: Shape[] = [S(`M0,0L${PAD.r},-26A${PAD.r},${PAD.r} 0 1 0 ${PAD.r},26Z`, "#4f9a66", { rot: -90 })];
  for (let i = 0; i < 7; i++) shapes.push(...groove(`M0,0L${pol(PAD.r - 12, 130 + i * 47).map(f).join(",")}`, 3.5, 0.3));
  world(g, { lvl: 3, shapes }, cx, cy, PAD.r + 44, o);
  // a jar pressed into the leaf: this is where the lantern lands
  g.save();
  g.translate(cx, cy);
  if (far) g.rotate(Math.PI);
  g.strokeStyle = "rgba(255,246,214,0.95)";
  g.fillStyle = "rgba(255,246,214,0.95)";
  g.lineWidth = 4.5;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.stroke(new Path2D("M-17,-18h34M-13,-18v7q-14,6 -14,20v12q0,7 7,7h40q7,0 7,-7v-12q0,-14 -14,-20v-7"));
  g.beginPath(); g.arc(0, 9, 5, 0, Math.PI * 2); g.fill();
  g.restore();
}

/**
 * Everything that never moves, lit once: moss, cushions, stones, pond, beds,
 * tree corners, shade, dishes, pads. Lighting clay takes a while (a couple of
 * seconds in all on a laptop, longer on the Board), so the garden is built as a
 * list of small steps and the game runs a few each frame: the table is playable
 * at once and the garden settles in around the players.
 */
export function backgroundBuilder(): { canvas: HTMLCanvasElement; tasks: Task[] } {
  const c = canvas(W, H);
  const g = ctxOf(c);
  g.fillStyle = C.moss;
  g.fillRect(0, 0, W, H);
  const tasks: Task[] = [...mossGround(g, W, H, C.moss)];
  // moss cushions
  const R = rngF(17);
  for (let i = 0; i < 16; i++) {
    const x = R() * W, y = R() * H, r = 22 + R() * 30;
    const sides = 7 + Math.round(R() * 3);
    const d = scallop(0, 0, r, sides, 0.28, R, 0.2);
    if (BEDS.some((b) => Math.hypot(b.x - x, b.y - y) < 185 + r)) continue;
    if (Math.hypot(x - POND.x, y - POND.y) < 150 || (y > 860 && x > 380 && x < 1320) || (y < 220 && x > 600 && x < 1540) || x < 150 || x > W - 150) continue;
    tasks.push(() => world(g, { lvl: 3, shapes: [S(d, i % 3 ? C.moss2 : C.mossD)] }, x, y, r * 1.4 + 44));
  }
  tasks.push(() => {
    // the key light: warm from the upper left
    g.save();
    g.globalCompositeOperation = "soft-light";
    const key = g.createRadialGradient(W * 0.08, H * 0.3, 0, W * 0.08, H * 0.3, W * 0.9);
    key.addColorStop(0, "rgba(255,223,154,0.42)");
    key.addColorStop(0.55, "rgba(255,223,154,0.1)");
    key.addColorStop(1, "rgba(255,223,154,0)");
    g.fillStyle = key;
    g.fillRect(0, 0, W, H);
    g.restore();
  });
  // stepping stones
  const Rs = rngF(21);
  const steps = ([[168, 540], [246, 520], [322, 548], [476, 546], [548, 520], [868, 514], [1046, 566], [1672, 548], [1752, 528]] as const).map(([x, y], i) => ({ x, y, d: blob(0, 0, 24 + Rs() * 8, 7, 0.12, Rs, 0.82), fill: i % 2 ? C.peb : C.peb2 }));
  for (let k = 0; k < steps.length; k += 3) tasks.push(() => { for (const st of steps.slice(k, k + 3)) world(g, { lvl: "g", shapes: [S(st.d, st.fill)] }, st.x, st.y, 60); });
  // pond: a ring of stone and a bead of resin water (the sun in it is drawn live)
  tasks.push(() => {
    world(g, { lvl: 3, shapes: [S(blob(0, 0, POND.r + 20, 10, 0.07, rngF(31)), C.peb2)] }, POND.x, POND.y, POND.r + 70);
    world(g, { lvl: 0, shapes: [S(blob(0, 0, POND.r + 1, 12, 0.03, rngF(33)), "#1f5f7a")] }, POND.x, POND.y, POND.r + 20);
    world(g, { lvl: "g", shapes: [S(blob(0, 0, POND.r - 3, 12, 0.03, rngF(34)), C.water)] }, POND.x, POND.y, POND.r + 20, { noShadow: true });
  });
  for (const b of BEDS) tasks.push(...bedTasks(g, b));
  tasks.push(...foliageTasks(g));
  tasks.push(() => {
    // the old tree's shade over the right half, with dapples of light in it
    g.save();
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = 0.78;
    g.drawImage(softShape(W, H, shadePath(), "#5f7fa6", 20, "evenodd"), 0, 0);
    g.restore();
  });
  for (const far of [false, true]) tasks.push(() => drawDish(g, far), () => drawPad(g, far));
  tasks.push(() => {
    const vig = g.createRadialGradient(W * 0.45, H * 0.5, W * 0.4, W * 0.45, H * 0.5, W * 0.8);
    vig.addColorStop(0, "rgba(12,20,24,0)");
    vig.addColorStop(1, "rgba(12,20,24,0.6)");
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
  });
  return { canvas: c, tasks };
}

// ---------------------------------------------------------------- the Fairy Book
export const BOOK_HALF = 380;
/** The open book (cover, pages, ribbon) with its title and empty moonrise meter. Origin = the book's centre. */
export function bookBase(far: boolean, fontReady: number, dots = 6, titled = true): HTMLCanvasElement {
  return cached(`book|${far}|${fontReady}|${dots}|${titled}`, () => {
    const { w, h } = BOOK;
    const x = -w / 2, y = -h / 2;
    const o: RenderOpts = { rot: far ? 180 : 0 };
    const c = canvas(BOOK_HALF * 2, BOOK_HALF * 2);
    const g = ctxOf(c);
    const at = (lump: Lump): void => renderClay(g, [lump], BOOK_HALF, BOOK_HALF, BOOK_HALF, o);
    at({ lvl: 3, shapes: [S(rrect(x - 13, y - 11, w + 26, h + 22, 13), C.kraft)] });
    at({ lvl: "p", shapes: [S(rrect(x - 4, y - 4, w + 8, h + 8, 7), "#e3d2ae")] });
    at({ lvl: "p", shapes: [S(`M${x},${y + 4}q0,-4 4,-4h${w / 2 - 8}q4,0 4,6v${h - 4}h${-w / 2}Z`, C.cream)] });
    at({ lvl: "p", shapes: [S(`M${x + w},${y + 4}q0,-4 -4,-4h${-(w / 2 - 8)}q-4,0 -4,6v${h - 4}h${w / 2}Z`, C.cream)] });
    at({ lvl: 1, shapes: [S(`M-7,${y - 13}h14v${h + 36}l-7,-9l-7,9Z`, C.coral)] });
    g.save();
    g.translate(BOOK_HALF, BOOK_HALF);
    if (far) g.rotate(Math.PI);
    g.font = `600 27px ${FONT}`;
    g.fillStyle = C.ink;
    g.textBaseline = "alphabetic";
    if (titled) g.fillText("Tonight’s guests", x + 30, y + 38);
    // the moonrise meter: six thumb-presses and an unlit moon
    const my = y + 27;
    for (let i = 0; i < dots; i++) {
      const dx = 34 + i * 22;
      g.fillStyle = "#d6c6a2";
      g.beginPath(); g.arc(dx, my, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ebdfc4";
      g.beginPath(); g.arc(dx + 1, my + 1, 4.6, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    at({ lvl: 1, shapes: [S(circ(x + w - 44, y + 27, 15), "#d9c8a0")] });
    return c;
  });
}
export function moonDot(): HTMLCanvasElement {
  return cached("moondot", () => clay([{ lvl: 1, shapes: [S(circ(0, 0, 6.5), C.orange)] }], 16));
}

export const PANEL = { w: 640, h: 214, gap: 18 };
/** The whole collection, as a paper page that unfolds above the book when its ribbon is tapped. */
export function panelBase(far: boolean): HTMLCanvasElement {
  return cached(`panel|${far}`, () => {
    const { w, h } = PANEL;
    const half = 360;
    const c = canvas(half * 2, half * 2);
    const g = ctxOf(c);
    renderClay(g, [{ lvl: 3, shapes: [S(rrect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 16), C.kraft)] }, { lvl: "p", shapes: [S(rrect(-w / 2, -h / 2, w, h, 9), C.cream)] }], half, half, half, { rot: far ? 180 : 0 });
    return c;
  });
}
/** A not-yet-found place on the collection page. */
export function pressedDot(): HTMLCanvasElement {
  return cached("pressed", () => {
    const c = canvas(28, 28);
    const g = ctxOf(c);
    g.fillStyle = "#d6c6a2";
    g.beginPath(); g.arc(14, 14, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ebdfc4";
    g.beginPath(); g.arc(15.4, 15.6, 7.2, 0, Math.PI * 2); g.fill();
    return c;
  });
}
/** A bead of potion: flat and bright, so it reads at any size (book clues, the collection page, wish bubbles). */
export function potionBead(p: PotionId, r = 7): HTMLCanvasElement {
  const col = p === "red" ? "#f0584f" : p === "yellow" ? "#ffd23c" : "#5b9bf0";
  const dark = p === "red" ? "#9c2430" : p === "yellow" ? "#b98510" : "#2a55b0";
  return cached(`pbead|${p}|${r}`, () => {
    const c = canvas(r * 2 + 8, r * 2 + 8);
    const g = ctxOf(c);
    const m = r + 4;
    g.fillStyle = `rgba(${"16,28,28"},0.35)`;
    g.beginPath(); g.arc(m + r * 0.18, m + r * 0.24, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = dark;
    g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = col;
    g.beginPath(); g.arc(m - r * 0.08, m - r * 0.1, r * 0.86, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath(); g.ellipse(m - r * 0.34, m - r * 0.4, r * 0.3, r * 0.2, -0.6, 0, Math.PI * 2); g.fill();
    return c;
  });
}

/** A wish bubble: a clay cloud with one picture in it. */
export function bubbleSprite(): HTMLCanvasElement {
  return cached("bubble", () => clay([{ lvl: 2, shapes: [S(scallop(0, 0, 40, 9, 0.24, rngF(7), 0.05), C.cream)] }], 76));
}
export function sunIcon(): HTMLCanvasElement {
  return cached("sun", () => {
    const rays: Shape[] = [];
    for (let i = 0; i < 8; i++) rays.push(S(petal(27, 9, 0.8), C.yolk, { rot: i * 45 }));
    return clay([{ lvl: 1, shapes: rays }, { lvl: 1, shapes: [S(circ(0, 0, 13), C.orange)] }], 40);
  });
}
export function shadeIcon(): HTMLCanvasElement {
  return cached("shade", () => {
    const leaves: Shape[] = [];
    for (let i = 0; i < 5; i++) leaves.push(S(petal(26, 14, 0.7), i % 2 ? "#3d8560" : "#2f6a52", { rot: i * 72 - 90 }));
    return clay([{ lvl: 1, shapes: leaves }], 40);
  });
}
export function heartIcon(): HTMLCanvasElement {
  return cached("heart", () => clay([{ lvl: 1, shapes: [S("M0,18C-22,2 -18,-16 -8,-16C-3,-16 0,-12 0,-9C0,-12 3,-16 8,-16C18,-16 22,2 0,18Z", C.coral)] }], 36));
}
/** Pictures for the two prompts, so a non-reader gets them too: a ceiling lamp and a moon; a moon with a looping arrow. */
export function lampIcon(): HTMLCanvasElement {
  return cached("lamp", () => clay([{ lvl: 1, shapes: [L("M-22,-22L-22,-9", C.cream, 3), S("M-36,6Q-22,-22 -8,6Z", C.cream), S(circ(-22, 9, 5), C.yolk)] }, { lvl: 1, shapes: [S("M22,-16a16,16 0 1 0 12,26a13,13 0 1 1 -12,-26Z", "#fff6c8")] }], 54));
}
export function againIcon(): HTMLCanvasElement {
  return cached("again", () => clay([{ lvl: 1, shapes: [S("M0,-12a12,12 0 1 0 9,20a10,10 0 1 1 -9,-20Z", "#fff6c8")] }, { lvl: 1, shapes: [L("M22,6A24,24 0 1 1 14,-19", C.cream, 4), S("M8,-27L22,-20L10,-11Z", C.cream)] }], 48));
}

export const familyColor = (fam: FamilyId): string => FAMILIES[fam].color;
export const seedColor = (s: SeedId): string => SEEDS[s].color;
