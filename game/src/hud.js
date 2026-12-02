// The interface crown and tray for Glasshouse Nocturne.
// The season calendar is deliberately huge — a four-arc dial with a
// day needle that reads in a two-second thumbnail — flanked by the
// coin purse, the glasshouse thermometer, and the festival goal.
// The bottom tray holds the seed packets and the harvest basket.

import { CROPS, SEASONS, YEAR_DAYS, cropById } from './crops.js';
import { UPGRADES, basketTotal, seasonInfo } from './state.js';
import { cropSwatch, drawStar } from './render-glasshouse.js';

export const LAYOUT = {
  trayY: 626,
  seedX: 70,
  seedW: 96,
  seedGap: 8,
  basketX: 700,
  ordersX: 1006,
  ordersY: 150,
  endDayBtn: { x: 1010, y: 626, w: 120, h: 44 },
  shopBtn: { x: 1142, y: 626, w: 110, h: 44 },
  sellBtn: { x: 1010, y: 578, w: 242, h: 40 },
};

export function seedPacketRect(i) {
  return { x: LAYOUT.seedX + i * (LAYOUT.seedW + LAYOUT.seedGap), y: LAYOUT.trayY + 8, w: LAYOUT.seedW, h: 66 };
}

export function shopItemRect(i) {
  return { x: 330 + (i % 3) * 220, y: 250 + Math.floor(i / 3) * 150, w: 196, h: 128 };
}

export function shopUpgradeRect(i) {
  return { x: 330 + (i % 3) * 220, y: 430 + Math.floor(i / 3) * 110, w: 196, h: 92 };
}

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(8,24,22,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,200,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawCalendarCrown(ctx, game, palette) {
  const info = seasonInfo(game);
  panel(ctx, 330, 12, 620, 118);
  // Four-arc season dial with a day needle.
  const cx = 430;
  const cy = 71;
  const radius = 46;
  for (let s = 0; s < 4; s++) {
    const start = -Math.PI / 2 + (s / 4) * Math.PI * 2;
    const end = start + (Math.PI * 2) / 4 - 0.06;
    ctx.strokeStyle = SEASONS[s].glow;
    ctx.lineWidth = s === info.index ? 15 : 9;
    ctx.globalAlpha = s === info.index ? 1 : 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, start, end);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const needleAngle = -Math.PI / 2 + ((game.day - 1) / YEAR_DAYS) * Math.PI * 2;
  ctx.strokeStyle = '#fff6dd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needleAngle) * (radius - 6), cy + Math.sin(needleAngle) * (radius - 6));
  ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = '#ffeec8';
  ctx.textAlign = 'center';
  ctx.fillText('YEAR', cx, cy + 22);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(`${info.season.name}`, 500, 54);
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillStyle = palette.lamp;
  ctx.fillText(`DAY ${game.day} / ${YEAR_DAYS}`, 500, 86);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.92)';
  const favoured = CROPS.filter((c) => c.affinity[info.index] >= 1.3).map((c) => c.name).join(' & ');
  ctx.fillText(`Rewards: ${favoured}`, 500, 110);
  // Four season pills, the active one lit: the whole year at a glance.
  SEASONS.forEach((season, s) => {
    const px = 792;
    const py = 20 + s * 27;
    ctx.fillStyle = s === info.index ? season.glow : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(px, py, 140, 23, 7);
    ctx.fill();
    ctx.fillStyle = s === info.index ? '#1c2430' : 'rgba(255,246,221,0.75)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(season.name.toUpperCase(), px + 70, py + 16);
    ctx.textAlign = 'left';
  });

  // Coin purse.
  panel(ctx, 56, 12, 210, 64);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(92, 44, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a1e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 92, 50);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(String(game.coins), 118, 48);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.75)';
  ctx.fillText('coins', 118, 66);

  // Thermometer.
  panel(ctx, 1014, 12, 210, 64);
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Glasshouse', 1030, 36);
  const tempT = (game.temperature - 8) / 26;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(1030, 46, 120, 12);
  ctx.fillStyle = game.temperature >= 16 && game.temperature <= 28 ? '#5ff2c8' : '#ffb13d';
  ctx.fillRect(1030, 46, 120 * Math.max(0, Math.min(1, tempT)), 12);
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${game.temperature}°`, 1160, 58);

  // Festival goal ribbon with a live score-progress bar: the win
  // condition is visible in every frame, not just at the end.
  panel(ctx, 56, 84, 252, 62);
  ctx.fillStyle = '#ffe98a';
  drawStar(ctx, 82, 106, 10);
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('GOAL: 5★ FESTIVAL', 100, 104);
  const goalScore = game.coins + game.ordersFilled * 15 + game.harvestedTotal * 2;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.9)';
  ctx.fillText(`Night ${YEAR_DAYS} · score ${goalScore} / 900`, 100, 122);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(72, 130, 220, 9);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(72, 130, 220 * Math.min(1, goalScore / 900), 9);
}

export function drawOrdersRail(ctx, game, palette) {
  panel(ctx, LAYOUT.ordersX, LAYOUT.ordersY, 246, 252);
  ctx.fillStyle = '#ffeec8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`ORDERS · ${game.ordersFilled} done`, LAYOUT.ordersX + 16, LAYOUT.ordersY + 28);
  game.orders.forEach((order, i) => {
    const y = LAYOUT.ordersY + 44 + i * 68;
    const crop = cropById(order.cropId);
    ctx.fillStyle = order.filled ? 'rgba(95,242,200,0.16)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.roundRect(LAYOUT.ordersX + 12, y, 222, 58, 8);
    ctx.fill();
    cropSwatch(ctx, crop, LAYOUT.ordersX + 36, y + 28, 30);
    ctx.fillStyle = '#fff6dd';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`${order.qty} × ${crop.name}`, LAYOUT.ordersX + 62, y + 25);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = 'rgba(255,246,221,0.88)';
    ctx.fillText(order.filled ? 'Delivered ✓' : `pays ${order.reward}c · ${order.patron}`, LAYOUT.ordersX + 62, y + 45);
    if (order.filled) {
      ctx.fillStyle = '#5ff2c8';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('✓', LAYOUT.ordersX + 208, y + 36);
    }
  });
}

export function drawTray(ctx, game, palette) {
  panel(ctx, 40, LAYOUT.trayY - 8, 1200, 92);
  ctx.fillStyle = '#ffeec8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('SEEDS — click a bed to plant', LAYOUT.seedX, LAYOUT.trayY + 2);
  CROPS.forEach((crop, i) => {
    const r = seedPacketRect(i);
    const selected = i === game.selectedSeed;
    // Light cream cards with dark text: the tray reads at a glance
    // even in the small cells of a contact sheet.
    ctx.fillStyle = selected ? '#ffe9a8' : '#f6ecd2';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd94d' : 'rgba(90,70,40,0.5)';
    ctx.lineWidth = selected ? 4 : 1.5;
    ctx.stroke();
    cropSwatch(ctx, crop, r.x + 24, r.y + 22, 28);
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = '#7a4d12';
    ctx.textAlign = 'right';
    ctx.fillText(`× ${game.seeds[i]}`, r.x + r.w - 8, r.y + 28);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#243028';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.fillText(crop.name, r.x + r.w / 2, r.y + 54);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(36,48,40,0.6)';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(`${i + 1}`, r.x + 7, r.y + 15);
  });

  // Harvest basket.
  ctx.fillStyle = '#ffeec8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`HARVEST BASKET · ${basketTotal(game)} picked`, LAYOUT.basketX, LAYOUT.trayY + 2);
  CROPS.forEach((crop, i) => {
    const x = LAYOUT.basketX + i * 48;
    const y = LAYOUT.trayY + 34;
    ctx.fillStyle = '#f6ecd2';
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 24, 38, 58, 8);
    ctx.fill();
    ctx.globalAlpha = game.basket[i] > 0 ? 1 : 0.35;
    cropSwatch(ctx, crop, x + 16, y, 26);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#243028';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(game.basket[i]), x + 16, y + 30);
    ctx.textAlign = 'left';
  });

  drawButton(ctx, LAYOUT.sellBtn, 'SELL AT STALL (F)', '#2e8f6e');
  drawButton(ctx, LAYOUT.endDayBtn, 'END DAY →', '#b8732a');
  drawButton(ctx, LAYOUT.shopBtn, 'SHOP (B)', '#4b6ea8');
}

function drawButton(ctx, r, label, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 5);
  ctx.textAlign = 'left';
}

export function drawFestivalBanner(ctx, game, time) {
  // On the last day the festival itself is on screen: bunting, stars,
  // and the win condition in words, above beds still in play.
  ctx.fillStyle = 'rgba(20,10,28,0.92)';
  ctx.beginPath();
  ctx.roundRect(390, 138, 500, 46, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ GRAND BLOOM FESTIVAL TONIGHT ★', 640, 168);
  ctx.textAlign = 'left';
  for (let s = 0; s < 9; s++) {
    ctx.fillStyle = s % 2 ? '#ff8fd4' : '#ffe98a';
    drawStar(ctx, 410 + s * 58, 132 + Math.sin(time * 2.4 + s * 1.2) * 4, 6);
  }
}

export function drawMessage(ctx, game) {
  if (game.messageT <= 0) return;
  ctx.globalAlpha = Math.min(1, game.messageT);
  panel(ctx, 48, 562, 452, 42, 'rgba(8,24,22,0.92)');
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.message, 274, 588);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, game, palette, time) {
  ctx.fillStyle = 'rgba(4,12,14,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 150, 700, 400, 'rgba(6,20,20,0.94)');
  ctx.fillStyle = palette.lamp;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GLASSHOUSE', 640, 228);
  ctx.fillText('NOCTURNE', 640, 282);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#ffeec8';
  ctx.fillText('a gardening game under glass and lamplight', 640, 316);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.88)';
  const lines = [
    'Tend twelve benches through a 48-day year of four seasons.',
    'Plant by the calendar, keep the soil damp, and let the',
    'fireflies pollinate your flowering beds.',
    '',
    'Click a bed to plant, water, or harvest · 1–6 choose seeds',
    'F sells at the night market · B opens the shop · Enter ends the day',
    '',
    'Fill patron orders and finish with the Grand Bloom Festival.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 352 + i * 23));
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Press ENTER or click to begin', 640, 522);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawShop(ctx, game, palette) {
  ctx.fillStyle = 'rgba(4,12,14,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 170, 700, 470, 'rgba(6,20,20,0.96)');
  ctx.fillStyle = '#ffeec8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT MARKET SHOP', 640, 216);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.8)';
  ctx.fillText(`You hold ${game.coins} coins · press B or click outside to close`, 640, 240);
  ctx.textAlign = 'left';
  CROPS.forEach((crop, i) => {
    const r = shopItemRect(i);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    cropSwatch(ctx, crop, r.x + 32, r.y + 36, 36);
    ctx.fillStyle = '#fff6dd';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(crop.name, r.x + 58, r.y + 32);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(255,246,221,0.75)';
    ctx.fillText(`${crop.growthDays} days · sells ${crop.price}c`, r.x + 58, r.y + 52);
    ctx.fillText(`You hold ${game.seeds[i]} seeds`, r.x + 14, r.y + 84);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`Buy seed · ${crop.seedCost}c`, r.x + 14, r.y + 110);
  });
  UPGRADES.forEach((upgrade, i) => {
    const r = shopUpgradeRect(i);
    const owned = game.upgrades[upgrade.id];
    ctx.fillStyle = owned ? 'rgba(95,242,200,0.14)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff6dd';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(upgrade.name, r.x + 12, r.y + 26);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(255,246,221,0.75)';
    ctx.fillText(upgrade.blurb, r.x + 12, r.y + 46);
    ctx.fillStyle = owned ? '#5ff2c8' : '#ffd94d';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(owned ? 'Installed ✓' : `Install · ${upgrade.cost}c`, r.x + 12, r.y + 72);
  });
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(4,12,14,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 440, 280, 400, 160, 'rgba(6,20,20,0.95)');
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused', 640, 345);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Press P to return to the garden', 640, 382);
  ctx.textAlign = 'left';
}

export function drawFestival(ctx, game, palette, time) {
  ctx.fillStyle = 'rgba(10,6,18,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 315, 170, 650, 380, 'rgba(20,10,28,0.95)');
  ctx.fillStyle = palette.lamp;
  ctx.font = 'bold 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRAND BLOOM FESTIVAL', 640, 232);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#ffeec8';
  ctx.fillText('The glasshouse glows. The patrons applaud your year.', 640, 262);
  for (let s = 0; s < 5; s++) {
    ctx.fillStyle = s < game.festivalStars ? '#ffd94d' : 'rgba(255,255,255,0.2)';
    drawStar(ctx, 560 + s * 40, 312, 17);
  }
  ctx.fillStyle = '#fff6dd';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Festival score ${game.festivalScore} · ${game.harvestedTotal} harvests · ${game.ordersFilled} orders filled`, 640, 362);
  ctx.fillText(`Final purse: ${game.coins} coins`, 640, 392);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffd94d';
  const verdict = game.festivalStars >= 5 ? 'A legendary year under glass!' : game.festivalStars >= 3 ? 'A fine year — the garden thrives.' : 'A quiet year. The lamps remember.';
  ctx.fillText(verdict, 640, 436);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.85)';
  ctx.fillText('Press R to garden a new year', 640, 486);
  ctx.textAlign = 'left';
  for (let s = 0; s < 12; s++) {
    ctx.fillStyle = s % 2 ? '#ff8fd4' : '#ffe98a';
    drawStar(ctx, 120 + s * 95, 120 + Math.sin(time * 2 + s * 1.3) * 10, 7);
  }
}
