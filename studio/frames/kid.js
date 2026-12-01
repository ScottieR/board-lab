// Wobbly "drawn by hand" strokes. sketchKit(seed) → { path, ring, box }.
window.sketchKit = function sketchKit(seed0, wobble) {
  let seed = seed0 || 11;
  const k = wobble === undefined ? 1 : wobble;
  const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const j = (n) => (r() - 0.5) * n * k;
  const path = (pts, color, w, fill) => {
    let d = `M${(pts[0][0] + j(4)).toFixed(1)} ${(pts[0][1] + j(4)).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i - 1], [x, y] = pts[i];
      d += ` Q${((px + x) / 2 + j(9)).toFixed(1)} ${((py + y) / 2 + j(9)).toFixed(1)} ${(x + j(4)).toFixed(1)} ${(y + j(4)).toFixed(1)}`;
    }
    return `<path d="${d}" fill="${fill || "none"}" stroke="${color}" stroke-width="${w || 5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  const ring = (cx, cy, rx, ry, color, w, fill, rot = 0, over = 0.45) => {
    const pts = [];
    const n = 14;
    const a0 = r() * 6;
    for (let i = 0; i <= n * (1 + over / 6.283); i++) {
      const t = a0 + (i / n) * Math.PI * 2;
      const x = Math.cos(t) * rx * (1 + j(0.07)), y = Math.sin(t) * ry * (1 + j(0.07));
      pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return path(pts, color, w, fill);
  };
  const box = (x, y, w, h, color, sw, fill) => path([[x, y], [x + w / 2, y], [x + w, y], [x + w, y + h / 2], [x + w, y + h], [x + w / 2, y + h], [x, y + h], [x, y + h / 2], [x, y - 2]], color, sw, fill);
  return { path, ring, box, r };
};

// A stand-in for a 7-year-old's drawing, used in the Studio direction frames:
// a fairy, a flower, a watering can, and an arrow from the can to the flower.
// Returns SVG markup for a 1000×700 space.
window.kidDrawing = function kidDrawing(opts) {
  const o = Object.assign({ graphite: "#33333a", pink: "#e2478f", green: "#3f9a55", blue: "#2f6fd6", w: 5 }, opts || {});
  const { path: p0, ring } = window.sketchKit(11);
  const path = (pts, color, w, fill) => p0(pts, color, w || o.w, fill);
  const out = [];
  // ground squiggle
  out.push(path([[60, 610], [200, 598], [340, 615], [500, 600], [660, 614], [820, 600], [940, 612]], o.green, 5));
  // flower: stem, leaves, petals, centre
  out.push(path([[690, 600], [684, 520], [694, 440], [688, 372]], o.green, 6));
  out.push(ring(650, 520, 38, 16, o.green, 5, "none", -0.5));
  out.push(ring(728, 480, 36, 15, o.green, 5, "none", 0.6));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    out.push(ring(688 + Math.cos(a) * 62, 318 + Math.sin(a) * 62, 40, 26, o.pink, 5, "none", a));
  }
  out.push(ring(688, 318, 26, 26, o.graphite, 5, "none"));
  out.push(path([[676, 312], [678, 314]], o.graphite, 7));
  out.push(path([[698, 312], [700, 314]], o.graphite, 7));
  out.push(path([[674, 326], [688, 336], [702, 326]], o.graphite, 4));
  // fairy: head, dress, arms, legs, wings, wand
  out.push(ring(250, 250, 42, 44, o.graphite, 5));
  out.push(path([[236, 242], [238, 244]], o.graphite, 7));
  out.push(path([[262, 242], [264, 244]], o.graphite, 7));
  out.push(path([[234, 262], [250, 274], [266, 262]], o.graphite, 4));
  out.push(path([[250, 294], [196, 430], [306, 432], [250, 294]], o.pink, 5));
  out.push(path([[226, 340], [170, 316]], o.graphite, 5));
  out.push(path([[276, 340], [340, 300]], o.graphite, 5));
  out.push(path([[226, 432], [220, 500]], o.graphite, 5));
  out.push(path([[278, 432], [284, 500]], o.graphite, 5));
  out.push(ring(150, 300, 62, 36, o.blue, 5, "none", -0.7));
  out.push(ring(160, 380, 46, 26, o.blue, 5, "none", 0.5));
  out.push(ring(352, 372, 44, 26, o.blue, 5, "none", -0.5));
  out.push(path([[340, 300], [392, 226]], o.graphite, 4));
  out.push(path([[392, 200], [398, 222], [420, 226], [400, 238], [406, 260], [390, 244], [372, 256], [380, 236], [364, 222], [386, 220], [392, 200]], o.pink, 4));
  // hair scribble
  out.push(path([[212, 226], [222, 200], [236, 222], [250, 196], [264, 222], [280, 202], [290, 228]], o.graphite, 5));
  // watering can
  out.push(path([[470, 150], [556, 146], [566, 232], [462, 236], [470, 150]], o.blue, 6));
  out.push(path([[556, 170], [612, 150], [626, 166]], o.blue, 6));
  out.push(ring(452, 190, 30, 40, o.blue, 5, "none", 0, 0));
  // drops
  for (const [x, y] of [[634, 196], [650, 226], [628, 236], [660, 258]]) out.push(path([[x, y], [x + 3, y + 12]], o.blue, 6));
  // arrow from can to flower
  out.push(path([[560, 262], [596, 300], [618, 330]], o.graphite, 5));
  out.push(path([[596, 332], [620, 334], [622, 308]], o.graphite, 5));
  // sparkles
  for (const [x, y] of [[820, 220], [860, 330], [790, 420], [110, 150]]) {
    out.push(path([[x - 14, y], [x + 14, y]], o.pink, 4));
    out.push(path([[x, y - 14], [x, y + 14]], o.pink, 4));
  }
  return out.join("");
};
