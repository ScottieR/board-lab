// Shared geometry + the physical pieces for the Fairy Garden style frames.
// Everything is board px on a 1920x1080 table. 3.65 px per mm.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
export const W = 1920, H = 1080;

export const rng = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
export const f = (n) => (Math.round(n * 10) / 10).toString();
export const rad = (d) => (d * Math.PI) / 180;
export const pol = (r, deg, cx = 0, cy = 0) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

/** Closed smooth path through points (Catmull-Rom to cubic). */
export function smooth(pts, closed = true, t = 0.5) {
  const n = pts.length;
  const g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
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
export function blob(cx, cy, r, n, jit, R, squash = 1) {
  const pts = [];
  const off = R() * 360;
  for (let i = 0; i < n; i++) {
    const a = off + (i * 360) / n + (R() - 0.5) * (180 / n);
    const rr = r * (1 + (R() - 0.5) * 2 * jit);
    pts.push([cx + rr * Math.cos(rad(a)), cy + rr * squash * Math.sin(rad(a))]);
  }
  return smooth(pts, true, 1);
}

/** Scalloped (cloud / moss) outline. */
export function scallop(cx, cy, r, n, depth, R, jit = 0.15) {
  let d = "";
  const off = R() * 360;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = off + (i * 360) / n;
    const rr = r * (1 + (R() - 0.5) * jit);
    pts.push(pol(rr, a, cx, cy));
  }
  d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[(i + 1) % n];
    const a = off + ((i + 0.5) * 360) / n;
    const c = pol(r * (1 + depth), a, cx, cy);
    d += `Q${f(c[0])},${f(c[1])} ${f(p[0])},${f(p[1])}`;
  }
  return d + "Z";
}

/** Petal / leaf along +x from the origin. tip: 0 round .. 1 pointed. */
export function petal(len, wid, tip = 0.5, base = 0.12) {
  const w = wid / 2;
  const k = 1 - tip * 0.45;
  return `M0,0C${f(len * base)},${f(-w)} ${f(len * k)},${f(-w * (1.1 - tip * 0.5))} ${f(len)},0C${f(len * k)},${f(w * (1.1 - tip * 0.5))} ${f(len * base)},${f(w)} 0,0Z`;
}

/** Jagged dandelion leaf along +x. */
export function jagLeaf(len, wid, teeth = 4) {
  const top = [], bot = [];
  for (let i = 0; i <= teeth; i++) {
    const t = i / teeth;
    const x = len * (0.12 + 0.82 * t);
    const w = (wid / 2) * Math.sin(Math.PI * (0.18 + 0.72 * t)) * (1 + 0.25 * t);
    top.push([x - len * 0.05, -w * 0.35], [x + len * 0.03, -w]);
    bot.push([x - len * 0.05, w * 0.35], [x + len * 0.03, w]);
  }
  const pts = [[0, 0], ...top, [len, 0], ...bot.reverse()];
  return "M" + pts.map((p) => `${f(p[0])},${f(p[1])}`).join("L") + "Z";
}

/** Spiral (fiddlehead) centre-line as an open path, starting at origin heading +x, curling at the end. */
export function fiddle(len, turns = 1.4, r0 = 16) {
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push([(len * i) / 8, -Math.sin((i / 8) * Math.PI) * len * 0.06]);
  const cx = len, cy = r0;
  const steps = 26;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const a = -90 + t * 360 * turns;
    const r = r0 * (1 - t * 0.82);
    pts.push(pol(r, a, cx, cy));
  }
  return smooth(pts, false, 1);
}

export const arcPath = (cx, cy, r, a0, a1) => {
  const [x0, y0] = pol(r, a0, cx, cy), [x1, y1] = pol(r, a1, cx, cy);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M${f(x0)},${f(y0)}A${r},${r} 0 ${large} ${sweep} ${f(x1)},${f(y1)}`;
};

export function fontFace() {
  const b64 = readFileSync(join(here, "fraunces.woff2")).toString("base64");
  return `@font-face{font-family:'Fraunces';font-weight:600;font-style:normal;src:url(data:font/woff2;base64,${b64}) format('woff2');}`;
}

// ---------------------------------------------------------------- the moment
// Same game state in every frame.
export const BEDS = {
  S1: { x: 380, y: 330, sun: true, plant: "tootlebell" }, // bloomed, cup waiting for potion
  S2: { x: 700, y: 540, sun: true, plant: "puffpom" }, // growing, being watered (2 of 4)
  S3: { x: 380, y: 750, sun: true, plant: null },
  H1: { x: 1220, y: 540, sun: false, plant: "glowcap" }, // Dream Jam, rustling, Snoozle arriving
  H2: { x: 1540, y: 330, sun: false, plant: "snorefern" }, // growing (1 of 3)
  H3: { x: 1540, y: 750, sun: false, plant: null },
};
export const BED_R = 122;
export const PIECES = {
  canA: { x: 706, y: 772, a: 22, kind: "canA" }, // pouring: nose has turned past the bed
  canB: { x: 1764, y: 304, a: 172, kind: "canB" },
  red: { x: 1092, y: 338, a: 58, kind: "red" },
  yellow: { x: 618, y: 304, a: 165, kind: "yellow" },
  blue: { x: 1450, y: 545, a: 184, kind: "blue" },
  lantern: { x: 1226, y: 770, a: 0, kind: "lantern" },
};
export const BOOK = { x: 640, y: 932, w: 640, h: 134 }; // bottom copy; top copy is the scene rotated 180
export const PAD = { x: 520, y: 972, r: 100 }; // lantern landing pad beside the book
export const TRAY = { x: 66, y: 540 }; // seed dish at the left short edge (mirrored right)
export const POND = { x: 960, y: 540, r: 58 };

// ---------------------------------------------------------------- physical pieces
// Drawn as photographed objects: top-down with a little parallax lean away from the table centre,
// printed-plastic shading, a contact shadow on the glass and a specular from the room light (upper left).

export function pieceDefs() {
  const rg = (id, stops, cx = 0.36, cy = 0.32, r = 0.75) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
      .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`)
      .join("")}</radialGradient>`;
  return `
  ${rg("pc-green", [[0, "#6cc79d"], [0.55, "#3c9b74"], [1, "#1f5d47"]])}
  ${rg("pc-green-in", [[0, "#0d2f25"], [0.7, "#143f31"], [1, "#225c47"]], 0.6, 0.62, 0.7)}
  ${rg("pc-copper", [[0, "#f6c08a"], [0.45, "#d88645"], [1, "#8a4a22"]])}
  ${rg("pc-copper-in", [[0, "#3a1c0c"], [0.7, "#55290f"], [1, "#8a4a22"]], 0.6, 0.62, 0.7)}
  ${rg("pc-red", [[0, "#ffb3a3"], [0.3, "#f0584f"], [0.75, "#c9262e"], [1, "#7d1220"]])}
  ${rg("pc-red-c", [[0, "#ff9a6b", 0.85], [1, "#ff9a6b", 0]], 0.5, 0.5, 0.5)}
  ${rg("pc-blue", [[0, "#bfe0ff"], [0.3, "#5b9bf0"], [0.75, "#2a5fc4"], [1, "#152f7a"]])}
  ${rg("pc-blue-c", [[0, "#7fd4ff", 0.8], [1, "#7fd4ff", 0]], 0.5, 0.5, 0.5)}
  ${rg("pc-yel-c", [[0, "#fff6b8", 0.9], [1, "#fff6b8", 0]], 0.5, 0.5, 0.5)}
  ${rg("pc-base", [[0, "#5a5d66"], [0.7, "#33363d"], [1, "#1c1e23"]])}
  <filter id="pc-b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="pc-b6" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="pc-b12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>
  <filter id="pc-b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>`;
}

const leanOf = (x, y, h) => [((x - 960) / 960) * 13 * h, ((y - 540) / 540) * 10 * h];
const spec = (r, a0 = 200, a1 = 250, w = 5, o = 0.75) =>
  `<path d="${arcPath(0, 0, r, a0, a1)}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}" filter="url(#pc-b1)"/>`;

/**
 * kind: canA | canB | red | yellow | blue | lantern. a = nose direction in degrees (0 = +x).
 * opts.shadow: rgba for the soft table shadow. opts.glow: colour shining up through the lantern's clear ring.
 */
export function piece(kind, x, y, a, opts = {}) {
  const sh = opts.shadow ?? "rgba(5,10,14,0.5)";
  const at = (h, inner, rot = true, hh = 1) => {
    const [lx, ly] = leanOf(x, y, h * hh);
    return `<g transform="translate(${f(lx)},${f(ly)})${rot ? ` rotate(${a})` : ""}">${inner}</g>`;
  };
  const shadow = (sil, dx = 9, dy = 13) =>
    `<g transform="translate(${dx},${dy}) rotate(${a})" filter="url(#pc-b12)" fill="${sh}">${sil}</g>` +
    `<g transform="rotate(${a})" filter="url(#pc-b3)" fill="${sh}" opacity="0.85">${sil}</g>`;
  let s = "";
  if (kind === "canA") {
    const sil = `<circle r="74"/><rect x="55" y="-11" width="92" height="22" rx="8"/><rect x="-130" y="-10" width="75" height="20" rx="9"/>`;
    s += shadow(sil);
    s += at(0, `<circle r="70" fill="#1b5240"/>`, false);
    // wall (hull between foot and rim)
    const [lx, ly] = leanOf(x, y, 1);
    s += `<line x1="0" y1="0" x2="${f(lx)}" y2="${f(ly)}" stroke="#2a7c5e" stroke-width="142" stroke-linecap="round"/>`;
    // handle: a loop seen from above is a bar
    s += at(0.55, `<rect x="-128" y="-9" width="70" height="18" rx="9" fill="#2a7c5e"/><rect x="-124" y="-6" width="62" height="5" rx="2.5" fill="#6cc79d" opacity=".7"/><rect x="-128" y="-9" width="14" height="18" rx="7" fill="#1f5d47" opacity=".6"/>`);
    // spout rising from low on the wall to the rose
    s += at(0.5, `<path d="M56,-17L128,-10L128,10L56,17Z" fill="#2f8866"/><path d="M58,-12L126,-7L126,-2.5L58,-5Z" fill="#7fd6ad" opacity=".75"/><path d="M58,9L126,5.5L126,9.5L58,16Z" fill="#17493a" opacity=".6"/>`);
    s += at(0.7, `<ellipse cx="137" cy="0" rx="14" ry="26" fill="#3c9b74"/><ellipse cx="141" cy="0" rx="10" ry="21.5" fill="#57b78d"/>` +
      [[-11, 0], [-4, -3], [3, 2], [10, -1], [-7, 4], [6, -4], [0, 0]].map(([dy, dx]) => `<circle cx="${142 + dx}" cy="${dy}" r="1.8" fill="#113a2d"/>`).join(""));
    s += at(1, `<circle r="71" fill="url(#pc-green)"/><circle r="62.5" fill="url(#pc-green-in)"/>` +
      `<circle r="66.8" fill="none" stroke="#bff0d8" stroke-width="1" opacity=".5"/>`, false);
    const [ix, iy] = leanOf(x, y, 0.35);
    s += `<g transform="translate(${f(ix)},${f(iy)})"><circle r="47" fill="#0a241c" opacity=".75"/><ellipse cx="-10" cy="-12" rx="22" ry="12" fill="#9fe8ff" opacity=".22" transform="rotate(-30)" filter="url(#pc-b3)"/></g>`;
    s += at(1, spec(66.8, 198, 252, 4.5, 0.85), false);
  } else if (kind === "canB") {
    const sil = `<circle r="86"/><rect x="70" y="-9" width="62" height="18" rx="8"/><rect x="-130" y="-10" width="60" height="20" rx="9"/>`;
    s += shadow(sil);
    s += at(0, `<circle r="68" fill="#6e3a1a"/>`, false);
    s += at(0.5, `<rect x="-128" y="-9" width="62" height="18" rx="9" fill="#b9682f"/><rect x="-124" y="-6" width="54" height="5" rx="2.5" fill="#f6c08a" opacity=".75"/>`);
    s += at(0.45, `<circle r="85" fill="url(#pc-copper)"/>`, false);
    s += at(0.6, `<path d="M70,4Q96,-30 126,-4" fill="none" stroke="#b9682f" stroke-width="16" stroke-linecap="round"/><path d="M72,0Q96,-31 124,-8" fill="none" stroke="#f9cfa0" stroke-width="4" stroke-linecap="round" opacity=".8"/><circle cx="127" cy="-3" r="6" fill="#3a1c0c"/>`);
    s += at(0.8, `<circle r="64" fill="#e39a5c" opacity=".55"/>`, false);
    s += at(1, `<circle r="53" fill="#eaa767"/><circle r="45.5" fill="url(#pc-copper-in)"/><circle r="49.5" fill="none" stroke="#ffe3c2" stroke-width="1" opacity=".6"/>`, false);
    const [ix, iy] = leanOf(x, y, 0.4);
    s += `<g transform="translate(${f(ix)},${f(iy)})"><circle r="33" fill="#241006" opacity=".7"/></g>`;
    s += at(0.45, spec(74, 200, 244, 9, 0.5), false);
    s += at(1, spec(49.5, 198, 250, 4, 0.85), false);
  } else if (kind === "red" || kind === "blue") {
    const red = kind === "red";
    const c = red
      ? { g: "pc-red", c: "pc-red-c", dark: "#7d1220", mid: "#d7343a", lite: "#ff9c90", hole: "#4b0a14" }
      : { g: "pc-blue", c: "pc-blue-c", dark: "#152f7a", mid: "#2f66cc", lite: "#a9d2ff", hole: "#0c1c4d" };
    const hh = red ? 0.9 : 1.25;
    s += shadow(`<circle r="79"/>`);
    // coloured light the translucent body throws on the glass
    s += `<circle cx="10" cy="14" r="62" fill="${c.mid}" opacity=".35" filter="url(#pc-b12)"/>`;
    s += at(0, `<circle r="67" fill="${c.dark}"/>`, false);
    s += at(0.12, `<path d="M62,-15L91,0L62,15Z" fill="${c.mid}"/><path d="M64,-11L86,-1L64,-3Z" fill="${c.lite}" opacity=".7"/>`, true, hh);
    if (red) {
      s += at(0.5, `<circle r="77" fill="url(#pc-red)"/><circle cx="20" cy="24" r="44" fill="url(#pc-red-c)"/>`, false, hh);
      s += at(0.5, `<circle r="50" fill="#3a0810" opacity=".28" filter="url(#pc-b6)"/>`, false, hh * 0.3);
    } else {
      s += at(0.3, `<circle r="77" fill="url(#pc-blue)"/><circle cx="18" cy="22" r="44" fill="url(#pc-blue-c)"/>`, false, hh);
      s += at(0.3, `<circle r="50" fill="#0a1640" opacity=".3" filter="url(#pc-b6)"/>`, false, hh * 0.3);
      s += at(0.65, `<circle r="50" fill="url(#pc-blue)" opacity=".9"/>`, false, hh);
    }
    s += at(red ? 0.5 : 0.3, spec(63, 198, 246, 9, 0.7) + `<ellipse cx="-30" cy="-36" rx="9" ry="5" fill="#fff" opacity=".8" transform="rotate(-40 -30 -36)" filter="url(#pc-b1)"/>`, false, hh);
    const nr = red ? 28 : 24;
    s += at(1, `<path d="M${nr - 4},-8L${nr + 9},0L${nr - 4},8Z" fill="${c.lite}"/>`, true, hh);
    s += at(1, `<circle r="${nr}" fill="${c.lite}"/><circle r="${nr - 2.5}" fill="${c.mid}"/><circle r="${nr - 8}" fill="${c.hole}"/>` + spec(nr - 1.5, 200, 255, 2.5, 0.9), false, hh);
  } else if (kind === "yellow") {
    const hex = (r, off = 30) => Array.from({ length: 6 }, (_, i) => pol(r, off + i * 60));
    const P6 = (r) => "M" + hex(r).map((p) => `${f(p[0])},${f(p[1])}`).join("L") + "Z";
    s += shadow(`<path d="${P6(90)}"/>`);
    s += `<circle cx="10" cy="14" r="62" fill="#f6c531" opacity=".4" filter="url(#pc-b12)"/>`;
    s += at(0, `<circle r="67" fill="#8a6408"/>`, false);
    // facets: brightness by which way each face looks relative to the room light (upper left)
    const v = hex(88), vi = hex(56);
    let fac = "";
    for (let i = 0; i < 6; i++) {
      const mid = 60 + i * 60 + a; // facet normal in screen space
      const k = (Math.cos(rad(mid - 225)) + 1) / 2;
      const col = `rgb(${Math.round(196 + 59 * k)},${Math.round(138 + 92 * k)},${Math.round(14 + 110 * k)})`;
      const p = [v[i], v[(i + 1) % 6], vi[(i + 1) % 6], vi[i]];
      fac += `<path d="M${p.map((q) => `${f(q[0])},${f(q[1])}`).join("L")}Z" fill="${col}" stroke="${col}" stroke-width="1"/>`;
    }
    s += at(0.5, fac);
    s += at(0.5, `<path d="${P6(88)}" fill="none" stroke="#fff3b0" stroke-width="1.5" opacity=".55"/>`);
    s += at(0.8, `<path d="${P6(57)}" fill="#f9d451"/><path d="${P6(57)}" fill="url(#pc-yel-c)"/>`);
    s += at(0.3, `<circle r="46" fill="#5e4203" opacity=".25" filter="url(#pc-b6)"/>`, false);
    s += at(1, `<path d="M26,-8L39,0L26,8Z" fill="#ffe680"/>`);
    s += at(1, `<circle r="31" fill="#ffe680"/><circle r="28" fill="#f2bd22"/><circle r="21" fill="#6e4d05"/>` + spec(29.5, 200, 255, 2.5, 0.9), false);
    s += at(0.5, `<ellipse cx="-44" cy="-44" rx="13" ry="5" fill="#fff" opacity=".7" transform="rotate(-45 -44 -44)" filter="url(#pc-b1)"/>`, false);
  } else if (kind === "lantern") {
    const glow = opts.glow ?? "#ffe6a6";
    const go = opts.glowOpacity ?? 0.55;
    s += `<g transform="translate(9,13)" filter="url(#pc-b12)"><circle r="104" fill="none" stroke="${sh}" stroke-width="16"/></g>`;
    s += `<circle r="62" fill="${sh}" filter="url(#pc-b6)" transform="translate(4,6)"/>`;
    // clear funnel ring catching the screen light (69..95 px)
    s += `<circle r="82" fill="none" stroke="${glow}" stroke-width="27" opacity="${go}" filter="url(#pc-b3)"/>`;
    s += `<circle r="82" fill="none" stroke="#fff" stroke-width="10" opacity="${go * 0.35}" filter="url(#pc-b6)"/>`;
    // the Board Base seen through the jar
    s += `<circle r="60" fill="url(#pc-base)"/><circle r="52" fill="none" stroke="#6d717c" stroke-width="1.2" opacity=".7"/><circle r="30" fill="none" stroke="#14161a" stroke-width="5" opacity=".6"/>`;
    for (let i = 0; i < 3; i++) { const [px, py] = pol(63, 90 + i * 120); s += `<circle cx="${f(px)}" cy="${f(py)}" r="4.5" fill="#dfe9ee" opacity=".55"/>`; }
    // glass: wall, shoulder, mouth
    s += at(0.45, `<circle r="102" fill="#eaf6ff" opacity=".10"/><circle r="100.5" fill="none" stroke="#f4fbff" stroke-width="3" opacity=".55"/><circle r="97" fill="none" stroke="#0d1a22" stroke-width="2" opacity=".28"/>`, false);
    s += at(0.8, `<circle r="80" fill="none" stroke="#f4fbff" stroke-width="2" opacity=".28"/>`, false);
    s += at(1, `<circle r="64" fill="none" stroke="#f4fbff" stroke-width="7" opacity=".5"/><circle r="60" fill="none" stroke="#0d1a22" stroke-width="1.5" opacity=".3"/><circle r="68" fill="none" stroke="#0d1a22" stroke-width="1.2" opacity=".25"/>`, false);
    s += at(0.45, spec(94, 196, 246, 9, 0.6) + `<path d="${arcPath(0, 0, 92, 20, 62)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28" filter="url(#pc-b1)"/>`, false);
    s += at(1, spec(64, 200, 250, 4, 0.9), false);
    // the lantern's nose pip (it has a small pointer on the shoulder)
    s += at(0.3, `<path d="M96,-10L111,0L96,10Z" fill="#f4fbff" opacity=".45"/>`);
  }
  return `<g transform="translate(${x},${y})">${s}</g>`;
}

/** Wrap an SVG scene into the self-contained HTML frame. */
export function html(title, bg, svgInner, extraCss = "") {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=1920">
<title>${title}</title>
<style>
${fontFace()}
html,body{margin:0;background:${bg};}
svg{display:block;width:1920px;height:1080px;}
text{font-family:'Fraunces','Bitstream Charter','TeX Gyre Bonum',Georgia,serif;font-weight:600;}
${extraCss}
</style></head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
${svgInner}
</svg>
</body></html>
`;
}

// ---------------------------------------------------------------- small shared drawings
/** Guest-list creature, drawn inside about +-26 px. pal = {a,b,c} or a single colour string for a silhouette. */
export function guest(kind, pal) {
  const sil = typeof pal === "string";
  const A = sil ? pal : pal.a, B = sil ? pal : pal.b, C = sil ? pal : pal.c;
  const e = (cx, cy, rx, ry, fill, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}/>`;
  switch (kind) {
    case "sprite":
      return e(-14, 4, 10, 5.5, A, 30) + e(14, 4, 10, 5.5, A, -30) + `<path d="M0,-4C14,2 12,20 0,25C-12,20 -14,2 0,-4Z" fill="${B}"/><circle cx="0" cy="-11" r="9.5" fill="${C}"/><path d="M0,-19C2,-26 8,-28 12,-26C10,-21 6,-19 0,-19Z" fill="${B}"/>`;
    case "bumble":
      return e(-12, -12, 10, 10, A) + e(12, -12, 10, 10, A) + e(0, 5, 18, 16, B) + (sil ? "" : `<path d="M-16,0Q0,7 16,0M-14,11Q0,18 14,11" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round"/>`);
    case "pixie":
      return `<g transform="rotate(-125)"><path d="${petal(27, 15, 0.9)}" fill="${A}"/></g><g transform="rotate(-55)"><path d="${petal(27, 15, 0.9)}" fill="${A}"/></g><path d="M0,-6L13,21Q0,27 -13,21Z" fill="${B}"/><circle cx="0" cy="-12" r="8.5" fill="${C}"/>`;
    case "snoozle":
      return `<path d="${scallop(0, 6, 15, 7, 0.42, rng(5), 0)}" fill="${B}"/><path d="M-10,-7L7,-10L15,-25Z" fill="${A}"/><circle cx="15" cy="-25" r="4" fill="${C}"/>`;
    case "moth":
      return e(-13, -5, 14, 11, A, 20) + e(13, -5, 14, 11, A, -20) + e(-9, 13, 9, 8, A, -15) + e(9, 13, 9, 8, A, 15) + e(0, 2, 3.8, 15, B) + `<path d="M-1,-12Q-6,-22 -11,-23M1,-12Q6,-22 11,-23" fill="none" stroke="${B}" stroke-width="2.2" stroke-linecap="round"/>`;
    case "hopper":
      return e(0, 11, 21, 13, B) + `<circle cx="-10" cy="0" r="6" fill="${B}"/><circle cx="10" cy="0" r="6" fill="${B}"/><path d="M-19,-7Q0,-27 19,-7Q0,-13 -19,-7Z" fill="${A}"/><path d="M0,-17Q2,-24 7,-25" fill="none" stroke="${A}" stroke-width="2.5" stroke-linecap="round"/>`;
    case "dragonlet":
      return `<path d="M-3,2L-13,-21L9,-7Z" fill="${A}"/><path d="M-16,15C-22,-4 -2,-3 0,6C2,15 20,12 14,-7" fill="none" stroke="${B}" stroke-width="9" stroke-linecap="round"/><circle cx="14" cy="-12" r="8.5" fill="${B}"/><path d="M-16,15L-25,13L-19,23Z" fill="${B}"/>`;
    case "mooncat":
      return `<path d="M12,16C28,16 28,-3 19,-4" fill="none" stroke="${B}" stroke-width="5" stroke-linecap="round"/><path d="M-14,-5L-12,-24L-1,-11ZM14,-5L12,-24L1,-11Z" fill="${B}"/><circle cx="0" cy="4" r="15.5" fill="${B}"/>`;
  }
  return "";
}
export const GUESTS = ["sprite", "bumble", "pixie", "snoozle", "moth", "hopper", "dragonlet", "mooncat"]; // first 3 welcomed, 4th arriving

/** Seeds in the dish, about +-18 px. c = {a,b,c}. */
export function seed(kind, c) {
  switch (kind) {
    case "tootlebell": return `<path d="M0,-17C12,-8 15,6 9,15C4,19 -4,19 -9,15C-15,6 -12,-8 0,-17Z" fill="${c.a}"/><path d="M-3,-9C-8,-2 -9,6 -6,12" fill="none" stroke="${c.c}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    case "puffpom": return [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [x, y] = pol(15, a, 0, -3); return `<path d="M0,6L${f(x)},${f(y)}" stroke="${c.c}" stroke-width="2" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="${c.c}"/>`; }).join("") + `<ellipse cx="0" cy="8" rx="5" ry="9" fill="${c.b}"/>`;
    case "glowcap": return `<circle r="15" fill="${c.a}"/><circle cx="-5" cy="-5" r="4" fill="${c.c}"/><circle cx="6" cy="-2" r="2.6" fill="${c.c}"/><circle cx="-1" cy="7" r="3" fill="${c.c}"/>`;
    case "snorefern": return `<path d="M-12,12C-14,-6 2,-16 12,-6C18,2 10,12 2,8C-3,5 0,-3 5,-1" fill="none" stroke="${c.a}" stroke-width="6.5" stroke-linecap="round"/>`;
  }
  return "";
}
