// Frame C — "Clay Terrarium": a hand-modelled miniature set. Every object is a lump of clay lit by one warm
// key light from the upper left (real bevels, speculars, soft cast shadows); UI marks are strings of fairy lights
// and beads of resin water pressed into the moss.
import { W, H, rng, f, pol, smooth, blob, scallop, petal, jagLeaf, fiddle, arcPath, BEDS, BED_R, PIECES, BOOK, PAD, TRAY, POND, piece, pieceDefs, guest, GUESTS, seed, html } from "./lib.mjs";

const C = {
  moss: "#5f9254", moss2: "#74a65e", mossD: "#55894f", soil: "#7a4f3c", soil2: "#5e3a2c",
  peb: "#e6ddcb", peb2: "#b9bfc0", leaf: "#58a862", leafD: "#3d8558", leafL: "#9fd070",
  fern: "#52c0a4", fernL: "#a9f0d2", orange: "#f59a36", yolk: "#ffc655", rust: "#c9552f",
  cream: "#fff4df", lilac: "#a98cf0", lilacD: "#6a52c0", lilacL: "#dccdff", water: "#4fb4dc",
  coral: "#f07a62", glow: "#ffeeb0", ink: "#352c45", kraft: "#bb8450", wood: "#8f5f3c",
};

const clay = (n, blur, scale, spec, shDx, shDy, shBlur, shO, exp = 18, noise = 0.22) => `<filter id="c${n}" x="-35%" y="-35%" width="180%" height="180%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="n"/>
  <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${noise} 0 0 0 0" result="na"/>
  <feComposite in="b" in2="na" operator="arithmetic" k1="0.9" k2="0.9" k3="0" k4="0" result="hgt"/>
  <feDiffuseLighting in="hgt" surfaceScale="${scale}" diffuseConstant="1.3" lighting-color="#fff3dc" result="dl"><feDistantLight azimuth="222" elevation="52"/></feDiffuseLighting>
  <feComposite in="dl" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/>
  <feSpecularLighting in="hgt" surfaceScale="${scale}" specularConstant="${spec}" specularExponent="${exp}" lighting-color="#fff8e6" result="sp"><feDistantLight azimuth="222" elevation="58"/></feSpecularLighting>
  <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="${shBlur}" result="sb"/><feOffset in="sb" dx="${shDx}" dy="${shDy}" result="so"/><feFlood flood-color="#101c1c" flood-opacity="${shO}"/><feComposite in2="so" operator="in" result="sh"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="lit"/><feMergeNode in="sp2"/></feMerge></filter>`;

const defs = `
<defs>
${pieceDefs()}
${clay(1, 2.2, 5, 0.35, 3, 4, 3, 0.4)}
${clay(2, 4.5, 9, 0.4, 7, 9, 6, 0.42)}
${clay(3, 8, 10, 0.4, 13, 16, 11, 0.42)}
${clay("p", 1.6, 3, 0.15, 4, 5, 4, 0.4, 18, 0.03)}
${clay("g", 3.5, 9, 1.3, 5, 6, 4, 0.45, 38)}
<filter id="mossf" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="6" result="n"/>
  <feDiffuseLighting in="n" surfaceScale="5.5" diffuseConstant="1.25" lighting-color="#fff"><feDistantLight azimuth="222" elevation="52"/></feDiffuseLighting>
</filter>
<filter id="lump" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="21" result="n"/>
  <feDiffuseLighting in="n" surfaceScale="60" diffuseConstant="1.25" lighting-color="#fff"><feDistantLight azimuth="222" elevation="52"/></feDiffuseLighting>
</filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="soft8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="soft3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<radialGradient id="key" cx="0.08" cy="0.3" r="0.9"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".6"/><stop offset=".55" stop-color="#ffdf9a" stop-opacity=".12"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx="0.45" cy="0.5" r="0.8"><stop offset="0.5" stop-color="#0c1418" stop-opacity="0"/><stop offset="1" stop-color="#0c1418" stop-opacity=".6"/></radialGradient>
<radialGradient id="gv" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#d9c8ff" stop-opacity=".7"/><stop offset=".4" stop-color="#b79aff" stop-opacity=".4"/><stop offset="1" stop-color="#b79aff" stop-opacity="0"/></radialGradient>
<radialGradient id="ga" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffcc66" stop-opacity=".45"/><stop offset="1" stop-color="#ffcc66" stop-opacity="0"/></radialGradient>
<radialGradient id="bead" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffdf2"/><stop offset=".35" stop-color="#ffeeb0"/><stop offset="1" stop-color="#ffcc66" stop-opacity="0"/></radialGradient>
</defs>`;

const ROT = `rotate(180 ${W / 2} ${H / 2})`;
let FLIP = false; // while drawing the far-side copy: light stays put, only the artwork turns
/** Light an element as clay. The filter sits outside any transform so the key light is the same everywhere. */
const lit = (el, n = 2) => (FLIP ? `</g><g filter="url(#c${n})"><g transform="${ROT}">${el}</g></g><g transform="${ROT}">` : `<g filter="url(#c${n})">${el}</g>`);
const K = (d, fill, n = 2, extra = "") => lit(`<path d="${d}" fill="${fill}" ${extra}/>`, n);
const KG = (inner, n = 2, tr = "") => lit(tr ? `<g transform="${tr}">${inner}</g>` : inner, n);
const T = (inner, tr) => `<g transform="${tr}">${inner}</g>`;
const groove = (d, w = 3, o = 0.4) => `<path d="${d}" fill="none" stroke="#1b2a22" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w * 0.5}" stroke-linecap="round" opacity="${o * 0.45}" transform="translate(1.2,1.6)"/>`;
/** A fairy-light bead. */
const light = (x, y, r = 5, col = C.glow, o = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r * 2.6}" fill="${col}" opacity="${o * 0.45}" filter="url(#soft3)"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fffdf4" opacity="${o}"/>`;

function ground() {
  let s = `<rect width="${W}" height="${H}" fill="${C.moss}"/>`;
  // rolling lumps, then the fuzzy moss nap, both as lit height fields
  s += `<rect width="${W}" height="${H}" filter="url(#lump)" style="mix-blend-mode:soft-light" opacity=".5"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#mossf)" style="mix-blend-mode:soft-light" opacity=".85"/>`;
  // moss cushions
  const R = rng(17);
  for (let i = 0; i < 16; i++) {
    const x = R() * W, y = R() * H, r = 22 + R() * 30;
    if (Object.values(BEDS).some((b) => Math.hypot(b.x - x, b.y - y) < 185 + r)) continue;
    if (Math.hypot(x - POND.x, y - POND.y) < 150 || (y > 860 && x > 380 && x < 1320) || (y < 220 && x > 600 && x < 1540)) continue;
    s += K(scallop(x, y, r, 7 + Math.round(R() * 3), 0.28, R, 0.2), i % 3 ? C.moss2 : C.mossD, 3);
  }
  s += `<rect width="${W}" height="${H}" fill="url(#key)" style="mix-blend-mode:soft-light"/>`;
  return s;
}

function shade() {
  const R = rng(3);
  const pts = [];
  for (let y = -80; y <= H + 80; y += 90) pts.push([1050 + Math.sin(y / 140) * 50 + (R() - 0.5) * 40 - Math.abs(y - 540) * 0.12, y]);
  let d = "M" + f(pts[0][0]) + "," + pts[0][1] + smooth(pts, false, 1).replace(/^M[^C]*/, "") + `L${W + 80},${H + 80}L${W + 80},-80Z`;
  const Rf = rng(15);
  for (let i = 0; i < 26; i++) {
    const x = 1100 + Rf() * 780, y = 30 + Rf() * 1020, r = 22 + Rf() * 30;
    if (Math.hypot(x - 1220, y - 600) < 300) continue;
    d += blob(x, y, r, 6, 0.3, Rf, 0.6);
  }
  return `<g style="mix-blend-mode:multiply"><path d="${d}" fill="#5f7fa6" fill-rule="evenodd" opacity=".78" filter="url(#soft)"/></g>`;
}

function stones() {
  const pts = [[168, 540], [246, 520], [322, 548], [476, 546], [548, 520], [868, 514], [1046, 566], [1672, 548], [1752, 528]];
  const R = rng(21);
  return pts.map(([x, y], i) => K(blob(x, y, 24 + R() * 8, 7, 0.12, R, 0.82), i % 2 ? C.peb : C.peb2, "g")).join("");
}

function pond() {
  const { x, y, r } = POND;
  let s = K(blob(x, y, r + 20, 10, 0.07, rng(31)), C.peb2, 3);
  s += `<path d="${blob(x, y, r + 1, 12, 0.03, rng(33))}" fill="#1f5f7a"/>`;
  s += K(blob(x, y, r - 3, 12, 0.03, rng(34)), C.water, "g");
  s += `<circle cx="${x - 22}" cy="${y - 2}" r="26" fill="${C.glow}" opacity=".5" filter="url(#soft8)"/><circle cx="${x - 22}" cy="${y - 2}" r="12" fill="#fff3c4"/>`;
  s += `<path d="${arcPath(x, y, r - 14, 20, 70)}" fill="none" stroke="#dff6ff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function foliage() {
  const fan = (cx, cy, n, a0, a1, len, cols, seedN) => {
    const R = rng(seedN); let o = "";
    for (let layer = 0; layer < cols.length; layer++) {
      const m = n - layer * 2;
      for (let i = 0; i < m; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5 + (R() - 0.5) * 0.5)) / m;
        const l = len * (1 - layer * 0.22) * (0.8 + R() * 0.35);
        o += KG(`<path d="${petal(l, l * 0.44, 0.7)}" fill="${cols[layer]}"/>` + groove(`M${f(l * 0.12)},0L${f(l * 0.88)},0`, 4, 0.45), 3, `translate(${cx},${cy}) rotate(${f(a)})`);
      }
    }
    return o;
  };
  return fan(1960, -30, 9, 95, 178, 330, ["#2f6a52", "#3d8560", "#52a06c"], 3) + fan(1965, 1110, 9, 182, 262, 310, ["#2f6a52", "#3d8560", "#52a06c"], 7) +
    fan(-36, 1112, 6, 276, 352, 210, ["#5fa35c", "#86c468"], 12) + fan(-30, -30, 6, 6, 86, 190, ["#5fa35c", "#86c468"], 14);
}

function bed(b) {
  const R = rng(Math.round(b.x * 7 + b.y));
  // a pressed dish: dark lip, then crumbly soil domed inside it
  let s = `<path d="${blob(b.x, b.y, BED_R + 8, 11, 0.03, R)}" fill="#2a1a16" opacity=".55" filter="url(#soft8)"/>`;
  s += K(blob(b.x, b.y, BED_R + 2, 11, 0.035, R), C.soil, 3);
  let crumbs = "";
  for (let i = 0; i < 34; i++) { const [x, y] = pol(Math.sqrt(R()) * (BED_R - 22), R() * 360, b.x, b.y); crumbs += `<path d="${blob(x, y, 4 + R() * 6, 5, 0.3, R)}" fill="${R() > 0.5 ? "#8c5c46" : C.soil2}"/>`; }
  s += KG(crumbs, 1);
  let st = "";
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n + R() * 9;
    const [x, y] = pol(BED_R + 3 + R() * 5, a, b.x, b.y);
    st += K(blob(x, y, 14 + R() * 6, 6, 0.14, R, 0.84), i % 3 === 0 ? C.peb2 : i % 3 === 1 ? C.peb : "#d2c4a8", "g");
  }
  return s + st;
}

const emptyMark = (b) => `<ellipse cx="${b.x}" cy="${b.y}" rx="24" ry="18" fill="#2c1b15" opacity=".8" filter="url(#soft3)"/><path d="${arcPath(b.x, b.y, 22, 20, 150)}" fill="none" stroke="#b08468" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;

function tootlebell(b) {
  const tr = `translate(${b.x},${b.y})`;
  let s = "";
  for (let i = 0; i < 5; i++) s += KG(`<path d="${petal(118, 60, 0.5)}" fill="${i % 2 ? C.leafD : C.leaf}"/>` + groove("M16,0L102,0", 4, 0.4), 3, `${tr} rotate(${i * 72 + 20})`);
  for (let i = 0; i < 6; i++) s += KG(`<path d="${petal(84, 70, 0.12, 0.3)}" fill="${C.orange}"/>`, 3, `${tr} rotate(${i * 60 + 8})`);
  for (let i = 0; i < 6; i++) s += KG(`<path d="${petal(52, 42, 0.2, 0.3)}" fill="${C.yolk}"/>`, 2, `${tr} rotate(${i * 60 + 38})`);
  s += KG(`<circle r="31" fill="${C.rust}"/>`, 2, tr) + KG(`<circle r="23" fill="${C.cream}"/>`, 1, tr);
  // two thumb-dimples waiting for drops
  for (const dx of [-9, 9]) s += `<g transform="${tr} translate(${dx},1)"><ellipse rx="6.5" ry="8" fill="#b9a78a"/><ellipse cx="1" cy="1.5" rx="5.2" ry="6.6" fill="#e9dcc2"/></g>`;
  return s;
}

function puffpom(b) {
  const tr = `translate(${b.x},${b.y})`;
  let s = "";
  for (let i = 0; i < 7; i++) { const L = i % 2 ? 78 : 96; s += KG(`<path d="${jagLeaf(L, 42, 4)}" fill="${i % 2 ? C.leaf : C.leafD}"/>` + groove(`M10,0L${L * 0.85},0`, 3, 0.35), 2, `${tr} rotate(${i * 51.4 + 12})`); }
  for (let i = 0; i < 5; i++) s += KG(`<path d="${petal(28, 21, 0.6)}" fill="${C.leafL}"/>`, 2, `${tr} rotate(${i * 72 + 40})`);
  s += KG(`<path d="${scallop(0, 0, 14, 7, 0.4, rng(2), 0)}" fill="${C.cream}"/>`, 2, tr);
  return s;
}

function snorefern(b) {
  const tr = `translate(${b.x},${b.y})`;
  const fr = (a, len, open) => {
    let o = "";
    if (open) {
      for (let k = 1; k <= 6; k++) {
        const x = (len * k) / 7, l = 30 * Math.sin((k / 7) * Math.PI * 0.9) + 10;
        o += T(`<path d="${petal(l, 14, 0.75)}" fill="${C.fern}"/>`, `translate(${f(x)},0) rotate(-62)`) + T(`<path d="${petal(l, 14, 0.75)}" fill="${C.fern}"/>`, `translate(${f(x)},0) rotate(62)`);
      }
      o += `<path d="M0,0L${len},0" stroke="${C.fernL}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M${len - 6},0q14,-2 12,10q-3,8 -10,3" fill="none" stroke="${C.fernL}" stroke-width="7" stroke-linecap="round"/>`;
    } else o += `<path d="${fiddle(len, 1.5, 17)}" fill="none" stroke="${C.fern}" stroke-width="12" stroke-linecap="round"/>`;
    return KG(o, 2, `${tr} rotate(${a})`);
  };
  return fr(205, 96, true) + fr(322, 90, true) + fr(80, 50, false) + fr(150, 44, false) + fr(262, 46, false) + fr(18, 42, false) + KG(`<circle r="15" fill="#2f8272"/>`, 2, tr);
}

function glowcap(b) {
  let s = `<circle cx="${b.x}" cy="${b.y}" r="250" fill="url(#gv)" style="mix-blend-mode:screen"/>`;
  const cap = (x, y, r, seedN, n) => {
    const R = rng(seedN);
    let o = K(scallop(x, y, r, 14, 0.06, R, 0.03), C.lilacD, n);
    o += K(blob(x, y, r * 0.86, 12, 0.02, R), C.lilac, n === 3 ? 3 : 2);
    const spots = [[0.02, -0.62, 0.1], [-0.58, -0.24, 0.09], [0.6, -0.1, 0.1], [-0.4, 0.5, 0.09], [0.36, 0.54, 0.08], [-0.1, -0.08, 0.15], [0.26, -0.3, 0.07], [-0.3, 0.14, 0.06]];
    for (const [sx, sy, sr] of spots) o += `<circle cx="${f(x + sx * r)}" cy="${f(y + sy * r)}" r="${f(sr * r + 7)}" fill="#fff3ff" opacity=".4" filter="url(#soft3)"/><circle cx="${f(x + sx * r)}" cy="${f(y + sy * r)}" r="${f(sr * r)}" fill="#fffaff"/>`;
    // the cap is lit from inside: a soft bloom over the clay
    o += `<circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="#e2d2ff" opacity=".14" filter="url(#soft8)" style="mix-blend-mode:screen"/>`;
    return o;
  };
  s += K(scallop(b.x, b.y, 96, 13, 0.22, rng(4), 0.1), "#3f8a66", 3);
  s += cap(b.x + 70, b.y - 58, 30, 3, 2) + cap(b.x - 78, b.y + 30, 24, 6, 2) + cap(b.x - 4, b.y - 6, 70, 8, 3);
  for (const [a, r0] of [[206, 92], [222, 100], [190, 100], [326, 92], [342, 100], [310, 100]]) s += `<path d="${arcPath(b.x - 4, b.y - 6, r0, a - 5, a + 5)}" fill="none" stroke="#f3eaff" stroke-width="5" stroke-linecap="round" opacity=".95"/>`;
  return s;
}

function snoozle() {
  let s = `<circle r="78" fill="url(#ga)" style="mix-blend-mode:screen"/>`;
  s += KG(`<ellipse cx="-15" cy="33" rx="7.5" ry="5.5" fill="${C.ink}"/><ellipse cx="13" cy="34" rx="7.5" ry="5.5" fill="${C.ink}"/>`, 1);
  s += K(scallop(0, 4, 31, 9, 0.38, rng(5), 0), C.cream, 2);
  s += KG(`<ellipse cx="-2" cy="8" rx="19" ry="15" fill="#4a4064"/>`, 1);
  s += `<circle cx="-10" cy="5" r="5.8" fill="#fff"/><circle cx="5" cy="5" r="5.8" fill="#fff"/><circle cx="-12.4" cy="6.4" r="3.1" fill="#16101f"/><circle cx="2.6" cy="6.4" r="3.1" fill="#16101f"/><circle cx="-13.4" cy="5.2" r="1" fill="#fff"/><circle cx="1.6" cy="5.2" r="1" fill="#fff"/>`;
  s += `<path d="M-5,15q3,2.6 6,0" fill="none" stroke="${C.cream}" stroke-width="1.8" stroke-linecap="round"/><circle cx="-17" cy="13" r="3.2" fill="${C.coral}" opacity=".85"/><circle cx="12" cy="13" r="3.2" fill="${C.coral}" opacity=".85"/>`;
  s += K("M-22,-16Q-2,-34 20,-18Q44,-30 46,-6Q30,-20 14,-8Q-2,-14 -22,-16Z", C.lilacD, 1);
  s += `<circle cx="46" cy="-3" r="18" fill="${C.glow}" opacity=".85" filter="url(#soft8)"/><circle cx="46" cy="-3" r="6.5" fill="#fffbe6"/>`;
  return s;
}

function thirst(b, centre, n, filled) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = centre + (i - (n - 1) / 2) * 17;
    const [x, y] = pol(BED_R + 44, a, b.x, b.y);
    if (i < filled) s += `<circle cx="${f(x)}" cy="${f(y)}" r="20" fill="#bfeeff" opacity=".35" filter="url(#soft3)"/>` + `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="${C.water}" filter="url(#cg)"/><ellipse cx="${f(x - 5)}" cy="${f(y - 6)}" rx="5" ry="3.4" fill="#fff" opacity=".95" transform="rotate(-35 ${f(x - 5)} ${f(y - 6)})"/>`;
    // an empty place is a thumb-press in the moss
    else s += `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="#22382c" opacity=".75"/><circle cx="${f(x + 1.5)}" cy="${f(y + 2)}" r="12.5" fill="#3c5c42"/><circle cx="${f(x)}" cy="${f(y)}" r="15.5" fill="none" stroke="#e9f7c8" stroke-width="2.2" opacity=".75"/>`;
  }
  return s;
}

function ringOfLights(p, r, n, col, size = 4.5, o = 1, off = 0) {
  let s = "";
  for (let i = 0; i < n; i++) { const [x, y] = pol(r, off + (i * 360) / n, p.x, p.y); s += light(x, y, size, col, o); }
  return s;
}

function halos() {
  const { canA, canB, red, yellow, blue, lantern } = PIECES;
  let s = "";
  for (const [p, col] of [[red, "#ff6a5c"], [yellow, "#ffd23c"], [blue, "#6aa8ff"]]) {
    s += `<circle cx="${p.x}" cy="${p.y}" r="100" fill="none" stroke="${col}" stroke-width="26" opacity=".55" filter="url(#soft8)" style="mix-blend-mode:screen"/>`;
    s += `<circle cx="${p.x}" cy="${p.y}" r="97" fill="none" stroke="${col}" stroke-width="4" opacity=".95"/><circle cx="${p.x}" cy="${p.y}" r="97" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>`;
  }
  s += ringOfLights(canB, 106, 22, C.glow, 3.6, 0.9);
  s += `<circle cx="${lantern.x}" cy="${lantern.y}" r="230" fill="url(#ga)" style="mix-blend-mode:screen"/>`;
  s += ringOfLights(lantern, 122, 18, "#ffd98a", 5.5, 1, 10);
  // can A: travelled arc of lit beads, one big bead per 45 degrees
  for (let a = -90; a <= canA.a; a += 7.5) { const [x, y] = pol(98, a, canA.x, canA.y); const big = a === -45 || a === 0; s += light(x, y, big ? 8 : 3.2, "#9fe4ff"); }
  // the wobble: a jittering ring of coral lights
  const Rw = rng(40);
  for (let i = 0; i < 30; i++) { const [x, y] = pol(128 + (i % 2 ? 7 : -7) + (Rw() - 0.5) * 4, i * 12, canA.x, canA.y); s += light(x, y, 5.4, "#ff6a50"); }
  return s;
}

function hush() {
  const { lantern } = PIECES;
  let s = "";
  const blocked = (x, y) => (y > BOOK.y - 20 && x > PAD.x - PAD.r - 10 && x < BOOK.x + BOOK.w + 20) || (y < H - BOOK.y + 20 && x > W - BOOK.x - BOOK.w - 20 && x < W - PAD.x + PAD.r + 10) || x > W - 120 || x < 120 ||
    Object.values(BEDS).some((b) => Math.hypot(b.x - x, b.y - y) < BED_R + 26) || Object.values(PIECES).some((p) => Math.hypot(p.x - x, p.y - y) < 132) || Math.hypot(POND.x - x, POND.y - y) < 86;
  [[300, 0.9, 3.6, 62], [450, 0.7, 3.2, 92], [620, 0.45, 2.8, 124]].forEach(([r, o, sz, n]) => {
    for (let i = 0; i < n; i++) { const [x, y] = pol(r, (i * 360) / n, lantern.x, lantern.y); if (!blocked(x, y)) s += light(x, y, sz, C.glow, o); }
  });
  return s;
}

function water() {
  const { canA } = PIECES; const b = BEDS.S2;
  const [sx, sy] = pol(137, canA.a, canA.x, canA.y);
  const ex = b.x + 16, ey = b.y + 20, cx = 874, cy = 640;
  const d = `M${f(sx)},${f(sy)}Q${cx},${cy} ${ex},${ey}`;
  let s = `<path d="${d}" fill="none" stroke="#0e2a33" stroke-width="8" stroke-linecap="round" opacity=".25" transform="translate(8,10)" filter="url(#soft3)"/>`;
  s += `<path d="${d}" fill="none" stroke="${C.water}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e6fbff" stroke-width="2.4" stroke-linecap="round" opacity=".9" transform="translate(-1.5,-1.5)"/>`;
  const t = 0.62, dx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex, dy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
  s += T(`<path d="M0,-22C10,-7 15,2 15,8A15,15 0 0 1 -15,8C-15,2 -10,-7 0,-22Z" fill="${C.water}" filter="url(#cg)"/><ellipse cx="-5" cy="5" rx="3.5" ry="6" fill="#fff" opacity=".95"/>`, `translate(${f(dx)},${f(dy)}) rotate(-38)`);
  s += `<circle cx="${ex}" cy="${ey}" r="26" fill="none" stroke="#dff6ff" stroke-width="3.5" opacity=".85"/><circle cx="${ex}" cy="${ey}" r="40" fill="none" stroke="#dff6ff" stroke-width="2" opacity=".45"/>`;
  return s;
}

function edge() {
  const { x, y, w, h } = BOOK;
  let s = lit(`<rect x="${x - 13}" y="${y - 11}" width="${w + 26}" height="${h + 22}" rx="13" fill="${C.kraft}"/>`, 3);
  s += lit(`<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="7" fill="#e3d2ae"/>`, "p");
  s += lit(`<path d="M${x},${y + 4}q0,-4 4,-4h${w / 2 - 8}q4,0 4,6v${h - 4}h${-w / 2}Z" fill="${C.cream}"/>`, "p") + lit(`<path d="M${x + w},${y + 4}q0,-4 -4,-4h${-(w / 2 - 8)}q-4,0 -4,6v${h - 4}h${w / 2}Z" fill="${C.cream}"/>`, "p");
  s += K(`M${x + w / 2 - 7},${y - 13}h14v${h + 36}l-7,-9l-7,9Z`, C.coral, 1);
  s += `<text x="${x + 30}" y="${y + 38}" font-size="27" fill="${C.ink}" letter-spacing=".3">Tonight’s guests</text>`;
  const mx = x + w - 44, my = y + 27;
  s += lit(`<circle cx="${mx}" cy="${my}" r="15" fill="#d9c8a0"/>`, 1) + `<path d="M${mx},${my - 15}a15,15 0 0 1 0,30a5,15 0 0 0 0,-30Z" fill="${C.yolk}"/>`;
  for (let i = 0; i < 6; i++) s += i < 3 ? lit(`<circle cx="${x + w / 2 + 34 + i * 22}" cy="${my}" r="6.5" fill="${C.orange}"/>`, 1) : `<circle cx="${x + w / 2 + 34 + i * 22}" cy="${my}" r="6" fill="#d6c6a2"/><circle cx="${x + w / 2 + 35 + i * 22}" cy="${my + 1}" r="4.6" fill="#ebdfc4"/>`;
  const pals = [{ a: C.leafL, b: C.leaf, c: C.yolk }, { a: "#ffffff", b: C.yolk, c: "#6a3f2a" }, { a: C.lilacL, b: C.coral, c: "#ffd9b8" }];
  GUESTS.forEach((g, i) => {
    const gx = (i < 4 ? x + 52 : x + w / 2 + 52) + (i % 4) * 72, gy = y + 90;
    if (i < 3) s += KG(guest(g, pals[i]), 1, `translate(${gx},${gy}) scale(.95)`);
    else {
      if (i === 3) s += `<circle cx="${gx}" cy="${gy}" r="32" fill="${C.yolk}" opacity=".4" filter="url(#soft8)"/><circle cx="${gx}" cy="${gy}" r="30" fill="none" stroke="${C.orange}" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>`;
      // not yet welcomed: the creature's shape pressed into the page
      s += `<g transform="translate(${gx},${gy}) scale(.95)">${guest(g, "#b39c6c")}<g transform="translate(1.8,2.2)">${guest(g, i === 3 ? "#ecd9a6" : "#dccba4")}</g></g>`;
    }
  });
  // lantern landing pad: a clay lily leaf with a ring of lights
  s += KG(`<path d="M0,0L${PAD.r},-26A${PAD.r},${PAD.r} 0 1 0 ${PAD.r},26Z" fill="#4f9a66"/>`, 3, `translate(${PAD.x},${PAD.y}) rotate(-90)`);
  for (let i = 0; i < 7; i++) s += groove(`M${PAD.x},${PAD.y}L${pol(PAD.r - 12, 130 + i * 47, PAD.x, PAD.y).map(f).join(",")}`, 3.5, 0.3);
  s += ringOfLights(PAD, 70, 16, C.glow, 3.6, 0.95);
  s += `<g transform="translate(${PAD.x},${PAD.y})" fill="none" stroke="#fff6d6" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" opacity=".95"><path d="M-17,-18h34M-13,-18v7q-14,6 -14,20v12q0,7 7,7h40q7,0 7,-7v-12q0,-14 -14,-20v-7"/><circle cx="0" cy="9" r="5" fill="#fff6d6" stroke="none"/></g>`;
  return s;
}

function tray() {
  const { x, y } = TRAY;
  let s = lit(`<rect x="${x - 46}" y="${y - 160}" width="92" height="320" rx="46" fill="${C.wood}"/>`, 3) + `<rect x="${x - 33}" y="${y - 147}" width="66" height="294" rx="33" fill="#5c3a26"/><rect x="${x - 30}" y="${y - 142}" width="62" height="288" rx="31" fill="#6e4730"/>`;
  const cs = { tootlebell: { a: C.yolk, c: "#fff0c8" }, puffpom: { b: "#3f2a1c", c: C.cream }, glowcap: { a: C.lilac, c: "#fffaff" }, snorefern: { a: C.fernL } };
  ["tootlebell", "puffpom", "glowcap", "snorefern"].forEach((k, i) => (s += KG(seed(k, cs[k]), 1, `translate(${x},${y - 105 + i * 70}) rotate(90) scale(1.15)`)));
  return s;
}

export function build() {
  let s = defs;
  s += ground() + stones() + pond();
  s += Object.values(BEDS).map(bed).join("") + emptyMark(BEDS.S3) + emptyMark(BEDS.H3);
  s += tootlebell(BEDS.S1) + puffpom(BEDS.S2);
  s += foliage();
  s += shade();
  s += edge() + tray();
  FLIP = true;
  s += `<g transform="${ROT}">${edge()}${tray()}</g>`;
  FLIP = false;
  s += snorefern(BEDS.H2) + glowcap(BEDS.H1);
  s += hush();
  s += thirst(BEDS.S2, -52, 4, 2) + thirst(BEDS.H2, 180, 3, 1);
  s += halos() + water();
  s += `<g transform="translate(${BEDS.H1.x - 2},${BEDS.H1.y + 44}) scale(1.4)">${snoozle()}</g>`;
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  for (const p of Object.values(PIECES)) s += piece(p.kind, p.x, p.y, p.a, { shadow: "rgba(8,16,18,0.55)", glow: "#ffe6a0", glowOpacity: 0.75 });
  return html("Fairy Garden — frame C · Clay Terrarium", "#2c4034", s);
}
