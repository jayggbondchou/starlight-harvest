// Starlight Harvest — the world: one skiff, falling star-orbs to catch,
// void shards to blast or dodge, power-ups, waves and combos. Pure logic:
// no DOM, no canvas, no sound here, so the screenshot scenes can run it
// forward headlessly and get the same frame every time.

import {
  FIELD, PLAYER, ORB, SHARD, BOLT_SPEED, LIVES,
  quotaForWave, spawnIntervalForWave, fallSpeedForWave, POINTS, WAVE_BONUS,
} from './config.js';

export const EVENT_CATCH = 1;
export const EVENT_HIT = 2;
export const EVENT_OVER = 4;
export const EVENT_WAVE = 8;
export const EVENT_POWER = 16;
export const EVENT_SHOOT = 32;
export const EVENT_SHARD_KILL = 64;

const ORB_KINDS = ['amber', 'amber', 'amber', 'cyan', 'cyan', 'rose'];
const POWER_KINDS = ['shield', 'magnet', 'double'];

function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function createWorld(random) {
  // The background sky is dealt once: the same seed, the same stars.
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({
      x: random.range(0, FIELD.width),
      y: random.range(0, FIELD.height),
      r: random.range(0.6, 2.2),
      tw: random.range(0, Math.PI * 2),
      speed: random.range(6, 26),
    });
  }

  const state = {};
  reset();

  function reset() {
    state.score = 0;
    state.combo = 0;
    state.mult = 1;
    state.lives = LIVES;
    state.wave = 1;
    state.collected = 0;
    state.quota = quotaForWave(1);
    state.time = 0;
    state.shake = 0;
    state.banner = 0;
    state.bannerText = '';
    state.magnetT = 0;
    state.doubleT = 0;
    state.shield = false;
    state.spawnT = 0.6;
    state.player = { x: FIELD.width / 2, y: 540, invuln: 0, cool: 0 };
    state.items = [];
    state.bolts = [];
    state.parts = [];
    state.pops = [];
    state.over = false;
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      const a = random.range(0, Math.PI * 2);
      const sp = random.range(40, 240);
      state.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: random.range(0.3, 0.7), max: 0.7, color, r: random.range(2, 5) });
    }
  }

  function popup(x, y, text, color) {
    state.pops.push({ x, y, text, color, life: 0.9 });
  }

  function spawn() {
    const roll = random.next();
    const waveSpeed = fallSpeedForWave(state.wave);
    let kind;
    if (roll < 0.05) kind = random.pick(POWER_KINDS);
    else if (roll < 0.05 + Math.min(0.44, 0.27 + state.wave * 0.015)) kind = 'shard';
    else kind = random.pick(ORB_KINDS);
    const isShard = kind === 'shard';
    const isPower = POWER_KINDS.includes(kind);
    state.items.push({
      kind,
      x: random.range(30, FIELD.width - 30),
      y: -24,
      r: isShard ? SHARD.radius : ORB.radius,
      speed: (isShard ? SHARD.baseSpeed : ORB.baseSpeed) * waveSpeed * random.range(0.85, 1.3),
      drift: random.range(-28, 28),
      phase: random.range(0, Math.PI * 2),
      power: isPower,
      spin: random.range(-1.6, 1.6),
      angle: 0,
    });
  }

  function waveClear() {
    const bonus = WAVE_BONUS(state.wave);
    state.score += bonus;
    popup(FIELD.width / 2, 300, `WAVE ${state.wave} CLEAR  +${bonus}`, '#7dffd4');
    state.banner = 2.2;
    state.bannerText = `WAVE ${state.wave} CLEAR!  +${bonus}`;
    state.wave += 1;
    state.collected = 0;
    state.quota = quotaForWave(state.wave);
    state.items = state.items.filter((it) => it.kind !== 'shard');
  }

  // input: { dx, dy, fire, mouseX, mouseY, useMouse }. attract: title-screen
  // drift — orbs fall, nothing can hurt the skiff.
  function step(dt, input, attract) {
    let events = 0;
    state.time += dt;
    const p = state.player;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.cool > 0) p.cool -= dt;
    if (state.magnetT > 0) state.magnetT -= dt;
    if (state.doubleT > 0) state.doubleT -= dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.banner > 0) state.banner -= dt;

    if (attract) {
      p.x = FIELD.width / 2 + Math.sin(state.time * 0.5) * 180;
      p.y = 540 + Math.sin(state.time * 0.9) * 14;
    } else if (input.useMouse) {
      p.x += (input.mouseX - p.x) * Math.min(1, dt * 14);
      p.y += (input.mouseY - p.y) * Math.min(1, dt * 14);
    } else {
      p.x += input.dx * PLAYER.speed * dt;
      p.y += input.dy * PLAYER.speed * dt;
    }
    p.x = Math.max(PLAYER.radius, Math.min(FIELD.width - PLAYER.radius, p.x));
    p.y = Math.max(PLAYER.minY, Math.min(PLAYER.maxY, p.y));

    if (!attract && input.fire && p.cool <= 0) {
      p.cool = PLAYER.fireCooldown;
      state.bolts.push({ x: p.x, y: p.y - 30, vy: -BOLT_SPEED });
      events |= EVENT_SHOOT;
    }

    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      spawn();
      state.spawnT = spawnIntervalForWave(state.wave) * random.range(0.75, 1.25);
    }

    // Falling items.
    for (const it of state.items) {
      it.y += it.speed * dt;
      it.x += Math.sin(state.time * 1.7 + it.phase) * it.drift * dt;
      it.angle += it.spin * dt;
      if (state.magnetT > 0 && !it.power && it.kind !== 'shard') {
        const d = Math.hypot(p.x - it.x, p.y - it.y);
        if (d < 220 && d > 1) {
          it.x += ((p.x - it.x) / d) * 260 * dt;
          it.y += ((p.y - it.y) / d) * 260 * dt;
        }
      }
    }

    // Bolts fly up and only shards stop them.
    for (const b of state.bolts) b.y += b.vy * dt;
    state.bolts = state.bolts.filter((b) => b.y > -20);
    for (const b of state.bolts) {
      for (const it of state.items) {
        if (it.kind !== 'shard') continue;
        if (dist2(b.x, b.y, it.x, it.y) < (it.r + 6) * (it.r + 6)) {
          b.y = -999;
          const sy = it.y;
          it.y = 99999;
          const pts = POINTS.shard * state.mult;
          state.score += pts;
          popup(it.x, sy, `+${pts}`, '#ff8a7a');
          burst(it.x, Math.min(sy, FIELD.height - 40), '#ff6b5e', 14);
          events |= EVENT_SHARD_KILL;
          break;
        }
      }
    }
    state.bolts = state.bolts.filter((b) => b.y > -20);

    // The skiff meets what falls.
    const kept = [];
    for (const it of state.items) {
      const hit = dist2(it.x, it.y, p.x, p.y) < (it.r + PLAYER.radius - 6) * (it.r + PLAYER.radius - 6);
      if (it.y > FIELD.height + 30) {
        if (!attract && !it.power && it.kind !== 'shard' && state.combo > 0) {
          state.combo = 0;
          state.mult = 1;
        }
        continue;
      }
      if (hit && !attract) {
        if (it.kind === 'shard') {
          if (p.invuln <= 0) {
            if (state.shield) {
              state.shield = false;
              popup(p.x, p.y - 44, 'SHIELD!', '#7dffd4');
              burst(it.x, it.y, '#7dffd4', 16);
              events |= EVENT_HIT;
            } else {
              state.lives -= 1;
              state.combo = 0;
              state.mult = 1;
              p.invuln = PLAYER.invulnSeconds;
              state.shake = 0.45;
              burst(p.x, p.y, '#ff6b5e', 22);
              events |= EVENT_HIT;
              if (state.lives <= 0) {
                state.over = true;
                events |= EVENT_OVER;
              }
            }
          }
          continue;
        }
        if (it.power) {
          if (it.kind === 'shield') state.shield = true;
          if (it.kind === 'magnet') state.magnetT = 8;
          if (it.kind === 'double') state.doubleT = 10;
          popup(it.x, it.y, it.kind.toUpperCase() + '!', '#ffe66d');
          burst(it.x, it.y, '#ffe66d', 12);
          events |= EVENT_POWER;
          continue;
        }
        // An orb, caught in the net.
        state.combo += 1;
        state.mult = 1 + Math.min(3, Math.floor(state.combo / 6));
        const pts = POINTS[it.kind] * state.mult * (state.doubleT > 0 ? 2 : 1);
        state.score += pts;
        state.collected += 1;
        popup(it.x, it.y - 10, `+${pts}`, '#ffe66d');
        burst(it.x, it.y, it.kind === 'amber' ? '#ffb347' : it.kind === 'cyan' ? '#5ee6ff' : '#ff7ad9', 8);
        events |= EVENT_CATCH;
        if (state.collected >= state.quota && !state.over) {
          waveClear();
          events |= EVENT_WAVE;
        }
        continue;
      }
      kept.push(it);
    }
    state.items = kept;

    for (const pt of state.parts) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 160 * dt;
      pt.life -= dt;
    }
    state.parts = state.parts.filter((pt) => pt.life > 0);
    for (const pp of state.pops) {
      pp.y -= 42 * dt;
      pp.life -= dt;
    }
    state.pops = state.pops.filter((pp) => pp.life > 0);
    for (const s of stars) {
      s.y += s.speed * dt;
      if (s.y > FIELD.height) { s.y = -2; s.x = random.range(0, FIELD.width); }
    }
    return events;
  }

  return { state, stars, reset, step };
}
