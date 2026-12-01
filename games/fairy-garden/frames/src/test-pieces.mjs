import { writeFileSync } from "node:fs";
import { html, piece, pieceDefs, PIECES } from "./lib.mjs";
let s = `<defs>${pieceDefs()}</defs><rect width="1920" height="1080" fill="#6d8f62"/>`;
const ks = Object.values(PIECES);
ks.forEach((p, i) => { s += piece(p.kind, 200 + i * 300, 300, p.a) + piece(p.kind, 200 + i * 300, 800, p.a + 90, { glow: "#b48cff" }); });
writeFileSync(process.argv[2], html("pieces", "#000", s));
