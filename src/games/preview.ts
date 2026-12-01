import type { InputFrame } from "../board/input";
import type { Game } from "./types";

/**
 * A throwaway playable sketch of a kid's design. The Studio asks Claude to write the body of a small
 * game (see api/preview.js); the player runs it here, inside a sandboxed iframe, on the same
 * simulator, pieces and touch as every other game. The finished, reviewed version is built later by
 * the workshop as a real code-first game.
 */
export interface PreviewApi {
  W: number; H: number;
  /** Stable 0,1,2… index for each distinct piece (glyphId) in the order they first appear. */
  roleOf(glyphId: number): number;
  sfx: { note(freq: number, dur?: number, type?: OscillatorType, vol?: number): void };
  rand(): number;
}
interface PreviewGame { update(input: InputFrame, dt: number): void; draw(ctx: CanvasRenderingContext2D): void }

let actx: AudioContext | null = null;
function note(freq: number, dur = 0.15, type: OscillatorType = "sine", vol = 0.1): void {
  try {
    actx ??= new AudioContext();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch { /* no audio here */ }
}

export function createPreview(): Game & { load(code: string): string | null } {
  let inner: PreviewGame | null = null, error = "", title = "Preview";
  const roles = new Map<number, number>();
  const api: PreviewApi = {
    W: 1920, H: 1080,
    roleOf(g) { if (!roles.has(g)) roles.set(g, roles.size); return roles.get(g)!; },
    sfx: { note }, rand: Math.random,
  };
  return {
    id: "preview",
    get name() { return title; },
    load(code) {
      try {
        roles.clear(); error = "";
        const made = new Function("api", code)(api) as PreviewGame & { title?: string };
        if (!made || typeof made.update !== "function" || typeof made.draw !== "function") throw new Error("the game must return { update, draw }");
        inner = made; title = made.title || "Preview"; return null;
      } catch (e) { inner = null; error = String((e as Error)?.message || e); return error; }
    },
    update(input, dt) {
      if (!inner) return;
      try { inner.update(input, dt); } catch (e) { error = "Oops: " + String((e as Error)?.message || e); inner = null; }
    },
    draw(ctx) {
      if (inner) { try { inner.draw(ctx); return; } catch (e) { error = "Oops: " + String((e as Error)?.message || e); inner = null; } }
      ctx.fillStyle = "#1b1f3a"; ctx.fillRect(0, 0, 1920, 1080);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "600 44px system-ui, sans-serif";
      ctx.fillText(error ? "This preview got stuck" : "Hoot is getting your game ready…", 960, 500);
      if (error) { ctx.font = "26px system-ui, sans-serif"; ctx.fillStyle = "#c8cdf0"; ctx.fillText(error.slice(0, 120), 960, 560); }
    },
  };
}
