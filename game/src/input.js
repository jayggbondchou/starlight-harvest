// Starlight Harvest — input: arrows / WASD to fly, Space or click to fire,
// P or Esc to pause, M to mute. The mouse steers the skiff when it moves.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouse = { x: 480, y: 540, active: false, down: false };

  function rect() { return canvas.getBoundingClientRect(); }
  function toGame(e) {
    const r = rect();
    return {
      x: ((e.clientX - r.left) / r.width) * 960,
      y: ((e.clientY - r.top) / r.height) * 640,
    };
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.key.toLowerCase());
    if (e.key === ' ' || e.key === 'Enter') actions |= ACTION_CONFIRM;
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') actions |= ACTION_PAUSE;
    if (e.key === 'm' || e.key === 'M') actions |= 4; // mute, read by main
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointermove', (e) => {
    const g = toGame(e);
    mouse = { ...mouse, x: g.x, y: g.y, active: true };
  });
  canvas.addEventListener('pointerdown', (e) => {
    const g = toGame(e);
    mouse = { ...mouse, x: g.x, y: g.y, active: true, down: true };
    actions |= ACTION_CONFIRM;
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });

  return {
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    direction() {
      let dx = 0;
      let dy = 0;
      if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
      if (keys.has('arrowright') || keys.has('d')) dx += 1;
      if (keys.has('arrowup') || keys.has('w')) dy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) dy += 1;
      const len = Math.hypot(dx, dy) || 1;
      return { dx: dx / len, dy: dy / len };
    },
    firing() {
      return keys.has(' ') || mouse.down;
    },
    mouse() { return mouse; },
  };
}
