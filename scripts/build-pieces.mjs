// Build every printable piece: pieces/<game>/<piece>.mjs -> pieces/out/<game>/<piece>-<part>.stl
// Also writes a manifest with sizes so reviewers (and the piece-design agent)
// can check fit and the small-parts rule without opening a slicer.
// Run: npm run pieces

import jscad from "@jscad/modeling";
import stlSerializer from "@jscad/stl-serializer";
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";

const { measureBoundingBox } = jscad.measurements;
const root = new URL("../pieces/", import.meta.url).pathname;
const out = join(root, "out");
const SMALL_PARTS = { d: 31.7, h: 57.1 }; // US small-parts test cylinder, mm
const manifest = [];
let failures = 0;

for (const game of readdirSync(root)) {
  const dir = join(root, game);
  if (["lib", "out"].includes(game) || !statSync(dir).isDirectory()) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".mjs"))) {
    const mod = await import(join(dir, file));
    const piece = mod.default();
    mkdirSync(join(out, game), { recursive: true });
    for (const part of piece.parts) {
      const [[x0, y0, z0], [x1, y1, z1]] = measureBoundingBox(part.geom);
      const size = [x1 - x0, y1 - y0, z1 - z0].map((n) => Math.round(n * 10) / 10);
      const name = `${basename(file, ".mjs")}-${part.file}.stl`;
      const data = stlSerializer.serialize({ binary: true }, part.geom);
      writeFileSync(join(out, game, name), Buffer.concat(data.map((d) => Buffer.from(d))));
      const fitsCylinder = Math.min(size[0], size[1]) < SMALL_PARTS.d && Math.max(...size) < SMALL_PARTS.h;
      if (fitsCylinder) failures++;
      manifest.push({ game, piece: piece.name, file: `${game}/${name}`, sizeMm: size, smallPartsWarning: fitsCylinder });
      console.log(`${fitsCylinder ? "⚠️ " : "✓ "}${game}/${name}  ${size.join(" × ")} mm${fitsCylinder ? "  (fits small-parts cylinder — enlarge or attach permanently)" : ""}`);
    }
  }
}
writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
if (failures) process.exitCode = 1;
