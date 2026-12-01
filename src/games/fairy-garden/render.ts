// Fairy Garden — drawing. Everything heavy is a pre-lit clay sprite (sprites.ts);
// a frame is one background blit plus a few hundred small stamps, so it holds
// 60 fps at 1920x1080. Light is the clock: there are no numbers anywhere.

import type { Layer, VerbInstance } from "../../engine/types";
import type { World } from "../../engine/world";
import { bead, canvas, ctxOf, glow, hexA, mix, stamp, type Ctx } from "./art";
import frauncesUrl from "./assets/fraunces.woff2?inline";
import {
  BED_R, BOOK, DISH_SEEDS, FAMILIES, FAMILY_IDS, H, OOPS_IDS, POND, POTIONS, RARE_IDS, SEED_IDS, SPECIES, W,
  blend, flip, guestPlace, releaseZone, speciesId, spriteId, thirstOf, type BedId, type SeedId,
} from "./data";
import type { Garden, GardenState, PieceState } from "./garden";
import { dotPositions, isMoving, isSulking, lightAt, stageOf, type Bed } from "./logic";
import {
  C, CUP_PLACES, FONT, PANEL, againIcon, bookBase, bubbleSprite, buildBackground, creatureSprite, cupFill, cupSprite, dropSprite, emptyDot, heartIcon,
  hollowSprite, lampIcon, moonDot, panelBase, plantSprite, potionBead, pressedDot, seedSprite, shadeIcon, silhouetteSprite, sunIcon, tokenBody, tokenNose, waterBead,
} from "./sprites";
import { tuning } from "./tuning";

const TAU = Math.PI * 2;
const rad = (d: number): number => (d * Math.PI) / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const outBack = (t: number): number => 1 + 2.9 * Math.pow(t - 1, 3) + 1.9 * Math.pow(t - 1, 2);

export function gardenView(world: World, garden: Garden): VerbInstance {
  const st: GardenState = garden.state;
  let bg: HTMLCanvasElement | null = null;
  let books: HTMLCanvasElement | null = null;
  let booksVersion = -1;
  let fontReady = 0;
  let lastPromptKind = "";
  const trail: { x: number; y: number; t: number }[] = [];

  // The one string in the game is set in Fraunces (embedded; nothing is fetched).
  try {
    const face = new FontFace("Fraunces", `url(${frauncesUrl}) format("woff2")`, { weight: "600" });
    document.fonts.add(face);
    void face.load().then(() => {
      fontReady = 1;
      st.bookVersion++;
    }).catch(() => undefined);
  } catch {
    /* the serif fallback is fine */
  }

  const near = (y: number): boolean => y >= H / 2;
  const dayS = (): number => tuning.dayLength.value * 60;
  const light = (): ReturnType<typeof lightAt> => lightAt(st.clock, dayS());
  const pieces = (): PieceState[] => [...st.pieces.values()].filter((p) => p.on);

  function beads(g: Ctx, x: number, y: number, r: number, n: number, color: string, size: number, alpha = 1, off = 0): void {
    const b = bead(color, size);
    g.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const a = off + (i * TAU) / n;
      g.drawImage(b, x + r * Math.cos(a) - b.width / 2, y + r * Math.sin(a) - b.height / 2);
    }
    g.globalAlpha = 1;
  }
  function screen(g: Ctx, color: string, x: number, y: number, r: number, alpha: number): void {
    if (alpha <= 0.01) return;
    g.save();
    g.globalCompositeOperation = "screen";
    g.globalAlpha = clamp(alpha);
    const s = glow(color, 128);
    g.drawImage(s, x - r, y - r, r * 2, r * 2);
    g.restore();
  }

  // ---------------------------------------------------------------- ground
  function drawGround(g: Ctx): void {
    bg ??= buildBackground();
    g.drawImage(bg, 0, 0);
    const L = light();
    const t = st.time;
    // The pond is the only clock: the sun crosses it, then the moon rises in it.
    const sx = POND.x - 30 + 60 * L.sun, sy = POND.y - 4 + Math.sin(L.sun * Math.PI) * -8;
    const moon = L.dark;
    const col = mix("#fff3c4", "#e8eeff", moon);
    screen(g, mix(C.glow, "#cfd8ff", moon), sx, sy, 34 + (st.moonFullAt >= 0 ? 16 : 0), 0.75);
    g.fillStyle = col;
    g.beginPath();
    g.arc(sx, sy, 12, 0, TAU);
    g.fill();
    if (moon > 0.5) {
      // tonight's moon fills as guests arrive
      const p = clamp(st.welcomed.size / tuning.guestsNeeded.value);
      g.fillStyle = hexA("#1f5f7a", 0.75 * (1 - p));
      g.beginPath();
      g.arc(sx + 5, sy - 2, 11, 0, TAU);
      g.fill();
    }
    g.strokeStyle = "rgba(223,246,255,0.7)";
    g.lineWidth = 4;
    g.lineCap = "round";
    g.beginPath();
    g.arc(POND.x, POND.y, POND.r - 14, rad(20) + Math.sin(t * 0.7) * 0.1 * (1 - st.calm), rad(70));
    g.stroke();

    if (!st.firstPlanted && !st.toy) drawHint(g);

    // cast shadows of the pieces: short in the morning, long by twilight
    const sh = glow("#101c1c", 110, 0.85);
    for (const p of pieces()) {
      g.globalAlpha = 0.5 * (1 - L.dark * 0.6);
      g.drawImage(sh, p.x - 110 + 10 * L.shadow, p.y - 110 + 14 * L.shadow, 220 + 14 * L.shadow, 220 + 14 * L.shadow);
    }
    g.globalAlpha = 1;

    st.beds.forEach((bed, i) => drawBed(g, bed, i));
  }

  function drawHint(g: Ctx): void {
    // No words: one seed pulses in each dish and a ghost fingertip slides to a bed.
    const t = st.time;
    const paths: [{ x: number; y: number }, { x: number; y: number }][] = [
      [DISH_SEEDS[0], { x: 380, y: 330 }],
      [flip(DISH_SEEDS[2]), { x: 1540, y: 330 }],
    ];
    for (const [a, b] of paths) {
      const pulse = 0.5 + 0.5 * Math.sin(t * TAU);
      screen(g, C.glow, a.x, a.y, 56 + pulse * 12, 0.7);
      const n = 12;
      const dot = bead(C.glow, 3.2);
      for (let i = 1; i < n; i++) {
        const k = i / n;
        const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 50;
        if (Math.hypot(x - b.x, y - b.y) < BED_R + 14) continue;
        g.globalAlpha = 0.55;
        g.drawImage(dot, x - dot.width / 2, y - dot.height / 2);
      }
      g.globalAlpha = 1;
      const k = (t * 0.45) % 1.3;
      if (k < 1) {
        const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 50;
        const tip = bead("#ffffff", 9);
        g.globalAlpha = 0.9 * Math.sin(k * Math.PI) + 0.1;
        g.drawImage(tip, x - tip.width / 2, y - tip.height / 2);
        g.globalAlpha = 1;
      }
    }
  }

  function draggedPlant(id: BedId): boolean {
    for (const d of st.drags.values()) if (d.kind === "plant" && d.active && d.bed === id) return true;
    return false;
  }

  function drawBed(g: Ctx, bed: Bed, i: number): void {
    const f = st.bedFx[bed.id];
    const t = st.time;
    if (bed.tint && bed.seed) screen(g, bed.tint, bed.x, bed.y, 170, 0.22);
    if ((!bed.seed && !bed.stink) || draggedPlant(bed.id)) {
      stamp(g, hollowSprite(), bed.x, bed.y);
      return;
    }
    const thirst = bed.seed ? thirstOf(bed.seed, st.rules.thirstiest) : 1;
    const sprite = plantSprite(bed.stink ? "stinkweed" : bed.seed!, bed.stink ? 4 : stageOf(bed.water, thirst, bed.bloomed));
    // alive: sway, squash and stretch on each drop, a shake while something rustles inside
    const since = t - (f?.grewAt ?? -9);
    const pop = since < 0.3 ? Math.sin((since / 0.3) * Math.PI) * 0.14 * (1 - since / 0.3) + (since < 0.08 ? -0.06 : 0) : 0;
    let rot = Math.sin(t * 1.1 + i * 1.7) * rad(1.5) * (1 - st.calm);
    let ox = 0, oy = 0, sx = 1 + pop, sy = 1 + pop * 0.6;
    if (bed.guest) {
      const hush = st.welcomes.get(bed.id)?.stage === "hush";
      ox = Math.sin(t * 38 + i) * (hush ? 1.2 : 3);
      rot += Math.sin(t * 31) * rad(hush ? 0.6 : 1.6);
    }
    if (isSulking(bed, st.rules)) {
      // it leans toward the light it wants and droops; bent grass points the way
      const dir = bed.sun ? 1 : -1;
      ox += dir * 12;
      rot += dir * rad(7);
      sx *= 0.9;
      sy *= 0.9;
      const dot = bead("#e9f7c8", 3);
      for (let k = 0; k < 4; k++) {
        const wob = Math.sin(t * 2 - k * 0.6) * 4;
        g.globalAlpha = 0.75 - k * 0.14;
        g.drawImage(dot, bed.x + dir * (BED_R + 34 + k * 24) - dot.width / 2, bed.y + wob - dot.height / 2);
      }
      g.globalAlpha = 1;
    }
    stamp(g, sprite, bed.x + ox, bed.y + oy, rot, sx, sy);
    if (bed.brim >= 0) {
      // one drop too many, brimming: sip it back before it turns into a puddle
      g.strokeStyle = hexA("#bfeeff", 0.85);
      g.lineWidth = 6;
      g.beginPath();
      g.arc(bed.x, bed.y, BED_R - 20 + bed.brim * 16, 0, TAU);
      g.stroke();
    }
    if (bed.bloomed && !bed.stink) {
      stamp(g, cupSprite(), bed.x + ox, bed.y);
      if (bed.cup.length === 2) {
        const fam = FAMILIES[blend(bed.cup[0], bed.cup[1])];
        const sw = t - (f?.swirlAt ?? -9);
        stamp(g, cupFill(fam.color, true), bed.x + ox, bed.y, sw < 0.5 ? (1 - sw / 0.5) * 7 : 0, sw < 0.5 ? 0.6 + 0.4 * (sw / 0.5) : 1);
      } else if (bed.cup.length === 1) {
        stamp(g, cupFill(POTIONS[bed.cup[0]].color, false), bed.x + ox + CUP_PLACES[0].x, bed.y + CUP_PLACES[0].y, rad(CUP_PLACES[0].rot));
      }
    }
  }

  // ---------------------------------------------------------------- things
  function drawNight(g: Ctx): void {
    const L = light();
    if (L.warm > 0.01) {
      g.save();
      g.globalCompositeOperation = "soft-light";
      g.fillStyle = hexA("#ffb060", 0.22 * L.warm);
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    if (L.dark > 0.01) {
      // twilight: the sun side drops to the shade value, and below it
      g.save();
      g.globalCompositeOperation = "multiply";
      g.fillStyle = mix("#ffffff", "#3a4a8c", L.dark * 0.92);
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    for (const bed of st.beds) {
      const t = st.time;
      if (bed.seed === "glowcap" && bed.bloomed) screen(g, "#b79aff", bed.x, bed.y, 250, 0.5 + L.dark * 0.3);
      else if (bed.bloomed && L.dark > 0) screen(g, C.glow, bed.x, bed.y, 150, 0.28 * L.dark);
      if (bed.guest) {
        const col = SPECIES[bed.guest.species].color;
        const pulse = 0.5 + 0.5 * Math.sin(t * 5);
        screen(g, col, bed.x, bed.y, 230 + pulse * 20, 0.55);
        // shake marks
        g.strokeStyle = "rgba(243,234,255,0.95)";
        g.lineWidth = 5;
        g.lineCap = "round";
        const j = Math.sin(t * 30) * 0.05;
        for (const [a, r0] of [[206, 104], [222, 114], [190, 114], [326, 104], [342, 114], [310, 114]]) {
          g.beginPath();
          g.arc(bed.x, bed.y, r0, rad(a - 5) + j, rad(a + 5) + j);
          g.stroke();
        }
      }
    }
  }

  function drawDots(g: Ctx): void {
    for (const bed of st.beds) {
      if (!bed.seed || bed.bloomed) continue;
      const f = st.bedFx[bed.id];
      if (!f || Number.isNaN(f.dotShown)) continue;
      const n = thirstOf(bed.seed, st.rules.thirstiest);
      const pos = dotPositions(bed, n, f.dotShown);
      const since = st.time - f.grewAt;
      pos.forEach((p, i) => {
        if (i < bed.water) {
          const justNow = i === bed.water - 1 && since < 0.3;
          stamp(g, waterBead(), p.x, p.y, 0, justNow ? outBack(clamp(since / 0.3)) : 1);
        } else stamp(g, emptyDot(), p.x, p.y);
      });
    }
  }

  function hushActive(): { x: number; y: number; progress: number; hold: number } | null {
    for (const w of st.welcomes.values()) {
      if (w.stage !== "hush") continue;
      const l = pieces().find((p) => p.role === "lantern");
      const bed = st.beds.find((b) => b.id === w.bed)!;
      const at = w.via === "lantern" && l ? l : bed;
      return { x: at.x, y: at.y, progress: w.progress, hold: w.hold };
    }
    return null;
  }

  function drawHalos(g: Ctx): void {
    const t = st.time;
    const L = light();
    const hush = hushActive();
    for (const p of pieces()) {
      const since = t - p.placedAt;
      const pop = since < 0.18 ? 0.6 + 0.48 * outBack(since / 0.18) / 1.0 : 1;
      const moving = isMoving(p.still, t);
      const breathe = hush && !moving ? 0 : Math.sin((t * TAU) / 4 + p.glyph) * 2 * (1 - st.calm);
      const x = p.hx, y = p.hy;
      const dim = hush && !moving ? 0.6 : 1;
      if (p.role === "red" || p.role === "yellow" || p.role === "blue") {
        const col = p.role === "red" ? "#ff6a5c" : p.role === "yellow" ? "#ffd23c" : "#6aa8ff";
        const flash = clamp(1 - (t - p.tickAt) / 0.25);
        // a pool of the potion's own colour; at lights-out it doubles (the bottle itself cannot glow)
        g.save();
        g.globalCompositeOperation = "screen";
        g.strokeStyle = hexA(col, clamp((0.34 + L.dark * 0.34 + flash * 0.3) * dim));
        g.lineWidth = 30;
        g.beginPath();
        g.arc(x, y, (98 + breathe) * pop, 0, TAU);
        g.stroke();
        g.lineWidth = 46;
        g.strokeStyle = hexA(col, clamp((0.12 + L.dark * 0.2) * dim));
        g.stroke();
        g.restore();
        g.strokeStyle = hexA(col, 0.95 * dim);
        g.lineWidth = 4;
        g.beginPath();
        g.arc(x, y, (97 + breathe) * pop, 0, TAU);
        g.stroke();
        g.strokeStyle = hexA("#ffffff", 0.7 * dim);
        g.lineWidth = 1.5;
        g.stroke();
      } else if (p.role === "canA" || p.role === "canB") {
        const active = t - p.tickAt < 2 && p.pour;
        if (active && p.pour) {
          // the travelled arc: starts where this turn began, one big bead per drop
          const dir = p.pour.dir;
          const span = ((p.a - p.arcFrom) * dir + 720) % 360;
          const fade = clamp(2 - (t - p.tickAt) * 1.2);
          const small = bead("#9fe4ff", 3.2), big = bead("#9fe4ff", 8);
          g.globalAlpha = fade;
          for (let d = 0; d <= span + 0.5; d += 7.5) {
            const a = rad(p.arcFrom + d * dir);
            const b = d > 1 && Math.abs(d % 45) < 0.5 ? big : small;
            g.drawImage(b, x + 98 * Math.cos(a) - b.width / 2, y + 98 * Math.sin(a) - b.height / 2);
          }
          g.globalAlpha = 1;
        } else beads(g, x, y, (106 + breathe) * pop, 22, C.glow, 3.6, 0.9 * dim, p.glyph);
      } else if (p.role === "lantern") {
        const g0 = st.lantern.carrying;
        const col = g0 ? SPECIES[g0.species].color : "#ffd98a";
        screen(g, g0 ? col : "#ffcc66", x, y, 230, 0.55 + L.dark * 0.3 + (hush ? 0.15 : 0));
        // the jar's clear ring (69..95 px) is where the screen shines up through the real lantern
        g.save();
        g.globalCompositeOperation = "screen";
        g.strokeStyle = hexA(col, g0 ? 0.95 : 0.5 + 0.12 * Math.sin((t * TAU) / 4));
        g.lineWidth = 26;
        g.beginPath();
        g.arc(x, y, 82, 0, TAU);
        g.stroke();
        g.restore();
        if (g0) {
          // colour and motion, not a picture: a bright blob circles at half a turn a second
          const a = t * Math.PI;
          const blob = bead("#ffffff", 9);
          for (let k = 0; k < 5; k++) {
            g.globalAlpha = 1 - k * 0.2;
            g.drawImage(blob, x + 82 * Math.cos(a - k * 0.22) - blob.width / 2, y + 82 * Math.sin(a - k * 0.22) - blob.height / 2);
          }
          g.globalAlpha = 1;
        }
        beads(g, x, y, (122 + breathe) * pop, 18, "#ffd98a", 5.5, dim, rad(10));
      } else {
        beads(g, x, y, 100 * pop, 12, "#ffffff", 2.6, 0.5);
      }
      // the wobble: the one warning colour in the game, and only during a Hush
      if (hush && moving) {
        const b = bead(C.wobble, 5.4);
        for (let i = 0; i < 30; i++) {
          const r = 128 + (i % 2 ? 7 : -7) + Math.sin(t * 60 + i * 2.3) * 3;
          const a = rad(i * 12) + Math.sin(t * 40) * 0.03;
          g.drawImage(b, p.x + r * Math.cos(a) - b.width / 2, p.y + r * Math.sin(a) - b.height / 2);
        }
      }
      // the piece's own token (a real topper hides it)
      if (p.role) {
        const nose = tokenNose(p.role);
        if (nose) stamp(g, nose, p.x, p.y, rad(p.a));
        stamp(g, tokenBody(p.role), p.x, p.y, p.role === "yellow" ? rad(p.a) : 0);
      }
    }
  }

  function drawWater(g: Ctx): void {
    for (const d of st.drops) {
      const k = clamp(d.t / d.dur);
      const q = (a: number, b: number, c: number): number => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * b + k * k * c;
      const x = q(d.x0, d.cx, d.x1), y = q(d.y0, d.cy, d.y1);
      const dx = 2 * (1 - k) * (d.cx - d.x0) + 2 * k * (d.x1 - d.cx), dy = 2 * (1 - k) * (d.cy - d.y0) + 2 * k * (d.y1 - d.cy);
      // the stream, from the spout tip to the bed it locked to, whichever way the nose points
      g.lineCap = "round";
      g.strokeStyle = "rgba(14,42,51,0.25)";
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(d.x0 + 8, d.y0 + 10); g.quadraticCurveTo(d.cx + 8, d.cy + 10, d.x1 + 8, d.y1 + 10); g.stroke();
      g.strokeStyle = hexA(d.color, 0.9);
      g.lineWidth = 7;
      g.beginPath(); g.moveTo(d.x0, d.y0); g.quadraticCurveTo(d.cx, d.cy, d.x1, d.y1); g.stroke();
      g.strokeStyle = "rgba(230,251,255,0.9)";
      g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(d.x0 - 1.5, d.y0 - 1.5); g.quadraticCurveTo(d.cx - 1.5, d.cy - 1.5, d.x1 - 1.5, d.y1 - 1.5); g.stroke();
      stamp(g, dropSprite(d.color), x, y, Math.atan2(dy, dx) + (d.back ? Math.PI : 0));
    }
  }

  function drawCreature(g: Ctx, id: string, x: number, y: number, scale: number, far: boolean, twins = false, alpha = 1): void {
    const bob = Math.sin(st.time * 2.6 + x * 0.01) * 3 * (1 - st.calm);
    g.globalAlpha = alpha;
    if (twins) stamp(g, creatureSprite(id, 2, far), x + 46 * scale, y + bob * -1 + 8, 0, scale * 0.42);
    stamp(g, creatureSprite(id, 2, far), x, y + bob, 0, scale * 0.5);
    g.globalAlpha = 1;
  }

  function drawWelcomes(g: Ctx): void {
    const t = st.time;
    for (const w of st.welcomes.values()) {
      const bed = st.beds.find((b) => b.id === w.bed)!;
      const guest = bed.guest;
      if (!guest) continue;
      const id = guest.species;
      const hx = bed.x - 2, hy = bed.y + 44;
      if (w.stage === "hush") {
        const p = clamp(w.progress / w.hold);
        const duck = t - w.duckAt;
        // eyes first, in the petals; then the head. Any wobble and it ducks.
        const peek = duck < 0.2 ? 1 - duck / 0.2 : clamp((p - 0.12) * 3);
        const eyeA = duck < 0.2 ? 1 - duck / 0.2 : clamp(p * 8 + 0.4);
        const look = st.pieces.get(w.lookAt);
        const la = look && t - (look.still?.movedAt ?? -9) < 1.2 ? Math.atan2(look.y - hy, look.x - hx) : Math.PI / 2;
        for (const ex of [-9, 9]) {
          g.fillStyle = hexA("#ffffff", eyeA);
          g.beginPath(); g.arc(hx + ex, hy - 10, 6, 0, TAU); g.fill();
          g.fillStyle = hexA("#16101f", eyeA);
          g.beginPath(); g.arc(hx + ex + Math.cos(la) * 2.4, hy - 10 + Math.sin(la) * 2.4, 3.2, 0, TAU); g.fill();
        }
        if (peek > 0.02) {
          screen(g, C.glow, hx, hy, 80, 0.5 * peek);
          drawCreature(g, id, hx, hy + (1 - peek) * 18, 1.7 * (0.5 + 0.5 * peek), false, false, peek);
        }
      } else if (w.stage === "out") {
        // out it comes, and it looks at each long edge in turn
        const total = w.hold > 0 ? 1.4 : 0.7;
        const k = clamp(w.t / total);
        const far = k > 0.35 && k < 0.7;
        const hop = Math.abs(Math.sin(k * Math.PI * 3)) * 10;
        screen(g, C.glow, hx, hy, 84, 0.7);
        drawCreature(g, id, hx, hy - hop, 1.7 * outBack(clamp(w.t / 0.3)), far, guest.twins);
      } else {
        const l = pieces().find((p) => p.role === "lantern");
        const k = clamp(w.t / 0.5);
        const tx = l ? l.x : hx, ty = l ? l.y : hy;
        drawCreature(g, id, hx + (tx - hx) * k, hy + (ty - hy) * k - Math.sin(k * Math.PI) * 50, 1.7 - 1.0 * k, false, false, 1 - k * 0.3);
      }
    }
    for (const c of st.loose) {
      screen(g, SPECIES[c.guest.species].color, c.x, c.y, 90, 0.6);
      beads(g, c.x, c.y, 62, 10, C.glow, 3, 0.8, t * 0.8);
      drawCreature(g, c.guest.species, c.x, c.y, 1.6 * outBack(clamp((t - c.born) / 0.3)), !near(c.y), c.guest.twins);
    }
  }

  function carriedSpot(l: PieceState): { x: number; y: number; far: boolean } {
    // outside 105 px, on the holder's side; never under a book or off the table
    const far = !near(l.y);
    const base = far ? -90 : 90;
    for (const off of [0, 55, -55, 90, -90, 135, -135, 180]) {
      const a = rad(base + off);
      const x = l.x + 152 * Math.cos(a), y = l.y + 152 * Math.sin(a);
      if (x > 70 && x < W - 70 && y > 70 && y < H - 70 && !releaseZone(x, y)) return { x, y, far };
    }
    return { x: l.x, y: l.y + (far ? 152 : -152), far };
  }

  function drawCarried(g: Ctx): void {
    const t = st.time;
    const l = pieces().find((p) => p.role === "lantern");
    const g0 = st.lantern.carrying;
    if (!l || !g0) {
      trail.length = 0;
      return;
    }
    const col = SPECIES[g0.species].color;
    // its light trails behind the jar on the way to the book
    if (!trail.length || Math.hypot(trail[trail.length - 1].x - l.x, trail[trail.length - 1].y - l.y) > 14) trail.push({ x: l.x, y: l.y, t });
    while (trail.length && t - trail[0].t > 0.4) trail.shift();
    for (const p of trail) screen(g, col, p.x, p.y, 70, 0.35 * (1 - (t - p.t) / 0.4));
    const s = carriedSpot(l);
    screen(g, col, s.x, s.y, 84, 0.6);
    beads(g, s.x, s.y, 60, 12, col, 3, 0.9, -t * 0.6);
    drawCreature(g, g0.species, s.x, s.y, 1.5 * outBack(clamp((t - st.lantern.gotAt) / 0.3)), s.far, g0.twins);
    // resting on the pad: a ring fills clockwise, then the creature tumbles out
    if (st.lantern.restT > 0) {
      g.strokeStyle = hexA(C.glow, 0.95);
      g.lineWidth = 7;
      g.lineCap = "round";
      g.beginPath();
      g.arc(l.x, l.y, 136, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(st.lantern.restT / 0.5));
      g.stroke();
    }
  }

  // ---------------------------------------------------------------- over
  function blocked(x: number, y: number): boolean {
    if (x < 120 || x > W - 120 || y < 20 || y > H - 20) return true;
    if (releaseZone(x, y)) return true;
    for (const b of st.beds) if (Math.hypot(b.x - x, b.y - y) < BED_R + 26) return true;
    for (const p of st.pieces.values()) if (p.on && Math.hypot(p.x - x, p.y - y) < 132) return true;
    return Math.hypot(POND.x - x, POND.y - y) < 86;
  }

  function drawHush(g: Ctx): void {
    const h = hushActive();
    if (!h) return;
    // Three dotted ripples leave the lantern; as the stillness holds they stop one at a time, like crickets.
    const p = clamp(h.progress / h.hold);
    const rings: [number, number, number, number][] = [[300, 0.9, 3.6, 62], [450, 0.7, 3.2, 92], [620, 0.45, 2.8, 124]];
    rings.forEach(([r, o, size, n], i) => {
      const alive = clamp((1 - p) * 3 - (2 - i));
      if (alive <= 0) return;
      const b = bead(C.glow, size);
      const swell = Math.sin(st.time * 1.4 - i * 0.9) * 6 * (1 - p);
      g.globalAlpha = o * alive;
      for (let k = 0; k < n; k++) {
        const a = (k * TAU) / n;
        const x = h.x + (r + swell) * Math.cos(a), y = h.y + (r + swell) * Math.sin(a);
        if (!blocked(x, y)) g.drawImage(b, x - b.width / 2, y - b.height / 2);
      }
    });
    g.globalAlpha = 1;
  }

  function drawWish(g: Ctx): void {
    const w = st.wish;
    if (!w) return;
    const bed = st.beds.find((b) => b.id === w.bed)!;
    // little thought-beads from the plant, then the bubble, turned to face whoever holds the lantern
    for (let i = 1; i <= 2; i++) {
      const k = 0.62 + i * 0.1;
      const b = bead(C.cream, 3 + i * 1.5);
      g.drawImage(b, bed.x + (w.x - bed.x) * k - b.width / 2, bed.y + (w.y - bed.y) * k - b.height / 2);
    }
    const bob = Math.sin(st.time * 2) * 2;
    g.save();
    g.translate(w.x, w.y + bob);
    stamp(g, bubbleSprite(), 0, 0);
    if (w.far) g.rotate(Math.PI);
    const wish = w.wish;
    if (wish.kind === "water") {
      const n = Math.min(4, wish.drops);
      for (let i = 0; i < n; i++) stamp(g, waterBead(), (i - (n - 1) / 2) * 17, 0, 0, 0.5);
    } else if (wish.kind === "light") stamp(g, wish.want === "sun" ? sunIcon() : shadeIcon(), 0, 0);
    else if (wish.kind === "potion") stamp(g, potionBead(wish.potion, 15), 0, 0);
    else stamp(g, heartIcon(), 0, 0, 0, 0.8);
    g.restore();
  }

  function drawParade(g: Ctx): void {
    const p = st.parade;
    if (!p) return;
    const marchers = [...st.guests.filter((x) => st.welcomed.has(x)), ...st.extras];
    // the band marches once round the table, past every seat
    marchers.forEach((id, i) => {
      const u = p.t / 16 - i * 0.045;
      if (u < 0) return;
      const a = u * TAU + Math.PI / 2;
      const x = W / 2 + Math.cos(a) * 770, y = H / 2 + Math.sin(a) * 345;
      const hop = Math.abs(Math.sin(p.t * 6 + i)) * 12;
      screen(g, SPECIES[id].color, x, y, 80, 0.6);
      drawCreature(g, id, x, y - hop, 1.5, !near(y));
    });
    if (!marchers.length) {
      // nobody came tonight: the fireflies march anyway
      for (let i = 0; i < 9; i++) {
        const a = (p.t / 16 - i * 0.04) * TAU + Math.PI / 2;
        const b = bead(C.glow, 5);
        g.drawImage(b, W / 2 + Math.cos(a) * 770 - b.width / 2, H / 2 + Math.sin(a) * 345 - b.height / 2 + Math.sin(p.t * 5 + i) * 8);
      }
    }
  }

  function drawArrivals(g: Ctx): void {
    for (const a of st.arrivals) {
      const k = clamp(a.t / 0.7);
      const to = a.index >= 0 ? guestPlace(a.index) : { x: W / 2, y: BOOK.y + 70 };
      const end = a.side === 2 ? flip(to) : to;
      const x = a.fromX + (end.x - a.fromX) * k, y = a.fromY + (end.y - a.fromY) * k - Math.sin(k * Math.PI) * 70;
      g.save();
      g.translate(x, y);
      g.rotate(k * TAU * (a.side === 2 ? -1 : 1));
      drawCreature(g, a.guest.species, 0, 0, 1.5 - 0.7 * k, a.side === 2, false);
      g.restore();
    }
  }

  // ---------------------------------------------------------------- the book
  function rebuildBooks(): HTMLCanvasElement {
    books ??= canvas(W, H);
    const g = ctxOf(books);
    g.clearRect(0, 0, W, H);
    const arriving = new Set(st.arrivals.map((a) => a.guest.species));
    const hot = new Set<string>(st.beds.map((b) => b.guest?.species).filter(Boolean) as string[]);
    if (st.lantern.carrying) hot.add(st.lantern.carrying.species);
    for (const c of st.loose) hot.add(c.guest.species);
    const needed = Math.round(tuning.guestsNeeded.value);
    const titled = !st.prompt;
    for (const far of [false, true]) {
      const at = (p: { x: number; y: number }): { x: number; y: number } => (far ? flip(p) : p);
      const c0 = at({ x: BOOK.x + BOOK.w / 2, y: BOOK.y + BOOK.h / 2 });
      stamp(g, bookBase(far, fontReady, needed, titled), c0.x, c0.y);
      st.guests.forEach((id, i) => {
        const p = at(guestPlace(i));
        const inked = st.welcomed.has(id) && !arriving.has(id);
        if (inked) stamp(g, creatureSprite(id, 0.95, far), p.x, p.y);
        else {
          stamp(g, silhouetteSprite(id, 0.95, far, hot.has(id)), p.x, p.y);
          if (st.pace === "behind") {
            // behind on the night: the clues fill in (which drops, or which seed)
            const sp = SPECIES[id];
            const q = at({ x: guestPlace(i).x, y: guestPlace(i).y + 33 });
            if (sp.family) FAMILIES[sp.family].recipe.forEach((pt, k) => stamp(g, potionBead(pt, 5), q.x + (k ? 7 : -7) * (far ? -1 : 1), q.y));
            else if (sp.seed) stamp(g, seedSprite(sp.seed, far ? 180 : 0), q.x, q.y, 0, 0.42);
          }
        }
      });
      // the moonrise meter: a dot per guest, and the moon fills
      const got = Math.min(needed, st.welcomed.size - [...arriving].filter((id) => st.welcomed.has(id)).length);
      for (let i = 0; i < got; i++) {
        const p = at({ x: BOOK.x + BOOK.w / 2 + 34 + i * 22, y: BOOK.y + 27 });
        stamp(g, moonDot(), p.x, p.y);
      }
      const m = at({ x: BOOK.x + BOOK.w - 44, y: BOOK.y + 27 });
      const frac = clamp(got / needed);
      if (frac > 0) {
        g.save();
        g.translate(m.x, m.y);
        if (far) g.rotate(Math.PI);
        g.fillStyle = C.yolk;
        g.beginPath(); g.arc(0, 0, 14, -Math.PI / 2, Math.PI / 2); g.fill();
        g.fillStyle = frac < 0.5 ? "#d9c8a0" : C.yolk;
        g.beginPath(); g.ellipse(0, 0, 14 * Math.abs(1 - 2 * frac) + 0.5, 14, 0, 0, TAU); g.fill();
        g.restore();
      }
      if (st.page[far ? 1 : 0]) drawPanel(g, far);
    }
    return books;
  }

  /** The whole collection: seeds down the side, potions along the top, so the oldest player can work out who is missing. */
  function drawPanel(g: Ctx, far: boolean): void {
    const at = (p: { x: number; y: number }): { x: number; y: number } => (far ? flip(p) : p);
    const cy = BOOK.y - 11 - PANEL.gap - PANEL.h / 2;
    const c0 = at({ x: W / 2, y: cy });
    stamp(g, panelBase(far), c0.x, c0.y);
    const x0 = W / 2 - PANEL.w / 2, y0 = cy - PANEL.h / 2;
    const colX = (c: number): number => x0 + 100 + c * 62;
    const rowY = (r: number): number => y0 + 62 + r * 42;
    const cell = (id: string, x: number, y: number): void => {
      const p = at({ x, y });
      if (st.collection.has(id)) stamp(g, creatureSprite(id, 0.72, far), p.x, p.y);
      else stamp(g, pressedDot(), p.x, p.y);
    };
    SEED_IDS.forEach((s, r) => {
      const p = at({ x: x0 + 36, y: rowY(r) });
      stamp(g, seedSprite(s, far ? 180 : 0), p.x, p.y, 0, 0.7);
      cell(spriteId(s), colX(0), rowY(r));
      FAMILY_IDS.forEach((fam, c) => cell(speciesId(fam, s), colX(c + 1), rowY(r)));
    });
    FAMILY_IDS.forEach((fam, c) => {
      FAMILIES[fam].recipe.forEach((pt, k) => {
        const p = at({ x: colX(c + 1) + (k ? 8 : -8), y: y0 + 22 });
        stamp(g, potionBead(pt, 6), p.x, p.y);
      });
    });
    OOPS_IDS.forEach((id, r) => cell(id, x0 + 100 + 7 * 62 + 16, rowY(r)));
    RARE_IDS.forEach((id, r) => cell(id, x0 + 100 + 8 * 62 + 22, rowY(r) + 21));
  }

  function drawBooks(g: Ctx): void {
    const promptKind = st.prompt ? st.prompt.kind : "";
    if (promptKind !== lastPromptKind) {
      lastPromptKind = promptKind;
      st.bookVersion++;
    }
    if (booksVersion !== st.bookVersion || !books) {
      booksVersion = st.bookVersion;
      rebuildBooks();
    }
    const t = st.time;
    g.drawImage(books!, 0, 0);
    // arriving: a dotted amber ring pulses once a second round the place of whoever is rustling
    const hot = new Set<string>(st.beds.map((b) => b.guest?.species).filter(Boolean) as string[]);
    if (st.lantern.carrying) hot.add(st.lantern.carrying.species);
    for (const c of st.loose) hot.add(c.guest.species);
    st.guests.forEach((id, i) => {
      if (!hot.has(id) || st.welcomed.has(id)) return;
      const pulse = 0.5 + 0.5 * Math.sin(t * TAU);
      for (const p of [guestPlace(i), flip(guestPlace(i))]) {
        screen(g, C.yolk, p.x, p.y, 38, 0.35 + 0.25 * pulse);
        beads(g, p.x, p.y, 30 + pulse * 2, 12, C.orange, 2.2, 0.95, t * 0.5);
      }
    });
    if (st.moonFullAt >= 0) {
      const m = { x: BOOK.x + BOOK.w - 44, y: BOOK.y + 27 };
      const k = 0.5 + 0.5 * Math.sin(t * 2.4);
      for (const p of [m, flip(m)]) screen(g, C.glow, p.x, p.y, 34 + k * 8, 0.8);
    }
    // seeds in the dishes (a seed on a fingertip leaves its hollow behind)
    const held = new Set<SeedId>();
    for (const d of st.drags.values()) if (d.kind === "seed") held.add(d.seed);
    for (const far of [false, true]) {
      for (const s of DISH_SEEDS) {
        const p = far ? flip(s) : s;
        if (held.has(s.seed)) stamp(g, hollowSprite(), p.x, p.y, 0, 0.7);
        else stamp(g, seedSprite(s.seed, far ? 270 : 90), p.x, p.y);
      }
    }
    for (const d of st.drags.values()) {
      if (d.kind === "seed") stamp(g, seedSprite(d.seed, 0, true), d.x, d.y - 6);
      else if (d.kind === "plant" && d.active) {
        const bed = st.beds.find((b) => b.id === d.bed)!;
        if (bed.seed) stamp(g, plantSprite(bed.seed, stageOf(bed.water, thirstOf(bed.seed, st.rules.thirstiest), bed.bloomed)), d.x, d.y - 8, 0, 0.9);
      }
    }
    drawPrompt(g);
  }

  function drawPrompt(g: Ctx): void {
    const p = st.prompt;
    if (!p || st.time < p.from) return;
    const text = p.kind === "lights" ? "Turn off the big light?" : "Another night?";
    const icon = p.kind === "lights" ? lampIcon() : againIcon();
    const age = st.time - p.from;
    const left = p.until - st.time;
    const a = clamp(age / 0.4) * clamp(left / 0.4);
    const s = 0.9 + 0.1 * outBack(clamp(age / 0.35));
    for (const far of [false, true]) {
      g.save();
      // above each book, facing its own long edge
      g.translate(W / 2, far ? H - (BOOK.y - 44) : BOOK.y - 44);
      if (far) g.rotate(Math.PI);
      g.scale(s, s);
      g.globalAlpha = a;
      g.font = `600 44px ${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const w = g.measureText(text).width;
      g.fillStyle = "rgba(16,28,28,0.55)";
      g.fillText(text, 34 + 3, 4);
      g.fillStyle = C.cream;
      g.fillText(text, 34, 0);
      stamp(g, icon, -w / 2 - 22, 0);
      g.restore();
    }
  }

  function drawToy(g: Ctx): void {
    if (!st.toy) return;
    // toy garden: everyone you have welcomed wanders about
    [...st.extras, ...st.welcomed].forEach((id, i) => {
      const t = st.time * 0.12 + i * 1.7;
      const x = W / 2 + Math.cos(t * 1.3 + i) * (420 + (i % 3) * 120), y = H / 2 + Math.sin(t * 1.7 + i * 2) * (240 + (i % 2) * 60);
      drawCreature(g, id, x, y, 1.4, !near(y));
    });
  }

  return {
    draw(g: Ctx, layer: Layer) {
      if (layer === "ground") drawGround(g);
      else if (layer === "things") {
        drawNight(g);
        drawDots(g);
        drawHalos(g);
        drawWater(g);
        drawWelcomes(g);
        drawCarried(g);
        drawToy(g);
      } else if (layer === "over") {
        drawHush(g);
        drawWish(g);
      } else {
        drawBooks(g);
        drawArrivals(g);
        drawParade(g);
      }
    },
  };
}
