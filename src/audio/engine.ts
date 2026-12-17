/**
 * Prozedurale Musik und Soundeffekte über die Web Audio API (keine Audiodateien nötig).
 * Eigene Dateien aus public/audio/ werden zusätzlich unterstützt (siehe manifest.ts).
 *
 * Klangidee (v3): warm und orchestral statt hell und klingelnd. Weiche Flächen, Harfe, Pizzicato,
 * Flöte, Horn und Streicher, dazu Trommeln (Taiko, Pauke, Marschtrommel), Bass und Rhythmus.
 * Melodien entstehen aus kurzen Motiven, die wiederholt und abgewandelt werden – so bleibt die
 * Musik auch bei langem Hören ruhig und wiedererkennbar.
 */
import { createRng, type Rng } from '../game/rng';

type Inst = 'harp' | 'pizz' | 'piano' | 'flute' | 'horn' | 'strings' | 'bell' | 'celesta' | 'marimba' | 'choir';
type Drum = 'kick' | 'taiko' | 'snare' | 'hat' | 'shaker' | 'tom' | 'tick' | 'tock' | 'timpani';
type Pad = 'strings' | 'choir' | 'warm' | 'organ';
type BassInst = 'sub' | 'pizz' | 'cello';

interface MotifNote { at: number; deg: number; len: number }

interface Track {
  bpm: number;
  /** Schläge pro Takt (4/4 oder 3/4); ein Schritt ist eine Sechzehntelnote */
  beats: 3 | 4;
  root: number;
  scale: number[];
  /** Akkordstufe (0 = Tonika) je Takt */
  prog: number[];
  pads: Pad[];
  padVol: number;
  bass: { inst: BassInst; hits: [number, number][]; vol: number };
  drums: Partial<Record<Drum, number[]>>;
  drumVol: number;
  /** Trommelwirbel am Ende jedes 8. Takts */
  fill?: Drum;
  ost?: { inst: Inst; pattern: number[]; vol: number; octave: number };
  mel: { inst: Inst; alt?: Inst; vol: number; octave: number; motif?: MotifNote[] };
  vol: number;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const HARM_MINOR = [0, 2, 3, 5, 7, 8, 11];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MIXO = [0, 2, 4, 5, 7, 9, 10];

const r16 = (...p: number[]) => p; // Lesbarkeit: Sechzehntel-Muster

export const MUSIC_PRESETS: Record<string, Track> = {
  // Ruhig und warm: Harfe, Flöte, Streicherfläche, leiser Shaker
  'music-wiegenlied': {
    bpm: 72, beats: 4, root: 62, scale: MAJOR, prog: [0, 4, 5, 3, 0, 4, 3, 4],
    pads: ['strings'], padVol: 0.05,
    bass: { inst: 'sub', hits: [[0, 0], [8, 1]], vol: 0.15 },
    drums: { shaker: [4, 12], kick: [0] }, drumVol: 0.45,
    ost: { inst: 'harp', pattern: r16(0, -1, 1, -1, 2, -1, 1, -1, 3, -1, 2, -1, 1, -1, 2, -1), vol: 0.07, octave: 0 },
    mel: { inst: 'flute', vol: 0.075, octave: 1 }, vol: 0.9,
  },
  // Perlende Harfenläufe über Pizzicato-Bass und weichen Trommeln
  'music-harfenregen': {
    bpm: 84, beats: 4, root: 60, scale: MAJOR, prog: [0, 5, 3, 4, 0, 5, 1, 4],
    pads: ['warm'], padVol: 0.045,
    bass: { inst: 'pizz', hits: [[0, 0], [6, 1], [8, 0], [14, 1]], vol: 0.13 },
    drums: { kick: [0, 8], shaker: [2, 6, 10, 14], tom: [14] }, drumVol: 0.5,
    ost: { inst: 'harp', pattern: r16(0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1), vol: 0.045, octave: 0 },
    mel: { inst: 'piano', vol: 0.08, octave: 1 }, vol: 0.85,
  },
  // Getragen: Orgel und Chor, tiefe Taiko-Schläge, gedämpfte Glocken
  'music-glockenturm': {
    bpm: 62, beats: 4, root: 57, scale: DORIAN, prog: [0, 6, 3, 4, 0, 2, 3, 4],
    pads: ['organ', 'choir'], padVol: 0.04,
    bass: { inst: 'cello', hits: [[0, 0], [8, 1]], vol: 0.12 },
    drums: { taiko: [0], tom: [12, 14] }, drumVol: 0.6, fill: 'taiko',
    ost: { inst: 'bell', pattern: r16(0, -1, -1, -1, 1, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1), vol: 0.06, octave: 0 },
    mel: { inst: 'choir', alt: 'horn', vol: 0.07, octave: 1 }, vol: 0.85,
  },
  // Walzer im Dreivierteltakt: Pizzicato „um-ta-ta“, Streichermelodie
  'music-sternenwalzer': {
    bpm: 138, beats: 3, root: 65, scale: MAJOR, prog: [0, 0, 3, 3, 4, 4, 0, 4, 5, 5, 1, 4],
    pads: ['strings'], padVol: 0.035,
    bass: { inst: 'pizz', hits: [[0, 0]], vol: 0.15 },
    drums: { kick: [0], shaker: [4, 8] }, drumVol: 0.4,
    ost: { inst: 'pizz', pattern: r16(-1, -1, -1, -1, 1, -1, -1, -1, 2, -1, -1, -1), vol: 0.08, octave: 0 },
    mel: { inst: 'strings', alt: 'flute', vol: 0.075, octave: 1 }, vol: 0.85,
  },
  // Episch in Moll: Taiko, Marschtrommel, Chor, Hornmelodie
  'music-ewigeuhr': {
    bpm: 76, beats: 4, root: 50, scale: MINOR, prog: [0, 5, 2, 6, 0, 5, 3, 4],
    pads: ['choir', 'strings'], padVol: 0.04,
    bass: { inst: 'cello', hits: [[0, 0], [6, 0], [8, 0], [14, 1]], vol: 0.13 },
    drums: { taiko: [0, 6, 10], snare: [12], hat: [2, 6, 10, 14] }, drumVol: 0.7, fill: 'snare',
    ost: { inst: 'pizz', pattern: r16(0, -1, 2, -1, 1, -1, 2, -1, 0, -1, 2, -1, 1, -1, 2, -1), vol: 0.07, octave: 0 },
    mel: { inst: 'horn', alt: 'strings', vol: 0.08, octave: 1 }, vol: 0.9,
  },
  // Abenteuer über den Wolken: Marsch, Hörner, Pizzicato
  'music-himmelshafen': {
    bpm: 100, beats: 4, root: 58, scale: MIXO, prog: [0, 6, 3, 0, 0, 6, 3, 4],
    pads: ['strings'], padVol: 0.04,
    bass: { inst: 'pizz', hits: [[0, 0], [3, 0], [8, 1], [11, 1]], vol: 0.14 },
    drums: { kick: [0, 8], snare: [4, 12, 14], hat: [2, 6, 10, 14] }, drumVol: 0.6, fill: 'snare',
    ost: { inst: 'harp', pattern: r16(0, -1, 1, 2, -1, 1, 0, -1, 3, -1, 2, 1, -1, 2, 1, -1), vol: 0.055, octave: 0 },
    mel: { inst: 'horn', alt: 'flute', vol: 0.085, octave: 1 }, vol: 0.85,
  },
  // Treibend wie ein Kampf im Kristallsturm: Bass-Pulse, Klavier-Ostinato, Streicher
  'music-kristallsturm': {
    bpm: 126, beats: 4, root: 52, scale: MINOR, prog: [0, 5, 3, 4, 0, 5, 6, 4],
    pads: ['warm'], padVol: 0.04,
    bass: { inst: 'sub', hits: [[0, 0], [2, 0], [4, 0], [6, 2], [8, 0], [10, 0], [12, 1], [14, 0]], vol: 0.12 },
    drums: { kick: [0, 6, 8, 11], snare: [4, 12], hat: [2, 6, 10, 14], shaker: [1, 3, 5, 7, 9, 11, 13, 15] }, drumVol: 0.6, fill: 'tom',
    ost: { inst: 'piano', pattern: r16(0, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 2, 3, 2, 1, 2), vol: 0.04, octave: 0 },
    mel: { inst: 'strings', alt: 'horn', vol: 0.08, octave: 1 }, vol: 0.8,
  },
  // Belohnung „Legende von Chronara“: Chor, Streicher, tiefe Trommeln, tickende Uhr als Motiv
  'music-hymne': {
    bpm: 80, beats: 4, root: 50, scale: HARM_MINOR, prog: [0, 5, 3, 4, 0, 3, 5, 4],
    pads: ['choir', 'strings'], padVol: 0.045,
    bass: { inst: 'cello', hits: [[0, 0], [8, 0], [12, 1]], vol: 0.14 },
    drums: { taiko: [0, 10], timpani: [14], tick: [0, 4, 8, 12], tock: [2, 6, 10, 14] }, drumVol: 0.75, fill: 'taiko',
    ost: { inst: 'harp', pattern: r16(0, -1, 1, -1, 2, -1, 3, -1, 4, -1, 3, -1, 2, -1, 1, -1), vol: 0.05, octave: 0 },
    mel: {
      inst: 'horn', alt: 'strings', vol: 0.09, octave: 1,
      motif: [
        { at: 0, deg: 4, len: 6 }, { at: 6, deg: 3, len: 2 }, { at: 8, deg: 2, len: 4 }, { at: 12, deg: 0, len: 4 },
        { at: 16, deg: 1, len: 6 }, { at: 22, deg: 2, len: 2 }, { at: 24, deg: 4, len: 8 },
      ],
    },
    vol: 0.9,
  },
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export type SfxKind = 'tap' | 'move' | 'invalid' | 'win' | 'lose' | 'buy' | 'hint' | 'unlock' | 'gear';

/** Motiv für zwei Takte aus dem Seed des Titels */
function makeMotif(rng: Rng, spb: number): MotifNote[] {
  const total = spb * 2;
  const notes: MotifNote[] = [];
  let at = 0;
  let deg = rng.pick([0, 2, 4]);
  const lens = spb === 12 ? [2, 4, 4, 6] : [2, 4, 4, 6, 8];
  while (at < total - 2) {
    const len = Math.min(rng.pick(lens), total - at);
    notes.push({ at, deg, len });
    at += len + (rng.next() < 0.2 ? 2 : 0);
    deg = Math.max(-2, Math.min(7, deg + rng.pick([-2, -1, -1, 0, 1, 1, 2, 3, -3])));
  }
  const last = notes[notes.length - 1];
  last.deg = [0, 2, 4, 7].reduce((a, b) => (Math.abs(b - last.deg) < Math.abs(a - last.deg) ? b : a));
  return notes;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  /** Hall je Bus: läuft hinter dem Lautstärkeregler, damit 0 % wirklich still ist */
  private musicRev!: GainNode;
  private sfxRev!: GainNode;
  /** Hall-Eingang für die gerade erzeugten Klänge (Musik oder Soundeffekte) */
  private revIn!: GainNode;
  private noiseBuf!: AudioBuffer;
  private musicVol = 0.5;
  private sfxVol = 0.7;
  private wantedTrack: string | null = null;
  private playingTrack: string | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private motifs: { a: MotifNote[]; b: MotifNote[] } = { a: [], b: [] };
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
      master.threshold.value = -16;
      master.ratio.value = 3;
      master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicVol * 0.5;
      this.sfxBus.gain.value = this.sfxVol;
      this.musicBus.connect(master);
      this.sfxBus.connect(master);
      this.musicRev = this.reverb(this.musicBus, 3.2, 0.5);
      this.sfxRev = this.reverb(this.sfxBus, 2.2, 0.45);
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.wantedTrack && this.playingTrack !== this.wantedTrack) this.startTrack(this.wantedTrack);
  }

  /** Hall, dessen Ausgang in den Bus (also hinter dessen Lautstärke) läuft */
  private reverb(bus: GainNode, seconds: number, level: number): GainNode {
    const ctx = this.ctx!;
    const input = ctx.createGain();
    input.gain.value = level;
    const conv = ctx.createConvolver();
    conv.buffer = this.impulse(seconds);
    // Hall etwas abdunkeln, damit nichts spitz nachklingt
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    input.connect(conv);
    conv.connect(lp);
    lp.connect(bus);
    return input;
  }

  get ready() { return !!this.ctx; }

  setVolumes(music: number, sfx: number) {
    this.musicVol = music;
    this.sfxVol = sfx;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(t);
      this.sfxBus.gain.cancelScheduledValues(t);
      this.musicBus.gain.setTargetAtTime(music * 0.5, t, 0.05);
      this.sfxBus.gain.setTargetAtTime(sfx, t, 0.05);
      if (music <= 0) this.musicBus.gain.setValueAtTime(0, t + 0.3);
      if (sfx <= 0) this.sfxBus.gain.setValueAtTime(0, t + 0.3);
    }
    if (this.fileAudio) this.fileAudio.volume = Math.max(0, Math.min(1, music));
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
    const track = MUSIC_PRESETS[trackId] ?? MUSIC_PRESETS['music-wiegenlied'];
    const rng = createRng(trackId);
    const spb = track.beats * 4;
    this.motifs = { a: track.mel.motif ?? makeMotif(rng, spb), b: makeMotif(rng, spb) };
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.15;
    const stepDur = 60 / track.bpm / 4;
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      if (!this.ctx) return;
      while (this.nextTime < this.ctx.currentTime + 0.25) {
        // stumm geschaltet: nichts erzeugen (spart Akku)
        if (this.musicVol > 0) this.scheduleStep(track, this.step, this.nextTime, stepDur);
        this.nextTime += stepDur;
        this.step++;
      }
    }, 40);
  }

  /** Kurze Hörprobe im Shop */
  private previewTimeout: number | null = null;
  preview(trackId: string, seconds = 12) {
    this.unlock();
    const back = this.wantedTrack;
    this.startTrack(trackId);
    // Hörprobe startet mitten im vollen Teil, damit man Trommeln und Melodie hört
    this.step = MUSIC_PRESETS[trackId] ? MUSIC_PRESETS[trackId].beats * 4 * 8 : 0;
    if (this.previewTimeout) clearTimeout(this.previewTimeout);
    this.previewTimeout = window.setTimeout(() => {
      if (back) this.startTrack(back);
      this.previewTimeout = null;
    }, seconds * 1000);
  }

  // ---------- Musik ----------

  private tone(p: Track, degree: number): number {
    const oct = Math.floor(degree / 7);
    return p.root + p.scale[((degree % 7) + 7) % 7] + 12 * oct;
  }

  private chordTones(p: Track, degree: number): number[] {
    return [degree, degree + 2, degree + 4, degree + 7, degree + 9].map((d) => this.tone(p, d));
  }

  private scheduleStep(p: Track, step: number, t: number, stepDur: number) {
    const spb = p.beats * 4;
    const bar = Math.floor(step / spb);
    const s = step % spb;
    const degree = p.prog[bar % p.prog.length];
    const chord = this.chordTones(p, degree);
    const barDur = stepDur * spb;
    const out = this.musicBus;
    this.revIn = this.musicRev;
    const v = p.vol;
    // Arrangement in 32 Takten: ruhig -> voll -> voll mit zweiter Stimme -> Atempause
    const section = Math.floor((bar % 32) / 8);
    const intro = bar < 2;
    const drumsOn = !intro && section !== 0;
    const melOn = !intro && section !== 0;
    const ostOn = !intro && section !== 3;
    const human = () => (Math.random() - 0.5) * 0.008;
    const vel = () => 0.88 + Math.random() * 0.24;

    if (s === 0) {
      const padNotes = [chord[0] - 12, chord[1] - 12, chord[2] - 12];
      p.pads.forEach((pad, i) => this.pad(pad, padNotes.map(mtof), t, barDur * 1.05, p.padVol * v * (i === 0 ? 1 : 0.7) * (section === 2 ? 1.25 : 1), out));
    }
    if (!intro) {
      for (const [at, idx] of p.bass.hits) {
        if (at !== s) continue;
        const midi = [chord[0], this.tone(p, degree + 4), chord[0] + 12][idx] - 24;
        const nextHit = p.bass.hits.find(([a]) => a > s)?.[0] ?? spb;
        this.bass(p.bass.inst, mtof(midi), t + human(), stepDur * (nextHit - s) * 0.95, p.bass.vol * v * vel(), out);
      }
    }
    if (drumsOn || p.drums.shaker?.includes(s) || p.drums.tick?.includes(s) || p.drums.tock?.includes(s)) {
      const fillBar = p.fill && bar % 8 === 7 && s >= spb - 4;
      for (const [kind, steps] of Object.entries(p.drums) as [Drum, number[]][]) {
        if (!steps.includes(s)) continue;
        if (!drumsOn && kind !== 'shaker' && kind !== 'tick' && kind !== 'tock') continue;
        if (fillBar && kind !== 'hat' && kind !== 'shaker') continue;
        this.drum(kind, t + human(), p.drumVol * v * vel() * (section === 3 ? 0.6 : 1), out);
      }
      if (fillBar && drumsOn) this.drum(p.fill!, t, p.drumVol * v * (0.5 + 0.15 * (s - (spb - 4))), out);
    }
    if (p.ost && ostOn) {
      const idx = p.ost.pattern[s % p.ost.pattern.length];
      if (idx >= 0) this.instrument(p.ost.inst, mtof(chord[idx] + 12 * p.ost.octave), t + human(), stepDur * 3, p.ost.vol * v * vel(), out);
    }
    if (melOn) {
      // Phrasen: A, A, B, A' (A' endet auf dem Grundton)
      const phrase = Math.floor(bar / 2) % 4;
      const motif = phrase === 2 ? this.motifs.b : this.motifs.a;
      const pos = (bar % 2) * spb + s;
      const note = motif.find((m) => m.at === pos);
      if (note) {
        const isLast = note === motif[motif.length - 1];
        const deg = phrase === 3 && isLast ? 7 : note.deg;
        const inst = section === 2 && p.mel.alt ? p.mel.alt : p.mel.inst;
        const midi = this.tone(p, degree + deg) + 12 * p.mel.octave;
        this.instrument(inst, mtof(midi), t, stepDur * note.len, p.mel.vol * v * (section === 3 ? 0.75 : 1), out);
      }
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

  /** Hüllkurve, die in `out` und (anteilig) in den Hall desselben Busses führt */
  private env(t: number, attack: number, dur: number, vol: number, out: AudioNode, send = 0.5): GainNode {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.01, dur));
    g.connect(out);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      g.connect(s);
      s.connect(this.revIn);
    }
    return g;
  }

  private lowpass(from: number, t: number, to?: number, over = 0.5, q = 0.6): BiquadFilterNode {
    const f = this.ctx!.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + over);
    return f;
  }

  private osc(type: OscillatorType, f: number, t: number, dur: number, into: AudioNode, detune = 0, vibrato = 0) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = detune;
    if (vibrato > 0) {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 5;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(vibrato, t + Math.min(0.4, dur * 0.5));
      lfo.connect(lg);
      lg.connect(o.detune);
      lfo.start(t);
      lfo.stop(t + dur + 0.1);
    }
    o.connect(into);
    o.start(t);
    o.stop(t + dur + 0.1);
    return o;
  }

  private partials(f: number, t: number, dur: number, vol: number, out: AudioNode, ratios: number[], amps: number[], send = 0.6, cutoff = 0) {
    const ctx = this.ctx!;
    const dest: AudioNode = cutoff ? this.lowpass(cutoff, t) : out;
    if (cutoff) dest.connect(out);
    ratios.forEach((r, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * r;
      o.connect(this.env(t, 0.003, dur * (1 - i * 0.12), vol * amps[i], dest, send));
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  private instrument(kind: Inst, f: number, t: number, dur: number, vol: number, out: AudioNode) {
    switch (kind) {
      case 'bell': return this.partials(f, t, Math.max(1.4, dur * 1.5), vol, out, [1, 2.0, 3.0], [1, 0.22, 0.07], 0.6, 2800);
      case 'celesta': return this.partials(f, t, Math.max(0.9, dur), vol * 0.8, out, [1, 2, 4.01], [1, 0.2, 0.05], 0.55, 3500);
      case 'marimba': return this.partials(f, t, 0.6, vol * 1.1, out, [1, 3.99], [1, 0.12], 0.3, 2500);
      case 'piano': return this.partials(f, t, Math.max(1.2, dur * 1.6), vol, out, [1, 2, 3, 4], [1, 0.4, 0.16, 0.06], 0.45, 2600);
      case 'harp': {
        const lp = this.lowpass(3200, t, 700, 0.9);
        lp.connect(this.env(t, 0.004, Math.max(1.3, dur), vol * 1.3, out, 0.55));
        this.osc('triangle', f, t, Math.max(1.3, dur), lp);
        return;
      }
      case 'pizz': {
        const lp = this.lowpass(1600, t, 350, 0.25);
        lp.connect(this.env(t, 0.004, 0.4, vol * 1.3, out, 0.4));
        this.osc('sawtooth', f, t, 0.4, lp);
        this.osc('triangle', f, t, 0.4, lp);
        return;
      }
      case 'flute': {
        const d = Math.max(0.4, dur);
        const lp = this.lowpass(2600, t);
        lp.connect(this.env(t, 0.08, d, vol, out, 0.6));
        this.osc('sine', f, t, d, lp, 0, 9);
        const g = this.ctx!.createGain();
        g.gain.value = 0.25;
        g.connect(lp);
        this.osc('triangle', f, t, d, g, 0, 9);
        return;
      }
      case 'horn': {
        const d = Math.max(0.5, dur);
        const lp = this.lowpass(450, t, 1300, 0.12, 0.8);
        lp.frequency.exponentialRampToValueAtTime(850, t + Math.min(d, 0.6));
        lp.connect(this.env(t, 0.09, d, vol * 0.9, out, 0.6));
        this.osc('sawtooth', f, t, d, lp, -5, 5);
        this.osc('sawtooth', f, t, d, lp, 5, 5);
        return;
      }
      case 'strings': {
        const d = Math.max(0.6, dur * 1.1);
        const lp = this.lowpass(1700, t);
        lp.connect(this.env(t, 0.22, d, vol * 0.85, out, 0.7));
        this.osc('sawtooth', f, t, d, lp, -8, 10);
        this.osc('sawtooth', f, t, d, lp, 8, 10);
        return;
      }
      case 'choir': {
        const d = Math.max(0.8, dur * 1.1);
        const bp = this.ctx!.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 850;
        bp.Q.value = 0.9;
        bp.connect(this.env(t, 0.3, d, vol * 1.6, out, 0.8));
        this.osc('triangle', f, t, d, bp, -6, 12);
        this.osc('sawtooth', f, t, d, bp, 6, 12);
      }
    }
  }

  private bass(kind: BassInst, f: number, t: number, dur: number, vol: number, out: AudioNode) {
    switch (kind) {
      case 'sub': {
        const lp = this.lowpass(420, t);
        lp.connect(this.env(t, 0.02, Math.min(dur, 1.6), vol, out, 0.05));
        this.osc('sine', f, t, dur, lp);
        const g = this.ctx!.createGain();
        g.gain.value = 0.35;
        g.connect(lp);
        this.osc('triangle', f, t, dur, g);
        return;
      }
      case 'pizz': return this.instrument('pizz', f, t, dur, vol * 0.9, out);
      case 'cello': {
        const lp = this.lowpass(650, t);
        lp.connect(this.env(t, 0.08, Math.min(dur, 2.2), vol * 0.8, out, 0.3));
        this.osc('sawtooth', f, t, dur, lp, -4, 4);
        this.osc('sine', f, t, dur, lp);
      }
    }
  }

  private pad(kind: Pad, freqs: number[], t: number, dur: number, vol: number, out: AudioNode) {
    const ctx = this.ctx!;
    const filt = ctx.createBiquadFilter();
    filt.type = kind === 'choir' ? 'bandpass' : 'lowpass';
    filt.frequency.value = kind === 'choir' ? 800 : kind === 'organ' ? 1500 : kind === 'warm' ? 750 : 1150;
    filt.Q.value = kind === 'choir' ? 0.8 : 0.5;
    const g = this.env(t, kind === 'organ' ? 0.2 : 1.0, dur + 0.8, vol * (kind === 'choir' ? 1.5 : 1), out, 0.9);
    filt.connect(g);
    freqs.forEach((f) => {
      const detunes = kind === 'organ' ? [0, 1200] : [-7, 7];
      detunes.forEach((d) => {
        this.osc(kind === 'choir' ? 'triangle' : kind === 'organ' ? 'sine' : 'sawtooth', f, t, dur + 0.9, filt, d, kind === 'choir' ? 6 : 0);
      });
    });
  }

  private noise(t: number, dur: number, vol: number, out: AudioNode, filter: BiquadFilterType, freq: number, toFreq?: number, q = 1.2, send = 0.3) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, t);
    if (toFreq) f.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
    f.Q.value = q;
    src.connect(f);
    f.connect(this.env(t, 0.004, dur, vol, out, send));
    src.start(t, Math.random() * 1.5, dur + 0.05);
  }

  /** Ton mit Tonhöhen-Abfall (Trommelkörper) */
  private body(from: number, to: number, drop: number, t: number, dur: number, vol: number, out: AudioNode, send = 0.2) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + drop);
    o.connect(this.env(t, 0.003, dur, vol, out, send));
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private drum(kind: Drum, t: number, vol: number, out: AudioNode) {
    switch (kind) {
      case 'kick': this.body(115, 42, 0.12, t, 0.42, vol * 0.55, out, 0.05); return;
      case 'taiko':
        this.body(82, 46, 0.2, t, 0.95, vol * 0.65, out, 0.35);
        this.noise(t, 0.22, vol * 0.18, out, 'lowpass', 260, undefined, 0.7, 0.3);
        return;
      case 'tom': this.body(150, 92, 0.15, t, 0.4, vol * 0.35, out, 0.25); return;
      case 'snare':
        this.noise(t, 0.16, vol * 0.13, out, 'bandpass', 1700, undefined, 0.7, 0.25);
        this.body(200, 160, 0.05, t, 0.1, vol * 0.1, out, 0.1);
        return;
      case 'hat': this.noise(t, 0.035, vol * 0.05, out, 'highpass', 7500, undefined, 0.7, 0.1); return;
      case 'shaker': this.noise(t, 0.07, vol * 0.045, out, 'bandpass', 5500, undefined, 0.9, 0.15); return;
      case 'tick':
        this.noise(t, 0.025, vol * 0.13, out, 'bandpass', 3200, undefined, 4, 0.2);
        this.body(1900, 1700, 0.01, t, 0.03, vol * 0.04, out, 0.2);
        return;
      case 'tock':
        this.noise(t, 0.03, vol * 0.12, out, 'bandpass', 2200, undefined, 4, 0.2);
        this.body(1300, 1150, 0.01, t, 0.035, vol * 0.04, out, 0.2);
        return;
      case 'timpani': this.timpani(55, t, vol * 0.5, out);
    }
  }

  private timpani(f: number, t: number, vol: number, out: AudioNode) {
    this.body(f * 1.5, f, 0.12, t, 1.4, vol, out, 0.5);
    this.noise(t, 0.15, vol * 0.25, out, 'lowpass', 400);
  }

  // ---------- Soundeffekte ----------

  sfx(kind: SfxKind, theme: string, progress = 0) {
    if (!this.ctx || this.sfxVol <= 0) return;
    const t = this.ctx.currentTime + 0.01;
    const out = this.sfxBus;
    this.revIn = this.sfxRev;
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const stepNote = (base: number) => base + scale[Math.min(scale.length - 1, Math.floor(progress * (scale.length - 1)))];
    const up = (base: number, inst: Inst, gap: number, vol: number, notes = [0, 4, 7, 12, 16]) =>
      notes.forEach((n, i) => this.instrument(inst, mtof(base + n), t + i * gap, 0.8, vol, out));

    if (kind === 'gear') {
      // Großmeister-Propeller: mechanisches Rattern, dann ein tiefes Einrasten
      for (let i = 0; i < 9; i++) this.noise(t + i * 0.07, 0.02, 0.22, out, 'bandpass', 1800 + (i % 2) * 500, undefined, 5, 0.15);
      this.body(120, 60, 0.08, t + 0.68, 0.3, 0.35, out, 0.2);
      return;
    }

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
          for (let i = 0; i < n; i++) this.partials(mtof(base + Math.floor(Math.random() * 12)), t + i * 0.035 + Math.random() * 0.02, 0.35, v, out, [1, 2.9, 5.1], [1, 0.4, 0.2], 0.5, 6000);
        };
        if (kind === 'tap') clink(84, 1);
        else if (kind === 'move') clink(stepNote(78), 3);
        else if (kind === 'invalid') clink(68, 1, 0.08);
        else if (kind === 'win') clink(82, 22, 0.1);
        else if (kind === 'lose') up(64, 'celesta', 0.15, 0.12, [7, 3, 0]);
        else if (kind === 'buy' || kind === 'unlock') clink(84, 12);
        else clink(86, 4);
        return;
      }
      case 'sfx-gloeckchen': {
        if (kind === 'tap') this.partials(mtof(88), t, 0.8, 0.12, out, [1, 2.76, 5.4], [1, 0.35, 0.12], 0.9, 5000);
        else if (kind === 'move') this.partials(mtof(stepNote(76)), t, 1.4, 0.18, out, [1, 2.76, 5.4], [1, 0.35, 0.12], 0.9, 5000);
        else if (kind === 'invalid') this.body(240, 200, 0.05, t, 0.15, 0.1, out);
        else if (kind === 'win') up(76, 'bell', 0.12, 0.14, [0, 4, 7, 12, 16, 19, 24]);
        else if (kind === 'lose') up(64, 'bell', 0.25, 0.14, [0, -3, -7]);
        else if (kind === 'buy' || kind === 'unlock') up(81, 'bell', 0.08, 0.12);
        else up(84, 'bell', 0.12, 0.1, [0, 5]);
        return;
      }
      case 'sfx-uhrwerk': {
        // Mechanisch: Ratschen, Federn, Zahnräder
        const click = (when: number, f: number, v: number) => {
          this.noise(when, 0.02, v, out, 'bandpass', f, undefined, 5, 0.15);
          this.body(f * 0.5, f * 0.4, 0.01, when, 0.04, v * 0.3, out, 0.1);
        };
        if (kind === 'tap') click(t, 2600, 0.3);
        else if (kind === 'move') { click(t, 2000 + progress * 1500, 0.35); click(t + 0.05, 1400 + progress * 1000, 0.25); }
        else if (kind === 'invalid') { click(t, 700, 0.3); click(t + 0.07, 600, 0.25); }
        else if (kind === 'win') { for (let i = 0; i < 10; i++) click(t + i * 0.045, 1600 + i * 180, 0.25); up(67, 'piano', 0.1, 0.12, [0, 7, 12, 19]); }
        else if (kind === 'lose') { for (let i = 0; i < 6; i++) click(t + i * 0.09, 1800 - i * 200, 0.25); this.drum('tom', t + 0.5, 0.6, out); }
        else if (kind === 'buy' || kind === 'unlock') { for (let i = 0; i < 6; i++) click(t + i * 0.04, 2200 + i * 250, 0.25); up(79, 'piano', 0.06, 0.1, [0, 7, 12]); }
        else { click(t, 3000, 0.3); click(t + 0.12, 3400, 0.3); }
        return;
      }
      case 'sfx-edelstein': {
        // Warme Edelsteinklänge: weiches Klavier mit Kristallschimmer
        const gem = (m: number, when: number, v: number) => {
          this.instrument('piano', mtof(m), when, 1, v, out);
          this.partials(mtof(m + 12), when, 0.9, v * 0.3, out, [1, 2.01], [1, 0.2], 0.8, 4500);
        };
        if (kind === 'tap') gem(79, t, 0.1);
        else if (kind === 'move') gem(stepNote(67), t, 0.16);
        else if (kind === 'invalid') this.body(220, 180, 0.06, t, 0.18, 0.1, out);
        else if (kind === 'win') [0, 4, 7, 11, 14, 19].forEach((n, i) => gem(67 + n, t + i * 0.08, 0.13));
        else if (kind === 'lose') [7, 3, 0, -5].forEach((n, i) => gem(60 + n, t + i * 0.16, 0.13));
        else if (kind === 'buy' || kind === 'unlock') [0, 7, 12, 16].forEach((n, i) => gem(72 + n, t + i * 0.06, 0.12));
        else { gem(84, t, 0.1); gem(88, t + 0.1, 0.1); }
        return;
      }
      case 'sfx-pulsschlag': {
        // Belohnung „Legende“: tiefer Uhrwerk-Klick, darüber ein warmer, kristalliner Nachklang
        const pulse = (when: number, v: number) => {
          this.body(95, 48, 0.09, when, 0.35, v * 0.55, out, 0.15);
          this.noise(when, 0.03, v * 0.25, out, 'bandpass', 2400, undefined, 4, 0.2);
        };
        const shimmer = (m: number, when: number, v: number) => {
          this.partials(mtof(m), when, 1.8, v, out, [1, 2, 3.01], [1, 0.25, 0.08], 0.95, 3800);
          this.pad('strings', [mtof(m - 12)], when, 0.9, v * 0.25, out);
        };
        if (kind === 'tap') pulse(t, 0.5);
        else if (kind === 'move') { pulse(t, 0.7); shimmer(stepNote(69), t + 0.03, 0.09); }
        else if (kind === 'invalid') { pulse(t, 0.4); pulse(t + 0.11, 0.3); }
        else if (kind === 'win') { pulse(t, 0.9); this.drum('taiko', t, 0.8, out); [0, 7, 12, 16, 19, 24].forEach((n, i) => shimmer(69 + n, t + 0.1 + i * 0.1, 0.07)); }
        else if (kind === 'lose') { pulse(t, 0.8); pulse(t + 0.45, 0.6); pulse(t + 0.9, 0.4); shimmer(57, t + 0.9, 0.08); }
        else if (kind === 'buy' || kind === 'unlock') { pulse(t, 0.7); [0, 7, 12, 19].forEach((n, i) => shimmer(76 + n, t + i * 0.07, 0.07)); }
        else { pulse(t, 0.5); shimmer(81, t + 0.05, 0.08); }
        return;
      }
      case 'sfx-arkan': {
        const whoosh = (from: number, to: number, dur: number, v: number) => this.noise(t, dur, v, out, 'bandpass', from, to);
        const spark = (base: number) => {
          for (let i = 0; i < 6; i++) this.partials(mtof(base + i * 5), t + i * 0.03, 0.25, 0.06, out, [1], [1], 0.6, 5000);
        };
        if (kind === 'tap') whoosh(2500, 5000, 0.12, 0.2);
        else if (kind === 'move') { whoosh(700, 3500, 0.25, 0.25); this.instrument('flute', mtof(stepNote(72)), t, 0.4, 0.1, out); }
        else if (kind === 'invalid') whoosh(600, 300, 0.2, 0.2);
        else if (kind === 'win') { whoosh(400, 7000, 1.2, 0.3); up(72, 'celesta', 0.07, 0.15, [0, 7, 12, 19, 24, 31]); }
        else if (kind === 'lose') { whoosh(4000, 200, 1, 0.3); this.instrument('horn', 110, t, 0.8, 0.08, out); }
        else if (kind === 'buy' || kind === 'unlock') { whoosh(1000, 8000, 0.6, 0.25); spark(81); }
        else spark(84);
        return;
      }
      case 'sfx-zeitbeben': {
        const gong = (f: number, dur: number, v: number) => this.partials(f, t, dur, v, out, [1, 1.48, 2.1, 2.92, 4.1], [1, 0.6, 0.4, 0.25, 0.12], 0.9, 3000);
        if (kind === 'tap') gong(mtof(67), 0.6, 0.12);
        else if (kind === 'move') { gong(mtof(stepNote(55)), 1.6, 0.2); this.body(60, 45, 0.1, t, 0.5, 0.25, out); }
        else if (kind === 'invalid') this.body(90, 70, 0.1, t, 0.3, 0.2, out);
        else if (kind === 'win') { this.timpani(55, t, 0.5, out); up(55, 'horn', 0.2, 0.12, [0, 7, 12, 19, 24]); }
        else if (kind === 'lose') { gong(mtof(36), 3, 0.35); this.timpani(41, t, 0.5, out); }
        else if (kind === 'buy' || kind === 'unlock') { gong(mtof(60), 2.5, 0.25); this.timpani(65, t, 0.3, out); }
        else gong(mtof(72), 1, 0.12);
        return;
      }
      default: {
        // Kristallklang (Standard), wärmer abgestimmt
        if (kind === 'tap') this.partials(mtof(91), t, 0.25, 0.1, out, [1, 2.01], [1, 0.2], 0.3, 5000);
        else if (kind === 'move') this.instrument('bell', mtof(stepNote(72)), t, 0.8, 0.22, out);
        else if (kind === 'invalid') this.body(200, 170, 0.06, t, 0.14, 0.12, out);
        else if (kind === 'win') up(72, 'bell', 0.09, 0.16, [0, 4, 7, 12, 16, 19, 24]);
        else if (kind === 'lose') { up(64, 'bell', 0.18, 0.16, [7, 3, 0, -5]); this.pad('strings', [mtof(40), mtof(43)], t, 1.2, 0.05, out); }
        else if (kind === 'buy' || kind === 'unlock') up(79, 'celesta', 0.06, 0.15, [0, 4, 7, 12, 16, 19]);
        else up(84, 'celesta', 0.1, 0.12, [0, 7]);
      }
    }
  }
}

export const audio = new AudioEngine();
