// Frame B — "Gouache Afternoon": a sunlit storybook plate. Opaque paint on toothy paper, wobbly brushed
// edges, long cobalt shadows thrown by a low sun on the left, light shown as lemon dabs.
import { W, H, rng, f, pol, smooth, blob, scallop, petal, jagLeaf, fiddle, arcPath, BEDS, BED_R, PIECES, BOOK, PAD, TRAY, POND, piece, pieceDefs, guest, GUESTS, seed, html } from "./lib.mjs";

const C = {
  paper: "#d3d89e", lawn2: "#c2ce88", lawn3: "#e0dfa8", lawnD: "#9fb56f", shade: "#3f5f86",
  soil: "#a2674b", soil2: "#84503b", soilL: "#bf8463", stone: "#f1e8d2", stone2: "#d9cdb8",
  leaf: "#5f9a68", leafD: "#3f7a5c", leafL: "#b4cd72", fern: "#3f8f84", fernL: "#8fd0b4",
  ochre: "#f2ab3c", orange: "#ea8436", coral: "#e5634a", cream: "#fbf2dc", cream2: "#eadcbc",
  lilac: "#a78ae0", lilacL: "#d4c3f5", lilacD: "#6d55b4", cobalt: "#3f58a8", water: "#58add0", waterL: "#bfe6ee",
  ink: "#3a3350", lemon: "#fff3a8", brick: "#c4573f",
};

const defs = `
<defs>
${pieceDefs()}
${[[0, 0, 0, 0], [1, 9, 5, 0.3], [2, 24, 13, 0.3], [3, 40, 21, 0.26]]
  .map(([n, dx, dy, o]) => `<filter id="g${n}" x="-30%" y="-30%" width="170%" height="170%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="${4 + n}" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G" result="d1"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="1" seed="9" result="t2"/>
  <feDisplacementMap in="d1" in2="t2" scale="2.6" xChannelSelector="G" yChannelSelector="R" result="d"/>
  ${n ? `<feOffset in="d" dx="${dx}" dy="${dy}" result="o"/><feGaussianBlur in="o" stdDeviation="1.4" result="ob"/><feFlood flood-color="#3a418f" flood-opacity="${o}"/><feComposite in2="ob" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="d"/></feMerge>` : ""}
  </filter>`).join("")}
<filter id="tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 1.3 -0.42"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.9  0 0 0 1.5 -0.62"/></filter>
<filter id="brush2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.008" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 1.2 -0.6"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="soft8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<radialGradient id="sunwash" cx="0" cy="0.45" r="0.8"><stop offset="0" stop-color="#fff0a6" stop-opacity=".85"/><stop offset=".6" stop-color="#fff0a6" stop-opacity=".2"/><stop offset="1" stop-color="#fff0a6" stop-opacity="0"/></radialGradient>
<radialGradient id="gl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".5" stop-color="#fff3a8" stop-opacity=".45"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></radialGradient>
<radialGradient id="gv" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f1e6ff" stop-opacity=".95"/><stop offset=".5" stop-color="#c9b0ff" stop-opacity=".5"/><stop offset="1" stop-color="#c9b0ff" stop-opacity="0"/></radialGradient>
</defs>`;

const G = (inner, lvl = 0, tr = "") => `<g filter="url(#g${lvl})"${tr ? ` transform="${tr}"` : ""}>${inner}</g>`;
const T = (inner, tr) => `<g transform="${tr}">${inner}</g>`;
const pth = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
/** A dry-brush stroke: a soft-ended line. */
const stroke = (d, col, w, o = 1, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${extra}/>`;

function ground() {
  let s = `<rect width="${W}" height="${H}" fill="${C.paper}"/>`;
  const R = rng(7);
  let w = "";
  for (let i = 0; i < 26; i++) {
    const x = R() * W, y = R() * H, r = 120 + R() * 190;
    w += `<path d="${blob(x, y, r, 8, 0.25, R, 0.55 + R() * 0.3)}" fill="${[C.lawn2, C.lawn3, C.lawnD, C.lawn2][i % 4]}" opacity="${f(0.28 + R() * 0.3)}"/>`;
  }
  s += G(w);
  s += `<rect width="${W}" height="${H}" fill="url(#sunwash)"/>`;
  // grass ticks and clover dabs
  let g = "";
  const R2 = rng(19);
  for (let i = 0; i < 150; i++) {
    const x = R2() * W, y = R2() * H;
    if (Object.values(BEDS).some((b) => Math.hypot(b.x - x, b.y - y) < 165)) continue;
    const a = -100 + R2() * 40, l = 9 + R2() * 11;
    const [x2, y2] = pol(l, a, x, y);
    g += stroke(`M${f(x)},${f(y)}Q${f(x + 3)},${f((y + y2) / 2)} ${f(x2)},${f(y2)}`, R2() > 0.5 ? C.lawnD : "#86a862", 3.2, 0.75);
    if (i % 7 === 0) g += `<circle cx="${f(x + 14)}" cy="${f(y + 6)}" r="${f(3 + R2() * 2)}" fill="${i % 14 ? C.cream : "#f6c9c0"}" opacity=".95"/>`;
  }
  s += G(g);
  return s;
}

function shade() {
  // the old tree's shadow over the right half: one cobalt wash with sun flecks left unpainted
  const R = rng(3);
  const pts = [];
  for (let y = -60; y <= H + 60; y += 80) pts.push([1040 + Math.sin(y / 130) * 44 + (R() - 0.5) * 50 - Math.abs(y - 540) * 0.1, y]);
  let d = "M" + f(pts[0][0]) + "," + pts[0][1] + smooth(pts, false, 1).replace(/^M[^C]*/, "") + `L${W + 60},${H + 60}L${W + 60},-60Z`;
  const Rf = rng(15);
  for (let i = 0; i < 34; i++) {
    const x = 1080 + Rf() * 800, y = 30 + Rf() * 1020, r = 14 + Rf() * 26;
    if (Math.hypot(x - 1220, y - 560) < 260) continue; // keep the focal bloom in deep shade
    d += blob(x, y, r, 6, 0.3, Rf, 0.6);
  }
  return `<g style="mix-blend-mode:multiply">${G(`<path d="${d}" fill="#4868a6" fill-rule="evenodd" opacity=".5"/>`)}</g>` +
    `<g style="mix-blend-mode:multiply">${G(`<path d="${d}" fill="#3f8a72" fill-rule="evenodd" opacity=".3" transform="translate(26,10)"/>`)}</g>`;
}

function stones() {
  const pts = [[168, 540], [246, 520], [322, 548], [476, 546], [548, 520], [868, 514], [1046, 566], [1672, 548], [1752, 528]];
  const R = rng(21);
  let s = "";
  for (const [x, y] of pts) {
    const r = 24 + R() * 8;
    s += pth(blob(x, y, r, 7, 0.14, R, 0.8), C.stone) + pth(blob(x + 5, y + 6, r * 0.62, 6, 0.2, R, 0.7), C.stone2, 'opacity=".8"') + stroke(`M${x - r * 0.5},${y - r * 0.35}q${r * 0.4},-${r * 0.25} ${r * 0.8},-2`, "#fffaf0", 4, 0.9);
  }
  return G(s, 1);
}

function pond() {
  const { x, y, r } = POND;
  let s = pth(blob(x, y, r + 18, 10, 0.08, rng(31)), C.stone) + pth(blob(x + 3, y + 3, r + 2, 12, 0.03, rng(33)), C.water);
  s += pth(blob(x + 6, y + 8, r - 14, 12, 0.04, rng(34)), "#4a9cc4", 'opacity=".7"');
  s += `<circle cx="${x - 24}" cy="${y - 6}" r="13" fill="${C.lemon}"/>` + stroke(`M${x - 46},${y + 14}h44M${x - 34},${y + 25}h26`, "#fffbe0", 3.5, 0.85);
  s += stroke(arcPath(x, y, r - 6, 300, 350), C.waterL, 4, 0.9);
  return G(s, 1);
}

function foliage() {
  const fan = (cx, cy, n, a0, a1, len, cols, seedN) => {
    const R = rng(seedN); let o = "";
    for (let layer = 0; layer < cols.length; layer++) {
      const m = n - layer * 2;
      for (let i = 0; i < m; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5 + (R() - 0.5) * 0.5)) / m;
        const l = len * (1 - layer * 0.22) * (0.8 + R() * 0.35);
        o += T(pth(petal(l, l * 0.42, 0.75), cols[layer][0]) + stroke(`M${f(l * 0.2)},${f(-l * 0.07)}Q${f(l * 0.55)},${f(-l * 0.16)} ${f(l * 0.86)},${f(-l * 0.03)}`, cols[layer][1], l * 0.07, 0.8) + stroke(`M${f(l * 0.1)},0L${f(l * 0.9)},0`, "#24493f", 2.5, 0.45), `translate(${cx},${cy}) rotate(${f(a)})`);
      }
    }
    return o;
  };
  const dark = [["#2f5d55", "#3f7566"], ["#3f7a62", "#5a9a78"], ["#5a9a70", "#86bf88"]];
  const lite = [["#6aa064", "#8fbf74"], ["#93bf68", "#c6dc86"]];
  return G(fan(1960, -30, 9, 95, 178, 330, dark, 3), 3) + G(fan(1965, 1110, 9, 182, 262, 310, dark, 7), 3) + G(fan(-36, 1112, 6, 276, 352, 210, lite, 12), 2) + G(fan(-30, -30, 6, 6, 86, 190, lite, 14), 2);
}

function bed(b) {
  const R = rng(Math.round(b.x * 7 + b.y));
  let s = pth(blob(b.x, b.y, BED_R + 4, 11, 0.035, R), C.soil) + pth(blob(b.x + 8, b.y + 9, BED_R - 16, 10, 0.05, R), C.soil2, 'opacity=".85"');
  for (let i = 0; i < 4; i++) s += stroke(arcPath(b.x, b.y, 36 + i * 22, 195 + i * 31, 265 + i * 43), C.soilL, 6, 0.7);
  for (let i = 0; i < 9; i++) { const [x, y] = pol(30 + R() * 70, R() * 360, b.x, b.y); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + R() * 2.5)}" fill="${R() > 0.5 ? C.soilL : "#6b3d2e"}"/>`; }
  let st = "";
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n + R() * 9;
    const [x, y] = pol(BED_R + 3 + R() * 5, a, b.x, b.y);
    const r = 13 + R() * 6;
    st += pth(blob(x, y, r, 6, 0.16, R, 0.82), i % 3 ? C.stone : C.stone2) + stroke(`M${f(x - r * 0.4)},${f(y - r * 0.3)}q${f(r * 0.4)},${f(-r * 0.3)} ${f(r * 0.8)},0`, "#fffaf0", 3, 0.9);
  }
  return G(s, 0) + G(st, 1);
}

const emptyMark = (b) => G(`<ellipse cx="${b.x}" cy="${b.y}" rx="22" ry="16" fill="#5f3526"/>` + stroke(`M${b.x - 14},${b.y - 8}q14,-9 28,0`, C.soilL, 4, 0.8));

function tootlebell(b) {
  let lv = "";
  for (let i = 0; i < 5; i++) lv += T(pth(petal(118, 58, 0.55), i % 2 ? C.leafD : C.leaf) + stroke("M16,-6Q60,-22 100,-3", C.leafL, 9, 0.7) + stroke("M14,0L104,0", "#2f6148", 2.5, 0.6), `rotate(${i * 72 + 20})`);
  let fl = "";
  for (let i = 0; i < 6; i++) fl += T(pth(petal(82, 68, 0.15, 0.3), C.ochre) + stroke("M26,-12Q52,-24 70,-8", "#ffd27a", 10, 0.75) + stroke("M12,6Q40,18 66,10", C.orange, 7, 0.5), `rotate(${i * 60 + 8})`);
  let inr = "";
  for (let i = 0; i < 6; i++) inr += T(pth(petal(50, 40, 0.2, 0.3), C.orange) + stroke("M16,-5Q30,-11 42,-3", "#f6a65a", 5, 0.8), `rotate(${i * 60 + 38})`);
  inr += `<circle r="30" fill="${C.brick}"/><circle r="23" fill="${C.cream}"/>`;
  const drop = "M0,-11C6,-3 8,2 8,5A8,8 0 0 1 -8,5C-8,2 -6,-3 0,-11Z";
  inr += `<g transform="translate(-9,1) scale(.82)"><path d="${drop}" fill="none" stroke="${C.brick}" stroke-width="2.6" stroke-dasharray="4 3.5"/></g><g transform="translate(9,1) scale(.82)"><path d="${drop}" fill="none" stroke="${C.brick}" stroke-width="2.6" stroke-dasharray="4 3.5"/></g>`;
  const tr = `translate(${b.x},${b.y})`;
  return G(lv, 2, tr) + G(fl, 3, tr) + G(inr, 1, tr);
}

function puffpom(b) {
  let lv = "";
  for (let i = 0; i < 7; i++) { const L = i % 2 ? 78 : 96; lv += T(pth(jagLeaf(L, 40, 4), i % 2 ? C.leaf : C.leafD) + stroke(`M10,-3Q${L * 0.5},-9 ${L * 0.85},-2`, C.leafL, 5, 0.75), `rotate(${i * 51.4 + 12})`); }
  let bud = "";
  for (let i = 0; i < 5; i++) bud += T(pth(petal(27, 20, 0.6), C.leafL), `rotate(${i * 72 + 40})`);
  bud += pth(scallop(0, 0, 13, 7, 0.4, rng(2), 0), C.cream);
  const tr = `translate(${b.x},${b.y})`;
  return G(lv, 2, tr) + G(bud, 1, tr);
}

function snorefern(b) {
  const fr = (a, len, open) => {
    let o = "";
    if (open) {
      for (let k = 1; k <= 6; k++) {
        const x = (len * k) / 7, l = 30 * Math.sin((k / 7) * Math.PI * 0.9) + 10;
        o += T(pth(petal(l, 13, 0.8), C.fern), `translate(${f(x)},0) rotate(-62)`) + T(pth(petal(l, 13, 0.8), k % 2 ? C.fern : "#55a593"), `translate(${f(x)},0) rotate(62)`);
      }
      o += stroke(`M0,0L${len},0`, C.fernL, 5) + stroke(`M${len - 6},0q14,-2 12,10q-3,8 -10,3`, C.fernL, 5);
    } else o += stroke(fiddle(len, 1.5, 17), C.fern, 11) + stroke(fiddle(len, 1.5, 17), C.fernL, 3.5, 0.85);
    return T(o, `rotate(${a})`);
  };
  const tr = `translate(${b.x},${b.y})`;
  return G(fr(205, 96, true) + fr(322, 90, true), 2, tr) + G(fr(80, 50, false) + fr(150, 44, false) + fr(262, 46, false) + fr(18, 42, false) + `<circle r="15" fill="#2f7068"/>`, 1, tr);
}

function rays(x, y, r0, r1, n, col, w = 6, o = 0.9, off = 0) {
  let s = "";
  for (let i = 0; i < n; i++) { const a = off + (i * 360) / n; const [x0, y0] = pol(r0, a, x, y), [x1, y1] = pol(r1 - (i % 2) * (r1 - r0) * 0.35, a, x, y); s += stroke(`M${f(x0)},${f(y0)}L${f(x1)},${f(y1)}`, col, w, o); }
  return s;
}

function glowcap(b) {
  let s = `<circle cx="${b.x}" cy="${b.y}" r="210" fill="url(#gv)" style="mix-blend-mode:screen" opacity=".9"/>`;
  s += G(rays(b.x, b.y, 150, 182, 22, C.lilacL, 6, 0.85, 4));
  const cap = (x, y, r, seedN) => {
    const R = rng(seedN);
    let o = pth(scallop(0, 0, r, 14, 0.07, R, 0.03), C.lilacD) + pth(blob(0, 0, r * 0.88, 12, 0.02, R), C.lilac) + pth(blob(-r * 0.1, -r * 0.12, r * 0.56, 10, 0.04, R), "#bca4ee");
    o += stroke(arcPath(0, 0, r * 0.7, 190, 262), C.lilacL, r * 0.09, 0.8);
    const spots = [[0.02, -0.66, 0.1], [-0.6, -0.26, 0.09], [0.62, -0.1, 0.1], [-0.42, 0.52, 0.09], [0.38, 0.56, 0.08], [-0.1, -0.08, 0.15], [0.26, -0.3, 0.07], [-0.3, 0.14, 0.06]];
    for (const [sx, sy, sr] of spots) o += `<circle cx="${f(sx * r)}" cy="${f(sy * r)}" r="${f(sr * r)}" fill="#fffbe6"/>`;
    return T(o, `translate(${x},${y})`);
  };
  s += G(pth(scallop(b.x, b.y, 94, 13, 0.2, rng(4), 0.1), "#4f8f6f") + pth(scallop(b.x - 6, b.y - 8, 74, 11, 0.2, rng(6), 0.1), "#6aa67c", 'opacity=".7"'), 1);
  s += G(cap(b.x + 70, b.y - 58, 30, 3) + cap(b.x - 78, b.y + 30, 24, 6), 2) + G(cap(b.x - 4, b.y - 6, 70, 8), 3);
  let m = "";
  for (const [a, r0] of [[206, 90], [222, 98], [190, 98], [326, 90], [342, 98], [310, 98]]) m += stroke(arcPath(b.x - 4, b.y - 6, r0, a - 5, a + 5), "#fffbe6", 5, 0.95);
  return s + G(m);
}

function snoozle() {
  let s = `<circle r="70" fill="url(#gl)" style="mix-blend-mode:screen"/>`;
  let body = pth(scallop(0, 4, 31, 9, 0.38, rng(5), 0), C.cream) + pth(scallop(-5, -1, 20, 8, 0.3, rng(6), 0), "#ffffff", 'opacity=".9"') + pth(scallop(8, 14, 16, 7, 0.3, rng(7), 0), C.cream2, 'opacity=".55"');
  body += `<ellipse cx="-15" cy="33" rx="7" ry="5" fill="${C.ink}"/><ellipse cx="13" cy="34" rx="7" ry="5" fill="${C.ink}"/>`;
  body += `<ellipse cx="-2" cy="8" rx="19" ry="15" fill="#4a416a"/>`;
  s += G(body, 2);
  s += `<circle cx="-10" cy="5" r="5.6" fill="#fff"/><circle cx="5" cy="5" r="5.6" fill="#fff"/><circle cx="-12.4" cy="6.4" r="3" fill="#1d1730"/><circle cx="2.6" cy="6.4" r="3" fill="#1d1730"/>`;
  s += `<path d="M-5,15q3,2.6 6,0" fill="none" stroke="${C.cream}" stroke-width="1.8" stroke-linecap="round"/><circle cx="-17" cy="13" r="3.2" fill="${C.coral}" opacity=".85"/><circle cx="12" cy="13" r="3.2" fill="${C.coral}" opacity=".85"/>`;
  s += G(pth("M-22,-16Q-2,-34 20,-18Q44,-30 46,-6Q30,-20 14,-8Q-2,-14 -22,-16Z", C.cobalt) + stroke("M-12,-20Q0,-27 14,-19", "#6f86d6", 4, 0.9), 1);
  s += `<circle cx="46" cy="-3" r="15" fill="${C.lemon}" opacity=".8" filter="url(#soft8)"/><circle cx="46" cy="-3" r="6.5" fill="#fffbe0"/>`;
  return s;
}

function thirst(b, centre, n, filled) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = centre + (i - (n - 1) / 2) * 17;
    const [x, y] = pol(BED_R + 44, a, b.x, b.y);
    if (i < filled) s += `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="${C.water}"/>` + stroke(`M${f(x - 7)},${f(y - 4)}q4,-6 9,-5`, "#fff", 4, 0.95);
    else s += `<circle cx="${f(x)}" cy="${f(y)}" r="13.5" fill="#fffdf2" opacity=".7"/><circle cx="${f(x)}" cy="${f(y)}" r="13.5" fill="none" stroke="${C.cobalt}" stroke-width="3.5" opacity=".85"/>`;
  }
  return G(s, 1);
}

function halos() {
  const { canA, canB, red, yellow, blue, lantern } = PIECES;
  let s = "";
  for (const [p, col, dk] of [[red, "#ef5a4e", "#d43c3a"], [yellow, "#f6c531", "#e0a310"], [blue, "#5b9bf0", "#3f6fd0"]]) {
    s += `<circle cx="${p.x}" cy="${p.y}" r="108" fill="${col}" opacity=".38" filter="url(#soft8)"/>`;
    s += G(stroke(arcPath(p.x, p.y, 99, 8, 352), dk, 6, 0.95));
  }
  s += G(stroke(arcPath(canB.x, canB.y, 104, 200, 520), "#fffbe6", 5, 0.95));
  // lantern: lemon light on the shaded grass and a ring of painted rays
  s += `<circle cx="${lantern.x}" cy="${lantern.y}" r="200" fill="url(#gl)" style="mix-blend-mode:screen"/>`;
  s += G(rays(lantern.x, lantern.y, 114, 142, 16, "#fffbe0", 7, 0.95, 11));
  // can A: travelled arc + bead per tick, and the wobble zigzag
  let c = stroke(arcPath(canA.x, canA.y, 98, -90, canA.a), "#fffbe6", 9, 0.95) + stroke(arcPath(canA.x, canA.y, 98, -90, canA.a), C.water, 5, 1);
  for (const a of [-90, -45, 0]) { const [x, y] = pol(98, a, canA.x, canA.y); c += `<circle cx="${f(x)}" cy="${f(y)}" r="${a === -90 ? 6 : 10}" fill="${a === -90 ? C.water : "#fff"}" stroke="${C.water}" stroke-width="3.5"/>`; }
  const pts = []; for (let i = 0; i < 48; i++) pts.push(pol(128 + (i % 2 ? 6 : -6), i * 7.5, canA.x, canA.y));
  c += stroke(smooth(pts, true, 1), C.coral, 5.5, 0.95);
  return s + G(c);
}

function hush() {
  const { lantern } = PIECES;
  let s = "";
  [[300, 0.9, 5], [450, 0.7, 4.5], [620, 0.45, 4]].forEach(([r, o, w]) => (s += `<circle cx="${lantern.x}" cy="${lantern.y}" r="${r}" fill="none" stroke="#fffbe6" stroke-width="${w}" opacity="${o}" stroke-dasharray="1 16" stroke-linecap="round"/>`));
  return G(s);
}

function water() {
  const { canA } = PIECES; const b = BEDS.S2;
  const [sx, sy] = pol(137, canA.a, canA.x, canA.y);
  const ex = b.x + 16, ey = b.y + 20, cx = 874, cy = 640;
  const d = `M${f(sx)},${f(sy)}Q${cx},${cy} ${ex},${ey}`;
  let s = stroke(d, C.water, 7, 0.95) + stroke(d, "#fff", 2.5, 0.8, 'stroke-dasharray="30 26"');
  const t = 0.62, dx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex, dy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
  s += T(`<path d="M0,-21C10,-7 14,2 14,8A14,14 0 0 1 -14,8C-14,2 -10,-7 0,-21Z" fill="${C.water}"/><ellipse cx="-5" cy="6" rx="3.5" ry="6" fill="#fff" opacity=".9"/>`, `translate(${f(dx)},${f(dy)}) rotate(-38)`);
  s += `<circle cx="${ex}" cy="${ey}" r="26" fill="none" stroke="${C.waterL}" stroke-width="4" opacity=".9"/><circle cx="${ex}" cy="${ey}" r="40" fill="none" stroke="${C.waterL}" stroke-width="2.5" opacity=".55"/>`;
  return G(s, 1);
}

function edge() {
  const { x, y, w, h } = BOOK;
  let s = "";
  let bk = `<rect x="${x - 12}" y="${y - 10}" width="${w + 24}" height="${h + 20}" rx="12" fill="${C.brick}"/>` + stroke(`M${x - 4},${y - 4}h${w + 8}`, "#e07a60", 4, 0.8);
  bk += `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="7" fill="${C.cream2}"/>`;
  bk += `<path d="M${x},${y + 4}q0,-4 4,-4h${w / 2 - 8}q4,0 4,6v${h - 4}h${-w / 2}Z" fill="${C.cream}"/><path d="M${x + w},${y + 4}q0,-4 -4,-4h${-(w / 2 - 8)}q-4,0 -4,6v${h - 4}h${w / 2}Z" fill="${C.cream}"/>`;
  s += G(bk, 2);
  s += `<rect x="${x + w / 2 - 12}" y="${y}" width="24" height="${h}" fill="#c9b48c" opacity=".45" filter="url(#soft8)"/>`;
  s += G(pth(`M${x + w / 2 - 7},${y - 12}h14v${h + 34}l-7,-9l-7,9Z`, C.cobalt), 1);
  s += `<text x="${x + 30}" y="${y + 38}" font-size="27" fill="${C.ink}" letter-spacing=".3">Tonight’s guests</text>`;
  const mx = x + w - 44, my = y + 27;
  let m = `<circle cx="${mx}" cy="${my}" r="15" fill="#e4d4b0"/><path d="M${mx},${my - 15}a15,15 0 0 1 0,30a5,15 0 0 0 0,-30Z" fill="${C.ochre}"/>`;
  for (let i = 0; i < 6; i++) m += `<circle cx="${x + w / 2 + 34 + i * 22}" cy="${my}" r="${i < 3 ? 6 : 5}" fill="${i < 3 ? C.ochre : "none"}" stroke="${i < 3 ? "none" : "#c9b48c"}" stroke-width="2.5"/>`;
  const pals = [{ a: C.leafL, b: C.leaf, c: C.ochre }, { a: "#ffffff", b: C.ochre, c: "#6a3f2a" }, { a: C.lilacL, b: C.coral, c: "#ffd9b8" }];
  GUESTS.forEach((g, i) => {
    const gx = (i < 4 ? x + 52 : x + w / 2 + 52) + (i % 4) * 72, gy = y + 90;
    if (i < 3) m += T(guest(g, pals[i]), `translate(${gx},${gy}) scale(.95)`);
    else if (i === 3) m += `<circle cx="${gx}" cy="${gy}" r="33" fill="${C.lemon}" opacity=".9" filter="url(#soft8)"/><circle cx="${gx}" cy="${gy}" r="30" fill="none" stroke="${C.ochre}" stroke-width="3.5" stroke-dasharray="3 6" stroke-linecap="round"/>` + T(guest(g, "#c3ad82"), `translate(${gx},${gy}) scale(.95)`);
    else m += T(guest(g, "#dccba6"), `translate(${gx},${gy}) scale(.95)`);
  });
  s += G(m);
  // lantern landing pad
  let pad = T(`<path d="M0,0L${PAD.r},-26A${PAD.r},${PAD.r} 0 1 0 ${PAD.r},26Z" fill="#7fae72"/>`, `translate(${PAD.x},${PAD.y}) rotate(-90)`);
  for (let i = 0; i < 7; i++) pad += stroke(`M${PAD.x},${PAD.y}L${pol(PAD.r - 12, 130 + i * 47, PAD.x, PAD.y).map(f).join(",")}`, C.leafL, 4, 0.7);
  s += G(pad, 1);
  s += G(`<circle cx="${PAD.x}" cy="${PAD.y}" r="70" fill="none" stroke="#fffbe6" stroke-width="4.5" stroke-dasharray="3 11" stroke-linecap="round"/><g transform="translate(${PAD.x},${PAD.y})" fill="none" stroke="#fffbe6" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"><path d="M-17,-18h34M-13,-18v7q-14,6 -14,20v12q0,7 7,7h40q7,0 7,-7v-12q0,-14 -14,-20v-7"/><circle cx="0" cy="9" r="5" fill="#fffbe6" stroke="none"/></g>`);
  return s;
}

function tray() {
  const { x, y } = TRAY;
  let s = G(`<rect x="${x - 44}" y="${y - 158}" width="88" height="316" rx="44" fill="#b98a62"/><rect x="${x - 34}" y="${y - 148}" width="68" height="296" rx="34" fill="#8f6446"/>` + stroke(`M${x - 38},${y - 120}q4,-26 30,-32`, "#d9ad85", 5, 0.8), 2);
  const cs = { tootlebell: { a: C.ochre, c: "#fff0c8" }, puffpom: { b: "#5e3f2c", c: C.cream }, glowcap: { a: C.lilac, c: "#fffbe6" }, snorefern: { a: C.fernL } };
  let sd = "";
  ["tootlebell", "puffpom", "glowcap", "snorefern"].forEach((k, i) => (sd += T(seed(k, cs[k]), `translate(${x},${y - 105 + i * 70}) rotate(90) scale(1.15)`)));
  return s + G(sd, 1);
}

export function build() {
  let s = defs;
  s += ground() + shade() + stones() + pond();
  s += Object.values(BEDS).map(bed).join("") + emptyMark(BEDS.S3) + emptyMark(BEDS.H3);
  s += tootlebell(BEDS.S1) + puffpom(BEDS.S2) + snorefern(BEDS.H2);
  s += hush();
  s += glowcap(BEDS.H1);
  s += foliage();
  s += thirst(BEDS.S2, -52, 4, 2) + thirst(BEDS.H2, 180, 3, 1);
  s += halos() + water();
  s += `<g transform="translate(${BEDS.H1.x - 2},${BEDS.H1.y + 44}) scale(1.4)">${snoozle()}</g>`;
  const e = edge(), t = tray();
  s += e + t + `<g transform="rotate(180 960 540)">${e}${t}</g>`;
  s += `<rect width="${W}" height="${H}" filter="url(#brush)" style="mix-blend-mode:soft-light" opacity=".55"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#brush2)" style="mix-blend-mode:multiply" opacity=".14"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#tooth)" style="mix-blend-mode:multiply" opacity=".5"/>`;
  for (const p of Object.values(PIECES)) s += piece(p.kind, p.x, p.y, p.a, { shadow: "rgba(38,44,96,0.42)", glow: "#fff6c0", glowOpacity: 0.7 });
  return html("Fairy Garden — frame B · Gouache Afternoon", C.paper, s);
}
