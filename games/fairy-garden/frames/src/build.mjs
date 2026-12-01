// node build.mjs [a|b|c ...]  -> writes ../<name>.html and screenshots to ../<name>.png
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const NAMES = { a: "a-paper-dusk", b: "b-gouache-afternoon", c: "c-clay-terrarium" };
const which = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(NAMES);
for (const k of which) {
  const { build } = await import(`./${k}.mjs`);
  const out = join(here, "..", NAMES[k] + ".html");
  writeFileSync(out, build());
  execFileSync("node", [join(here, "shot.mjs"), out], { stdio: "inherit" });
  console.log("wrote", out);
}
