// "Navel Grove": an original eight-bar lo-fi tune, played live with Web Audio.
// Electric piano chords, a round bass, a soft kit, vinyl crackle and a slow wow.
// Nothing is downloaded: every sound is synthesised in the browser on play.
//
// The record behaves like one: dropping the needle starts with a thump and
// crackle and the pitch rising up to speed; pausing lets it wind down.

export interface NoteEvent { time: number; midi: number; beats: number; index: number }

const BPM = 78;
const SPB = 60 / BPM;
const BAR = 4 * SPB;

/** [beat in bar, midi, length in beats] */
type Ev = [number, number, number];
const MELODY: Ev[][] = [
  [[0, 69, 1], [1.5, 72, 0.5], [2, 76, 1.5], [3.5, 74, 0.5]],
  [[0, 76, 0.5], [0.5, 74, 0.5], [1, 72, 1], [2, 73, 1], [3, 69, 1]],
  [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 0.5], [2.5, 72, 0.5], [3, 69, 1]],
  [[0, 67, 0.5], [0.5, 70, 0.5], [1, 75, 1], [2, 74, 0.5], [2.5, 72, 0.5], [3, 69, 1]],
  [[0, 74, 1.5], [1.5, 77, 0.5], [2, 81, 2]],
  [[0, 79, 1], [1, 77, 0.5], [1.5, 73, 0.5], [2, 70, 2]],
  [[0, 72, 1], [1, 76, 1], [2, 78, 0.5], [2.5, 76, 0.5], [3, 72, 1]],
  [[0, 70, 1], [1, 74, 0.5], [1.5, 69, 0.5], [2, 67, 1], [3, 64, 1]],
];
/** [beat in bar, bass, voicing, length in beats] */
type Chord = [number, number, number[], number];
const CHORDS: Chord[][] = [
  [[0, 41, [52, 57, 60, 64], 4]],                                // Fmaj7
  [[0, 40, [50, 55, 59, 62], 2], [2, 45, [55, 61, 64, 67], 2]],  // Em7  A7
  [[0, 38, [53, 57, 60, 64], 4]],                                // Dm9
  [[0, 36, [58, 63, 67, 70], 2], [2, 41, [57, 60, 63, 67], 2]],  // Cm7  F7
  [[0, 46, [57, 62, 65, 69], 4]],                                // Bbmaj7
  [[0, 46, [55, 61, 65, 68], 4]],                                // Bbm6
  [[0, 45, [55, 60, 64, 67], 2], [2, 38, [54, 60, 64, 66], 2]],  // Am7  D7
  [[0, 43, [53, 58, 62, 65], 2], [2, 36, [52, 58, 62, 64], 2]],  // Gm7  C7
];

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
/** Lazy swing: the off-beat eighth lands late. */
const swing = (b: number) => (b % 1 === 0.5 ? Math.floor(b) + 0.58 : b);

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Sound = { at: number; nodes: AudioScheduledSourceNode[] };

export class Tune {
  readonly title = 'Navel Grove';
  private ctx: AudioContext | null = null;
  private music!: GainNode;
  private bus!: AudioNode; // everything meets here before the output
  private crackle!: GainNode;
  private detune!: GainNode; // summed into every oscillator's detune, in cents
  private speed!: ConstantSourceNode; // the platter: 0 at speed, negative while slow
  private analyser!: AnalyserNode;
  private noise!: AudioBuffer;
  private scope = new Float32Array(512);
  private timer = 0;
  private bar = 0;
  private barAt = 0;
  private pending: NoteEvent[] = [];
  private sounds: Sound[] = [];
  private noteIndex = 0;
  private idle = 0;
  private session = 0;
  playing = false;

  /** Start, or resume where the needle was lifted. Must run inside a user gesture. */
  async play() {
    if (this.playing) return;
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    clearTimeout(this.idle);
    this.playing = true;
    const session = ++this.session;
    await ctx.resume();
    if (session !== this.session) return; // paused again before the audio woke up
    const now = ctx.currentTime;

    this.needleDrop(now);
    this.crackle.gain.cancelScheduledValues(now);
    this.crackle.gain.setTargetAtTime(1, now, 0.05);
    // Up to speed: an octave and a bit below, rising as the platter catches.
    this.speed.offset.cancelScheduledValues(now);
    this.speed.offset.setValueAtTime(-1500, now);
    this.speed.offset.setTargetAtTime(0, now + 0.28, 0.2);
    this.music.gain.cancelScheduledValues(now);
    this.music.gain.setValueAtTime(0, now);
    this.music.gain.linearRampToValueAtTime(1, now + 0.7);

    this.barAt = now + 0.32;
    this.cursor = 0;
    this.events = this.barEvents(this.bar);
    this.timer = window.setInterval(() => this.schedule(), 25);
    this.schedule();
  }

  /** Lift the needle: the pitch winds down as the platter stops. */
  pause() {
    if (!this.playing || !this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    this.playing = false;
    this.session++;
    clearInterval(this.timer);
    for (const s of this.sounds) if (s.at > now + 0.02) for (const n of s.nodes) n.stop();
    this.sounds = [];
    this.pending = [];
    this.speed.offset.cancelScheduledValues(now);
    this.speed.offset.setValueAtTime(this.speed.offset.value, now);
    this.speed.offset.linearRampToValueAtTime(-2400, now + 1.2);
    this.music.gain.cancelScheduledValues(now);
    this.music.gain.setValueAtTime(this.music.gain.value, now);
    this.music.gain.linearRampToValueAtTime(0, now + 1.15);
    this.crackle.gain.cancelScheduledValues(now);
    this.crackle.gain.setTargetAtTime(0, now + 0.5, 0.15);
    // Resume from the bar after the one we stopped in.
    this.bar++;
    this.idle = window.setTimeout(() => { if (!this.playing) ctx.suspend(); }, 2000);
  }

  /** Melody notes whose moment has come, for the picture to release. */
  drain(): NoteEvent[] {
    if (!this.ctx || !this.pending.length) return [];
    const now = this.ctx.currentTime;
    let k = 0;
    while (k < this.pending.length && this.pending[k].time <= now) k++;
    return k ? this.pending.splice(0, k) : [];
  }

  /** How loud it is right now, 0–1, for the ribbon to swell with. */
  level() {
    if (!this.ctx || this.ctx.state !== 'running') return 0;
    this.analyser.getFloatTimeDomainData(this.scope);
    let s = 0;
    for (const v of this.scope) s += v * v;
    return Math.min(1, Math.sqrt(s / this.scope.length) * 7);
  }

  dispose() {
    clearInterval(this.timer); clearTimeout(this.idle);
    this.ctx?.close();
    this.ctx = null;
    this.playing = false;
  }

  // ---------- scheduling ----------

  private events: { at: number; fn: (t: number) => void }[] = [];
  private cursor = 0;

  private schedule() {
    const ctx = this.ctx!;
    // Background tabs tick once a second at best, so look further ahead there.
    const horizon = ctx.currentTime + (document.hidden ? 1.6 : 0.18);
    for (;;) {
      if (this.cursor >= this.events.length) {
        this.bar++; this.barAt += BAR;
        this.events = this.barEvents(this.bar); this.cursor = 0;
      }
      const e = this.events[this.cursor];
      const t = this.barAt + e.at * SPB;
      if (t > horizon) break;
      e.fn(Math.max(t, ctx.currentTime));
      this.cursor++;
    }
    const now = ctx.currentTime;
    this.sounds = this.sounds.filter(s => s.at > now - 4);
  }

  private barEvents(bar: number) {
    const i = bar % 8, loop = Math.floor(bar / 8);
    const rand = rng(bar * 7919 + 1);
    const ev: { at: number; fn: (t: number) => void }[] = [];
    for (const [b, bass, voicing, len] of CHORDS[i]) {
      ev.push({ at: b, fn: t => this.bassNote(t, bass, len * SPB * 0.9) });
      ev.push({ at: b, fn: t => voicing.forEach((m, k) => this.keys(t + k * 0.012 + rand() * 0.006, m, len * SPB * 0.95, 0.42 + rand() * 0.1)) });
      // A soft re-strike on the "and" of the last beat keeps it moving.
      if (len === 4) ev.push({ at: 3.5, fn: t => voicing.slice(1).forEach((m, k) => this.keys(t + k * 0.01, m, 0.4 * SPB, 0.22)) });
    }
    for (const [b, m, len] of MELODY[i]) {
      // Second time round, thin the line a little so it breathes.
      if (loop % 2 === 1 && len === 0.5 && rand() < 0.3) continue;
      ev.push({
        at: swing(b),
        fn: t => {
          this.keys(t, m + 12, len * SPB * 0.92, 0.62 + rand() * 0.12, true);
          this.pending.push({ time: t, midi: m, beats: len, index: this.noteIndex++ });
        },
      });
    }
    for (const b of [0, 2.5]) ev.push({ at: swing(b), fn: t => this.kick(t) });
    for (const b of [1, 3]) ev.push({ at: b, fn: t => this.snare(t) });
    for (let b = 0.5; b < 4; b += 1) ev.push({ at: swing(b), fn: t => this.hat(t, 0.5 + rand() * 0.5) });
    return ev.sort((a, b) => a.at - b.at);
  }

  // ---------- the instruments ----------

  private build() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = (this.ctx = new AC({ latencyHint: 'playback' }));

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    const out = ctx.createGain();
    out.gain.value = 0.55;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    comp.connect(out).connect(this.analyser).connect(ctx.destination);
    this.bus = comp;

    // The music bus runs through a warm low-pass (it is a record, after all) and a small room.
    this.music = ctx.createGain();
    this.music.gain.value = 0;
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass'; warm.frequency.value = 4800; warm.Q.value = 0.4;
    this.music.connect(warm).connect(comp);
    const room = ctx.createConvolver();
    room.buffer = this.impulse(1.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    warm.connect(room).connect(wet).connect(comp);

    // The platter's speed and a slow wow, summed into every voice's detune.
    this.detune = ctx.createGain();
    this.speed = ctx.createConstantSource();
    this.speed.offset.value = 0;
    this.speed.connect(this.detune);
    const wow = ctx.createOscillator();
    wow.frequency.value = 0.55;
    const wowDepth = ctx.createGain();
    wowDepth.gain.value = 7;
    wow.connect(wowDepth).connect(this.detune);
    this.speed.start(); wow.start();

    // White noise for the kit, and a loop of surface noise for the crackle.
    const len = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;

    const surface = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const sd = surface.getChannelData(0);
    for (let i = 0; i < sd.length; i++) {
      sd[i] = (Math.random() * 2 - 1) * 0.012;
      if (Math.random() < 0.00035) {
        const a = (0.25 + Math.random() * 0.6) * (Math.random() < 0.5 ? -1 : 1);
        for (let k = 0; k < 40 && i + k < sd.length; k++) sd[i + k] += a * Math.exp(-k / 6);
      }
    }
    const loop = ctx.createBufferSource();
    loop.buffer = surface; loop.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 700;
    this.crackle = ctx.createGain();
    this.crackle.gain.value = 0;
    const crackleLevel = ctx.createGain();
    crackleLevel.gain.value = 0.32;
    loop.connect(hp).connect(crackleLevel).connect(this.crackle).connect(comp);
    loop.start();
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!, n = Math.floor(ctx.sampleRate * seconds);
    const b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    }
    return b;
  }

  private track(at: number, ...nodes: AudioScheduledSourceNode[]) {
    this.sounds.push({ at, nodes });
  }

  private osc(type: OscillatorType, f: number) {
    const o = this.ctx!.createOscillator();
    o.type = type; o.frequency.value = f;
    this.detune.connect(o.detune);
    o.onended = () => this.detune.disconnect(o.detune); // let finished voices go
    return o;
  }

  /** Electric piano: a sine carrier with a decaying FM bark, plus a faint bell tine. */
  private keys(t: number, midi: number, dur: number, vel: number, lead = false) {
    const ctx = this.ctx!, f = mtof(midi);
    const car = this.osc('sine', f), mod = this.osc('sine', f), tine = this.osc('sine', f * 4);
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(f * (lead ? 1.6 : 1.1) * vel, t);
    depth.gain.setTargetAtTime(f * 0.12, t, 0.12);
    mod.connect(depth).connect(car.frequency);

    const env = ctx.createGain();
    const peak = (lead ? 0.16 : 0.075) * vel;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.006);
    env.gain.setTargetAtTime(peak * 0.45, t + 0.01, 0.35);
    env.gain.setTargetAtTime(0, t + dur, 0.12);
    car.connect(env).connect(this.music);

    const bell = ctx.createGain();
    bell.gain.setValueAtTime(0.03 * vel, t);
    bell.gain.setTargetAtTime(0, t, 0.06);
    tine.connect(bell).connect(this.music);

    const end = t + dur + 0.8;
    for (const o of [car, mod, tine]) { o.start(t); o.stop(end); }
    this.track(t, car, mod, tine);
  }

  private bassNote(t: number, midi: number, dur: number) {
    const ctx = this.ctx!;
    const o = this.osc('triangle', mtof(midi));
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 520;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.34, t + 0.012);
    env.gain.setTargetAtTime(0.2, t + 0.02, 0.3);
    env.gain.setTargetAtTime(0, t + dur, 0.08);
    o.connect(lp).connect(env).connect(this.music);
    o.start(t); o.stop(t + dur + 0.6);
    this.track(t, o);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = this.osc('sine', 110);
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.5, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    o.connect(env).connect(this.music);
    o.start(t); o.stop(t + 0.4);
    this.track(t, o);
  }

  private hiss(t: number, type: BiquadFilterType, f: number, q: number, level: number, decay: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    this.detune.connect(src.detune);
    src.onended = () => this.detune.disconnect(src.detune);
    const filt = ctx.createBiquadFilter();
    filt.type = type; filt.frequency.value = f; filt.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(level, t);
    env.gain.exponentialRampToValueAtTime(0.0008, t + decay);
    src.connect(filt).connect(env).connect(this.music);
    src.start(t, Math.random() * 0.5); src.stop(t + decay + 0.05);
    this.track(t, src);
  }

  private snare(t: number) { this.hiss(t, 'bandpass', 1900, 0.7, 0.16, 0.2); }
  private hat(t: number, v: number) { this.hiss(t, 'highpass', 8200, 0.5, 0.045 * v, 0.05); }

  private needleDrop(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(70, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.09);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.28, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(env).connect(this.bus);
    o.start(t); o.stop(t + 0.16);
  }
}
