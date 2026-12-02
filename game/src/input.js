// Keyboard and mouse input for Glasshouse Nocturne.
// Clicking a bed tends it at once (plant, water, or harvest by state),
// the tray and buttons are clickable, and every action has a key:
// 1–6 seeds, E tend nearest, C compost, F sell, B shop, Enter ends
// the day, WASD/arrows walk, P pauses, M mutes, R restarts.

import { CROPS } from './crops.js';
import { LAYOUT, seedPacketRect, shopItemRect, shopUpgradeRect } from './hud.js';
import { UPGRADES, bedRect, buySeed, buyUpgrade, compostBed, endDay, sellBasket, tendBed } from './state.js';
import { soundDay, soundFestival, soundHarvest, soundPlant, soundSell, soundWater, toggleMute } from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, game, hooks) {
  const keys = new Set();

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function tendWithSound(index) {
    const result = tendBed(game, index);
    if (result === 'plant') soundPlant();
    else if (result === 'water') soundWater();
    else if (result === 'harvest') soundHarvest();
    return result;
  }

  function finishDay() {
    const result = endDay(game);
    if (result === 'festival') soundFestival();
    else soundDay();
  }

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPoint(event);
    if (game.phase === 'title') {
      game.phase = 'play';
      return;
    }
    if (game.phase === 'festival') return;
    if (game.phase === 'shop') {
      for (let i = 0; i < CROPS.length; i++) {
        if (inside(x, y, shopItemRect(i))) {
          if (buySeed(game, i)) soundSell();
          return;
        }
      }
      for (let i = 0; i < UPGRADES.length; i++) {
        if (inside(x, y, shopUpgradeRect(i))) {
          if (buyUpgrade(game, UPGRADES[i].id)) soundSell();
          return;
        }
      }
      game.phase = 'play';
      return;
    }
    if (game.phase !== 'play') return;
    if (inside(x, y, LAYOUT.endDayBtn)) return finishDay();
    if (inside(x, y, LAYOUT.shopBtn)) {
      game.phase = 'shop';
      return;
    }
    if (inside(x, y, LAYOUT.sellBtn)) {
      sellBasket(game);
      soundSell();
      return;
    }
    for (let i = 0; i < CROPS.length; i++) {
      if (inside(x, y, seedPacketRect(i))) {
        game.selectedSeed = i;
        return;
      }
    }
    for (let i = 0; i < game.beds.length; i++) {
      const r = bedRect(i);
      if (inside(x, y, { x: r.x - 6, y: r.y - 30, w: r.w + 12, h: r.h + 56 })) {
        tendWithSound(i);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    keys.add(key);
    if (game.phase === 'title') {
      if (key === 'enter' || key === ' ') game.phase = 'play';
      return;
    }
    if (game.phase === 'festival') {
      if (key === 'r') hooks.restart();
      return;
    }
    if (key === 'p') {
      game.phase = game.phase === 'pause' ? 'play' : 'pause';
      return;
    }
    if (key === 'm') {
      toggleMute();
      return;
    }
    if (game.phase === 'pause') return;
    if (key === 'b') {
      game.phase = game.phase === 'shop' ? 'play' : 'shop';
      return;
    }
    if (game.phase === 'shop') return;
    if (key >= '1' && key <= '6') {
      game.selectedSeed = Number(key) - 1;
      return;
    }
    if (key === 'enter') return finishDay();
    if (key === 'f') {
      sellBasket(game);
      soundSell();
      return;
    }
    if (key === 'e') {
      tendWithSound(nearestBed(game));
      return;
    }
    if (key === 'c') {
      compostBed(game, nearestBed(game));
    }
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });

  return {
    updateMovement(dt) {
      if (game.phase !== 'play') return;
      const speed = 260;
      let dx = 0;
      let dy = 0;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      const g = game.gardener;
      if (dx || dy) {
        g.x += dx * speed * dt;
        g.y += dy * speed * dt;
        g.tx = g.x;
        g.ty = g.y;
        if (dx) g.facing = dx > 0 ? 1 : -1;
      } else {
        // Glide toward the bed she just tended.
        g.x += (g.tx - g.x) * Math.min(1, dt * 6);
        g.y += (g.ty - g.y) * Math.min(1, dt * 6);
      }
      g.x = Math.max(50, Math.min(1230, g.x));
      g.y = Math.max(150, Math.min(600, g.y));
    },
    tendWithSound,
    finishDay,
  };
}

export function nearestBed(game) {
  let best = 0;
  let bestDist = Infinity;
  game.beds.forEach((bed, i) => {
    const r = bedRect(i);
    const d = (r.cx - game.gardener.x) ** 2 + (r.cy - game.gardener.y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}
