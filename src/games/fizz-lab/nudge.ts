import type { VerbInstance } from "../../engine/types";
import type { MixInstance } from "../../engine/verbs/mix";
import type { World } from "../../engine/world";
import { ELEMENTS, react, type ElementId } from "./elements";

// The idle nudge — Fizz Lab's own behaviour, written here in the game folder
// rather than in the engine. It shows how a game adds custom logic: a pure
// function that decides (easy to test), and a small VerbInstance that reads the
// world and draws.
//
// When nobody has made anything for `after` seconds, two beakers on the table
// that *can* react start to glow softly in the colour of what they'd make —
// "try us!" — with a dotted line between them if they're too far apart to
// pour. It prefers a pair that makes something not in the Lab Book yet. No
// text, no timer, nothing to fail: it stops the moment anything is made.

export interface BenchBeaker {
  glyph: number;
  x: number;
  y: number;
  content: string;
}

export interface Nudge {
  a: BenchBeaker;
  b: BenchBeaker;
  result: ElementId;
  /** Would this be a new page in the Lab Book? */
  isNew: boolean;
}

/** Has it been quiet for long enough? */
export function isQuiet(now: number, lastMade: number, after: number): boolean {
  return now - lastMade >= after;
}

/**
 * Which two beakers to point out: a pair that reacts, new discoveries first,
 * then whichever pair is closest together (the easiest one to try).
 */
export function pickNudge(beakers: readonly BenchBeaker[], discovered: ReadonlySet<string>): Nudge | undefined {
  let best: Nudge | undefined;
  let bestD = Infinity;
  for (let i = 0; i < beakers.length; i++) {
    for (let j = i + 1; j < beakers.length; j++) {
      const a = beakers[i];
      const b = beakers[j];
      const result = react(a.content, b.content);
      if (!result) continue;
      const isNew = !discovered.has(result);
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const better = !best || (isNew && !best.isNew) || (isNew === best.isNew && d < bestD);
      if (better) {
        best = { a, b, result, isNew };
        bestD = d;
      }
    }
  }
  return best;
}

export function idleNudge(world: World, opts: { lab: MixInstance; role: string; after: number; reach: number }): VerbInstance {
  let lastMade = 0;
  let current: Nudge | undefined;
  let shownFor = ""; // so each nudge is logged once
  world.on("reaction", () => {
    lastMade = world.time;
  });

  const bench = (): BenchBeaker[] =>
    world.piecesWith(opts.role).map((c) => ({ glyph: c.glyphId, x: c.x, y: c.y, content: opts.lab.contentOf(c.glyphId) }));

  return {
    onRound() {
      lastMade = world.time;
    },
    update() {
      const beakers = bench();
      // The quiet clock only runs while there's something to mix.
      if (beakers.length < 2) lastMade = world.time;
      current = isQuiet(world.time, lastMade, opts.after) ? pickNudge(beakers, opts.lab.discovered) : undefined;
      const key = current ? `${current.a.glyph}+${current.b.glyph}>${current.result}` : "";
      if (key && key !== shownFor) {
        world.log("nudge", { a: current!.a.content, b: current!.b.content, result: current!.result });
        world.sfx.play("sparkle");
      }
      shownFor = key;
    },
    draw(g, layer) {
      if (layer !== "over" || !current) return;
      const { a, b, result } = current;
      const color = ELEMENTS[result].color;
      const beat = 0.5 + 0.5 * Math.sin(world.time * 4);
      g.save();
      g.strokeStyle = color;
      g.lineCap = "round";
      if (Math.hypot(a.x - b.x, a.y - b.y) > opts.reach) {
        // too far apart to pour: a dotted trail says "bring us together"
        g.globalAlpha = 0.35 + 0.25 * beat;
        g.lineWidth = 8;
        g.setLineDash([4, 26]);
        g.lineDashOffset = -world.time * 40;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        g.setLineDash([]);
      }
      for (const c of [a, b]) {
        g.globalAlpha = 0.35 + 0.45 * beat;
        g.lineWidth = 10;
        g.beginPath();
        g.arc(c.x, c.y, 118 + beat * 14, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
    },
  };
}
