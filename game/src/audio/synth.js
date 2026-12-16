// WebAudio synth: every sound is made live from oscillators and noise — bell chimes for finds, a dull knock
// for a miss, a breathy sweep for the lantern beam, and evening crickets that swell as the sun goes down.

let ctx = null;
let master = null;
let muted = false;
let crickets = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.55, ctx.currentTime, 0.05);
}
export const isMuted = () => muted;

function tone(freq, { type = 'sine', t = 0, dur = 0.5, vol = 0.3, attack = 0.005, glide = 0 } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const gn = ctx.createGain();
  const at = ctx.currentTime + t;
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, at + dur);
  gn.gain.setValueAtTime(0.0001, at);
  gn.gain.exponentialRampToValueAtTime(vol, at + attack);
  gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(gn);
  gn.connect(master);
  o.start(at);
  o.stop(at + dur + 0.05);
}

function noiseBuffer(seconds) {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function noise({ t = 0, dur = 0.4, vol = 0.2, freq = 1200, q = 1, sweep = 1 } = {}) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur + 0.1);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  const at = ctx.currentTime + t;
  f.frequency.setValueAtTime(freq, at);
  f.frequency.exponentialRampToValueAtTime(freq * sweep, at + dur);
  const gn = ctx.createGain();
  gn.gain.setValueAtTime(0.0001, at);
  gn.gain.exponentialRampToValueAtTime(vol, at + dur * 0.3);
  gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f); f.connect(gn); gn.connect(master);
  src.start(at);
  src.stop(at + dur + 0.1);
}

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export const sfx = {
  /** A lantern catching: a bell whose pitch climbs with the spark chain. */
  find(chain = 1) {
    const base = 523.25 * Math.pow(2, PENTA[Math.min(chain - 1, PENTA.length - 1)] / 12);
    tone(base, { type: 'triangle', dur: 0.9, vol: 0.28 });
    tone(base * 2.01, { type: 'sine', dur: 0.6, vol: 0.12, t: 0.01 });
    tone(base * 3.02, { type: 'sine', dur: 0.35, vol: 0.06, t: 0.02 });
    noise({ dur: 0.18, vol: 0.06, freq: 5000, q: 2 });
  },
  miss() {
    tone(150, { type: 'sine', dur: 0.22, vol: 0.35, glide: 0.6 });
    noise({ dur: 0.12, vol: 0.12, freq: 400, q: 1.5 });
  },
  hint() {
    noise({ dur: 0.9, vol: 0.16, freq: 600, q: 3, sweep: 4 });
    tone(784, { type: 'sine', dur: 1.1, vol: 0.08, t: 0.2, attack: 0.3 });
  },
  click() { tone(880, { type: 'triangle', dur: 0.08, vol: 0.12 }); },
  win() { [0, 4, 7, 12, 16].forEach((st, i) => tone(392 * Math.pow(2, st / 12), { type: 'triangle', t: i * 0.11, dur: 0.9, vol: 0.2 })); },
  nightfall() { tone(110, { type: 'sine', dur: 2.5, vol: 0.35, attack: 0.02 }); tone(164.8, { type: 'sine', dur: 2.2, vol: 0.18, t: 0.05 }); },
  sputter() { noise({ dur: 0.5, vol: 0.18, freq: 300, q: 0.8, sweep: 0.5 }); },
  tick() { tone(1320, { type: 'square', dur: 0.03, vol: 0.05 }); noise({ dur: 0.04, vol: 0.05, freq: 3000, q: 4 }); },
};

/** Evening crickets: soft chirp trains whose density follows the hour (0 = afternoon, 1 = night). */
export function setDusk(hour, active) {
  if (!ctx) return;
  if (!active) { crickets = null; return; }
  const now = ctx.currentTime;
  if (!crickets) crickets = { next: now };
  if (hour < 0.35 || now < crickets.next) return;
  const vol = 0.02 + 0.05 * Math.min(1, (hour - 0.35) / 0.5);
  for (let i = 0; i < 3; i++) tone(4200 + Math.random() * 400, { type: 'sine', t: i * 0.045, dur: 0.03, vol, attack: 0.004 });
  crickets.next = now + 0.5 + Math.random() * (2.2 - hour * 1.5);
}
