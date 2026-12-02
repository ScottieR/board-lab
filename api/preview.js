import { fail, gate, json, underDailyLimit } from "./_lib.js";
import { EXAMPLE } from "./_preview_example.js";
// "Play a preview": Claude writes a small playable sketch of a kid's design. The Studio runs it in a sandboxed iframe on the player.
const MODEL = process.env.PREVIEW_MODEL || process.env.HOOT_MODEL || "claude-sonnet-5-5";

const SYSTEM = `You write small, fun, playable game sketches for the Board console, a 23.8-inch touch table (1920x1080, y down) that senses fingers and physical pieces. Reply with ONLY the JavaScript body of a function, no code fences and no prose. The body receives one argument, \`api\`, and must end with \`return { title, update(input, dt), draw(ctx) }\`.

api: { W: 1920, H: 1080, roleOf(glyphId) -> 0,1,2.. stable index per distinct piece in order of first appearance, sfx.note(freq, seconds, "sine"|"triangle"|"square"|"sawtooth", volume<=0.15), rand() }.
input (every frame; one-shot lists are cleared after each update): input.pieces and input.fingers (arrays of contacts), input.placed, input.lifted, input.grabbed, input.released (pieces set down, picked up, touched by a hand, let go), input.taps (finger down), input.clicks (a tap on or next to a piece: {contact, count}), input.ticks ({contact, steps}: +1 or -1 per notch as a piece turns). A contact is {x, y, orientation (degrees, 0-359, how far the piece is turned), glyphId (0 = finger, 1+ = piece), isTouched (a hand is holding it)}. dt is seconds.

Rules for a good sketch:
- Make the ONE core move from the design (coreVerb) work with the pieces: turning = orientation, holding = isTouched, sliding = x/y, placing = placed/lifted, together = distance between two pieces. Everything else stays simple. The kid's must-keep ideas and decisions must be visible in the game.
- Show a clear goal and instant feedback in the first 5 seconds (text on screen, sounds, a meter filling, sparks). Draw everything with canvas shapes and text in the design's palette; big shapes, big readable text (40px or more), nothing tiny. No images, no network, no DOM, no timers, no eval, no globals other than api. Draw only inside the 1920x1080 board.
- It must also work with only fingers (taps and drags) when no pieces are on the table, so a kid can try it at once: show a hint when nothing is happening.
- Use the design's palette and design.look (mood, shapes, pieceHalo, sound) if present: draw a soft halo ring around every piece in the look's halo style, and match sounds to its mood.
- Board's own rules: confirm a placement with a sound and a visual (hold about 200 ms to confirm); never snap a piece mid-slide; never silently reject a move (show a red outline and a short reason, never move the piece for the player); show a clear glowing target for where to place things; don't need two things at once; the first 30 seconds should be one easy Place or Turn with a big success; a turn of 5 degrees tolerance is forgiving, 1 degree is broken.
- Keep it SHORT: under 150 lines, plain and compact, no comments, no helper libraries. A small working sketch beats a big one. Make it feel like a toy first, and a game second: no losing, no game-over screens.

Here is a tiny example of the shape (a different game):
${EXAMPLE}`;

function clean(text) {
  let t = String(text).trim().replace(/^```(?:javascript|js)?\s*/i, "").replace(/```\s*$/, "").trim();
  if (/^function\s*\(\s*api\s*\)\s*\{/.test(t)) t = t.replace(/^function\s*\(\s*api\s*\)\s*\{/, "").replace(/\}\s*$/, "");
  return t;
}
export function check(code) {
  if (code.length < 200 || code.length > 60000) return "the code is the wrong size";
  if (!/return\s*\{/.test(code)) return "it must end with return { title, update, draw }";
  if (/\b(fetch\s*\(|XMLHttpRequest|WebSocket|eval\s*\(|importScripts|localStorage|sessionStorage|document\.|window\.|parent\.|top\.|globalThis)/.test(code)) return "it uses something that is not allowed";
  try { new Function("api", code); } catch (e) { return "syntax error: " + e.message; }
  return null;
}
let last = {};
async function ask(messages, ms) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", signal: AbortSignal.timeout(ms),
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODEL, max_tokens: 7500, thinking: { type: "between_tools" }, system: SYSTEM, messages }),
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 429 || res.status === 529) throw Object.assign(new Error("rate_limited"), { status: 429 });
  if (!res.ok) throw Object.assign(new Error(body?.error?.message || `Claude answered ${res.status}`), { status: 502 });
  last = { stop: body.stop_reason, usage: body.usage, types: (body.content || []).map((p) => p.type) };
  return clean((body.content || []).filter((p) => p.type === "text").map((p) => p.text).join(""));
}
export async function POST(request) {
  const locked = gate(request); if (locked) return locked;
  try {
    if (!process.env.ANTHROPIC_API_KEY) return json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY in Vercel." }, 503);
    const { design, said } = await request.json();
    if (!design || typeof design !== "object" || JSON.stringify(design).length > 80000) return json({ error: "bad_request" }, 400);
    if (!(await underDailyLimit("preview", +(process.env.PREVIEW_DAILY_LIMIT || 30), MODEL, design.title || ""))) return json({ error: "rate_limited" }, 429);
    const pick = (d) => ({ title: d.title, pitch: d.pitch, coreVerb: d.coreVerb, howToWin: d.howToWin, pieces: (d.pieces || []).map((p) => ({ piece: p.piece, count: p.count, role: p.role, how: p.how, click: p.click })), characters: (d.characters || []).map((c) => c.name || c).slice(0, 6), palette: d.palette, look: d.look, decided: (d.decided || []).slice(0, 12), mustKeep: (d.mustKeep || []).slice(0, 8) });
    const brief = `Write the game sketch for this design.\nDesign (JSON): ${JSON.stringify(pick(design))}\nThe kid's own words: ${JSON.stringify((Array.isArray(said) ? said : []).slice(-12))}`;
    const messages = [{ role: "user", content: brief }];
    const t0 = Date.now();
    let code = await ask(messages, 85_000), problem = check(code);
    const left = 112_000 - (Date.now() - t0);
    if (problem && left > 20_000) {
      messages.push({ role: "assistant", content: code.slice(0, 20000) }, { role: "user", content: `That did not work: ${problem}. Reply with the corrected full code only.` });
      code = await ask(messages, left); problem = check(code);
    }
    if (problem) return json({ error: "bad_code", info: last, head: code.slice(0, 160), tail: code.slice(-200), len: code.length, message: "Hoot wrote a sketch that would not run (" + problem + "). Try again." }, 502);
    return json({ code, model: MODEL });
  } catch (e) { return fail(e); }
}
