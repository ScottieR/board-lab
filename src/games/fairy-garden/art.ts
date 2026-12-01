// Fairy Garden — the clay kit. Style frame C ("clay terrarium") lights every
// object as a lump of clay with SVG lighting filters, which are far too slow to
// run live on the Board. This file does the same job once, on offscreen
// canvases: a shape is filled, given a lit bevel (warm light from the upper
// left, shade lower right), a little thumbed-clay noise and a soft cast shadow.
// The game then only ever draws finished sprites.
//
// Shapes are SVG path strings (the frame generator's own helpers, ported), so
// the art stays close to games/fairy-garden/frames/src/c.mjs.

export type Ctx = CanvasRenderingContext2D;

export interface Tr {
  x?: number;
  y?: number;
  /** Degrees. */
  rot?: number;
  s?: number;
}
export interface Shape {
  d: string;
  fill?: string;
  stroke?: string;
  sw?: number;
  alpha?: number;
  tr?: Tr;
}
/** 1 small part, 2 medium, 3 big lump, g glossy pebble / resin, p paper. 0 = flat, unlit, no shadow. */
export type Lvl = 0 | 1 | 2 | 3 | "g" | "p";
/** Shapes lit together as one lump of clay. */
export interface Lump {
  shapes: Shape[];
  lvl: Lvl;
  tr?: Tr;
}

interface Level {
  bevel: number;
  light: number;
  dark: number;
  dx: number;
  dy: number;
  blur: number;
  shade: number;
  noise: number;
}
const LEVELS: Record<string, Level> = {
  "1": { bevel: 2.4, light: 0.6, dark: 0.42, dx: 3, dy: 4, blur: 6, shade: 0.4, noise: 0.5 },
  "2": { bevel: 4.6, light: 0.62, dark: 0.45, dx: 7, dy: 9, blur: 12, shade: 0.42, noise: 0.8 },
  "3": { bevel: 8, light: 0.6, dark: 0.48, dx: 13, dy: 16, blur: 22, shade: 0.42, noise: 1 },
  g: { bevel: 3.6, light: 0.95, dark: 0.5, dx: 5, dy: 6, blur: 8, shade: 0.45, noise: 0.35 },
  p: { bevel: 1.6, light: 0.4, dark: 0.22, dx: 4, dy: 5, blur: 8, shade: 0.4, noise: 0.15 },
};
export const SHADOW_RGB = "16,28,28";

// ---------------------------------------------------------------- shape helpers
export const rngF = (seed: number): (() => number) => {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
};
export const f = (n: number): string => (Math.round(n * 10) / 10).toString();
export const rad = (d: number): number => (d * Math.PI) / 180;
export const pol = (r: number, deg: number, cx = 0, cy = 0): [number, number] => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
type Pt = readonly [number, number];

/** Smooth path through points (Catmull-Rom to cubic). */
export function smooth(pts: readonly Pt[], closed = true, t = 0.5): string {
  const n = pts.length;
  const g = (i: number): Pt => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + ((p2[0] - p0[0]) * t) / 3, p1[1] + ((p2[1] - p0[1]) * t) / 3];
    const c2 = [p2[0] - ((p3[0] - p1[0]) * t) / 3, p2[1] - ((p3[1] - p1[1]) * t) / 3];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? "Z" : "");
}
/** Organic blob around a centre. */
export function blob(cx: number, cy: number, r: number, n: number, jit: number, R: () => number, squash = 1): string {
  const pts: Pt[] = [];
  const off = R() * 360;
  for (let i = 0; i < n; i++) {
    const a = off + (i * 360) / n + (R() - 0.5) * (180 / n);
    const rr = r * (1 + (R() - 0.5) * 2 * jit);
    pts.push([cx + rr * Math.cos(rad(a)), cy + rr * squash * Math.sin(rad(a))]);
  }
  return smooth(pts, true, 1);
}
/** Scalloped (cloud / moss) outline. */
export function scallop(cx: number, cy: number, r: number, n: number, depth: number, R: () => number, jit = 0.15): string {
  const off = R() * 360;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) pts.push(pol(r * (1 + (R() - 0.5) * jit), off + (i * 360) / n, cx, cy));
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[(i + 1) % n];
    const c = pol(r * (1 + depth), off + ((i + 0.5) * 360) / n, cx, cy);
    d += `Q${f(c[0])},${f(c[1])} ${f(p[0])},${f(p[1])}`;
  }
  return d + "Z";
}
/** Petal / leaf along +x from the origin. tip: 0 round .. 1 pointed. */
export function petal(len: number, wid: number, tip = 0.5, base = 0.12): string {
  const w = wid / 2;
  const k = 1 - tip * 0.45;
  return `M0,0C${f(len * base)},${f(-w)} ${f(len * k)},${f(-w * (1.1 - tip * 0.5))} ${f(len)},0C${f(len * k)},${f(w * (1.1 - tip * 0.5))} ${f(len * base)},${f(w)} 0,0Z`;
}
/** Jagged dandelion leaf along +x. */
export function jagLeaf(len: number, wid: number, teeth = 4): string {
  const top: Pt[] = [], bot: Pt[] = [];
  for (let i = 0; i <= teeth; i++) {
    const t = i / teeth;
    const x = len * (0.12 + 0.82 * t);
    const w = (wid / 2) * Math.sin(Math.PI * (0.18 + 0.72 * t)) * (1 + 0.25 * t);
    top.push([x - len * 0.05, -w * 0.35], [x + len * 0.03, -w]);
    bot.push([x - len * 0.05, w * 0.35], [x + len * 0.03, w]);
  }
  const pts: Pt[] = [[0, 0], ...top, [len, 0], ...bot.reverse()];
  return "M" + pts.map((p) => `${f(p[0])},${f(p[1])}`).join("L") + "Z";
}
/** Fiddlehead centre-line: starts at the origin heading +x and curls at the end. */
export function fiddle(len: number, turns = 1.4, r0 = 16): string {
  const pts: Pt[] = [];
  for (let i = 0; i <= 8; i++) pts.push([(len * i) / 8, -Math.sin((i / 8) * Math.PI) * len * 0.06]);
  for (let i = 1; i <= 26; i++) {
    const t = i / 26;
    pts.push(pol(r0 * (1 - t * 0.82), -90 + t * 360 * turns, len, r0));
  }
  return smooth(pts, false, 1);
}
export const circ = (cx: number, cy: number, r: number): string => `M${f(cx - r)},${f(cy)}a${f(r)},${f(r)} 0 1 0 ${f(r * 2)},0a${f(r)},${f(r)} 0 1 0 ${f(-r * 2)},0Z`;
export const ell = (cx: number, cy: number, rx: number, ry: number): string => `M${f(cx - rx)},${f(cy)}a${f(rx)},${f(ry)} 0 1 0 ${f(rx * 2)},0a${f(rx)},${f(ry)} 0 1 0 ${f(-rx * 2)},0Z`;
export const rrect = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${f(x + r)},${f(y)}h${f(w - 2 * r)}a${r},${r} 0 0 1 ${r},${r}v${f(h - 2 * r)}a${r},${r} 0 0 1 ${-r},${r}h${f(-(w - 2 * r))}a${r},${r} 0 0 1 ${-r},${-r}v${f(-(h - 2 * r))}a${r},${r} 0 0 1 ${r},${-r}Z`;

// ---------------------------------------------------------------- canvases
export function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}
export const ctxOf = (c: HTMLCanvasElement): Ctx => c.getContext("2d")!;

const scratch = new Map<string, Ctx>();
function scratchCtx(name: string, w: number, h: number): Ctx {
  let g = scratch.get(name);
  if (!g || g.canvas.width < w || g.canvas.height < h) {
    g = ctxOf(canvas(Math.max(w, g?.canvas.width ?? 0), Math.max(h, g?.canvas.height ?? 0)));
    scratch.set(name, g);
  }
  return g;
}

let noiseTile: CanvasPattern | null = null;
/** Thumbed clay: soft light and dark blotches, tiled. */
function clayNoise(g: Ctx): CanvasPattern {
  if (noiseTile) return noiseTile;
  const n = 160;
  const t = ctxOf(canvas(n, n));
  const R = rngF(4);
  for (let i = 0; i < 520; i++) {
    const x = R() * n, y = R() * n, r = 1.5 + R() * 6;
    t.fillStyle = R() > 0.5 ? `rgba(255,248,230,${0.03 + R() * 0.07})` : `rgba(20,14,30,${0.03 + R() * 0.07})`;
    for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) {
      t.beginPath();
      t.arc(x + ox, y + oy, r, 0, Math.PI * 2);
      t.fill();
    }
  }
  noiseTile = g.createPattern(t.canvas, "repeat")!;
  return noiseTile;
}

function applyTr(g: Ctx, tr?: Tr): void {
  if (!tr) return;
  if (tr.x || tr.y) g.translate(tr.x ?? 0, tr.y ?? 0);
  if (tr.rot) g.rotate(rad(tr.rot));
  if (tr.s && tr.s !== 1) g.scale(tr.s, tr.s);
}
function drawShapes(g: Ctx, shapes: readonly Shape[], recolor?: string): void {
  for (const s of shapes) {
    g.save();
    applyTr(g, s.tr);
    g.globalAlpha = recolor ? 1 : s.alpha ?? 1;
    const p = new Path2D(s.d);
    if (s.fill && s.fill !== "none") {
      g.fillStyle = recolor ?? s.fill;
      g.fill(p);
    }
    if (s.stroke) {
      g.strokeStyle = recolor ?? s.stroke;
      g.lineWidth = s.sw ?? 2;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.stroke(p);
    }
    g.restore();
  }
}

export interface RenderOpts {
  /** Rotate the artwork (degrees) about the origin. The light stays where it is. */
  rot?: number;
  scale?: number;
  /** Draw every shape in this one colour, flat (for pressed silhouettes). */
  recolor?: string;
  /** Skip cast shadows (for things that sit inside something else). */
  noShadow?: boolean;
}

/**
 * Light a list of lumps as clay onto `target`, with the artwork's origin at
 * (ox, oy). `half` is how far the artwork reaches from the origin (plus room
 * for its shadow). Transforms turn the clay, never the light: the bevel and
 * shadow are applied in canvas space after everything is in place.
 */
export function renderClay(target: Ctx, lumps: readonly Lump[], ox: number, oy: number, half: number, opts: RenderOpts = {}): void {
  const size = Math.ceil(half * 2);
  const A = scratchCtx("a", size, size);
  const C = scratchCtx("c", size, size);
  // Land on whole pixels (a sprite blitted at a fraction of a pixel smears its edges); the artwork takes up the remainder.
  const left = Math.round(ox - half), top = Math.round(oy - half);
  const cx = ox - left, cy = oy - top;
  for (const lump of lumps) {
    A.save();
    A.setTransform(1, 0, 0, 1, 0, 0);
    A.globalCompositeOperation = "source-over";
    A.clearRect(0, 0, A.canvas.width, A.canvas.height);
    A.translate(cx, cy);
    if (opts.rot) A.rotate(rad(opts.rot));
    if (opts.scale) A.scale(opts.scale, opts.scale);
    applyTr(A, lump.tr);
    drawShapes(A, lump.shapes, opts.recolor);
    A.restore();
    if (lump.lvl === 0 || opts.recolor) {
      target.drawImage(A.canvas, 0, 0, size, size, left, top, size, size);
      continue;
    }
    const L = LEVELS[String(lump.lvl)];
    const k = Math.max(0.5, opts.scale ?? 1);
    const bevel = L.bevel * Math.min(1.4, k);
    // Light only the part of the scratch this lump covers: blurred passes cost by the pixel.
    const box = inkBox(A.canvas, size, Math.ceil(bevel * 4) + 4);
    if (!box) continue;
    const [bx, by, bw, bh] = box;
    // everything that is NOT this lump: its "shadow" falling inward is the bevel
    C.save();
    C.setTransform(1, 0, 0, 1, 0, 0);
    C.globalCompositeOperation = "source-over";
    C.clearRect(0, 0, C.canvas.width, C.canvas.height);
    C.fillStyle = "#000";
    C.fillRect(bx, by, bw, bh);
    C.globalCompositeOperation = "destination-out";
    C.drawImage(A.canvas, bx, by, bw, bh, bx, by, bw, bh);
    C.restore();
    A.save();
    A.setTransform(1, 0, 0, 1, 0, 0);
    A.beginPath();
    A.rect(bx, by, bw, bh);
    A.clip();
    const edge = (op: GlobalCompositeOperation, rgb: string, alpha: number, dx: number, dy: number, blur: number): void => {
      A.globalCompositeOperation = op;
      A.shadowColor = `rgba(${rgb},${Math.min(1, alpha)})`;
      A.shadowBlur = blur;
      A.shadowOffsetX = dx;
      A.shadowOffsetY = dy;
      A.drawImage(C.canvas, bx, by, bw, bh, bx, by, bw, bh);
    };
    // shade lower right, then the warm key light upper left. (The complement itself also
    // draws, but only outside the lump, and that is wiped at the end.)
    edge("multiply", "70,52,96", L.dark * 1.5, -bevel * 0.9, -bevel * 1.1, bevel * 2.2);
    edge("screen", "255,232,190", L.light * 0.7, bevel * 0.9, bevel * 1.1, bevel * 1.8);
    if (lump.lvl === 3 || lump.lvl === 2) {
      // a broad, soft dome so big lumps look rounded, not just edged
      edge("multiply", "70,52,96", L.dark * 0.8, -bevel * 2.6, -bevel * 3, bevel * 7);
      edge("soft-light", "255,244,214", L.light * 0.9, bevel * 2.6, bevel * 3, bevel * 6);
    }
    if (lump.lvl === "g") edge("screen", "255,252,240", 0.85, bevel * 1.5, bevel * 1.8, bevel * 1.2);
    A.shadowColor = "transparent";
    A.shadowBlur = 0;
    A.shadowOffsetX = 0;
    A.shadowOffsetY = 0;
    A.globalCompositeOperation = "source-over";
    A.globalAlpha = L.noise;
    A.fillStyle = clayNoise(A);
    A.fillRect(bx, by, bw, bh);
    // keep only the lump itself
    A.globalAlpha = 1;
    A.globalCompositeOperation = "destination-out";
    A.drawImage(C.canvas, bx, by, bw, bh, bx, by, bw, bh);
    A.restore();
    target.save();
    if (!opts.noShadow) {
      target.shadowColor = `rgba(${SHADOW_RGB},${L.shade})`;
      target.shadowBlur = L.blur * Math.min(1.2, k);
      target.shadowOffsetX = L.dx * Math.min(1.2, k);
      target.shadowOffsetY = L.dy * Math.min(1.2, k);
    }
    target.drawImage(A.canvas, bx, by, bw, bh, left + bx, top + by, bw, bh);
    target.restore();
  }
}

let probe: Ctx | null = null;
/** Where the scratch has ink, grown by `pad` and kept inside it: [x, y, w, h]. Found on a 1/8-size copy. */
function inkBox(c: HTMLCanvasElement, size: number, pad: number): [number, number, number, number] | null {
  const n = Math.ceil(size / 8);
  if (!probe || probe.canvas.width < n) probe = canvas(Math.max(n, 128), Math.max(n, 128)).getContext("2d", { willReadFrequently: true })!;
  probe.clearRect(0, 0, n, n);
  probe.drawImage(c, 0, 0, n * 8, n * 8, 0, 0, n, n);
  const d = probe.getImageData(0, 0, n, n).data;
  let x0 = n, y0 = n, x1 = -1, y1 = -1;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (d[(y * n + x) * 4 + 3] === 0) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  const bx = Math.max(0, x0 * 8 - 8 - pad), by = Math.max(0, y0 * 8 - 8 - pad);
  return [bx, by, Math.min(size, (x1 + 1) * 8 + 8 + pad) - bx, Math.min(size, (y1 + 1) * 8 + 8 + pad) - by];
}

/** A finished sprite whose artwork origin is the canvas centre. */
export function clay(lumps: readonly Lump[], half: number, opts: RenderOpts = {}): HTMLCanvasElement {
  const c = canvas(half * 2, half * 2);
  renderClay(ctxOf(c), lumps, half, half, half, opts);
  return c;
}

/** Draw a centred sprite at (x, y), optionally turned and scaled. */
export function stamp(g: Ctx, sprite: HTMLCanvasElement, x: number, y: number, rot = 0, sx = 1, sy = sx): void {
  if (!rot && sx === 1 && sy === 1) {
    g.drawImage(sprite, Math.round(x - sprite.width / 2), Math.round(y - sprite.height / 2));
    return;
  }
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.scale(sx, sy);
  g.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
  g.restore();
}

// ---------------------------------------------------------------- light
const glows = new Map<string, HTMLCanvasElement>();
/** A soft round glow (drawn with "screen" or "lighter"). */
export function glow(color: string, r: number, core = 0.9): HTMLCanvasElement {
  const key = `${color}|${r}|${core}`;
  let c = glows.get(key);
  if (c) return c;
  c = canvas(r * 2, r * 2);
  const g = ctxOf(c);
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, hexA(color, core));
  grad.addColorStop(0.4, hexA(color, core * 0.45));
  grad.addColorStop(1, hexA(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, r * 2, r * 2);
  glows.set(key, c);
  return c;
}

const beads = new Map<string, HTMLCanvasElement>();
/** A fairy-light bead: the frame's one UI mark. A soft halo with a bright core. */
export function bead(color: string, r: number): HTMLCanvasElement {
  const rr = Math.round(r * 2) / 2;
  const key = `${color}|${rr}`;
  let c = beads.get(key);
  if (c) return c;
  const R = Math.ceil(rr * 3.4);
  c = canvas(R * 2, R * 2);
  const g = ctxOf(c);
  const grad = g.createRadialGradient(R, R, rr * 0.6, R, R, R);
  grad.addColorStop(0, hexA(color, 0.6));
  grad.addColorStop(1, hexA(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, R * 2, R * 2);
  g.fillStyle = "#fffdf4";
  g.beginPath();
  g.arc(R, R, rr, 0, Math.PI * 2);
  g.fill();
  beads.set(key, c);
  return c;
}

export function hexA(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}
/** Mix two hex colours (t = 0 gives a, 1 gives b). */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number): number => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}

// ---------------------------------------------------------------- the moss
/**
 * The ground: rolling lumps and a fuzzy nap, both lit from the upper left.
 * Per-pixel, once, instead of the frame's two full-screen lighting filters.
 * Returns the work as a list of small steps (bands of rows) so it can be
 * spread over several frames.
 */
export function mossGround(g: Ctx, w: number, h: number, base: string, rows = 36): (() => void)[] {
  const n = parseInt(base.slice(1), 16);
  const br = (n >> 16) & 255, bg = (n >> 8) & 255, bb = n & 255;
  const hash = (x: number, y: number): number => {
    let t = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    t = Math.imul(t ^ (t >>> 13), 1274126177);
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (x: number, y: number): number => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), cc = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy;
  };
  // low-frequency lumps on a coarse grid, bilinearly read back
  const step = 8, gw = Math.ceil(w / step) + 3, gh = Math.ceil(h / step) + 3;
  const lump = new Float32Array(gw * gh);
  const tasks: (() => void)[] = [
    () => {
      for (let j = 0; j < gh; j++) {
        for (let i = 0; i < gw; i++) {
          const x = i * step, y = j * step;
          lump[j * gw + i] = vnoise(x / 190, y / 190) + 0.45 * vnoise(x / 70 + 9, y / 70 + 4) + 0.2 * vnoise(x / 28 + 3, y / 28 + 7);
        }
      }
    },
  ];
  for (let y0 = 0; y0 < h; y0 += rows) {
    tasks.push(() => {
      const bandH = Math.min(rows, h - y0);
      const img = g.createImageData(w, bandH);
      const px = img.data;
      for (let y = y0; y < y0 + bandH; y++) {
        const gy = Math.floor(y / step), ty = (y % step) / step;
        // the fine nap: one hash per pixel, embossed against the pixel up and to the left
        let prev = hash(-1, y - 1);
        for (let x = 0; x < w; x++) {
          const gx = Math.floor(x / step), tx = (x % step) / step;
          const i0 = gy * gw + gx;
          const a = lump[i0], b = lump[i0 + 1], c = lump[i0 + gw], d = lump[i0 + gw + 1];
          const here = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
          const a2 = lump[i0 + gw + 1], b2 = lump[i0 + gw + 2], c2 = lump[i0 + 2 * gw + 1], d2 = lump[i0 + 2 * gw + 2];
          const there = a2 + (b2 - a2) * tx + (c2 - a2) * ty + (a2 - b2 - c2 + d2) * tx * ty;
          // slope facing the light (upper left) is bright
          const cur = hash(x, y);
          const k = 1 + (there - here) * 1.15 + (cur - prev) * 0.16 + (hash(x >> 1, y >> 1) - 0.5) * 0.09 + (here - 0.8) * 0.1;
          prev = hash(x, y - 1);
          const o = ((y - y0) * w + x) * 4;
          px[o] = Math.max(0, Math.min(255, br * k));
          px[o + 1] = Math.max(0, Math.min(255, bg * k));
          px[o + 2] = Math.max(0, Math.min(255, bb * k));
          px[o + 3] = 255;
        }
      }
      g.putImageData(img, 0, y0);
    });
  }
  return tasks;
}

/** A soft blurred copy of a shape, for big shadows and washes (drawn small, scaled up). */
export function softShape(w: number, h: number, d: string, fill: string, softness = 8, rule: CanvasFillRule = "nonzero"): HTMLCanvasElement {
  const small = canvas(w / softness, h / softness);
  const s = ctxOf(small);
  s.scale(1 / softness, 1 / softness);
  s.fillStyle = fill;
  s.fill(new Path2D(d), rule);
  const out = canvas(w, h);
  const g = ctxOf(out);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(small, 0, 0, small.width, small.height, 0, 0, w, h);
  return out;
}

/** A copy of a sprite with a colour multiplied over it (night-time plants), keeping its own outline. */
export function tinted(sprite: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = canvas(sprite.width, sprite.height);
  const g = ctxOf(c);
  g.drawImage(sprite, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(sprite, 0, 0);
  return c;
}

/** A soft glowing ring (a bottle's pool of colour, the lantern's lit jar). */
export function ringGlow(color: string, r: number, width: number, soft: number): HTMLCanvasElement {
  const key = `ring|${color}|${r}|${width}|${soft}`;
  let c = glows.get(key);
  if (c) return c;
  const half = Math.ceil(r + width / 2 + soft + 2);
  c = canvas(half * 2, half * 2);
  const g = ctxOf(c);
  const grad = g.createRadialGradient(half, half, Math.max(0, r - width / 2 - soft), half, half, r + width / 2 + soft);
  const span = width + soft * 2;
  grad.addColorStop(0, hexA(color, 0));
  grad.addColorStop(soft / span, hexA(color, 1));
  grad.addColorStop(1 - soft / span, hexA(color, 1));
  grad.addColorStop(1, hexA(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, half * 2, half * 2);
  glows.set(key, c);
  return c;
}
