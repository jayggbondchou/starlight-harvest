// Screenshot scenes: each one plays the real rules forward from a fresh
// world for a fixed number of steps, steered by an autopilot, so the frame
// is what a short game really looks like — and the same seed always gives
// the same frame. The play pilot dodges shards and chases orbs; the end
// pilot flies blind into them, so it reaches the game-over screen.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

function nearestOrb(state) {
  let orb = null;
  for (const it of state.items) {
    if (it.kind !== 'shard' && !it.power && (orb === null || it.y > orb.y)) orb = it;
  }
  return orb;
}

function shardDanger(state, x, y, horizon) {
  for (const it of state.items) {
    if (it.kind !== 'shard') continue;
    const dy = it.y + it.speed * horizon - y;
    if (Math.abs(dy) < 90 && Math.abs(it.x - x) < 70) return true;
  }
  return false;
}

// Steer toward the lowest orb, sidestepping a shard that is about to land
// on the skiff. Returns { dx, dy, fire } in world-input form.
function autopilot(state, careful) {
  const p = state.player;
  const orb = nearestOrb(state);
  const tx = orb ? orb.x : FIELD.width / 2;
  let dx = tx > p.x + 10 ? 1 : tx < p.x - 10 ? -1 : 0;
  if (careful && shardDanger(state, p.x + dx * 60, p.y, 0.55)) dx = -dx || 1;
  const ty = orb ? Math.min(orb.y + 130, 560) : 540;
  const dy = ty > p.y + 12 ? 1 : ty < p.y - 12 ? -1 : 0;
  let fire = false;
  for (const it of state.items) {
    if (it.kind === 'shard' && it.y < p.y && Math.abs(it.x - p.x) < 34 && it.y > p.y - 320) { fire = true; break; }
  }
  return { dx, dy, fire, mouseX: 0, mouseY: 0, useMouse: false };
}

function blindPilot(state) {
  const orb = nearestOrb(state);
  const tx = orb ? orb.x : FIELD.width / 2;
  const p = state.player;
  return {
    dx: tx > p.x + 8 ? 1 : tx < p.x - 8 ? -1 : 0,
    dy: 0, fire: false, mouseX: 0, mouseY: 0, useMouse: false,
  };
}

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      world.step(STEP, { dx: 0, dy: 0, fire: false, mouseX: 0, mouseY: 0, useMouse: false }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const pilot = name === 'end' ? blindPilot : (s) => autopilot(s, true);
  for (let i = 0; i < limit / STEP; i += 1) {
    if (world.step(STEP, pilot(world.state), false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
