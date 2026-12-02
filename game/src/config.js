// Starlight Harvest — tuning constants. One place for every number the
// world and renderer share, so a balance change is a one-line edit.
export const FIELD = { width: 960, height: 640 };
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'starlight-harvest-best';

// The skiff the player pilots.
export const PLAYER = {
  speed: 460,
  radius: 26,
  minY: 300,
  maxY: 596,
  fireCooldown: 0.22,
  invulnSeconds: 1.6,
};

// Falling things.
export const ORB = { radius: 15, baseSpeed: 130 };
export const SHARD = { radius: 17, baseSpeed: 150 };
export const BOLT_SPEED = 640;

// Waves: how many orbs a wave asks for, and how the fall speeds up.
export const quotaForWave = (wave) => 8 + wave * 4;
export const spawnIntervalForWave = (wave) => Math.max(0.34, 0.92 - wave * 0.06);
export const fallSpeedForWave = (wave) => 1 + (wave - 1) * 0.09;

// Points.
export const POINTS = { amber: 10, cyan: 20, rose: 30, shard: 40 };
export const WAVE_BONUS = (wave) => 100 * wave;
