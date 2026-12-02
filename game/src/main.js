// Glasshouse Nocturne — entry point.
// Wires the state, renderers, and input into one requestAnimationFrame
// loop, applies deterministic screenshot staging when ?shot= is given,
// and exposes small test hooks so a playtest driver can prove the
// plant → water → harvest → sell → shop loop without guessing pixels.

import { PALETTES, drawBeds, drawGlasshouse } from './render-glasshouse.js';
import { drawFireflies, drawGardener, drawMarketStall } from './render-actors.js';
import { drawCalendarCrown, drawFestival, drawFestivalBanner, drawMessage, drawOrdersRail, drawPause, drawShop, drawTitle, drawTray, shopItemRect } from './hud.js';
import { attachInput } from './input.js';
import { applyShot, shotState } from './shots.js';
import { bedRect, createGame, firstEmptyBed, firstRipeBed, seasonInfo, summary } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

let game = createGame(seed);
let palette = PALETTES.amber;

function paletteForNow() {
  if (shot && PALETTES[shot]) return PALETTES[shot];
  const seasonPalettes = ['violet', 'amber', 'dawn', 'emerald'];
  return PALETTES[seasonPalettes[seasonInfo(game).index]];
}

if (shot) {
  applyShot(game, shot);
  palette = paletteForNow();
  window.__shotState = shotState(game);
}

const input = attachInput(canvas, game, {
  restart() {
    const fresh = createGame(seed);
    Object.assign(game, fresh);
    game.phase = 'play';
  },
});

function draw() {
  palette = paletteForNow();
  drawGlasshouse(ctx, palette, game.time);
  drawBeds(ctx, game, palette, game.time);
  drawMarketStall(ctx, game, palette, game.time);
  drawFireflies(ctx, game, game.time);
  drawGardener(ctx, game, game.time);
  drawCalendarCrown(ctx, game, palette);
  if (game.day >= 48 && game.phase === 'play') drawFestivalBanner(ctx, game, game.time);
  drawOrdersRail(ctx, game, palette);
  drawTray(ctx, game, palette);
  drawMessage(ctx, game);
  if (game.phase === 'title') drawTitle(ctx, game, palette, game.time);
  if (game.phase === 'shop') drawShop(ctx, game, palette);
  if (game.phase === 'pause') drawPause(ctx);
  if (game.phase === 'festival') drawFestival(ctx, game, palette, game.time);
}

let last = performance.now();
let frames = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  if (game.messageT > 0 && game.messageT < 900) game.messageT -= dt;
  if (game.gardener.watering > 0 && !shot) game.gardener.watering = Math.max(0, game.gardener.watering - dt);
  input.updateMovement(dt);
  draw();
  frames += 1;
  if (shot && frames === 12) window.__shotReady = true;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Test hooks: a playtest driver reads state and clicks real centers.
window.__gn = {
  summary: () => summary(game),
  bedCenter(index) {
    const r = bedRect(index);
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + (r.cx / canvas.width) * rect.width,
      y: rect.top + ((r.y + 60) / canvas.height) * rect.height,
    };
  },
  emptyBed: () => firstEmptyBed(game),
  ripeBed: () => firstRipeBed(game),
  shopSeedCenter(index) {
    const r = shopItemRect(index);
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + ((r.x + r.w / 2) / canvas.width) * rect.width,
      y: rect.top + ((r.y + r.h / 2) / canvas.height) * rect.height,
    };
  },
  endDay: () => input.finishDay(),
};
