// A small, good example of a preview game body, used in the prompt and by tests. It receives `api` and returns the game.
export const EXAMPLE = `const W = api.W, H = api.H;
const vats = [{ x: 560, y: 560, fill: 0, want: 0.7 }, { x: 1360, y: 560, fill: 0, want: 0.4 }];
const sparks = []; let score = 0, msg = "Turn a piece next to a vat to pour!", msgT = 4, time = 0;
return {
  title: "Potion Pour (example)",
  update(input, dt) {
    time += dt; msgT -= dt;
    for (const p of input.pieces) {
      const v = vats.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      if (Math.hypot(v.x - p.x, v.y - p.y) < 260) {
        const turn = (p.orientation % 360 + 360) % 360;           // 0-359 degrees
        v.fill = Math.min(1, v.fill + (turn / 360) * dt * 0.5);   // more twist, faster pour
        if (Math.random() < 0.3) sparks.push({ x: v.x + (Math.random() - 0.5) * 120, y: v.y + 90, life: 1 });
      }
    }
    for (const t of input.taps) for (const v of vats) if (Math.hypot(v.x - t.x, v.y - t.y) < 150) {
      if (Math.abs(v.fill - v.want) < 0.08) { score++; api.sfx.note(660, 0.25, "triangle"); msg = "Perfect! " + score; msgT = 2; v.fill = 0; v.want = 0.3 + Math.random() * 0.6; }
      else { api.sfx.note(180, 0.2, "sawtooth"); msg = "Not quite. Try again!"; msgT = 2; v.fill = 0; }
    }
    for (const s of sparks) { s.y -= 90 * dt; s.life -= dt; }
    while (sparks.length && sparks[0].life <= 0) sparks.shift();
  },
  draw(ctx) {
    ctx.fillStyle = "#241b3d"; ctx.fillRect(0, 0, W, H);
    for (const v of vats) {
      ctx.fillStyle = "#3b2f5e"; ctx.beginPath(); ctx.arc(v.x, v.y, 180, 0, 7); ctx.fill();
      ctx.fillStyle = "#7ee0b0"; ctx.fillRect(v.x - 120, v.y + 120 - 240 * v.fill, 240, 240 * v.fill);
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 6; const y = v.y + 120 - 240 * v.want; ctx.beginPath(); ctx.moveTo(v.x - 140, y); ctx.lineTo(v.x + 140, y); ctx.stroke();
    }
    for (const s of sparks) { ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = "#fff"; ctx.fillRect(s.x, s.y, 8, 8); }
    ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.font = "600 44px system-ui"; ctx.textAlign = "center";
    ctx.fillText(msgT > 0 ? msg : "Score " + score, W / 2, 110);
  },
};`;
