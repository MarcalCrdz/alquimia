let ctx = null, oscSub = null, oscHarm = null, lfo = null, lfoGain = null, filter = null, master = null;
let enabled = false;

export function toggleAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;

    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;

    oscSub = ctx.createOscillator();
    oscSub.type = 'sawtooth';
    oscSub.frequency.value = 55;

    oscHarm = ctx.createOscillator();
    oscHarm.type = 'triangle';
    oscHarm.frequency.value = 110;

    lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1.5;

    lfoGain = ctx.createGain();
    lfoGain.gain.value = 12;

    lfo.connect(lfoGain);
    lfoGain.connect(oscHarm.frequency);
    oscSub.connect(filter);
    oscHarm.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    oscSub.start();
    oscHarm.start();
    lfo.start();
  }
  if (ctx.state === 'suspended') ctx.resume();
  enabled = !enabled;
  master.gain.setTargetAtTime(enabled ? 0.14 : 0.0, ctx.currentTime, 0.15);
  return enabled;
}

export function updateDrone({ enxofre, mercurio, sal, temp }) {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime;
  oscSub.frequency.setTargetAtTime(38 + (100 - sal) * 0.45, now, 0.1);
  filter.frequency.setTargetAtTime(140 + enxofre * 6 + temp * 0.7, now, 0.1);
  lfo.frequency.setTargetAtTime(0.4 + mercurio * 0.09, now, 0.1);
  lfoGain.gain.setTargetAtTime(4 + enxofre * 0.4, now, 0.1);
  oscHarm.frequency.setTargetAtTime(76 + (temp / 1200) * 160, now, 0.1);
}

// Clique grave metálico quando uma pedra é encaixada no olho central
export function playSocketChime() {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(62, now + 0.25);
  g.gain.setValueAtTime(0.25, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.3);
}