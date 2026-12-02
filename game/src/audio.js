// Tiny synthesized sound effects: every blip is an oscillator, so the game
// ships no audio files and works fully offline. Created lazily on the first
// user gesture, because browsers block audio before one.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(vol, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish: a failure here must never break the game.
    }
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    catch(combo) { tone(520 + Math.min(combo, 12) * 40, 0.12, 'sine', 0.16, 880); },
    shoot() { tone(880, 0.08, 'square', 0.07, 220); },
    hit() { tone(160, 0.28, 'sawtooth', 0.2, 55); },
    power() { tone(440, 0.1, 'triangle', 0.16, 660); tone(660, 0.14, 'triangle', 0.14, 990); },
    wave() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.16), i * 90)); },
    over() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sawtooth', 0.14), i * 160)); },
  };
}
