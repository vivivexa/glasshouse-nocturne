// Living things in the glasshouse: the gardener with her copper
// watering can, firefly pollinators drifting between flowering beds,
// and the market stall where patrons collect their orders.

import { bedRect } from './state.js';
import { drawStar } from './render-glasshouse.js';

export function drawGardener(ctx, game, time) {
  const g = game.gardener;
  const bob = Math.sin(time * 3) * 1.6;
  const x = g.x;
  const y = g.y + bob;
  // A warm halo keeps the gardener — and her watering can — readable
  // against the dark beds in every frame.
  const halo = ctx.createRadialGradient(x, y, 4, x, y, 96);
  halo.addColorStop(0, 'rgba(255,214,140,0.4)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(g.facing * 1.9, 1.9);
  // Boots and dress.
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(-13, 30, 10, 8);
  ctx.fillRect(3, 30, 10, 8);
  ctx.fillStyle = '#1e7a6e';
  ctx.beginPath();
  ctx.moveTo(-14, 32);
  ctx.lineTo(-8, -8);
  ctx.lineTo(10, -8);
  ctx.lineTo(16, 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-9, 8, 20, 5);
  // Head, hair, and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(1, -20, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5e3418';
  ctx.beginPath();
  ctx.arc(-2, -24, 10, Math.PI * 0.9, Math.PI * 1.9);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(1, -29, 19, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -36, 18, 8);
  // Arm reaching forward with the copper watering can.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.lineTo(24, 6);
  ctx.stroke();
  ctx.save();
  ctx.translate(30, 8);
  if (g.watering > 0) ctx.rotate(0.55);
  ctx.fillStyle = '#e09a4d';
  ctx.strokeStyle = '#fff0d0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-9, -8, 20, 16, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, 1);
  ctx.lineTo(28, -5);
  ctx.lineTo(28, 3);
  ctx.lineTo(11, 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5226';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(1, -10, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#7ae2ff';
  ctx.beginPath();
  ctx.arc(1, -1, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Water droplets while watering: bright, countable, unmistakable.
  if (g.watering > 0) {
    ctx.fillStyle = '#8fe8ff';
    const baseX = x + g.facing * 96;
    for (let d = 0; d < 20; d++) {
      const fall = ((time * 2.2 + d * 0.37) % 1) * 72;
      const spread = Math.sin(d * 2.7) * 20;
      ctx.beginPath();
      ctx.arc(baseX + spread, y + 18 + fall, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(143,232,255,0.65)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(baseX, y + 92, 28 + Math.sin(time * 6) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,24,22,0.92)';
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 108, 104, 26, 8);
    ctx.fill();
    ctx.strokeStyle = '#8fe8ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#8fe8ff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WATERING', x, y - 90);
    ctx.textAlign = 'left';
  }
}

export function drawFireflies(ctx, game, time) {
  // Fireflies gather over flowering beds and pollinate them; a hive
  // upgrade doubles their number and their yield bonus.
  const flowering = game.beds
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.cropId && b.growth >= 3 && b.growth < 4.6);
  const count = game.upgrades.hive ? 26 : 14;
  for (let f = 0; f < count; f++) {
    let cx = 640;
    let cy = 300;
    if (flowering.length) {
      const target = flowering[f % flowering.length];
      const r = bedRect(target.i);
      cx = r.cx;
      cy = r.y + 10;
    }
    const x = cx + Math.sin(time * 0.9 + f * 2.4) * 60;
    const y = cy + Math.cos(time * 1.3 + f * 1.7) * 26;
    const pulse = 0.55 + 0.45 * Math.sin(time * 3 + f * 1.9);
    ctx.globalAlpha = pulse;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 12);
    halo.addColorStop(0, '#fff6a8');
    halo.addColorStop(1, 'rgba(255,246,168,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbd0';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawMarketStall(ctx, game, palette, time) {
  const x = 1006;
  const y = 452;
  // Stall frame and striped awning.
  ctx.fillStyle = palette.bench;
  ctx.fillRect(x, y + 40, 8, 92);
  ctx.fillRect(x + 216, y + 40, 8, 92);
  ctx.fillRect(x - 6, y + 84, 236, 12);
  for (let s = 0; s < 6; s++) {
    ctx.fillStyle = s % 2 ? '#f2e3c8' : palette.accent;
    ctx.beginPath();
    ctx.moveTo(x - 12 + s * 42, y + 42);
    ctx.lineTo(x + 8 + s * 42, y + 8);
    ctx.lineTo(x + 40 + s * 42, y + 8);
    ctx.lineTo(x + 30 + s * 42, y + 42);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(10,24,20,0.92)';
  ctx.beginPath();
  ctx.roundRect(x + 42, y + 14, 140, 26, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,200,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffeec8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT MARKET', x + 112, y + 32);
  ctx.textAlign = 'left';
  // Crates of glowing produce.
  const crateColors = ['#ff5fc0', '#ffb13d', '#5ff2c8'];
  for (let c = 0; c < 3; c++) {
    const cx = x + 14 + c * 74;
    ctx.fillStyle = '#7a5226';
    ctx.fillRect(cx, y + 96, 62, 34);
    ctx.fillStyle = crateColors[c];
    for (let p = 0; p < 4; p++) {
      ctx.beginPath();
      ctx.arc(cx + 12 + p * 14, y + 94, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // String lights over the stall.
  ctx.strokeStyle = 'rgba(255,240,200,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 44);
  ctx.quadraticCurveTo(x + 112, y + 66, x + 228, y + 44);
  ctx.stroke();
  for (let b = 0; b < 7; b++) {
    const t = b / 6;
    const bx = x - 4 + t * 232;
    const by = y + 44 + Math.sin(t * Math.PI) * 14;
    ctx.fillStyle = b % 2 ? '#ffe98a' : '#ffb8dd';
    ctx.beginPath();
    ctx.arc(bx, by, 3.4 + Math.sin(time * 2 + b) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (game.phase === 'festival') {
    ctx.fillStyle = '#ffe98a';
    for (let s = 0; s < 8; s++) {
      drawStar(ctx, x + 20 + s * 28, y - 8 + Math.sin(time * 2 + s) * 4, 6);
    }
  }
}
