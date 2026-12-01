// Builds player/index.html: the whole game host as ONE self-contained HTML
// *fragment*, for publishing as a hosted page (so the kids can play on an iPad).
//
//   npm run player      (= vite build && node scripts/build-player.mjs)
//
// The host wraps the file in its own <!doctype html><html><head>…</head><body>
// skeleton, so the output has no <html>/<head>/<body>/<!doctype> of its own:
//
//   <title>Board Lab Player</title>
//   <meta name="claude:viewport-fit-sides" content="cover">
//   <style>   …the CSS from index.html…            </style>
//   <canvas id="game"></canvas>
//   <script type="module">   …the whole bundle…   </script>
//
// No external files and no network requests: everything is inlined from dist/.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const out = join(root, "player", "index.html");
const fail = (msg) => {
  console.error(`build-player: ${msg}`);
  process.exit(1);
};

if (!existsSync(join(dist, "index.html"))) fail("dist/index.html not found — run `vite build` first");
const html = readFileSync(join(dist, "index.html"), "utf8");

// ---- CSS: every <style> block of the built index.html ----------------------
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
if (!styles.length) fail("no <style> block in dist/index.html");
// Built CSS files, if a later change adds any (today all CSS is in index.html).
for (const m of html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi)) {
  const href = /href=["']([^"']+)["']/i.exec(m[0])?.[1];
  if (href) styles.push(readFileSync(join(dist, href), "utf8"));
}
let css = styles.join("\n").replace(/^\n+|\s+$/g, "");
// Dedent to the block's own indentation.
const indent = Math.min(...css.split("\n").filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
css = css.split("\n").map((l) => l.slice(indent)).join("\n");
if (/100vh/.test(css)) fail("the CSS uses 100vh — the host needs `html, body { height: 100% }`");
if (!/color-scheme:\s*dark/.test(css)) fail("the CSS must set `color-scheme: dark` on :root");
if (/<\/style/i.test(css)) fail("the CSS contains </style");

// ---- JS: the one module script, plus anything it would have loaded ----------
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*><\/script>/gi)].map((m) => m[1]);
if (scripts.length !== 1) fail(`expected exactly one <script src> in dist/index.html, found ${scripts.length}`);
let js = readFileSync(join(dist, scripts[0]), "utf8").trim();
const assets = existsSync(join(dist, "assets")) ? readdirSync(join(dist, "assets")) : [];
const extra = assets.filter((f) => join("assets", f) !== scripts[0].replace(/^\.\//, ""));
if (extra.length) fail(`the build has more than one asset (${extra.join(", ")}); the player must be a single file`);
if (/\bimport\s*\(|\bimport\.meta\.url\b|\bnew\s+Worker\b/.test(js)) {
  fail("the bundle loads other files at runtime (dynamic import / import.meta.url / Worker)");
}
// An inline script ends at the first "</script", and "<!--" changes how the
// HTML parser reads the rest of it, so neither may appear literally. Inside JS
// strings, templates and regexes "\/" and "\!" mean the same as "/" and "!".
const before = js;
js = js.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
const escaped = js !== before;

// ---- page content: what index.html has in <body>, minus the script ---------
const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html)?.[1] ?? "";
const content = body.replace(/<script\b[\s\S]*?<\/script>/gi, "").trim();
if (!/<canvas\b[^>]*id=["']game["']/.test(content)) fail('no <canvas id="game"> in dist/index.html');

const page = [
  "<title>Board Lab Player</title>",
  '<meta name="claude:viewport-fit-sides" content="cover">',
  "<style>",
  css,
  "</style>",
  content,
  '<script type="module">',
  js,
  "</script>",
  "",
].join("\n");

// Last line of defence: it must still be a fragment with one script.
const low = page.toLowerCase();
for (const tag of ["<!doctype", "<html", "<head", "<body", "</html", "</head", "</body"]) {
  if (low.includes(tag)) fail(`the output contains "${tag}" — it would not be a fragment`);
}
if (low.split("</script").length !== 2) fail("the output has a stray </script");

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, page);
console.log(`player/index.html  ${(Buffer.byteLength(page) / 1024).toFixed(1)} kB` + (escaped ? "  (escaped </script or <!-- in the bundle)" : ""));
