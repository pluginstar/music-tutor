import { midiToFrequency } from '../data/chords';
import { BackingGrooveId, ScaleDefinition, ScaleLickStep } from '../data/scales';

export type JamSoloVoice = 'piano' | 'guitar' | 'ep';

interface BackingState {
  isPlaying: boolean;
  currentStep: number; // 0..31 (2 bars)
  activeChordLabel: string;
}

type BackingListener = (state: BackingState) => void;

class ScaleJamAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private backingBus: GainNode | null = null;
  private soloBus: GainNode | null = null;
  private drumBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private timerId: number | null = null;
  private nextStepTime = 0;
  private stepCursor = 0;
  private uiTimers: number[] = [];
  private demoTimers: number[] = [];

  // Live synced parameters
  private keyRoot = 9; // A
  private family: ScaleDefinition['family'] = 'minor';
  private groove: BackingGrooveId = 'lofi';
  private bpm = 84;
  private backingVolume = 0.72;

  private listeners = new Set<BackingListener>();

  public subscribe(listener: BackingListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(step: number, chordLabel: string): void {
    for (const l of this.listeners) {
      l({ isPlaying: this.isPlaying, currentStep: step, activeChordLabel: chordLabel });
    }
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

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.88;
    comp.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Subtle warm room reverb
    const reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.9);
    const imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = imp.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        prev = prev * 0.66 + (Math.random() * 2 - 1) * 0.34;
        d[i] = prev * Math.pow(1 - i / len, 2.5) * 0.38;
      }
    }
    reverb.buffer = imp;
    const revLpf = ctx.createBiquadFilter();
    revLpf.type = 'lowpass';
    revLpf.frequency.value = 3200;
    reverb.connect(revLpf);
    revLpf.connect(comp);

    this.backingBus = ctx.createGain();
    this.backingBus.gain.value = this.backingVolume;
    const backRev = ctx.createGain();
    backRev.gain.value = 0.24;
    this.backingBus.connect(comp);
    this.backingBus.connect(backRev);
    backRev.connect(reverb);

    this.soloBus = ctx.createGain();
    this.soloBus.gain.value = 0.96;
    const soloRev = ctx.createGain();
    soloRev.gain.value = 0.28;
    this.soloBus.connect(comp);
    this.soloBus.connect(soloRev);
    soloRev.connect(reverb);

    this.drumBus = ctx.createGain();
    this.drumBus.gain.value = this.backingVolume * 0.85;
    this.drumBus.connect(comp);

    // Noise buffer
    const nLen = Math.floor(ctx.sampleRate * 1.2);
    this.noiseBuffer = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nd = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
  }

  public setParams(params: {
    keyRoot?: number;
    family?: ScaleDefinition['family'];
    groove?: BackingGrooveId;
    bpm?: number;
    backingVolume?: number;
  }): void {
    if (params.keyRoot !== undefined) this.keyRoot = params.keyRoot;
    if (params.family !== undefined) this.family = params.family;
    if (params.groove !== undefined) this.groove = params.groove;
    if (params.bpm !== undefined) this.bpm = params.bpm;
    if (params.backingVolume !== undefined) {
      this.backingVolume = params.backingVolume;
      if (this.ctx && this.backingBus && this.drumBus) {
        this.backingBus.gain.setTargetAtTime(this.backingVolume, this.ctx.currentTime, 0.03);
        this.drumBus.gain.setTargetAtTime(this.backingVolume * 0.85, this.ctx.currentTime, 0.03);
      }
    }
  }

  // --- Synth Voices ---

  private triggerRhodes(
    ctx: AudioContext,
    dest: AudioNode,
    midi: number,
    time: number,
    dur: number,
    vel: number,
    polyScale: number
  ): void {
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.38, vel * polyScale * 0.62);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.006);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, time + Math.min(dur * 0.7, 0.75));
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.35);
    env.connect(dest);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.2 * vel, time);
    g2.gain.exponentialRampToValueAtTime(0.001, time + 0.45);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);

    const stopAt = time + dur + 0.4;
    osc1.start(time);
    osc2.start(time);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private triggerPianoSolo(
    ctx: AudioContext,
    dest: AudioNode,
    midi: number,
    time: number,
    dur: number,
    vel: number
  ): void {
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.45, vel * 0.46);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(Math.min(8200, freq * 6.5), time);
    lpf.frequency.exponentialRampToValueAtTime(Math.max(580, freq * 2.2), time + 0.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.004);
    env.gain.exponentialRampToValueAtTime(peak * 0.45, time + Math.min(dur * 0.6, 0.42));
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.38);

    lpf.connect(env);
    env.connect(dest);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, time);
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, time);
    const g2 = ctx.createGain();
    g2.gain.value = 0.28;

    o1.connect(lpf);
    o2.connect(g2);
    g2.connect(lpf);

    const stopAt = time + dur + 0.44;
    o1.start(time);
    o2.start(time);
    o1.stop(stopAt);
    o2.stop(stopAt);
  }

  private triggerGuitarSolo(
    ctx: AudioContext,
    dest: AudioNode,
    midi: number,
    time: number,
    dur: number,
    vel: number
  ): void {
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.42, vel * 0.44);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.Q.value = 1.6;
    lpf.frequency.setValueAtTime(Math.min(5400, freq * 7.2), time);
    lpf.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 1.9), time + 0.22);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.003);
    env.gain.exponentialRampToValueAtTime(peak * 0.36, time + Math.min(dur * 0.65, 0.45));
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.26);

    lpf.connect(env);
    env.connect(dest);

    const tri = ctx.createOscillator();
    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq, time);
    const saw = ctx.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(freq, time);
    saw.detune.setValueAtTime(3, time);
    const gSaw = ctx.createGain();
    gSaw.gain.value = 0.3;

    tri.connect(lpf);
    saw.connect(gSaw);
    gSaw.connect(lpf);

    const stopAt = time + dur + 0.32;
    tri.start(time);
    saw.start(time);
    tri.stop(stopAt);
    saw.stop(stopAt);
  }

  private triggerBass(ctx: AudioContext, midi: number, time: number, dur: number, vel: number): void {
    if (!this.backingBus) return;
    const freq = midiToFrequency(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.32 * vel, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.14);
    env.connect(this.backingBus);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);
    const harm = ctx.createOscillator();
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, time);
    const gh = ctx.createGain();
    gh.gain.value = 0.22;

    sub.connect(env);
    harm.connect(gh);
    gh.connect(env);
    sub.start(time);
    harm.start(time);
    sub.stop(time + dur + 0.18);
    harm.stop(time + dur + 0.18);
  }

  private triggerDrum(ctx: AudioContext, type: 'kick' | 'snare' | 'hat', time: number, vel: number): void {
    if (!this.drumBus) return;
    if (type === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.68 * vel, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
      osc.connect(g);
      g.connect(this.drumBus);
      osc.start(time);
      osc.stop(time + 0.27);
    } else if (type === 'snare') {
      const body = ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(195, time);
      body.frequency.exponentialRampToValueAtTime(135, time + 0.05);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.24 * vel, time);
      bg.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      body.connect(bg);
      bg.connect(this.drumBus);
      body.start(time);
      body.stop(time + 0.11);
      if (this.noiseBuffer) {
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1200;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.36 * vel, time);
        ng.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
        n.connect(hp);
        hp.connect(ng);
        ng.connect(this.drumBus);
        n.start(time, 0, 0.16);
      }
    } else if (type === 'hat' && this.noiseBuffer) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16 * vel, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.045);
      n.connect(hp);
      hp.connect(g);
      g.connect(this.drumBus);
      n.start(time, Math.random() * 0.4, 0.06);
    }
  }

  // --- Solo Note / Scale Run / Lick Demo ---

  public async playSoloNote(midi: number, voice: JamSoloVoice = 'piano', dur = 0.75): Promise<void> {
    const ctx = await this.ensureContext();
    if (!this.soloBus) return;
    const t = ctx.currentTime + 0.006;
    if (voice === 'guitar') {
      this.triggerGuitarSolo(ctx, this.soloBus, midi, t, dur, 0.88);
    } else if (voice === 'ep') {
      this.triggerRhodes(ctx, this.soloBus, midi, t, dur, 0.9, 0.85);
    } else {
      this.triggerPianoSolo(ctx, this.soloBus, midi, t, dur, 0.88);
    }
  }

  public stopDemo(): void {
    for (const id of this.demoTimers) window.clearTimeout(id);
    this.demoTimers = [];
  }

  public async playScaleRun(
    midis: number[],
    voice: JamSoloVoice,
    onNote: (midi: number | null) => void
  ): Promise<void> {
    this.stopDemo();
    const ctx = await this.ensureContext();
    if (!this.soloBus) return;
    const seq = [...midis, ...midis.slice(0, -1).reverse()];
    const stepSec = 0.22;

    seq.forEach((midi, idx) => {
      const delaySec = 0.03 + idx * stepSec;
      const t = ctx.currentTime + delaySec;
      if (voice === 'guitar') this.triggerGuitarSolo(ctx, this.soloBus!, midi, t, 0.34, 0.85);
      else if (voice === 'ep') this.triggerRhodes(ctx, this.soloBus!, midi, t, 0.38, 0.88, 0.85);
      else this.triggerPianoSolo(ctx, this.soloBus!, midi, t, 0.36, 0.85);

      const id = window.setTimeout(() => onNote(midi), delaySec * 1000);
      this.demoTimers.push(id);
    });

    const endId = window.setTimeout(() => onNote(null), (0.03 + seq.length * stepSec + 0.28) * 1000);
    this.demoTimers.push(endId);
  }

  public async playLick(
    steps: ScaleLickStep[],
    baseMidi: number,
    bpm: number,
    voice: JamSoloVoice,
    onNote: (midi: number | null) => void
  ): Promise<void> {
    this.stopDemo();
    const ctx = await this.ensureContext();
    if (!this.soloBus) return;
    const stepDur = 60 / bpm / 4;
    let maxEndSec = 0;

    steps.forEach((st) => {
      const midi = baseMidi + st.semitoneOffset;
      const startSec = 0.03 + st.step * stepDur;
      const durSec = Math.max(0.12, st.durationSteps * stepDur * 0.92);
      const t = ctx.currentTime + startSec;
      const vel = st.velocity ?? 0.88;

      if (voice === 'guitar') this.triggerGuitarSolo(ctx, this.soloBus!, midi, t, durSec, vel);
      else if (voice === 'ep') this.triggerRhodes(ctx, this.soloBus!, midi, t, durSec, vel, 0.85);
      else this.triggerPianoSolo(ctx, this.soloBus!, midi, t, durSec, vel);

      const onId = window.setTimeout(() => onNote(midi), startSec * 1000);
      this.demoTimers.push(onId);
      maxEndSec = Math.max(maxEndSec, startSec + durSec);
    });

    const endId = window.setTimeout(() => onNote(null), (maxEndSec + 0.16) * 1000);
    this.demoTimers.push(endId);
  }

  // --- Backing Track Loop (2-Bar Vamp) ---

  private getBackingChords(): Array<{ bass: number; midis: number[]; label: string }> {
    const r = this.keyRoot;
    const bassRoot = r >= 7 ? 36 + r - 12 : 36 + r; // keep bass nicely in F1..F#2 -> E2..C3
    const safeBass = bassRoot < 36 ? bassRoot + 12 : bassRoot;
    const chordAnchor = r >= 6 ? 48 + r : 60 + r;

    if (this.family === 'major') {
      // Bar 1: Imaj9 -> Bar 2: VIm9
      const viBass = ((safeBass - 3) < 36 ? safeBass + 9 : safeBass - 3);
      return [
        {
          bass: safeBass,
          midis: [chordAnchor, chordAnchor + 4, chordAnchor + 7, chordAnchor + 11, chordAnchor + 14],
          label: 'Imaj9',
        },
        {
          bass: viBass,
          midis: [chordAnchor - 3, chordAnchor, chordAnchor + 4, chordAnchor + 7, chordAnchor + 11],
          label: 'VIm9',
        },
      ];
    }

    if (this.family === 'dominant') {
      // Bar 1: I9 -> Bar 2: IV9
      const ivBass = safeBass + 5 > 48 ? safeBass - 7 : safeBass + 5;
      return [
        {
          bass: safeBass,
          midis: [chordAnchor + 4, chordAnchor + 10, chordAnchor + 14],
          label: 'I9',
        },
        {
          bass: ivBass,
          midis: [chordAnchor + 3, chordAnchor + 9, chordAnchor + 12],
          label: 'IV9',
        },
      ];
    }

    // Minor / Dorian / Blues: Bar 1 im9 -> Bar 2 IV13 (or bVImaj7 feel)
    const ivBass = safeBass + 5 > 48 ? safeBass - 7 : safeBass + 5;
    return [
      {
        bass: safeBass,
        midis: [chordAnchor + 3, chordAnchor + 7, chordAnchor + 10, chordAnchor + 14],
        label: 'im9',
      },
      {
        bass: ivBass,
        midis: [chordAnchor + 3, chordAnchor + 7, chordAnchor + 9, chordAnchor + 14],
        label: 'IV13',
      },
    ];
  }

  public async startBacking(): Promise<void> {
    const ctx = await this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.stepCursor = 0;
    this.nextStepTime = ctx.currentTime + 0.05;

    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      while (this.nextStepTime < this.ctx.currentTime + 0.12) {
        this.scheduleBackingStep(this.ctx, this.stepCursor % 32, this.nextStepTime);
        const stepDur = 60 / this.bpm / 4;
        this.nextStepTime += stepDur;
        this.stepCursor++;
      }
    };

    tick();
    this.timerId = window.setInterval(tick, 25);
  }

  private scheduleBackingStep(ctx: AudioContext, step32: number, baseTime: number): void {
    const stepDur = 60 / this.bpm / 4;
    const swingPct = this.groove === 'neosoul' ? 28 : this.groove === 'lofi' ? 22 : 12;
    const swingOffset = step32 % 2 === 1 ? (swingPct / 100) * 0.42 * stepDur : 0;
    const t = baseTime + swingOffset;

    const barIdx = step32 < 16 ? 0 : 1;
    const step16 = step32 % 16;
    const chords = this.getBackingChords();
    const activeChord = chords[barIdx];

    // Chords & Bass
    if (this.backingBus) {
      const hitChord =
        step16 === 0 || (this.groove === 'funk' && step16 === 6) || (this.groove === 'neosoul' && step16 === 10);
      if (hitChord) {
        const dur = step16 === 0 ? stepDur * (this.groove === 'funk' ? 5 : 10) : stepDur * 3.5;
        const vel = step16 === 0 ? 0.78 : 0.62;
        const poly = 1 / Math.sqrt(activeChord.midis.length);
        activeChord.midis.forEach((m, i) => {
          this.triggerRhodes(ctx, this.backingBus!, m, t + i * 0.014, dur, vel, poly);
        });
      }

      if (step16 === 0 || step16 === 10 || (this.groove === 'funk' && step16 === 6)) {
        this.triggerBass(ctx, activeChord.bass, t, stepDur * 4, step16 === 0 ? 0.86 : 0.72);
      }
    }

    // Drums
    if (step16 === 0 || step16 === 10 || (this.groove === 'funk' && step16 === 7)) {
      this.triggerDrum(ctx, 'kick', t, step16 === 0 ? 0.92 : 0.76);
    }
    if (step16 === 4 || step16 === 12) {
      this.triggerDrum(ctx, 'snare', t + (this.groove === 'lofi' ? 0.012 : 0), 0.84);
    }
    if (step16 % 2 === 0) {
      this.triggerDrum(ctx, 'hat', t, step16 % 4 === 0 ? 0.72 : 0.48);
    }

    const delayMs = Math.max(0, (t - ctx.currentTime) * 1000);
    const id = window.setTimeout(() => {
      if (!this.isPlaying) return;
      this.emit(step32, activeChord.label);
    }, delayMs);
    this.uiTimers.push(id);
    if (this.uiTimers.length > 96) this.uiTimers.shift();
  }

  public stop(): void {
    this.isPlaying = false;
    this.stopDemo();
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    for (const id of this.uiTimers) window.clearTimeout(id);
    this.uiTimers = [];
    this.emit(-1, '');
  }
}

export const scaleJamEngine = new ScaleJamAudioEngine();
