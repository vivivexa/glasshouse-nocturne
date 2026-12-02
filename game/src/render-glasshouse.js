// Rendering the glasshouse itself: arched teal panes, hanging amber
// lamps, twelve benches of soil, and every crop at every growth stage.
// The beds are the hero of every frame, so crops draw large, stages
// read at a glance, and ripe beds sparkle gold.

import { CROPS, STAGE_NAMES, cropById, stageOf } from './crops.js';
import { bedRect } from './state.js';

export const PALETTES = {
  amber: { skyTop: '#241203', skyBottom: '#4a2c08', glass: '#7a521e', lamp: '#ffc46b', floor: '#2e1c0a', bench: '#6b4423', soilDry: '#8a6a44', soilWet: '#4a2f18', accent: '#ffb13d' },
  violet: { skyTop: '#160a33', skyBottom: '#33205e', glass: '#55409c', lamp: '#d9b8ff', floor: '#1d1238', bench: '#4c356e', soilDry: '#6e5a8a', soilWet: '#38264f', accent: '#b79cff' },
  emerald: { skyTop: '#04241c', skyBottom: '#0c4636', glass: '#1e7a5e', lamp: '#a8ffd9', floor: '#072e24', bench: '#2c5e46', soilDry: '#5e7a52', soilWet: '#2c4426', accent: '#5ff2c8' },
  dawn: { skyTop: '#33101e', skyBottom: '#6e2a33', glass: '#9c4a52', lamp: '#ffd9a8', floor: '#38141c', bench: '#6e3a3a', soilDry: '#8a6252', soilWet: '#4f2c26', accent: '#ff9d7a' },
};

export function drawGlasshouse(ctx, palette, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyBottom);
  sky.addColorStop(1, palette.floor);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  // Stars beyond the glass.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 300;
    const tw = 0.5 + 0.5 * Math.sin(time * 1.4 + i);
    ctx.globalAlpha = 0.25 + tw * 0.55;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Arched panes: mullions and a great arch rib.
  ctx.strokeStyle = palette.glass;
  ctx.lineWidth = 7;
  for (let i = 0; i <= 8; i++) {
    const x = 40 + i * 150;
    ctx.beginPath();
    ctx.moveTo(x, 640);
    ctx.lineTo(x, 150);
    ctx.stroke();
  }
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 640, 620, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(640, 640, 520, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 640, 410, Math.PI, 0);
  ctx.stroke();

  // Hanging lamps with warm halos.
  for (const lx of [230, 640, 1050]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 96);
    ctx.lineTo(lx, 138);
    ctx.stroke();
    const halo = ctx.createRadialGradient(lx, 152, 4, lx, 152, 120);
    halo.addColorStop(0, palette.lamp);
    halo.addColorStop(0.25, palette.lamp + '55');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, 152, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.lamp;
    ctx.beginPath();
    ctx.arc(lx, 150, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    ctx.arc(lx, 150, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Floor and the irrigation channel that runs past every bench.
  ctx.fillStyle = palette.floor;
  ctx.fillRect(0, 596, 1280, 124);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 596, 1280, 3);
  drawIrrigationChannel(ctx, palette, time, 588);
}

export function drawIrrigationChannel(ctx, palette, time, y) {
  ctx.fillStyle = '#173a3f';
  ctx.fillRect(60, y, 920, 10);
  ctx.fillStyle = '#3fd4e8';
  const offset = Math.floor(time * 60) % 36;
  for (let x = 60 - offset; x < 980; x += 36) {
    ctx.fillRect(x, y + 3, 18, 4);
  }
  ctx.fillStyle = palette.accent;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('IRRIGATION', 66, y - 4);
}

function drawCrop(ctx, crop, stage, cx, soilY, time, seedPhase) {
  const sway = Math.sin(time * 1.6 + seedPhase) * 2;
  ctx.save();
  ctx.translate(cx + sway, soilY);
  if (stage === 0) {
    ctx.fillStyle = crop.leaf;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.ellipse(dx, -4, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.arc(0, -9, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 10, -26, 11, 5, dir * -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-20, -30, 13], [20, -30, 13], [-12, -46, 12], [12, -46, 12], [0, -56, 13]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, r, r * 0.62, dx * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Flowering (3) and ripe (4): a tall stem crowned by the crop's
    // signature bloom; ripe adds heavy fruit and golden sparkles.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -30, 0, -58);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-22, -26, 14], [22, -26, 14], [-16, -44, 12], [16, -44, 12]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, r, r * 0.6, dx * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    const glow = ctx.createRadialGradient(0, -72, 2, 0, -72, 46);
    glow.addColorStop(0, crop.glow + 'aa');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -72, 46, 0, Math.PI * 2);
    ctx.fill();
    if (crop.id === 'glowcap') {
      ctx.fillStyle = '#e8fff8';
      ctx.fillRect(-4, -66, 8, 14);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(0, -66, 20, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -74, 3, 0, Math.PI * 2);
      ctx.arc(7, -78, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'tealfern') {
      ctx.strokeStyle = crop.fruit;
      ctx.lineWidth = 5;
      for (const dir of [-1, 0, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -52);
        ctx.quadraticCurveTo(dir * 22, -78, dir * 30, -96);
        ctx.stroke();
      }
    } else {
      // Petal crown for the flowering crops.
      ctx.fillStyle = crop.bloom;
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2 + time * 0.15;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 15, -72 + Math.sin(a) * 11, 11, 7, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.arc(0, -72, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = crop.fruit;
      if (crop.id === 'embermelon') {
        ctx.beginPath();
        ctx.ellipse(0, -30, 24, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c24e1e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -30, 13, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (crop.id === 'stargourd') {
        ctx.beginPath();
        ctx.ellipse(0, -34, 20, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe98a';
        drawStar(ctx, 0, -34, 8);
      } else if (crop.id === 'amberberry') {
        for (const [dx, dy] of [[-16, -40], [0, -48], [16, -40], [-8, -30], [9, -30]]) {
          ctx.beginPath();
          ctx.arc(dx, dy, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (crop.id === 'moonpetal') {
        ctx.beginPath();
        ctx.arc(0, -72, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      // Golden sparkles mark a ripe bed from across the room.
      ctx.fillStyle = '#ffe98a';
      for (let s = 0; s < 5; s++) {
        const a = time * 2 + s * 1.7 + seedPhase;
        drawStar(ctx, Math.cos(a) * 34, -58 + Math.sin(a * 1.3) * 20, 7.5);
      }
    }
  }
  ctx.restore();
}

export function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.4;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawBeds(ctx, game, palette, time) {
  for (let i = 0; i < game.beds.length; i++) {
    const bed = game.beds[i];
    const r = bedRect(i);
    // Bench legs and frame.
    ctx.fillStyle = palette.bench;
    ctx.fillRect(r.x + 8, r.y + r.h - 6, 10, 26);
    ctx.fillRect(r.x + r.w - 18, r.y + r.h - 6, 10, 26);
    ctx.fillRect(r.x - 4, r.y + r.h - 14, r.w + 8, 10);
    // Soil: pale and cracked when dry, dark and glistening when damp.
    const wet = bed.moisture;
    ctx.fillStyle = wet > 0.5 ? palette.soilWet : wet > 0.25 ? '#5e4126' : palette.soilDry;
    ctx.fillRect(r.x, r.y + 34, r.w, r.h - 40);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x, r.y + 34, r.w, r.h - 40);
    if (wet > 0.55) {
      ctx.fillStyle = 'rgba(140,220,255,0.35)';
      ctx.fillRect(r.x + 6, r.y + 38, r.w - 12, 5);
    }
    // Moisture pips on the soil edge.
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = wet >= (p + 1) / 4 ? '#4fd8f2' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 14 - p * 13, r.y + 44, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    const soilY = r.y + 58;
    if (bed.cropId) {
      const crop = cropById(bed.cropId);
      const stage = stageOf(bed);
      // Three plants per bed so the bench reads full at thumbnail size.
      drawCrop(ctx, crop, stage, r.cx - 52, soilY, time, i * 1.3);
      drawCrop(ctx, crop, stage, r.cx, soilY + 4, time, i * 2.1);
      drawCrop(ctx, crop, stage, r.cx + 52, soilY, time, i * 0.7);
      // Big stage chip on the soil front, readable in a thumbnail
      // and clear of the blooms above it.
      const chipText = stage === 4 ? 'RIPE!' : STAGE_NAMES[stage].toUpperCase();
      ctx.font = 'bold 16px Georgia, serif';
      const chipW = ctx.measureText(chipText).width + 24;
      ctx.fillStyle = stage === 4 ? '#ffd94d' : 'rgba(8,20,18,0.94)';
      ctx.beginPath();
      ctx.roundRect(r.cx - chipW / 2, r.y + 66, chipW, 26, 8);
      ctx.fill();
      ctx.strokeStyle = stage === 4 ? '#fff6dd' : crop.fruit;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = stage === 4 ? '#5e3d08' : '#fff6dd';
      ctx.textAlign = 'center';
      ctx.fillText(chipText, r.cx, r.y + 84);
      ctx.textAlign = 'left';
      // Name tag under the bed (the stage lives on the soil chip).
      ctx.fillStyle = 'rgba(8,20,18,0.88)';
      ctx.fillRect(r.x + 30, r.y + r.h - 2, r.w - 60, 20);
      ctx.fillStyle = '#ffeec8';
      ctx.font = 'bold 13.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, r.cx, r.y + r.h + 12);
      ctx.textAlign = 'left';
      for (let d = 0; d < 5; d++) {
        ctx.fillStyle = d <= stage ? crop.fruit : 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.arc(r.cx - 26 + d * 13, r.y + r.h + 13, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (bed.pollinated) {
        ctx.fillStyle = '#ffe98a';
        drawStar(ctx, r.x + 16, r.y + 44, 6);
      }
    } else {
      ctx.fillStyle = 'rgba(255,244,214,0.55)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed — click to plant', r.cx, soilY + 8);
      ctx.textAlign = 'left';
    }
  }
}

export function cropSwatch(ctx, crop, x, y, size) {
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.22, size * 0.5, size * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x, y - size * 0.12, size * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.arc(x - size * 0.1, y - size * 0.22, size * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

export { CROPS };
