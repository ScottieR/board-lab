// Build the exact prompts the Studio sends to Hoot for each test idea, so Hoot can be graded
// before and after a prompt change. The prompt code is read straight from studio/index.html, so
// this never drifts from what the kids actually get.
//
//   node scripts/hoot-eval.mjs            → evals/hoot/out/prompts/<id>.txt  (+ critic prompt per case)
// Then have a model answer each prompt (one fresh context per file) into evals/hoot/out/answers/<id>.json
// and grade the answers with evals/hoot/RUBRIC.md into evals/hoot/out/report.md.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url).pathname;
const html = readFileSync(root + "studio/index.html", "utf8");
const js = html.split("<script>")[1].split("</script>")[0];
const consts = js.split("// ---------------------------------------------------------------- state")[0];
const fn = (name) => { const m = js.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}\\n`)); if (!m) throw new Error("not found: " + name); return m[0]; };
const build = new Function("who", "design", "turns", "say",
  `${consts}\nconst leanDesign = (d) => { if (!d) return {}; const { pages, review, ...lean } = d; return lean; };\n${fn("promptFor")}\n${fn("criticPrompt")}\nreturn { hoot: promptFor(say, "chat", null), critic: (lean) => criticPrompt(DESIGNERS[who], lean) };`);

const ideas = JSON.parse(readFileSync(root + "evals/hoot/ideas.json", "utf8"));
const out = root + "evals/hoot/out/prompts/";
mkdirSync(out, { recursive: true });
mkdirSync(root + "evals/hoot/out/answers/", { recursive: true });
for (const c of ideas) {
  const b = build(c.who, null, [], c.say);
  writeFileSync(out + c.id + ".txt", b.hoot);
}
console.log(`wrote ${ideas.length} prompts to evals/hoot/out/prompts/`);
