import { BOARD_H, BOARD_W } from "../../board/space";
import { textBothSides } from "../seats";
import type { VerbInstance, VerbParams } from "../types";
import type { Light, Thing, World } from "../world";
import { bool, deg, list, num, str } from "./util";

// Light verbs: pieces as lanterns/torches, darkness, finding things in the light.

const COLORS = ["#ffd166", "#7bdff2", "#f7a8d8", "#b8f2a6", "#ffb07c", "#c8b6ff", "#ff8fab", "#9be7ff"];

/** beam — a piece casts a cone of light where it points. Turn it to sweep. */
export function beam(world: World, u: VerbParams = {}): VerbInstance {
  const role = str(u, "role", "lantern");
  const range = num(u, "range", 560);
  const half = deg(num(u, "angle", 60) / 2);
  return {
    update() {
      for (const c of world.piecesWith(role)) {
        world.lights.push({
          x: c.x, y: c.y, r: range, dir: deg(c.orientation), half,
          color: COLORS[(c.glyphId - 1) % COLORS.length], glyph: c.glyphId,
        });
      }
    },
    draw(g, layer) {
      if (layer !== "over") return;
      for (const l of world.lights) {
        if (l.dir === undefined) continue;
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = 0.12;
        g.fillStyle = l.color;
        g.beginPath();
        g.moveTo(l.x, l.y);
        g.arc(l.x, l.y, l.r, l.dir - (l.half ?? 0), l.dir + (l.half ?? 0));
        g.closePath();
        g.fill();
        g.restore();
        g.beginPath();
        g.arc(l.x, l.y, 92, 0, Math.PI * 2);
        g.strokeStyle = l.color;
        g.lineWidth = 6;
        g.stroke();
      }
    },
  };
}

/** glow — fingers (or a piece role) make a small round light. */
export function glow(world: World, u: VerbParams = {}): VerbInstance {
  const role = str(u, "role", "finger");
  const radius = num(u, "radius", 110);
  return {
    update() {
      for (const c of world.piecesWith(role)) {
        world.lights.push({ x: c.x, y: c.y, r: radius, color: "#fff", glyph: c.glyphId });
      }
    },
  };
}

/** darkness — the table is night; only lights cut through. */
export function darkness(world: World, u: VerbParams = {}): VerbInstance {
  const alpha = num(u, "alpha", 0.97);
  const stars = bool(u, "stars", true);
  const canvas = document.createElement("canvas");
  canvas.width = BOARD_W;
  canvas.height = BOARD_H;
  const d = canvas.getContext("2d")!;
  const sky = Array.from({ length: 90 }, () => ({
    x: Math.random() * BOARD_W, y: Math.random() * BOARD_H, r: Math.random() * 1.8 + 0.4,
  }));
  return {
    draw(g, layer) {
      if (layer !== "over") return;
      d.globalCompositeOperation = "source-over";
      d.clearRect(0, 0, BOARD_W, BOARD_H);
      d.fillStyle = `rgba(6, 8, 24, ${alpha})`;
      d.fillRect(0, 0, BOARD_W, BOARD_H);
      if (stars) {
        d.fillStyle = "#fff";
        for (const s of sky) {
          d.globalAlpha = 0.4 + 0.4 * Math.sin(world.time * 2 + s.x);
          d.beginPath(); d.arc(s.x, s.y, s.r, 0, Math.PI * 2); d.fill();
        }
        d.globalAlpha = 1;
      }
      d.globalCompositeOperation = "destination-out";
      for (const l of world.lights) {
        const grad = d.createRadialGradient(l.x, l.y, 10, l.x, l.y, l.r);
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(l.dir === undefined ? 0.2 : 0.75, "rgba(0,0,0,0.88)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        d.fillStyle = grad;
        d.beginPath();
        if (l.dir !== undefined) {
          d.moveTo(l.x, l.y);
          d.arc(l.x, l.y, l.r, l.dir - (l.half ?? 0), l.dir + (l.half ?? 0));
          d.closePath();
          d.fill();
          d.beginPath();
          d.arc(l.x, l.y, 110, 0, Math.PI * 2);
        } else {
          d.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        }
        d.fill();
      }
      g.drawImage(canvas, 0, 0);
      // found things glow through the dark so everyone sees progress
      for (const t of world.things) {
        if (!t.data.found) continue;
        g.save();
        g.shadowColor = world.style.palette.glow;
        g.shadowBlur = 30;
        g.font = `${Math.round((t.look.size ?? 72) * 1.15)}px serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(t.look.emoji ?? "✨", t.x, t.y);
        g.restore();
      }
    },
  };
}

/**
 * find — shine light on hidden things long enough and they're found.
 * Shy things need several lights at once (teamwork). Finding them all wins
 * the round; each new round adds more.
 */
/** Is (x, y) inside this one light? */
function inLight(l: Light, x: number, y: number): boolean {
  const dx = x - l.x;
  const dy = y - l.y;
  const d = Math.hypot(dx, dy);
  if (d > l.r) return false;
  if (l.dir === undefined || d < 70) return true;
  let diff = Math.atan2(dy, dx) - l.dir;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  return Math.abs(diff) <= (l.half ?? Math.PI);
}

/**
 * find — shine light on hidden things long enough and they're found.
 * Shy things need several lights at once (teamwork). Finding them all wins
 * the round; each new round adds more.
 *
 * confirm: "click" turns it into a camera game: light *spots* a critter (its
 * eyes shine), then you click your lantern to snap its photo into the album.
 * A click works with a printed button piece or, without custom pieces, a
 * finger tap beside the lantern. The littlest player can tap a spotted
 * critter directly to snap it.
 */
export function find(world: World, u: VerbParams = {}): VerbInstance {
  const tag = str(u, "tag", "hidden");
  const time = num(u, "time", 0.7);
  const shyTag = str(u, "shyTag", "shy");
  const shyNeeds = num(u, "shyNeeds", 2);
  const points = num(u, "points", 1);
  const label = str(u, "label", "found");
  const winText = str(u, "winText", "Everyone found! 🎉");
  const confetti = list<string>(u, "confetti", ["🎉", "⭐", "✨"]);
  const confirm = str(u, "confirm", "auto");
  const flashes: { l: Light; t0: number }[] = [];
  const flying: { emoji: string; x: number; y: number; t0: number }[] = [];
  const album: string[] = []; // keepsake: survives rounds
  let spottedSince = 0;

  const slot = (i: number): { x: number; y: number } => ({ x: BOARD_W / 2 + 250 + (i % 14) * 56, y: BOARD_H - 46 });

  const snap = (t: Thing, x: number, y: number): void => {
    t.data.found = true;
    t.data.spotted = false;
    t.data.scale = 1.15;
    world.fx.burst(t.x, t.y, world.style.palette.glow, 22);
    world.sfx.play("shutter");
    world.sfx.play("chime", 1 + Math.random() * 0.25);
    world.award(null, points, t.x, t.y);
    flying.push({ emoji: t.look.emoji ?? "📷", x, y, t0: world.time });
    world.log("snap", { kind: t.kind });
  };

  const flash = (l: Light): void => {
    flashes.push({ l: { ...l }, t0: world.time });
    world.fx.kick(4);
  };

  return {
    update(dt) {
      if (world.betweenRounds) return;
      const all = world.withTag(tag);
      for (const t of all) {
        if (t.data.found) continue;
        const needs = t.tags.has(shyTag) ? shyNeeds : 1;
        const n = world.lightAt(t.x, t.y);
        const lit = ((t.data.lit as number) ?? 0);
        const next = n >= needs ? lit + dt : Math.max(0, lit - dt * 0.5);
        if (n > 0 && lit === 0) world.sfx.play("tick", 1.5);
        t.data.lit = next;
        // tremble while being found so kids know they're close
        t.data.scale = 1 + Math.min(1, next / time) * 0.15 * Math.sin(world.time * 40);
        if (next >= time) {
          if (confirm === "auto") {
            t.data.found = true;
            t.data.scale = 1.15;
            world.fx.burst(t.x, t.y, world.style.palette.glow, 22);
            world.fx.ring(t.x, t.y, world.style.palette.glow);
            world.sfx.play("chime", 1 + Math.random() * 0.25);
            world.award(null, points, t.x, t.y);
          } else if (!t.data.spotted) {
            t.data.spotted = true;
            if (!spottedSince) spottedSince = world.time;
            world.sfx.play("sparkle", 1.2);
            world.fx.ring(t.x, t.y, world.style.palette.glow, 90);
          }
        } else if (t.data.spotted && next < time * 0.5) t.data.spotted = false;
        if (t.data.spotted) t.data.scale = 1.08 + Math.sin(world.time * 6) * 0.04;
      }

      if (confirm === "click") {
        // Click a lantern: photograph every spotted critter in its beam.
        for (const c of world.input.clicks) {
          const lights = world.lights.filter((l) => l.glyph === c.contact.glyphId);
          lights.forEach(flash);
          const hits = all.filter((t) => t.data.spotted && !t.data.found && lights.some((l) => inLight(l, t.x, t.y)));
          if (hits.length) hits.forEach((t) => snap(t, t.x, t.y));
          else {
            world.sfx.play("shutter");
            world.sfx.play("boop", 0.5);
            world.fx.float(c.contact.x, c.contact.y - 120, "Too blurry!", "#c9c4e0", 34);
            world.log("blurry", { glyph: c.contact.glyphId });
          }
        }
        // The littlest player: tap a spotted critter to snap it.
        for (const tap of world.input.taps) {
          const t = all.find((x) => x.data.spotted && !x.data.found && Math.hypot(x.x - tap.x, x.y - tap.y) < 80);
          if (t) {
            flash({ x: tap.x, y: tap.y, r: 140, color: "#fff", glyph: 0 });
            snap(t, tap.x, tap.y);
          }
        }
        if (!all.some((t) => t.data.spotted && !t.data.found)) spottedSince = 0;
      }

      for (let i = flying.length - 1; i >= 0; i--) {
        if (world.time - flying[i].t0 > 0.7) {
          album.push(flying[i].emoji);
          flying.splice(i, 1);
        }
      }

      if (all.length > 0 && all.every((t) => t.data.found)) {
        world.celebrate(winText, `Round ${world.round + 1} coming up…`);
        world.fx.confetti(BOARD_W / 2, BOARD_H / 2, confetti, 20);
        world.nextRoundIn(3.5);
      }
    },
    draw(g, layer) {
      if (layer === "over") {
        // spotted critters' eyes shine through the dark
        for (const t of world.withTag(tag)) {
          if (!t.data.spotted || t.data.found) continue;
          const s = (t.look.size ?? 72) * 0.12;
          g.save();
          g.shadowColor = "#fff6c2";
          g.shadowBlur = 18;
          g.fillStyle = "#fffbe6";
          g.beginPath(); g.arc(t.x - s, t.y - s * 0.6, s * 0.55, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.arc(t.x + s, t.y - s * 0.6, s * 0.55, 0, Math.PI * 2); g.fill();
          g.restore();
        }
        // camera flashes
        for (let i = flashes.length - 1; i >= 0; i--) {
          const { l, t0 } = flashes[i];
          const a = 1 - (world.time - t0) / 0.3;
          if (a <= 0) { flashes.splice(i, 1); continue; }
          g.save();
          g.globalAlpha = 0.75 * a;
          g.fillStyle = "#ffffff";
          g.beginPath();
          if (l.dir !== undefined) { g.moveTo(l.x, l.y); g.arc(l.x, l.y, l.r, l.dir - (l.half ?? 0), l.dir + (l.half ?? 0)); g.closePath(); }
          else g.arc(l.x, l.y, l.r, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        return;
      }
      if (layer !== "hud") return;
      const all = world.withTag(tag);
      const found = all.filter((t) => t.data.found).length;
      textBothSides(g, `${found} / ${all.length} ${label}`, 42, `bold 34px ${world.style.font}`, world.style.palette.ink);
      if (confirm === "click" && spottedSince && world.time - spottedSince > 2.5) {
        textBothSides(g, "Click your lantern to snap the picture!", 86, `bold 26px ${world.style.font}`, world.style.palette.glow);
      } else if (all.some((t) => t.tags.has(shyTag) && !t.data.found)) {
        textBothSides(g, `${all.find((t) => t.tags.has(shyTag))?.look.emoji ?? ""} Shy ones need ${shyNeeds} lights at once!`, 86, `24px ${world.style.font}`, world.style.palette.glow);
      }
      if (confirm !== "click") return;
      // the photo album: polaroids along the bottom edge (the keepsake)
      const polaroid = (x: number, y: number, emoji: string, scale = 1, tilt = 0): void => {
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        g.scale(scale, scale);
        g.fillStyle = "#fbfaf5";
        g.shadowColor = "rgba(0,0,0,0.4)";
        g.shadowBlur = 8;
        g.fillRect(-22, -26, 44, 52);
        g.shadowBlur = 0;
        g.fillStyle = "#1d2b3a";
        g.fillRect(-18, -22, 36, 34);
        g.font = "24px serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(emoji, 0, -5);
        g.restore();
      };
      const shown = album.slice(-14);
      shown.forEach((e, i) => polaroid(slot(i).x, slot(i).y, e, 1, ((i * 37) % 7 - 3) * 0.03));
      for (const f of flying) {
        const k = Math.min(1, (world.time - f.t0) / 0.7);
        const e = k * k * (3 - 2 * k);
        const to = slot(Math.min(album.length, 13));
        polaroid(f.x + (to.x - f.x) * e, f.y + (to.y - f.y) * e, f.emoji, 2.2 - 1.2 * e, (1 - e) * 0.5);
      }
    },
  };
}
