/**
 * Prozedurale Musik und Soundeffekte über die Web Audio API (keine Audiodateien nötig).
 * Eigene Dateien aus public/audio/ werden zusätzlich unterstützt (siehe manifest.ts).
 */
import { createRng, type Rng } from '../game/rng';

type Instrument = 'bell' | 'pluck' | 'tubular' | 'marimba' | 'celesta';

interface MusicPreset {
  bpm: number;
  stepsPerBar: number; // Achtelnoten pro Takt
  root: number; // MIDI-Grundton
  scale: number[];
  progression: number[]; // Stufen (0 = Tonika) je Takt
  arp: Instrument | null;
  arpPattern: number[]; // Akkordton-Index je Schritt, -1 = Pause
  melody: Instrument;
  melodySteps: number[]; // Schritte, auf denen eine Melodienote kommen kann
  pad: 'strings' | 'choir' | 'organ';
  bass: boolean;
  timpani: boolean;
  vol: number;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];

export const MUSIC_PRESETS: Record<string, MusicPreset> = {
  'music-wiegenlied': {
    bpm: 72, stepsPerBar: 8, root: 62, scale: LYDIAN, progression: [0, 4, 5, 3, 0, 4, 1, 4],
    arp: 'celesta', arpPattern: [0, 1, 2, 1, 3, 1, 2, 1], melody: 'bell', melodySteps: [0, 3, 4, 6],
    pad: 'strings', bass: true, timpani: false, vol: 0.9,
  },
  'music-harfenregen': {
    bpm: 84, stepsPerBar: 8, root: 60, scale: MAJOR, progression: [0, 5, 3, 4, 0, 5, 1, 4],
    arp: 'pluck', arpPattern: [0, 1, 2, 3, 4, 3, 2, 1], melody: 'celesta', melodySteps: [0, 4],
    pad: 'strings', bass: true, timpani: false, vol: 0.85,
  },
  'music-glockenturm': {
    bpm: 60, stepsPerBar: 8, root: 57, scale: DORIAN, progression: [0, 6, 3, 4, 0, 2, 3, 4],
    arp: null, arpPattern: [], melody: 'tubular', melodySteps: [0, 2, 4, 6],
    pad: 'organ', bass: true, timpani: false, vol: 0.8,
  },
  'music-sternenwalzer': {
    bpm: 132, stepsPerBar: 6, root: 65, scale: MAJOR, progression: [0, 0, 3, 3, 4, 4, 0, 4, 5, 5, 1, 4],
    arp: 'marimba', arpPattern: [-1, -1, 1, 2, 1, 2], melody: 'celesta', melodySteps: [0, 2, 4],
    pad: 'strings', bass: true, timpani: false, vol: 0.8,
  },
  'music-ewigeuhr': {
    bpm: 76, stepsPerBar: 8, root: 50, scale: MINOR, progression: [0, 5, 2, 6, 0, 5, 3, 4],
    arp: 'pluck', arpPattern: [0, 2, 1, 2, 0, 2, 1, 2], melody: 'bell', melodySteps: [0, 3, 4, 6, 7],
    pad: 'choir', bass: true, timpani: true, vol: 0.85,
  },
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export type SfxKind = 'tap' | 'move' | 'invalid' | 'win' | 'lose' | 'buy' | 'hint' | 'unlock';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private reverbIn!: GainNode;
  private musicVol = 0.5;
  private sfxVol = 0.7;
  private wantedTrack: string | null = null;
  private playingTrack: string | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private rng: Rng = createRng('musik');
  private lastMelody = 7;
  private fileAudio: HTMLAudioElement | null = null;
  /** Auflösung: Track-ID -> Datei-URL (Standard-Titel aus Manifest bzw. Shop-Titel) */
  private files = new Map<string, string>();
  private brokenFiles = new Set<string>();

  /** Muss nach einer Nutzeraktion aufgerufen werden (Browser-Regel). */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      const master = this.ctx.createDynamicsCompressor();
      master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicVol * 0.5;
      this.sfxBus.gain.value = this.sfxVol;
      this.musicBus.connect(master);
      this.sfxBus.connect(master);
      const conv = this.ctx.createConvolver();
      conv.buffer = this.impulse(2.8);
      this.reverbIn = this.ctx.createGain();
      this.reverbIn.gain.value = 0.55;
      this.reverbIn.connect(conv);
      const wet = this.ctx.createGain();
      wet.gain.value = 0.8;
      conv.connect(wet);
      wet.connect(master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.wantedTrack && this.playingTrack !== this.wantedTrack) this.startTrack(this.wantedTrack);
  }

  get ready() { return !!this.ctx; }

  setVolumes(music: number, sfx: number) {
    this.musicVol = music;
    this.sfxVol = sfx;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.musicBus.gain.setTargetAtTime(music * 0.5, t, 0.05);
      this.sfxBus.gain.setTargetAtTime(sfx, t, 0.05);
    }
    if (this.fileAudio) this.fileAudio.volume = music;
  }

  registerFile(trackId: string, url: string) { this.files.set(trackId, url); }

  /** Setzt den gewünschten Musiktitel (startet, sobald Audio freigeschaltet ist). */
  playMusic(trackId: string) {
    this.wantedTrack = trackId;
    if (this.ctx && this.playingTrack !== trackId) this.startTrack(trackId);
  }

  private stopAll() {
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
    if (this.fileAudio) { this.fileAudio.pause(); this.fileAudio = null; }
    this.playingTrack = null;
  }

  private startTrack(trackId: string) {
    this.stopAll();
    this.playingTrack = trackId;
    const file = this.files.get(trackId);
    if (file && !this.brokenFiles.has(file)) {
      const a = new Audio(file);
      a.loop = true;
      a.volume = this.musicVol;
      a.addEventListener('error', () => {
        // Datei fehlt -> prozedurale Musik
        this.brokenFiles.add(file);
        if (this.playingTrack === trackId) this.startProcedural(trackId);
      });
      this.fileAudio = a;
      a.play().catch(() => { /* wird beim nächsten Antippen erneut versucht */ });
      return;
    }
    this.startProcedural(trackId);
  }

  private startProcedural(trackId: string) {
    if (!this.ctx) return;
    if (this.fileAudio) { this.fileAudio.pause(); this.fileAudio = null; }
    const preset = MUSIC_PRESETS[trackId] ?? MUSIC_PRESETS['music-wiegenlied'];
    this.rng = createRng(trackId);
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.15;
    const stepDur = 60 / preset.bpm / 2;
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      if (!this.ctx) return;
      while (this.nextTime < this.ctx.currentTime + 0.25) {
        this.scheduleStep(preset, this.step, this.nextTime, stepDur);
        this.nextTime += stepDur;
        this.step++;
      }
    }, 40);
  }

  /** Kurze Hörprobe im Shop */
  private previewTimeout: number | null = null;
  preview(trackId: string, seconds = 9) {
    this.unlock();
    const back = this.wantedTrack;
    this.startTrack(trackId);
    if (this.previewTimeout) clearTimeout(this.previewTimeout);
    this.previewTimeout = window.setTimeout(() => {
      if (back) this.startTrack(back);
      this.previewTimeout = null;
    }, seconds * 1000);
  }

  // ---------- Musik ----------

  private chordTones(p: MusicPreset, degree: number): number[] {
    const tone = (d: number) => {
      const oct = Math.floor(d / 7);
      return p.root + p.scale[((d % 7) + 7) % 7] + 12 * oct;
    };
    return [tone(degree), tone(degree + 2), tone(degree + 4), tone(degree + 7), tone(degree + 9)];
  }

  private scheduleStep(p: MusicPreset, step: number, t: number, stepDur: number) {
    const bar = Math.floor(step / p.stepsPerBar);
    const s = step % p.stepsPerBar;
    const degree = p.progression[bar % p.progression.length];
    const chord = this.chordTones(p, degree);
    const barDur = stepDur * p.stepsPerBar;
    const out = this.musicBus;
    const v = p.vol;

    if (s === 0) {
      const padNotes = [chord[0] - 12, chord[1] - 12, chord[2] - 12];
      this.pad(p.pad, padNotes.map(mtof), t, barDur * 1.05, 0.06 * v, out);
      if (p.bass) this.tone('sine', mtof(chord[0] - 24), t, barDur * 0.9, 0.16 * v, out, 0.02, true);
      if (p.timpani && bar % 2 === 0) this.timpani(mtof(chord[0] - 24), t, 0.35 * v, out);
    }
    if (p.timpani && s === p.stepsPerBar - 2 && bar % 4 === 3) this.timpani(mtof(chord[0] - 24), t, 0.25 * v, out);
    if (p.bass && p.stepsPerBar === 6 && (s === 2 || s === 4)) {
      // Walzer: Um-ta-ta
      this.tone('triangle', mtof(chord[1] - 12), t, stepDur * 0.9, 0.05 * v, out, 0.01, true);
    }
    if (p.arp && p.arpPattern.length) {
      const idx = p.arpPattern[s % p.arpPattern.length];
      if (idx >= 0) this.instrument(p.arp, mtof(chord[idx]), t, stepDur * 3, 0.07 * v, out);
    }
    if (p.melodySteps.includes(s) && this.rng.next() < (s === 0 ? 0.9 : 0.55)) {
      // Zufallsspaziergang über die Tonleiter, bevorzugt Akkordtöne
      const move = this.rng.pick([-2, -1, -1, 0, 1, 1, 2, 3, -3]);
      this.lastMelody = Math.max(4, Math.min(14, this.lastMelody + move));
      let deg = this.lastMelody;
      if (s === 0) {
        const opts = [degree + 7, degree + 9, degree + 11];
        deg = opts.reduce((a, b) => (Math.abs(b - this.lastMelody) < Math.abs(a - this.lastMelody) ? b : a));
        this.lastMelody = deg;
      }
      const midi = p.root + p.scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
      const len = stepDur * (this.rng.next() < 0.4 ? 4 : 2);
      this.instrument(p.melody, mtof(midi), t, len, 0.09 * v, out);
    }
  }

  // ---------- Klangerzeuger ----------

  private impulse(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    return buf;
  }

  private env(t: number, attack: number, dur: number, vol: number, out: AudioNode, send = 0.5): GainNode {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      g.connect(s);
      s.connect(this.reverbIn);
    }
    return g;
  }

  private tone(type: OscillatorType, f: number, t: number, dur: number, vol: number, out: AudioNode, attack = 0.005, dry = false) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(this.env(t, attack, dur, vol, out, dry ? 0.1 : 0.5));
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private partials(f: number, t: number, dur: number, vol: number, out: AudioNode, ratios: number[], amps: number[], send = 0.6) {
    const ctx = this.ctx!;
    ratios.forEach((r, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * r;
      o.connect(this.env(t, 0.003, dur * (1 - i * 0.12), vol * amps[i], out, send));
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  private instrument(kind: Instrument, f: number, t: number, dur: number, vol: number, out: AudioNode) {
    switch (kind) {
      case 'bell': return this.partials(f, t, Math.max(1.2, dur * 1.5), vol, out, [1, 2.01, 3.0, 4.2], [1, 0.35, 0.18, 0.08]);
      case 'celesta': return this.partials(f * 2, t, Math.max(0.9, dur), vol * 0.8, out, [1, 2, 4.01], [1, 0.25, 0.08]);
      case 'tubular': return this.partials(f, t, 3.2, vol * 1.2, out, [1, 2.76, 5.4, 8.93], [1, 0.5, 0.25, 0.1], 0.8);
      case 'marimba': return this.partials(f, t, 0.5, vol * 1.1, out, [1, 3.99, 10.0], [1, 0.2, 0.05], 0.3);
      case 'pluck': {
        const ctx = this.ctx!;
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = f;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(4000, t);
        lp.frequency.exponentialRampToValueAtTime(500, t + 0.6);
        o.connect(lp);
        lp.connect(this.env(t, 0.003, Math.max(0.8, dur), vol * 1.2, out, 0.6));
        o.start(t);
        o.stop(t + Math.max(0.8, dur) + 0.05);
      }
    }
  }

  private pad(kind: 'strings' | 'choir' | 'organ', freqs: number[], t: number, dur: number, vol: number, out: AudioNode) {
    const ctx = this.ctx!;
    const lp = ctx.createBiquadFilter();
    lp.type = kind === 'choir' ? 'bandpass' : 'lowpass';
    lp.frequency.value = kind === 'choir' ? 900 : kind === 'organ' ? 1800 : 1400;
    lp.Q.value = kind === 'choir' ? 0.8 : 0.5;
    const g = this.env(t, kind === 'organ' ? 0.15 : 0.9, dur + 0.8, vol, out, 0.9);
    lp.connect(g);
    freqs.forEach((f) => {
      const detunes = kind === 'organ' ? [0, 1200] : [-7, 7];
      detunes.forEach((d) => {
        const o = ctx.createOscillator();
        o.type = kind === 'choir' ? 'triangle' : kind === 'organ' ? 'sine' : 'sawtooth';
        o.frequency.value = f;
        o.detune.value = d;
        if (kind === 'choir') {
          const lfo = ctx.createOscillator();
          const lg = ctx.createGain();
          lfo.frequency.value = 5;
          lg.gain.value = 6;
          lfo.connect(lg);
          lg.connect(o.detune);
          lfo.start(t);
          lfo.stop(t + dur + 1);
        }
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 1);
      });
    });
  }

  private noise(t: number, dur: number, vol: number, out: AudioNode, filter: BiquadFilterType, freq: number, toFreq?: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, t);
    if (toFreq) f.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
    f.Q.value = 1.5;
    src.connect(f);
    f.connect(this.env(t, 0.01, dur, vol, out, 0.4));
    src.start(t);
  }

  private timpani(f: number, t: number, vol: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.6, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    o.connect(this.env(t, 0.005, 1.4, vol, out, 0.5));
    o.start(t);
    o.stop(t + 1.5);
    this.noise(t, 0.15, vol * 0.3, out, 'lowpass', 400);
  }

  // ---------- Soundeffekte ----------

  sfx(kind: SfxKind, theme: string, progress = 0) {
    if (!this.ctx || this.sfxVol <= 0) return;
    const t = this.ctx.currentTime + 0.01;
    const out = this.sfxBus;
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const stepNote = (base: number) => base + scale[Math.min(scale.length - 1, Math.floor(progress * (scale.length - 1)))];
    const up = (base: number, inst: Instrument, gap: number, vol: number, notes = [0, 4, 7, 12, 16]) =>
      notes.forEach((n, i) => this.instrument(inst, mtof(base + n), t + i * gap, 0.8, vol, out));

    switch (theme) {
      case 'sfx-holzuhr': {
        const block = (f: number, when: number, v = 0.4) => {
          this.partials(f, when, 0.12, v, out, [1, 2.4], [1, 0.3], 0.1);
          this.noise(when, 0.03, v * 0.5, out, 'bandpass', 2500);
        };
        if (kind === 'tap') block(900, t);
        else if (kind === 'move') block(mtof(stepNote(72)), t, 0.45);
        else if (kind === 'invalid') block(300, t, 0.3);
        else if (kind === 'win') up(72, 'marimba', 0.09, 0.3, [0, 4, 7, 12, 16, 19, 24]);
        else if (kind === 'lose') up(60, 'marimba', 0.16, 0.3, [7, 3, 0, -5]);
        else if (kind === 'buy' || kind === 'unlock') up(76, 'marimba', 0.06, 0.3, [0, 7, 12, 19]);
        else if (kind === 'hint') { block(1200, t); block(1500, t + 0.1); }
        return;
      }
      case 'sfx-glasperlen': {
        const clink = (base: number, n: number, v = 0.12) => {
          for (let i = 0; i < n; i++) this.partials(mtof(base + Math.floor(Math.random() * 12)), t + i * 0.035 + Math.random() * 0.02, 0.35, v, out, [1, 2.9, 5.1], [1, 0.4, 0.2], 0.5);
        };
        if (kind === 'tap') clink(88, 1);
        else if (kind === 'move') clink(stepNote(80), 3);
        else if (kind === 'invalid') clink(70, 1, 0.08);
        else if (kind === 'win') clink(84, 22, 0.1);
        else if (kind === 'lose') up(64, 'celesta', 0.15, 0.12, [7, 3, 0]);
        else if (kind === 'buy' || kind === 'unlock') clink(86, 12);
        else clink(90, 4);
        return;
      }
      case 'sfx-gloeckchen': {
        if (kind === 'tap') this.partials(mtof(91), t, 0.8, 0.12, out, [1, 2.76, 5.4], [1, 0.4, 0.2], 0.9);
        else if (kind === 'move') this.partials(mtof(stepNote(79)), t, 1.4, 0.18, out, [1, 2.76, 5.4], [1, 0.4, 0.2], 0.9);
        else if (kind === 'invalid') this.tone('sine', 220, t, 0.15, 0.1, out);
        else if (kind === 'win') up(79, 'tubular', 0.12, 0.12, [0, 4, 7, 12, 16, 19, 24]);
        else if (kind === 'lose') up(67, 'tubular', 0.25, 0.12, [0, -3, -7]);
        else if (kind === 'buy' || kind === 'unlock') up(84, 'tubular', 0.08, 0.1);
        else up(88, 'tubular', 0.12, 0.08, [0, 5]);
        return;
      }
      case 'sfx-arkan': {
        const whoosh = (from: number, to: number, dur: number, v: number) => this.noise(t, dur, v, out, 'bandpass', from, to);
        const spark = (base: number) => {
          for (let i = 0; i < 6; i++) this.tone('sine', mtof(base + i * 5), t + i * 0.03, 0.25, 0.06, out);
        };
        if (kind === 'tap') whoosh(3000, 6000, 0.12, 0.2);
        else if (kind === 'move') { whoosh(800, 4000, 0.25, 0.25); this.tone('triangle', mtof(stepNote(72)), t, 0.4, 0.1, out); }
        else if (kind === 'invalid') whoosh(600, 300, 0.2, 0.2);
        else if (kind === 'win') { whoosh(400, 8000, 1.2, 0.3); up(72, 'celesta', 0.07, 0.15, [0, 7, 12, 19, 24, 31]); }
        else if (kind === 'lose') { whoosh(4000, 200, 1, 0.3); this.tone('sawtooth', 110, t, 0.8, 0.05, out); }
        else if (kind === 'buy' || kind === 'unlock') { whoosh(1000, 9000, 0.6, 0.25); spark(84); }
        else spark(88);
        return;
      }
      case 'sfx-zeitbeben': {
        const gong = (f: number, dur: number, v: number) => this.partials(f, t, dur, v, out, [1, 1.48, 2.1, 2.92, 4.1], [1, 0.6, 0.4, 0.25, 0.12], 0.9);
        if (kind === 'tap') gong(mtof(67), 0.6, 0.12);
        else if (kind === 'move') { gong(mtof(stepNote(55)), 1.6, 0.2); this.tone('sine', 50, t, 0.5, 0.25, out); }
        else if (kind === 'invalid') this.tone('sine', 80, t, 0.3, 0.2, out);
        else if (kind === 'win') { this.timpani(55, t, 0.5, out); up(55, 'tubular', 0.2, 0.15, [0, 7, 12, 19, 24]); }
        else if (kind === 'lose') { gong(mtof(36), 3, 0.35); this.timpani(41, t, 0.5, out); }
        else if (kind === 'buy' || kind === 'unlock') { gong(mtof(60), 2.5, 0.25); this.timpani(65, t, 0.3, out); }
        else gong(mtof(72), 1, 0.12);
        return;
      }
      default: {
        // Kristallklang (Standard)
        if (kind === 'tap') this.partials(mtof(96), t, 0.25, 0.12, out, [1, 2.01], [1, 0.3], 0.3);
        else if (kind === 'move') this.instrument('bell', mtof(stepNote(76)), t, 0.8, 0.22, out);
        else if (kind === 'invalid') this.tone('triangle', 196, t, 0.12, 0.12, out);
        else if (kind === 'win') up(76, 'bell', 0.09, 0.16, [0, 4, 7, 12, 16, 19, 24]);
        else if (kind === 'lose') { up(64, 'bell', 0.18, 0.16, [7, 3, 0, -5]); this.pad('strings', [mtof(40), mtof(43)], t, 1.2, 0.05, out); }
        else if (kind === 'buy' || kind === 'unlock') up(84, 'celesta', 0.06, 0.15, [0, 4, 7, 12, 16, 19]);
        else up(88, 'celesta', 0.1, 0.12, [0, 7]);
      }
    }
  }
}

export const audio = new AudioEngine();
