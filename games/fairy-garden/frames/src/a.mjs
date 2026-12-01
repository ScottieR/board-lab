// Frame A — "Paper Dusk": a cut-paper diorama. Flat coloured card, every layer casting a real shadow,
// raking warm light from the low sun on the left, vellum glows.
import { W, H, rng, f, pol, smooth, blob, scallop, petal, jagLeaf, fiddle, arcPath, BEDS, BED_R, PIECES, BOOK, PAD, TRAY, POND, piece, pieceDefs, guest, GUESTS, seed, html } from "./lib.mjs";

const C = {
  night: "#122426", shade: "#1d3a38", shade2: "#27504a", mid: "#3b6a55", sun: "#7b9152", sun2: "#93a760",
  soil: "#4a3540", soil2: "#402d37", stoneS: "#d8c9a8", stoneH: "#6f8783",
  leaf: "#9dbd68", leaf2: "#c4d887", leafD: "#5d8a55", fern: "#4fa08a", fern2: "#86cdb0",
  amber: "#f2b24c", amber2: "#e3873a", rust: "#b5562f", cream: "#f5ead2", cream2: "#e2d2b0",
  violet: "#9a78d6", violet2: "#c9b3f2", violetD: "#5e479f", water: "#a9e2df", waterD: "#3a7b83",
  coral: "#ee7f66", ink: "#2c2433", glow: "#ffe6a6", plum: "#4a2f40",
};

const R = rng(11);
const defs = `
<defs>
${pieceDefs()}
${[[1, 2, 2.5, 1.8, 0.42], [2, 5, 4, 3.5, 0.45], [3, 9, 7, 6, 0.48], [4, 15, 11, 10, 0.5]]
  .map(([n, dx, dy, sd, o]) => `<filter id="p${n}" x="-25%" y="-25%" width="160%" height="160%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="${sd}"/><feOffset dx="${dx}" dy="${dy}"/><feComponentTransfer><feFuncA type="linear" slope="${o}"/></feComponentTransfer><feFlood flood-color="#061016" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="${sd}" result="b"/><feOffset in="b" dx="${dx}" dy="${dy}" result="o"/><feFlood flood-color="#050d12" flood-opacity="${o}"/><feComposite in2="o" operator="in" result="sh"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="0.9" result="e"/>
  <feSpecularLighting in="e" surfaceScale="2.2" specularConstant="0.55" specularExponent="9" lighting-color="#ffe9c4" result="s"><feDistantLight azimuth="205" elevation="34"/></feSpecularLighting>
  <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/><feMergeNode in="s2"/></feMerge></filter>`).join("")}
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.1 -0.28"/></filter>
<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.2" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.42"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="soft8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<radialGradient id="sunwash" cx="0" cy="0.5" r="0.75"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#061014" stop-opacity="0"/><stop offset="1" stop-color="#061014" stop-opacity=".5"/></radialGradient>
<radialGradient id="gv" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#c7a8ff" stop-opacity=".75"/><stop offset=".5" stop-color="#9a78d6" stop-opacity=".3"/><stop offset="1" stop-color="#9a78d6" stop-opacity="0"/></radialGradient>
<radialGradient id="ga" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffe6a6" stop-opacity=".8"/><stop offset=".45" stop-color="#f2b24c" stop-opacity=".32"/><stop offset="1" stop-color="#f2b24c" stop-opacity="0"/></radialGradient>
</defs>`;

const P = (d, fill, lvl = 2, extra = "") => `<path d="${d}" fill="${fill}" filter="url(#p${lvl})" ${extra}/>`;
const G = (inner, tr, lvl) => `<g transform="${tr}"${lvl ? ` filter="url(#p${lvl})"` : ""}>${inner}</g>`;
const circ = (x, y, r, fill, lvl = 2, extra = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"${lvl ? ` filter="url(#p${lvl})"` : ""} ${extra}/>`;

// ------------------------------------------------------------ ground
function ground() {
  let s = `<rect width="${W}" height="${H}" fill="${C.shade}"/>`;
  // dapples in the shade: lighter paper showing through leaf-shaped holes
  const Rd = rng(5);
  for (let i = 0; i < 46; i++) {
    const x = 1010 + Rd() * 900, y = Rd() * H, a = Rd() * 360, l = 26 + Rd() * 44;
    s += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(a)})" opacity="${f(0.35 + Rd() * 0.5)}"><path d="${petal(l, l * 0.5, 0.7)}" fill="${C.shade2}"/></g>`;
  }
  // mid sheet then the sunlit sheet, wavy torn edges
  const edge = (x0, amp, seedN) => {
    const Re = rng(seedN); const pts = [[-40, -40]];
    for (let y = -40; y <= H + 40; y += 90) pts.push([x0 + Math.sin(y / 170 + seedN) * amp + (Re() - 0.5) * 36 + (y - 540) * 0.06, y]);
    pts.push([-40, H + 40]);
    return "M" + pts[0] + smooth(pts.slice(1, -1), false, 1).replace("M", "L") + `L-40,${H + 40}Z`;
  };
  s += P(edge(1060, 46, 2), C.mid, 3);
  s += P(edge(950, 58, 4), C.sun, 3);
  s += `<rect width="${W}" height="${H}" fill="url(#sunwash)" style="mix-blend-mode:soft-light"/>`;
  // lighter grass tufts on the sunny sheet
  const Rt = rng(9);
  for (let i = 0; i < 26; i++) {
    const x = 130 + Rt() * 760, y = 30 + Rt() * 1020;
    if (Object.values(BEDS).some((b) => Math.hypot(b.x - x, b.y - y) < 175)) continue;
    if (y > 880 && x > 380 || y < 200 && x > 600) continue;
    let t = "";
    for (let k = -1; k <= 1; k++) t += `<g transform="rotate(${-90 + k * 32 + (Rt() - 0.5) * 16})"><path d="${petal(20 + Rt() * 12, 8, 1)}" fill="${C.sun2}"/></g>`;
    s += G(t, `translate(${f(x)},${f(y)}) rotate(${f((Rt() - 0.5) * 60)})`, 1);
  }
  return s;
}

function stones() {
  let s = "";
  const pts = [[168, 540], [246, 520], [322, 548], [476, 546], [548, 520], [868, 514], [1046, 566], [1672, 548], [1752, 528]];
  const Rs = rng(21);
  pts.forEach(([x, y], i) => {
    const sun = x < 960;
    s += P(blob(x, y, 24 + Rs() * 8, 7, 0.14, Rs, 0.8), sun ? C.stoneS : C.stoneH, 2);
    s += `<path d="${blob(x - 4, y - 4, 10 + Rs() * 5, 6, 0.2, Rs, 0.7)}" fill="${sun ? "#e9dcbf" : "#86a09a"}" opacity=".7"/>`;
  });
  return s;
}

function pond() {
  const { x, y, r } = POND;
  let s = P(blob(x, y, r + 18, 10, 0.08, rng(31)), C.stoneH, 2);
  s += `<path d="${blob(x, y, r + 2, 10, 0.07, rng(33))}" fill="${C.waterD}"/>`;
  s += `<path d="${blob(x + 4, y + 5, r - 9, 9, 0.08, rng(34))}" fill="#2c6670"/>`;
  // the low sun in the water: the only clock on the table
  s += `<circle cx="${x - 24}" cy="${y - 4}" r="13" fill="${C.amber}" opacity=".95"/><circle cx="${x - 24}" cy="${y - 4}" r="24" fill="${C.glow}" opacity=".25" filter="url(#soft8)"/>`;
  s += `<path d="M${x - 4},${y + 14}h26M${x + 2},${y + 24}h14" stroke="${C.water}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  return s;
}

function foliage() {
  // layered canopy leaning in from the two right-hand corners, and a quiet sprig bottom-left
  let s = "";
  const fan = (cx, cy, n, a0, a1, len, cols, seedN) => {
    const Rf = rng(seedN); let o = "";
    for (let layer = 0; layer < cols.length; layer++) {
      const m = n - layer * 2;
      for (let i = 0; i < m; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5 + (Rf() - 0.5) * 0.5)) / m;
        const l = len * (1 - layer * 0.22) * (0.8 + Rf() * 0.35);
        const leaf = `<path d="${petal(l, l * 0.42, 0.75)}" fill="${cols[layer]}"/><path d="M${f(l * 0.12)},0L${f(l * 0.86)},0" stroke="#0c1d1f" stroke-width="2" opacity=".28"/>`;
        o += G(leaf, `translate(${cx},${cy}) rotate(${f(a)})`, 3 - Math.min(layer, 1));
      }
    }
    return o;
  };
  s += fan(1960, -30, 9, 95, 178, 330, ["#142c2c", "#1d403b", "#2b5a4c"], 3);
  s += fan(1965, 1110, 9, 182, 262, 310, ["#142c2c", "#1d403b", "#2b5a4c"], 7);
  s += fan(-36, 1112, 6, 276, 352, 210, ["#4f7245", "#6a8a4c"], 12);
  s += fan(-30, -30, 6, 6, 86, 190, ["#4f7245", "#6a8a4c"], 14);
  return s;
}

// ------------------------------------------------------------ beds and plants
function bed(b) {
  const Rb = rng(Math.round(b.x * 7 + b.y));
  let s = P(blob(b.x, b.y, BED_R + 4, 11, 0.035, Rb), C.soil, 2);
  s += `<path d="${blob(b.x + 5, b.y + 6, BED_R - 14, 10, 0.04, Rb)}" fill="${C.soil2}"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="${arcPath(b.x, b.y, 44 + i * 26, 200 + i * 37, 300 + i * 52)}" fill="none" stroke="#5a4048" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n + Rb() * 9;
    const [x, y] = pol(BED_R + 3 + Rb() * 5, a, b.x, b.y);
    s += P(blob(x, y, 13 + Rb() * 6, 6, 0.16, Rb, 0.82), b.sun ? (i % 3 ? C.stoneS : "#c2b28f") : i % 3 ? C.stoneH : "#5c746f", 1);
  }
  return s;
}

function emptyMark(b) {
  // a seed-shaped hollow waiting in the soil
  return `<g transform="translate(${b.x},${b.y})"><ellipse rx="22" ry="17" fill="#1d1319"/><ellipse cx="2" cy="3" rx="16" ry="11" fill="#2b1e25"/></g>`;
}

function tootlebell(b) {
  let s = "";
  for (let i = 0; i < 5; i++) s += G(`<path d="${petal(118, 58, 0.55)}" fill="${i % 2 ? C.leafD : C.leaf}"/><path d="M14,0L100,0" stroke="${C.leaf2}" stroke-width="3" opacity=".7" stroke-linecap="round"/>`, `translate(${b.x},${b.y}) rotate(${i * 72 + 20})`, 2);
  // the trumpet bell from above: six fused flaring lobes
  for (let i = 0; i < 6; i++) s += G(`<path d="${petal(80, 66, 0.15, 0.3)}" fill="${C.amber}"/>`, `translate(${b.x},${b.y}) rotate(${i * 60 + 8})`, 2);
  for (let i = 0; i < 6; i++) s += G(`<path d="${petal(52, 42, 0.2, 0.3)}" fill="${C.amber2}"/>`, `translate(${b.x},${b.y}) rotate(${i * 60 + 38})`, 1);
  s += circ(b.x, b.y, 30, C.rust, 1);
  // the cup: two empty drop places
  s += circ(b.x, b.y, 23, C.cream, 2);
  const drop = "M0,-11C6,-3 8,2 8,5A8,8 0 0 1 -8,5C-8,2 -6,-3 0,-11Z";
  s += `<g transform="translate(${b.x - 9},${b.y + 1}) scale(.82)"><path d="${drop}" fill="none" stroke="${C.rust}" stroke-width="2.6" stroke-dasharray="4 3.5"/></g><g transform="translate(${b.x + 9},${b.y + 1}) scale(.82)"><path d="${drop}" fill="none" stroke="${C.rust}" stroke-width="2.6" stroke-dasharray="4 3.5"/></g>`;
  return s;
}

function puffpom(b) {
  let s = "";
  for (let i = 0; i < 7; i++) s += G(`<path d="${jagLeaf(i % 2 ? 78 : 96, 40, 4)}" fill="${i % 2 ? C.leaf : C.leafD}"/><path d="M8,0L${i % 2 ? 66 : 82},0" stroke="${C.leaf2}" stroke-width="2.5" opacity=".65"/>`, `translate(${b.x},${b.y}) rotate(${i * 51.4 + 12})`, 2);
  // the closed bud, cream fluff just showing
  for (let i = 0; i < 5; i++) s += G(`<path d="${petal(27, 20, 0.6)}" fill="${C.leaf2}"/>`, `translate(${b.x},${b.y}) rotate(${i * 72 + 40})`, 1);
  s += P(scallop(b.x, b.y, 13, 7, 0.4, rng(2), 0), C.cream, 2);
  return s;
}

function snorefern(b) {
  let s = "";
  const fr = (a, len, open) => {
    let o = "";
    if (open) {
      for (let k = 1; k <= 6; k++) {
        const x = (len * k) / 7, l = 30 * Math.sin((k / 7) * Math.PI * 0.9) + 10;
        o += `<g transform="translate(${f(x)},0) rotate(-62)"><path d="${petal(l, 12, 0.8)}" fill="${C.fern}"/></g><g transform="translate(${f(x)},0) rotate(62)"><path d="${petal(l, 12, 0.8)}" fill="${C.fern}"/></g>`;
      }
      o += `<path d="M0,0L${len},0" stroke="${C.fern2}" stroke-width="5" stroke-linecap="round"/>`;
      o += `<path d="M${len - 6},0q14,-2 12,10q-3,8 -10,3" fill="none" stroke="${C.fern2}" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      o += `<path d="${fiddle(len, 1.5, 17)}" fill="none" stroke="${C.fern}" stroke-width="11" stroke-linecap="round"/><path d="${fiddle(len, 1.5, 17)}" fill="none" stroke="${C.fern2}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    }
    return G(o, `translate(${b.x},${b.y}) rotate(${a})`, 2);
  };
  s += fr(205, 96, true) + fr(322, 90, true);
  s += fr(80, 50, false) + fr(150, 44, false) + fr(262, 46, false) + fr(18, 42, false);
  s += circ(b.x, b.y, 15, "#35786a", 1);
  return s;
}

function glowcap(b) {
  let s = `<circle cx="${b.x}" cy="${b.y}" r="230" fill="url(#gv)" style="mix-blend-mode:screen"/>`;
  const cap = (x, y, r, rot, seedN) => {
    const Rc = rng(seedN);
    // three stacked discs of card: dark rim, cap, lit crown
    let o = `<g filter="url(#p3)"><path d="${scallop(0, 0, r, 14, 0.07, Rc, 0.03)}" fill="${C.violetD}"/></g>`;
    o += `<g filter="url(#p1)"><path d="${blob(0, 0, r * 0.88, 12, 0.02, Rc)}" fill="${C.violet}"/></g>`;
    o += `<g filter="url(#p1)"><path d="${blob(-r * 0.06, -r * 0.07, r * 0.56, 10, 0.03, Rc)}" fill="#b497ea"/></g>`;
    const spots = [[0.02, -0.66, 0.1], [-0.6, -0.26, 0.09], [0.62, -0.1, 0.1], [-0.42, 0.52, 0.09], [0.38, 0.56, 0.08], [-0.1, -0.08, 0.15], [0.26, -0.3, 0.07], [-0.3, 0.14, 0.06]];
    for (const [sx, sy, sr] of spots) o += `<circle cx="${f(sx * r)}" cy="${f(sy * r)}" r="${f(sr * r + 6)}" fill="${C.glow}" opacity=".55" filter="url(#soft8)"/><circle cx="${f(sx * r)}" cy="${f(sy * r)}" r="${f(sr * r)}" fill="#fbf4ff"/>`;
    return `<g transform="translate(${x},${y}) rotate(${rot})">${o}</g>`;
  };
  // moss collar
  s += P(scallop(b.x, b.y, 94, 13, 0.2, rng(4), 0.1), "#2f6657", 1);
  s += cap(b.x + 70, b.y - 58, 30, 20, 3) + cap(b.x - 78, b.y + 30, 24, -30, 6);
  s += cap(b.x - 4, b.y - 6, 70, 4, 8);
  // rustle: paired shake marks either side of the big cap
  for (const [a, r0] of [[206, 90], [222, 98], [190, 98], [326, 90], [342, 98], [310, 98]]) s += `<path d="${arcPath(b.x - 4, b.y - 6, r0, a - 5, a + 5)}" fill="none" stroke="#e6d8ff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>`;
  return s;
}

function snoozle(x, y) {
  // Nightlight Snoozle climbing out over the cap's near edge, eyes on the wobbling can
  let s = `<circle cx="${x}" cy="${y}" r="74" fill="url(#ga)" style="mix-blend-mode:screen"/>`;
  s += P(scallop(x, y + 4, 31, 9, 0.38, rng(5), 0), C.cream, 3);
  s += `<path d="${scallop(x - 3, y, 21, 8, 0.3, rng(6), 0)}" fill="#fffaf0" opacity=".9"/>`;
  // two little hooves holding the edge
  s += `<ellipse cx="${x - 15}" cy="${y + 33}" rx="7" ry="5" fill="${C.ink}"/><ellipse cx="${x + 13}" cy="${y + 34}" rx="7" ry="5" fill="${C.ink}"/>`;
  // face
  s += `<ellipse cx="${x - 2}" cy="${y + 8}" rx="19" ry="15" fill="#3a3148"/>`;
  s += `<circle cx="${x - 10}" cy="${y + 5}" r="5.6" fill="#fff"/><circle cx="${x + 5}" cy="${y + 5}" r="5.6" fill="#fff"/><circle cx="${x - 12.4}" cy="${y + 6.4}" r="3" fill="#18121f"/><circle cx="${x + 2.6}" cy="${y + 6.4}" r="3" fill="#18121f"/>`;
  s += `<path d="M${x - 5},${y + 15}q3,2.6 6,0" fill="none" stroke="#f5ead2" stroke-width="1.8" stroke-linecap="round"/>`;
  s += `<circle cx="${x - 17}" cy="${y + 13}" r="3.2" fill="${C.coral}" opacity=".8"/><circle cx="${x + 12}" cy="${y + 13}" r="3.2" fill="${C.coral}" opacity=".8"/>`;
  // nightcap with its lit tip
  s += P(`M${x - 22},${y - 16}Q${x - 2},${y - 34} ${x + 20},${y - 18}Q${x + 44},${y - 30} ${x + 46},${y - 6}Q${x + 30},${y - 20} ${x + 14},${y - 8}Q${x - 2},${y - 14} ${x - 22},${y - 16}Z`, C.violetD, 2);
  s += `<circle cx="${x + 46}" cy="${y - 3}" r="16" fill="${C.glow}" opacity=".7" filter="url(#soft8)"/><circle cx="${x + 46}" cy="${y - 3}" r="6.5" fill="#fff6d6"/>`;
  return s;
}

// ------------------------------------------------------------ marks: dots, halos, water, hush
function thirst(b, centre, n, filled) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = centre + (i - (n - 1) / 2) * 17;
    const [x, y] = pol(BED_R + 44, a, b.x, b.y);
    if (i < filled) {
      s += circ(x, y, 15, C.water, 2) + `<circle cx="${f(x - 4.5)}" cy="${f(y - 5)}" r="4.5" fill="#fff" opacity=".85"/>`;
    } else {
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="#0c1a1c" opacity=".38"/><circle cx="${f(x)}" cy="${f(y)}" r="13.5" fill="none" stroke="${C.cream}" stroke-width="3" opacity=".9"/>`;
    }
  }
  return s;
}

function halos() {
  let s = "";
  const ring = (p, r, col, w = 4, o = 0.9, dash = "") => `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
  const { canA, canB, red, yellow, blue, lantern } = PIECES;
  // bottles: a pool of their own potion on the screen
  for (const [p, col] of [[red, "#f0584f"], [yellow, "#f6c531"], [blue, "#5b9bf0"]]) {
    s += `<circle cx="${p.x}" cy="${p.y}" r="112" fill="${col}" opacity=".3" filter="url(#soft)"/>` + ring(p, 98, col, 5, 0.95);
  }
  // can B resting: calm cream ring with a nose notch
  s += ring(canB, 104, C.cream, 4, 0.8);
  // lantern waiting: warm pool and petal ring
  s += `<circle cx="${lantern.x}" cy="${lantern.y}" r="190" fill="url(#ga)" style="mix-blend-mode:screen"/>`;
  for (let i = 0; i < 12; i++) s += `<g transform="translate(${lantern.x},${lantern.y}) rotate(${i * 30 + 15})"><g transform="translate(112,0)"><path d="${petal(24, 15, 0.7)}" fill="${C.glow}" opacity=".92"/></g></g>`;
  // can A pouring: travelled arc with a bead per 45 degrees, counted from where the turn began (-90)
  s += `<path d="${arcPath(canA.x, canA.y, 98, -90, canA.a)}" fill="none" stroke="${C.water}" stroke-width="7" stroke-linecap="round" opacity=".95"/>`;
  for (const a of [-90, -45, 0]) { const [x, y] = pol(98, a, canA.x, canA.y); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${a === -90 ? 6 : 10}" fill="${a === -90 ? C.water : "#fff"}" stroke="${C.water}" stroke-width="3"/>`; }
  // ...and its wobble ring: the one thing still moving in the Hush
  const pts = []; for (let i = 0; i < 48; i++) pts.push(pol(128 + (i % 2 ? 6 : -6), i * 7.5, canA.x, canA.y));
  s += `<path d="${smooth(pts, true, 1)}" fill="none" stroke="${C.coral}" stroke-width="5" opacity=".95" stroke-linejoin="round"/>`;
  return s;
}

function hush() {
  const { lantern } = PIECES;
  let s = "";
  [[300, 0.75, 4.5], [450, 0.5, 4], [620, 0.3, 3.5]].forEach(([r, o, w]) => (s += `<circle cx="${lantern.x}" cy="${lantern.y}" r="${r}" fill="none" stroke="${C.glow}" stroke-width="${w}" opacity="${o}" stroke-dasharray="1 15" stroke-linecap="round"/>`));
  return s;
}

function water() {
  const { canA } = PIECES; const b = BEDS.S2;
  const [sx, sy] = pol(137, canA.a, canA.x, canA.y);
  const ex = b.x + 16, ey = b.y + 20, cx = 874, cy = 640;
  let s = `<path d="M${f(sx)},${f(sy)}Q${cx},${cy} ${ex},${ey}" fill="none" stroke="${C.water}" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="M${f(sx)},${f(sy)}Q${cx},${cy} ${ex},${ey}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7" stroke-dasharray="30 26"/>`;
  // the third drop in flight
  const t = 0.62, dx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex, dy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
  s += G(`<path d="M0,-21C10,-7 14,2 14,8A14,14 0 0 1 -14,8C-14,2 -10,-7 0,-21Z" fill="${C.water}"/><ellipse cx="-5" cy="6" rx="3.5" ry="6" fill="#fff" opacity=".85"/>`, `translate(${f(dx)},${f(dy)}) rotate(-38)`, 3);
  s += `<circle cx="${ex}" cy="${ey}" r="26" fill="none" stroke="${C.water}" stroke-width="3" opacity=".6"/><circle cx="${ex}" cy="${ey}" r="40" fill="none" stroke="${C.water}" stroke-width="2" opacity=".3"/>`;
  return s;
}

// ------------------------------------------------------------ edge furniture (drawn once, repeated rotated 180)
function edge() {
  const { x, y, w, h } = BOOK;
  let s = "";
  // cover, page stack, pages
  s += `<rect x="${x - 12}" y="${y - 10}" width="${w + 24}" height="${h + 20}" rx="12" fill="${C.plum}" filter="url(#p3)"/>`;
  s += `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="7" fill="${C.cream2}"/>`;
  s += `<path d="M${x},${y + 4}q0,-4 4,-4h${w / 2 - 8}q4,0 4,6v${h - 4}h${-w / 2}Z" fill="${C.cream}" filter="url(#p1)"/>`;
  s += `<path d="M${x + w},${y + 4}q0,-4 -4,-4h${-(w / 2 - 8)}q-4,0 -4,6v${h - 4}h${w / 2}Z" fill="${C.cream}" filter="url(#p1)"/>`;
  s += `<rect x="${x + w / 2 - 9}" y="${y}" width="18" height="${h}" fill="#bfa987" opacity=".5" filter="url(#soft8)"/>`;
  // ribbon
  s += P(`M${x + w / 2 - 7},${y - 12}h14v${h + 34}l-7,-9l-7,9Z`, C.coral, 2);
  s += `<text x="${x + 30}" y="${y + 38}" font-size="27" fill="${C.ink}" letter-spacing=".3">Tonight’s guests</text>`;
  // moonrise meter on the right page: fills as guests are welcomed (3 of 6)
  const mx = x + w - 44, my = y + 27;
  s += `<circle cx="${mx}" cy="${my}" r="15" fill="#d9c8a4"/><path d="M${mx},${my - 15}a15,15 0 0 1 0,30a5,15 0 0 0 0,-30Z" fill="${C.amber}"/>`;
  for (let i = 0; i < 6; i++) s += `<circle cx="${x + w / 2 + 34 + i * 22}" cy="${my}" r="${i < 3 ? 6 : 5}" fill="${i < 3 ? C.amber : "none"}" stroke="${i < 3 ? "none" : "#bfa987"}" stroke-width="2.5"/>`;
  const pals = [{ a: C.leaf2, b: C.leafD, c: C.amber }, { a: "#fbf3df", b: C.amber, c: "#6a3f2a" }, { a: C.violet2, b: C.coral, c: "#ffd9b8" }, { a: C.violetD, b: "#fffaf0", c: C.amber }];
  GUESTS.forEach((g, i) => {
    const left = i < 4; const k = i % 4;
    const gx = (left ? x + 52 : x + w / 2 + 52) + k * 72, gy = y + 90;
    if (i < 3) s += G(guest(g, pals[i]), `translate(${gx},${gy}) scale(.95)`, 1);
    else if (i === 3) {
      s += `<circle cx="${gx}" cy="${gy}" r="34" fill="${C.amber}" opacity=".5" filter="url(#soft8)"/><circle cx="${gx}" cy="${gy}" r="30" fill="none" stroke="${C.amber2}" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round"/>`;
      s += G(guest(g, "#b9a37c"), `translate(${gx},${gy}) scale(.95)`);
    } else s += `<g transform="translate(${gx},${gy}) scale(.95)" opacity=".95">${guest(g, "#d6c5a0")}</g>`;
  });
  // lantern landing pad: a lily leaf with a jar-sized ring
  s += G(`<path d="M0,0L${PAD.r},-26A${PAD.r},${PAD.r} 0 1 0 ${PAD.r},26Z" fill="#35604d"/>`, `translate(${PAD.x},${PAD.y}) rotate(-90)`, 2);
  for (let i = 0; i < 7; i++) s += `<path d="M${PAD.x},${PAD.y}L${pol(PAD.r - 12, 130 + i * 47, PAD.x, PAD.y).map(f).join(",")}" stroke="#2a4f41" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  s += `<circle cx="${PAD.x}" cy="${PAD.y}" r="70" fill="none" stroke="${C.glow}" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round" opacity=".9"/>`;
  // the jar pictured on the pad
  s += `<g transform="translate(${PAD.x},${PAD.y})" fill="none" stroke="${C.glow}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".9"><path d="M-17,-18h34M-13,-18v7q-14,6 -14,20v12q0,7 7,7h40q7,0 7,-7v-12q0,-14 -14,-20v-7"/><circle cx="0" cy="9" r="5" fill="${C.glow}" stroke="none"/></g>`;
  return s;
}

function tray() {
  // seed dish on a short edge
  const { x, y } = TRAY;
  let s = `<rect x="${x - 44}" y="${y - 158}" width="88" height="316" rx="44" fill="#56403a" filter="url(#p3)"/><rect x="${x - 34}" y="${y - 148}" width="68" height="296" rx="34" fill="#3d2c2c"/>`;
  const cs = { tootlebell: { a: C.amber, c: "#fff0c8" }, puffpom: { b: "#b98a5a", c: C.cream }, glowcap: { a: C.violet, c: "#f3eaff" }, snorefern: { a: C.fern2 } };
  ["tootlebell", "puffpom", "glowcap", "snorefern"].forEach((k, i) => (s += G(seed(k, cs[k]), `translate(${x},${y - 105 + i * 70}) rotate(90) scale(1.15)`, 2)));
  return s;
}

export function build() {
  let s = defs;
  s += ground() + stones() + pond();
  s += Object.values(BEDS).map(bed).join("");
  s += emptyMark(BEDS.S3) + emptyMark(BEDS.H3);
  s += hush();
  s += tootlebell(BEDS.S1) + puffpom(BEDS.S2) + snorefern(BEDS.H2) + glowcap(BEDS.H1);
  s += foliage();
  s += thirst(BEDS.S2, -52, 4, 2) + thirst(BEDS.H2, 180, 3, 1);
  s += halos() + water();
  s += `<g transform="translate(${BEDS.H1.x - 2},${BEDS.H1.y + 44}) scale(1.4)">${snoozle(0, 0)}</g>`;
  const e = edge(), t = tray();
  s += e + t + `<g transform="rotate(180 960 540)">${e}${t}</g>`;
  // paper grain + fibres over the whole screen image, then a soft vignette
  s += `<rect width="${W}" height="${H}" filter="url(#grain)" style="mix-blend-mode:multiply" opacity=".55"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#fibre)" style="mix-blend-mode:soft-light" opacity=".5"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  // the real pieces sit on top of the glass
  const sh = "rgba(4,10,14,0.55)";
  for (const p of Object.values(PIECES)) s += piece(p.kind, p.x, p.y, p.a, { shadow: sh, glow: C.glow, glowOpacity: 0.6 });
  return html("Fairy Garden — frame A · Paper Dusk", C.night, s);
}
