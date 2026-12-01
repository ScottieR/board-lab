// node shot.mjs file.html [out.png] [clip x y w h]
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire("/home/claude/work/board-lab/");
const { chromium } = require("playwright");
const [file, out, ...clip] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await p.goto("file://" + resolve(file));
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
const o = { path: out ?? file.replace(/\.html$/, ".png") };
if (clip.length === 4) o.clip = { x: +clip[0], y: +clip[1], width: +clip[2], height: +clip[3] };
await p.screenshot(o);
await b.close();
