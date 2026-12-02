// Starlight Harvest — the renderer: one canvas, all art drawn in code
// (no image files, no network). The HUD the bounty asks for lives here:
// score across the top, lives in the top-right corner, the wave number
// top-left, and a game-over panel with the final score.

import { FIELD } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const ORB_COLORS = { amber: '#ffb347', cyan: '#5ee6ff', rose: '#ff7ad9' };

function heart(ctx, x, y, s, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 10, s / 10);
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-6, -3, -11, 2, 0, 9);
  ctx.bezierCurveTo(11, 2, 6, -3, 0, 3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = 1440;
  canvas.height = 960;
  const S = canvas.width / FIELD.width; // logical -> device scale

  function drawBackground(state, stars, time) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, '#0a1030');
    g.addColorStop(0.55, '#141b4a');
    g.addColorStop(1, '#0b2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Nebulae.
    for (const [x, y, r, c] of [[180, 130, 220, 'rgba(124,77,255,0.16)'], [780, 220, 260, 'rgba(0,229,255,0.10)'], [520, 90, 180, 'rgba(255,122,217,0.10)']]) {
      const ng = ctx.createRadialGradient(x, y, 0, x, y, r);
      ng.addColorStop(0, c);
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ng;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (const s of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Harvest ridge along the bottom.
    ctx.fillStyle = '#0a1a26';
    ctx.beginPath();
    ctx.moveTo(0, 628);
    for (let x = 0; x <= FIELD.width; x += 60) ctx.lineTo(x, 622 + Math.sin(x * 0.02) * 5);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(125,255,212,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 626);
    for (let x = 0; x <= FIELD.width; x += 60) ctx.lineTo(x, 622 + Math.sin(x * 0.02) * 5);
    ctx.stroke();
  }

  function drawOrb(it, time) {
    const color = it.power ? '#ffe66d' : ORB_COLORS[it.kind];
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(it.x - 4, it.y - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    if (it.power) {
      ctx.fillStyle = '#3a2b00';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.kind === 'shield' ? 'S' : it.kind === 'magnet' ? 'M' : '2×', it.x, it.y + 1);
    } else {
      // A tiny four-point star inside every orb.
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(it.x, it.y - 7);
      ctx.lineTo(it.x, it.y + 7);
      ctx.moveTo(it.x - 7, it.y);
      ctx.lineTo(it.x + 7, it.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShard(it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.angle);
    ctx.shadowColor = '#ff3b30';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#5e1220';
    ctx.strokeStyle = '#ff6b5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -it.r);
    ctx.lineTo(it.r * 0.8, 0);
    ctx.lineTo(0, it.r);
    ctx.lineTo(-it.r * 0.8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff8a7a';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlayer(state, time) {
    const p = state.player;
    ctx.save();
    if (p.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    ctx.translate(p.x, p.y);
    // Thruster flame.
    const fl = 12 + Math.sin(time * 40) * 5;
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(0, 14 + fl);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
    // Hull.
    const hg = ctx.createLinearGradient(0, -16, 0, 16);
    hg.addColorStop(0, '#9ff5ff');
    hg.addColorStop(0.5, '#2fb7ff');
    hg.addColorStop(1, '#0b5fa5');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(24, 6);
    ctx.lineTo(14, 14);
    ctx.lineTo(-14, 14);
    ctx.lineTo(-24, 6);
    ctx.closePath();
    ctx.fill();
    // Canopy.
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.ellipse(0, -4, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cargo net arc under the hull.
    ctx.strokeStyle = '#7dffd4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 10, 20, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    if (state.shield) {
      ctx.strokeStyle = 'rgba(125,255,212,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 34 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHud(state, best) {
    ctx.save();
    ctx.fillStyle = 'rgba(5,10,30,0.55)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = 'rgba(125,255,212,0.25)';
    ctx.fillRect(0, 64, FIELD.width, 2);
    ctx.textBaseline = 'middle';
    // Wave, top-left.
    ctx.fillStyle = '#7dffd4';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`WAVE ${state.wave}`, 18, 26);
    ctx.fillStyle = '#cfe8ff';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`${state.collected} / ${state.quota} orbs`, 18, 50);
    // Score, top-centre.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE ${String(state.score).padStart(6, '0')}`, FIELD.width / 2, 26);
    ctx.fillStyle = '#ffe66d';
    ctx.font = '15px system-ui, sans-serif';
    const multText = state.combo >= 3
      ? `COMBO ×${state.combo}  ·  MULT ×${state.mult}${state.doubleT > 0 ? '  ·  2× POINTS' : ''}`
      : state.doubleT > 0 ? '2× POINTS!' : 'Catch orbs to build a combo';
    ctx.fillText(multText, FIELD.width / 2, 50);
    // Lives, top-right corner.
    for (let i = 0; i < 3; i += 1) {
      heart(ctx, FIELD.width - 30 - i * 30, 26, 11, i < state.lives ? '#ff5e7a' : 'rgba(255,255,255,0.18)');
    }
    ctx.fillStyle = '#cfe8ff';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`BEST ${best}`, FIELD.width - 18, 50);
    // Wave progress bar.
    const bw = 220;
    const bx = (FIELD.width - bw) / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, bx, 70, bw, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#7dffd4';
    roundRect(ctx, bx, 70, bw * Math.min(1, state.collected / state.quota), 6, 3);
    ctx.fill();
    // Active power-up timers.
    let ty = 96;
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px system-ui, sans-serif';
    if (state.shield) { ctx.fillStyle = '#7dffd4'; ctx.fillText('SHIELD', 18, ty); ty += 20; }
    if (state.magnetT > 0) { ctx.fillStyle = '#ffe66d'; ctx.fillText(`MAGNET ${Math.ceil(state.magnetT)}s`, 18, ty); ty += 20; }
    if (state.doubleT > 0) { ctx.fillStyle = '#ff7ad9'; ctx.fillText(`2× POINTS ${Math.ceil(state.doubleT)}s`, 18, ty); }
    ctx.restore();
  }

  function panel(title, lines, accent) {
    ctx.save();
    ctx.fillStyle = 'rgba(4,8,24,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const w = 620;
    const h = 130 + lines.length * 34;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    ctx.fillStyle = 'rgba(10,16,48,0.95)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(title, FIELD.width / 2, y + 52);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '20px system-ui, sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, y + 104 + i * 34));
    ctx.restore();
  }

  function draw(state, stars, screen, best, time) {
    ctx.save();
    ctx.scale(S, S);
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake * 22, (Math.random() - 0.5) * state.shake * 22);
    }
    drawBackground(state, stars, time);
    for (const b of state.bolts) {
      ctx.save();
      ctx.shadowColor = '#5ee6ff';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#bff6ff';
      roundRect(ctx, b.x - 3, b.y - 14, 6, 22, 3);
      ctx.fill();
      ctx.restore();
    }
    for (const it of state.items) {
      if (it.kind === 'shard') drawShard(it);
      else drawOrb(it, time);
    }
    if (screen !== SCREEN_TITLE || true) drawPlayer(state, time);
    for (const pt of state.parts) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.max);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pp of state.pops) {
      ctx.globalAlpha = Math.min(1, pp.life / 0.5);
      ctx.fillStyle = pp.color;
      ctx.font = 'bold 19px system-ui, sans-serif';
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;
    drawHud(state, best);
    if (state.banner > 0 && screen === SCREEN_PLAY) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.banner);
      ctx.fillStyle = '#7dffd4';
      ctx.font = 'bold 38px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.bannerText, FIELD.width / 2, 200);
      ctx.restore();
    }
    if (screen === SCREEN_TITLE) {
      panel('STARLIGHT HARVEST', [
        'Pilot your skiff. Catch the falling star-orbs.',
        'Blast the void shards — or dodge them.',
        'Arrows / WASD or mouse to fly · Space / click to fire · P to pause',
        best > 0 ? `Best score: ${best}` : 'Clear each wave to earn a bonus',
        'Press SPACE or click to start',
      ], '#7dffd4');
    } else if (screen === SCREEN_PAUSED) {
      panel('PAUSED', ['Press P or click to keep playing', `Score ${state.score} · Wave ${state.wave}`], '#ffe66d');
    } else if (screen === SCREEN_OVER) {
      panel('GAME OVER', [
        `FINAL SCORE  ${state.score}`,
        `Best ${Math.max(best, state.score)}  ·  Reached wave ${state.wave}`,
        'Press SPACE or click to play again',
      ], '#ff5e7a');
    }
    ctx.restore();
  }

  return { draw };
}
