// Every sound is synthesised with WebAudio: rain, a lamp hum that rises as the clockwork is
// wound, pickup chimes, the drawer's creak, grinding gears, a warm chord when the lamp lights,
// thunder and a distant foghorn. Nothing is loaded; the noise is made from a seeded generator.
import { createRng } from './rng.js';

export function createAudio() {
  let ac = null, out = null, hum = null, humOsc = [], muted = false, shared = null;

  function noise(sec) {
    const rng = createRng(77);
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = rng() * 2 - 1;
    return b;
  }

  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }

  function tone(type, freq, t, a, peak, hold, rel, dest = out, bend = 0) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + a + hold + rel);
    env(g, t, a, peak, hold, rel);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + a + hold + rel + 0.05);
    return o;
  }

  function burst(t, dur, peak, type, freq, q = 1) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = shared;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    env(g, t, 0.01, peak, 0, dur);
    src.connect(f).connect(g).connect(out);
    src.start(t, 0, dur + 0.1);
  }

  function startBeds() {
    // rain: two filtered noise loops, one hiss and one patter that swells in gusts
    for (const [type, freq, gain] of [['highpass', 1200, 0.05], ['bandpass', 2600, 0.07]]) {
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = noise(4);
      src.loop = true;
      f.type = type;
      f.frequency.value = freq;
      g.gain.value = gain;
      src.connect(f).connect(g).connect(out);
      src.start();
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 0.11 + freq / 40000;
      lg.gain.value = gain * 0.5;
      lfo.connect(lg).connect(g.gain);
      lfo.start();
    }
    // lamp hum, silent until the clockwork turns
    hum = ac.createGain();
    hum.gain.value = 0;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 420;
    hum.connect(f).connect(out);
    humOsc = [['sawtooth', 55], ['sine', 110], ['triangle', 165]].map(([type, fr]) => {
      const o = ac.createOscillator();
      o.type = type;
      o.frequency.value = fr;
      o.connect(hum);
      o.start();
      return o;
    });
  }

  function unlock() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      out = ac.createGain();
      out.gain.value = muted ? 0 : 0.8;
      out.connect(ac.destination);
      shared = noise(3.5);
      startBeds();
    }
    if (ac.state === 'suspended') ac.resume();
  }

  const cues = {
    pickup: (t) => { burst(t, 0.03, 0.2, 'highpass', 3000); tone('sine', 988, t, 0.005, 0.18, 0.05, 0.5); tone('sine', 1480, t + 0.09, 0.005, 0.14, 0.05, 0.7); },
    select: (t) => tone('triangle', 660, t, 0.005, 0.08, 0.02, 0.12),
    step: (t) => burst(t, 0.05, 0.07, 'lowpass', 420),
    whistle: (t) => tone('sine', 1800, t, 0.03, 0.06, 0.15, 0.2, out, 1500),
    creak: (t) => { const o = tone('sawtooth', 150, t, 0.1, 0.12, 0.8, 0.4, out, 70); o.detune.setValueAtTime(0, t); for (let i = 1; i < 10; i++) o.detune.setValueAtTime(i % 2 ? 80 : -60, t + i * 0.12); burst(t + 1.1, 0.12, 0.25, 'lowpass', 300); },
    grind: (t) => { burst(t, 0.6, 0.3, 'bandpass', 420, 3); tone('square', 46, t, 0.02, 0.07, 0.4, 0.2); },
    oil: (t) => { for (let i = 0; i < 3; i++) tone('sine', 420 - i * 60, t + i * 0.22, 0.01, 0.12, 0.05, 0.18, out, 180); },
    wind: (t) => { for (let i = 0; i < 8; i++) burst(t + i * 0.16, 0.04, 0.25, 'bandpass', 2200 + (i % 2) * 600, 4); },
    lit: (t) => { [196, 247, 294, 392, 494, 587].forEach((fr, i) => { tone('sine', fr, t + i * 0.06, 0.5, 0.09, 1.6, 3); tone('triangle', fr * 2, t + i * 0.06, 0.6, 0.02, 1.2, 2.5); }); },
    won: (t) => [392, 494, 587, 784].forEach((fr, i) => tone('sine', fr, t + i * 0.18, 0.02, 0.1, 0.3, 1.4)),
    foghorn: (t) => { tone('sawtooth', 73, t, 0.8, 0.12, 1.4, 1.6); tone('sawtooth', 73.6, t, 0.8, 0.1, 1.4, 1.6); tone('sine', 36.5, t, 0.8, 0.16, 1.4, 1.6); },
    thunder: (t) => burst(t, 3, 0.5, 'lowpass', 180),
    crash: (t) => { burst(t, 1.6, 0.6, 'lowpass', 500); tone('sine', 60, t, 0.01, 0.4, 0.2, 1.2, out, 30); },
    start: (t) => tone('sine', 523, t, 0.02, 0.1, 0.1, 0.8),
  };

  return {
    unlock,
    play(name) {
      if (!ac || muted || !cues[name]) return;
      cues[name](ac.currentTime + 0.01);
    },
    /** Follows the lamp: hum level and pitch rise as it is wound and lit. */
    update(s) {
      if (!ac) return;
      const t = ac.currentTime;
      hum.gain.setTargetAtTime(s.hum * 0.09, t, 0.3);
      humOsc.forEach((o, i) => o.frequency.setTargetAtTime((50 + s.hum * 14) * (i + 1), t, 0.5));
    },
    toggleMute() {
      muted = !muted;
      if (out) out.gain.setTargetAtTime(muted ? 0 : 0.8, ac.currentTime, 0.05);
      return muted;
    },
    get muted() { return muted; },
  };
}
