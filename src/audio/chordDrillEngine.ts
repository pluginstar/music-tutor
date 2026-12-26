import { midiToFrequency } from '../data/chords';
import { ChordDrillChordStep, ChordDrillProgressionData } from '../data/chordDrill';

export interface ChordDrillTransportState {
  isPlaying: boolean;
  /** 0..3 across the 4-bar (16-beat) cycle */
  barIndex: number;
  beatInBar: number; // 0..3
  chordIndex: number; // -1 when stopped, else 0..chords.length-1
}

type ChordDrillListener = (state: ChordDrillTransportState) => void;

class ChordDrillAudioEngine {
  private ctx: AudioContext | null = null;
  private compBus: GainNode | null = null;
  private bassBus: GainNode | null = null;
  private drumBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private timerId: number | null = null;
  private nextBeatTime = 0;
  private beatCursor = 0;
  private uiTimers: number[] = [];

  // Live parameters
  private progression: ChordDrillProgressionData | null = null;
  private bpm = 86;
  private playChords = true;
  private playDrums = true;
  private onCycleEndCallback: (() => void) | null = null;

  private listeners = new Set<ChordDrillListener>();

  public subscribe(listener: ChordDrillListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(state: ChordDrillTransportState): void {
    for (const l of this.listeners) l(state);
  }

  private async ensureContext(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.setupGraph(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  private setupGraph(ctx: AudioContext): void {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3.5;

    const master = ctx.createGain();
    master.gain.value = 0.88;
    comp.connect(master);
    master.connect(ctx.destination);

    const reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.0);
    const imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = imp.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        prev = prev * 0.65 + (Math.random() * 2 - 1) * 0.35;
        d[i] = prev * Math.pow(1 - i / len, 2.5) * 0.4;
      }
    }
    reverb.buffer = imp;
    const revLpf = ctx.createBiquadFilter();
    revLpf.type = 'lowpass';
    revLpf.frequency.value = 3200;
    reverb.connect(revLpf);
    revLpf.connect(comp);

    this.compBus = ctx.createGain();
    this.compBus.gain.value = 0.9;
    const compRev = ctx.createGain();
    compRev.gain.value = 0.28;
    this.compBus.connect(comp);
    this.compBus.connect(compRev);
    compRev.connect(reverb);

    this.bassBus = ctx.createGain();
    this.bassBus.gain.value = 0.82;
    this.bassBus.connect(comp);

    this.drumBus = ctx.createGain();
    this.drumBus.gain.value = 0.62;
    this.drumBus.connect(comp);

    const nLen = Math.floor(ctx.sampleRate * 1.2);
    this.noiseBuffer = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nd = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
  }

  public setProgression(prog: ChordDrillProgressionData): void {
    this.progression = prog;
  }

  public setOptions(opts: {
    bpm?: number;
    playChords?: boolean;
    playDrums?: boolean;
    onCycleEnd?: (() => void) | null;
  }): void {
    if (opts.bpm !== undefined) this.bpm = opts.bpm;
    if (opts.playChords !== undefined) this.playChords = opts.playChords;
    if (opts.playDrums !== undefined) this.playDrums = opts.playDrums;
    if (opts.onCycleEnd !== undefined) this.onCycleEndCallback = opts.onCycleEnd;
  }

  private triggerRhodesNote(
    ctx: AudioContext,
    midi: number,
    time: number,
    dur: number,
    vel: number,
    polyScale: number
  ): void {
    if (!this.compBus) return;
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.4, vel * polyScale * 0.72);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.007);
    env.gain.exponentialRampToValueAtTime(peak * 0.44, time + Math.min(dur * 0.7, 0.9));
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.36);
    env.connect(this.compBus);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, time);
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, time);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.22 * vel, time);
    g2.gain.exponentialRampToValueAtTime(0.001, time + 0.55);

    if (freq * 5 < 8800) {
      const tine = ctx.createOscillator();
      tine.type = 'sine';
      tine.frequency.setValueAtTime(freq * 5, time);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.08 * vel, time);
      tg.gain.exponentialRampToValueAtTime(0.0005, time + 0.07);
      tine.connect(tg);
      tg.connect(env);
      tine.start(time);
      tine.stop(time + 0.09);
    }

    o1.connect(env);
    o2.connect(g2);
    g2.connect(env);
    const stopAt = time + dur + 0.42;
    o1.start(time);
    o2.start(time);
    o1.stop(stopAt);
    o2.stop(stopAt);
  }

  private triggerWalkingBass(ctx: AudioContext, midi: number, time: number, dur: number, vel: number): void {
    if (!this.bassBus) return;
    const freq = midiToFrequency(midi);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(Math.min(1400, freq * 6), time);
    lpf.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 2.2), time + 0.16);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.46 * vel, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.12);

    lpf.connect(env);
    env.connect(this.bassBus);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, time);

    sub.connect(env);
    body.connect(lpf);
    sub.start(time);
    body.start(time);
    sub.stop(time + dur + 0.16);
    body.stop(time + dur + 0.16);
  }

  private triggerJazzDrum(
    ctx: AudioContext,
    type: 'ride' | 'hat_foot' | 'kick' | 'rim',
    time: number,
    vel: number
  ): void {
    if (!this.drumBus) return;
    if (type === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.55 * vel, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
      osc.connect(g);
      g.connect(this.drumBus);
      osc.start(time);
      osc.stop(time + 0.25);
    } else if (type === 'rim') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, time);
      osc.frequency.exponentialRampToValueAtTime(480, time + 0.025);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28 * vel, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
      osc.connect(g);
      g.connect(this.drumBus);
      osc.start(time);
      osc.stop(time + 0.045);
    } else if (this.noiseBuffer) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = type === 'ride' ? 5800 : 7500;
      const g = ctx.createGain();
      g.gain.setValueAtTime((type === 'ride' ? 0.16 : 0.2) * vel, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + (type === 'ride' ? 0.22 : 0.055));
      n.connect(hp);
      hp.connect(g);
      g.connect(this.drumBus);
      n.start(time, Math.random() * 0.4, 0.25);
    }
  }

  public async previewChord(chord: ChordDrillChordStep, arpeggio = false): Promise<void> {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime + 0.01;
    const sorted = [...chord.notes].sort((a, b) => a.midi - b.midi);
    const poly = 1 / Math.sqrt(Math.max(1.5, sorted.length));
    const strumSec = arpeggio ? 0.095 : 0.018;

    sorted.forEach((n, idx) => {
      this.triggerRhodesNote(ctx, n.midi, now + idx * strumSec, arpeggio ? 2.0 : 1.7, 0.86, poly);
    });
  }

  public async playSingleNote(midi: number): Promise<void> {
    const ctx = await this.ensureContext();
    this.triggerRhodesNote(ctx, midi, ctx.currentTime + 0.006, 1.0, 0.86, 0.8);
  }

  private getChordSlotAtBeat(
    prog: ChordDrillProgressionData,
    beatInCycle: number
  ): { chordIndex: number; beatWithinChord: number; chord: ChordDrillChordStep } {
    let cursor = 0;
    for (let i = 0; i < prog.chords.length; i++) {
      const ch = prog.chords[i];
      if (beatInCycle >= cursor && beatInCycle < cursor + ch.beats) {
        return { chordIndex: i, beatWithinChord: beatInCycle - cursor, chord: ch };
      }
      cursor += ch.beats;
    }
    return { chordIndex: 0, beatWithinChord: 0, chord: prog.chords[0] };
  }

  public async start(prog: ChordDrillProgressionData): Promise<void> {
    this.progression = prog;
    const ctx = await this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.beatCursor = 0;
    this.nextBeatTime = ctx.currentTime + 0.06;

    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.progression) return;
      const totalBeats = this.progression.chords.reduce((sum, c) => sum + c.beats, 0) || 16;
      while (this.nextBeatTime < this.ctx.currentTime + 0.14) {
        const beatInCycle = this.beatCursor % totalBeats;
        if (this.beatCursor > 0 && beatInCycle === 0 && this.onCycleEndCallback) {
          this.onCycleEndCallback();
        }
        this.scheduleBeat(this.ctx, this.progression, beatInCycle, totalBeats, this.nextBeatTime);
        const beatSec = 60 / this.bpm;
        this.nextBeatTime += beatSec;
        this.beatCursor++;
      }
    };

    tick();
    this.timerId = window.setInterval(tick, 25);
  }

  private scheduleBeat(
    ctx: AudioContext,
    prog: ChordDrillProgressionData,
    beatInCycle: number,
    totalBeats: number,
    time: number
  ): void {
    const beatSec = 60 / this.bpm;
    const barIndex = Math.floor(beatInCycle / 4);
    const beatInBar = beatInCycle % 4;
    const totalBars = Math.max(1, Math.floor(totalBeats / 4));

    const { chordIndex, beatWithinChord, chord } = this.getChordSlotAtBeat(prog, beatInCycle);
    const nextChord = prog.chords[(chordIndex + 1) % prog.chords.length];

    // 1. Rhodes EP Comping (supports 2-beat, 4-beat, and 8-beat chords!)
    if (this.playChords) {
      const shouldComp =
        beatWithinChord === 0 ||
        (chord.beats >= 4 && beatWithinChord === 2) ||
        (chord.beats === 8 && beatWithinChord === 4);
      if (shouldComp) {
        const rhNotes = chord.notes.filter((n) => n.hand === 'rh');
        const poly = 1 / Math.sqrt(Math.max(1.5, rhNotes.length));
        const dur =
          chord.beats === 2
            ? beatSec * 1.75
            : beatWithinChord === 0
              ? beatSec * 1.9
              : beatSec * 1.45;
        const vel = beatWithinChord === 0 ? 0.84 : 0.64;
        rhNotes.forEach((n, idx) => {
          this.triggerRhodesNote(ctx, n.midi, time + idx * 0.014, dur, vel, poly);
        });
      }
    }

    // 2. Walking Bass Line
    const bassNote = chord.notes.find((n) => n.hand === 'lh')?.midi ?? 45;
    const nextBass = nextChord.notes.find((n) => n.hand === 'lh')?.midi ?? 45;

    let walkMidi = bassNote;
    const isLastBeatOfChord = beatWithinChord === chord.beats - 1;
    if (beatWithinChord === 0) {
      walkMidi = bassNote;
    } else if (isLastBeatOfChord) {
      // Smooth chromatic approach tone into next chord's bass!
      walkMidi = nextBass > bassNote ? nextBass - 1 : nextBass < bassNote ? nextBass + 1 : bassNote + 7;
    } else if (beatWithinChord % 4 === 1) {
      walkMidi = bassNote + (chord.isMinorChord ? 3 : 4);
    } else if (beatWithinChord % 4 === 2) {
      walkMidi = bassNote + (chord.isHalfDim ? 6 : 7);
    } else if (beatWithinChord % 4 === 3) {
      walkMidi = bassNote + 5;
    }
    this.triggerWalkingBass(ctx, walkMidi, time, beatSec * 0.88, beatWithinChord === 0 ? 0.92 : 0.78);

    // 3. Subtle Jazz Swing Ride + Foot Hat
    if (this.playDrums) {
      this.triggerJazzDrum(ctx, 'ride', time, beatInBar === 0 ? 0.85 : 0.65);
      if (beatInBar === 1 || beatInBar === 3) {
        this.triggerJazzDrum(ctx, 'hat_foot', time, 0.78);
        this.triggerJazzDrum(ctx, 'ride', time + beatSec * 0.66, 0.55);
      }
      if (beatInBar === 0) {
        this.triggerJazzDrum(ctx, 'kick', time, 0.65);
      }
      if (beatInBar === 3 && barIndex === totalBars - 1) {
        this.triggerJazzDrum(ctx, 'rim', time, 0.62);
      }
    }

    // 4. Visual UI Sync
    const delayMs = Math.max(0, (time - ctx.currentTime) * 1000);
    const id = window.setTimeout(() => {
      if (!this.isPlaying) return;
      this.emit({
        isPlaying: true,
        barIndex,
        beatInBar,
        chordIndex,
      });
    }, delayMs);
    this.uiTimers.push(id);
    if (this.uiTimers.length > 64) this.uiTimers.shift();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    for (const id of this.uiTimers) window.clearTimeout(id);
    this.uiTimers = [];
    this.emit({
      isPlaying: false,
      barIndex: -1,
      beatInBar: -1,
      chordIndex: -1,
    });
  }
}

export const chordDrillEngine = new ChordDrillAudioEngine();
