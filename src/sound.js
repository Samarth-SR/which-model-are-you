// Web Audio blips generated in code. Muted unless the player turns sound on.
let ctx = null;
let muted = true;

export const setSoundMuted = (m) => { muted = m; };

function tone(freq, dur, { type = 'sine', gain = 0.06, at = 0, slide } = {}) {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // Audio is decoration: ignore browsers that refuse it.
  }
}

export const sound = {
  select: () => tone(660, 0.06),
  pass: () => { tone(740, 0.08); tone(1110, 0.12, { at: 0.07 }); },
  fail: () => tone(180, 0.18, { type: 'square', gain: 0.03, slide: 120 }),
  tick: () => tone(1400, 0.03, { type: 'triangle', gain: 0.025 }),
};
