import { midiToFrequency } from '../data/chords';
import { AuditionCategory, AuditionHand, AuditionPhrase } from '../types/music';

export interface ActiveVisualNote {
  midi: number;
  hand: AuditionHand;
}

export interface AuditionTransportState {
  isPlaying: boolean;
  currentStep: number;
  activeNotes: ActiveVisualNote[];
}

type AuditionListener = (state: AuditionTransportState) => void;

export const GM_DRUM_MAP: Record<
  number,
  { name: string; shortName: string; color: string }
> = {
  36: { name: 'Kick', shortName: 'KICK', color: '#f0a922' },
  37: { name: 'Rimshot', shortName: 'RIM', color: '#fb923c' },
  38: { name: 'Snare', shortName: 'SNR', color: '#ff6b6b' },
  39: { name: 'Clap', shortName: 'CLAP', color: '#f472b6' },
  40: { name: 'Ghost Snare', shortName: 'GST', color: '#fca5a5' },
  42: { name: 'Closed Hat', shortName: 'CHH', color: '#3be374' },
  44: { name: 'Pedal Hat', shortName: 'PHH', color: '#34d399' },
  45: { name: 'Low Tom', shortName: 'LTOM', color: '#60a5fa' },
  46: { name: 'Open Hat', shortName: 'OHH', color: '#22d3ee' },
  48: { name: 'High Tom', shortName: 'HTOM', color: '#93c5fd' },
  49: { name: 'Crash', shortName: 'CRSH', color: '#facc15' },
  51: { name: 'Ride', shortName: 'RIDE', color: '#a78bfa' },
};

class AuditionSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterComp: DynamicsCompressorNode | null = null;
  private instrumentBus: GainNode | null = null;
  private padBus: GainNode | null = null;
  private drumBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeOhhChoke: GainNode | null = null;

  // Transport state
  private isPlaying = false;
  private timerId: number | null = null;
  private nextStepTime = 0;
  private stepCursor = 0;
  private phrase: AuditionPhrase | null = null;
  private bpm = 96;
  private speed = 1;
  private transpose = 0;
  private loop = true;
  private volume = 0.85;

  // Visual note tracking
  private uiTimers: number[] = [];
  private activeNoteMap = new Map<string, ActiveVisualNote>();
  private currentStep = -1;
  private listeners = new Set<AuditionListener>();

  public subscribe(listener: AuditionListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const snapshot: AuditionTransportState = {
      isPlaying: this.isPlaying,
      currentStep: this.currentStep,
      activeNotes: Array.from(this.activeNoteMap.values()),
    };
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  public async ensureContext(): Promise<AudioContext> {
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
    this.masterComp = ctx.createDynamicsCompressor();
    this.masterComp.threshold.value = -13;
    this.masterComp.knee.value = 18;
    this.masterComp.ratio.value = 3.5;
    this.masterComp.attack.value = 0.006;
    this.masterComp.release.value = 0.16;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.volume;

    this.masterComp.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Warm Stereo Plate Reverb
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = this.createReverbImpulse(ctx, 2.4, 2.4);

    const reverbLpf = ctx.createBiquadFilter();
    reverbLpf.type = 'lowpass';
    reverbLpf.frequency.value = 3600;
    this.reverbNode.connect(reverbLpf);
    reverbLpf.connect(this.masterComp);

    // Instrument Bus (Piano, EP, Guitar, Bass)
    this.instrumentBus = ctx.createGain();
    this.instrumentBus.gain.value = 0.9;
    const instReverbSend = ctx.createGain();
    instReverbSend.gain.value = 0.22;
    this.instrumentBus.connect(this.masterComp);
    this.instrumentBus.connect(instReverbSend);
    instReverbSend.connect(this.reverbNode);

    // Lush Pad Bus (wetter reverb)
    this.padBus = ctx.createGain();
    this.padBus.gain.value = 0.82;
    const padReverbSend = ctx.createGain();
    padReverbSend.gain.value = 0.56;
    this.padBus.connect(this.masterComp);
    this.padBus.connect(padReverbSend);
    padReverbSend.connect(this.reverbNode);

    // Crisp Drum Bus (tight room send)
    this.drumBus = ctx.createGain();
    this.drumBus.gain.value = 0.94;
    const drumRoomSend = ctx.createGain();
    drumRoomSend.gain.value = 0.08;
    this.drumBus.connect(this.masterComp);
    this.drumBus.connect(drumRoomSend);
    drumRoomSend.connect(this.reverbNode);

    this.noiseBuffer = this.createNoiseBuffer(ctx, 2.0);
  }

  private createReverbImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        const white = Math.random() * 2 - 1;
        prev = prev * 0.65 + white * 0.35;
        data[i] = prev * env * 0.45;
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setTransportParams(params: {
    bpm?: number;
    speed?: number;
    transpose?: number;
    loop?: boolean;
  }): void {
    if (params.bpm !== undefined) this.bpm = params.bpm;
    if (params.speed !== undefined) this.speed = params.speed;
    if (params.transpose !== undefined) this.transpose = params.transpose;
    if (params.loop !== undefined) this.loop = params.loop;
  }

  public setPhrase(phrase: AuditionPhrase): void {
    this.phrase = phrase;
    if (this.isPlaying) {
      this.stepCursor = 0;
      this.activeNoteMap.clear();
    }
  }

  // --- Instrument Synthesizers ---

  private scheduleNote(
    ctx: AudioContext,
    category: AuditionCategory,
    midi: number,
    startTime: number,
    durationSec: number,
    velocity: number,
    polyScale = 0.72
  ): void {
    switch (category) {
      case 'piano':
        this.triggerPiano(ctx, midi, startTime, durationSec, velocity, polyScale);
        break;
      case 'ep':
        this.triggerEp(ctx, midi, startTime, durationSec, velocity, polyScale);
        break;
      case 'pad':
        this.triggerPad(ctx, midi, startTime, durationSec, velocity, polyScale);
        break;
      case 'guitar':
        this.triggerGuitar(ctx, midi, startTime, durationSec, velocity, polyScale);
        break;
      case 'bass':
        this.triggerBass(ctx, midi, startTime, durationSec, velocity);
        break;
      case 'drum':
        this.triggerGmDrum(ctx, midi, startTime, velocity);
        break;
    }
  }

  private triggerPiano(
    ctx: AudioContext,
    midi: number,
    time: number,
    duration: number,
    vel: number,
    polyScale: number
  ): void {
    if (!this.instrumentBus) return;
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.42, vel * polyScale * 0.68);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.7;
    const brightness = Math.min(9500, freq * (5.2 + vel * 4.5));
    filter.frequency.setValueAtTime(brightness, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.1), time + Math.min(duration * 0.8, 0.9));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.004);
    env.gain.exponentialRampToValueAtTime(peak * 0.45, time + Math.min(duration * 0.55, 0.45));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.48);

    filter.connect(env);
    env.connect(this.instrumentBus);

    // Rich harmonic blend for acoustic grand piano body
    const harmonics: Array<{ ratio: number; type: OscillatorType; gain: number; detune: number }> = [
      { ratio: 1, type: 'triangle', gain: 0.65, detune: -2.2 },
      { ratio: 1, type: 'sine', gain: 0.48, detune: 2.2 },
      { ratio: 2, type: 'sine', gain: 0.28, detune: 0.6 },
      { ratio: 3, type: 'sine', gain: 0.12, detune: -0.8 },
    ];

    const stopAt = time + duration + 0.54;
    for (const h of harmonics) {
      if (freq * h.ratio > 11000) continue;
      const osc = ctx.createOscillator();
      osc.type = h.type;
      osc.frequency.setValueAtTime(freq * h.ratio, time);
      osc.detune.setValueAtTime(h.detune, time);
      const g = ctx.createGain();
      g.gain.value = h.gain;
      osc.connect(g);
      g.connect(filter);
      osc.start(time);
      osc.stop(stopAt);
    }

    // Subtle felt hammer transient
    if (this.noiseBuffer) {
      const hammer = ctx.createBufferSource();
      hammer.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = Math.min(4800, Math.max(1200, freq * 3));
      bp.Q.value = 1.6;
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.07 * vel * polyScale, time);
      hg.gain.exponentialRampToValueAtTime(0.0005, time + 0.022);
      hammer.connect(bp);
      bp.connect(hg);
      hg.connect(this.instrumentBus);
      hammer.start(time, 0, 0.03);
    }
  }

  private triggerEp(
    ctx: AudioContext,
    midi: number,
    time: number,
    duration: number,
    vel: number,
    polyScale: number
  ): void {
    if (!this.instrumentBus) return;
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.42, vel * polyScale * 0.72);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.007);
    env.gain.exponentialRampToValueAtTime(peak * 0.44, time + Math.min(duration * 0.75, 0.85));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.42);
    env.connect(this.instrumentBus);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc1.detune.setValueAtTime((Math.random() - 0.5) * 3, time);
    const g1 = ctx.createGain();
    g1.gain.value = 0.76;
    osc1.connect(g1);
    g1.connect(env);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.22 * vel, time);
    g2.gain.exponentialRampToValueAtTime(0.001, time + Math.min(duration, 0.7));
    osc2.connect(g2);
    g2.connect(env);

    // Rhodes Tine bell attack
    if (freq * 5 < 9500) {
      const tine = ctx.createOscillator();
      tine.type = 'sine';
      tine.frequency.setValueAtTime(freq * 5, time);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.11 * vel, time);
      tg.gain.exponentialRampToValueAtTime(0.0005, time + 0.075);
      tine.connect(tg);
      tg.connect(env);
      tine.start(time);
      tine.stop(time + 0.09);
    }

    const stopAt = time + duration + 0.48;
    osc1.start(time);
    osc2.start(time);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private triggerPad(
    ctx: AudioContext,
    midi: number,
    time: number,
    duration: number,
    vel: number,
    polyScale: number
  ): void {
    if (!this.padBus) return;
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.28, vel * polyScale * 0.46);
    const attackSec = Math.min(0.36, Math.max(0.14, duration * 0.22));
    const releaseSec = 0.85;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(Math.max(420, freq * 1.4), time);
    filter.frequency.exponentialRampToValueAtTime(Math.min(3400, freq * 4.2), time + attackSec * 1.4);
    filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.0), time + duration + releaseSec);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + attackSec);
    env.gain.setValueAtTime(peak * 0.86, time + Math.max(attackSec + 0.02, duration));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + releaseSec);

    filter.connect(env);
    env.connect(this.padBus);

    // 3 detuned warm analog voices
    const detunes = [-9, 0, 9];
    const stopAt = time + duration + releaseSec + 0.08;
    detunes.forEach((detune, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(detune, time);
      const g = ctx.createGain();
      g.gain.value = idx === 1 ? 0.52 : 0.28;
      osc.connect(g);
      g.connect(filter);
      osc.start(time);
      osc.stop(stopAt);
    });
  }

  private triggerGuitar(
    ctx: AudioContext,
    midi: number,
    time: number,
    duration: number,
    vel: number,
    polyScale: number
  ): void {
    if (!this.instrumentBus) return;
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.4, vel * polyScale * 0.66);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(Math.min(5800, freq * 7.2), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 1.9), time + 0.19);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.003);
    env.gain.exponentialRampToValueAtTime(peak * 0.35, time + Math.min(duration * 0.6, 0.55));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.28);

    filter.connect(env);
    env.connect(this.instrumentBus);

    const tri = ctx.createOscillator();
    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq, time);

    const saw = ctx.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(freq, time);
    saw.detune.setValueAtTime(3.2, time);

    const gTri = ctx.createGain();
    gTri.gain.value = 0.72;
    const gSaw = ctx.createGain();
    gSaw.gain.value = 0.28;

    tri.connect(gTri);
    saw.connect(gSaw);
    gTri.connect(filter);
    gSaw.connect(filter);

    const stopAt = time + duration + 0.34;
    tri.start(time);
    saw.start(time);
    tri.stop(stopAt);
    saw.stop(stopAt);
  }

  private triggerBass(
    ctx: AudioContext,
    midi: number,
    time: number,
    duration: number,
    vel: number
  ): void {
    if (!this.instrumentBus) return;
    const freq = midiToFrequency(midi);
    const peak = Math.min(0.58, vel * 0.62);

    // Filter envelope for punchy modern bass articulation
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(Math.min(2400, freq * 8.5), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 2.5), time + 0.14);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.006);
    env.gain.exponentialRampToValueAtTime(peak * 0.72, time + Math.min(duration * 0.5, 0.22));
    env.gain.setValueAtTime(peak * 0.66, time + Math.max(0.05, duration * 0.85));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.14);

    filter.connect(env);
    env.connect(this.instrumentBus);

    // Deep sub sine + punchy saw/triangle overtones (audible even on small speakers)
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);
    const gSub = ctx.createGain();
    gSub.gain.value = 0.72;
    sub.connect(gSub);
    gSub.connect(env);

    const saw = ctx.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(freq, time);
    const gSaw = ctx.createGain();
    gSaw.gain.value = 0.36;
    saw.connect(gSaw);
    gSaw.connect(filter);

    const tri2 = ctx.createOscillator();
    tri2.type = 'triangle';
    tri2.frequency.setValueAtTime(freq * 2, time);
    const gTri2 = ctx.createGain();
    gTri2.gain.value = 0.22;
    tri2.connect(gTri2);
    gTri2.connect(filter);

    const stopAt = time + duration + 0.18;
    sub.start(time);
    saw.start(time);
    tri2.start(time);
    sub.stop(stopAt);
    saw.stop(stopAt);
    tri2.stop(stopAt);
  }

  private chokeOhh(time: number): void {
    if (!this.activeOhhChoke) return;
    const node = this.activeOhhChoke;
    this.activeOhhChoke = null;
    try {
      node.gain.cancelScheduledValues(time);
      node.gain.setValueAtTime(1, time);
      node.gain.linearRampToValueAtTime(0.0001, time + 0.015);
    } catch {
      // ignore
    }
  }

  private triggerGmDrum(ctx: AudioContext, midi: number, time: number, vel: number): void {
    if (!this.drumBus) return;
    switch (midi) {
      case 36: {
        // Kick (C1)
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(148, time);
        osc.frequency.exponentialRampToValueAtTime(48, time + 0.052);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.26);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(0.95 * vel, time + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
        osc.connect(g);
        g.connect(this.drumBus);
        osc.start(time);
        osc.stop(time + 0.33);
        break;
      }
      case 37: {
        // Rimshot (C#1)
        [440, 960, 1820].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(f, time);
          osc.frequency.exponentialRampToValueAtTime(f * 0.88, time + 0.024);
          const g = ctx.createGain();
          g.gain.setValueAtTime((idx === 1 ? 0.45 : 0.22) * vel, time);
          g.gain.exponentialRampToValueAtTime(0.001, time + 0.036);
          osc.connect(g);
          g.connect(this.drumBus!);
          osc.start(time);
          osc.stop(time + 0.045);
        });
        break;
      }
      case 38:
      case 40: {
        // Snare (D1) / Ghost Snare (E1)
        const isGhost = midi === 40 || vel < 0.48;
        const body = ctx.createOscillator();
        body.type = 'triangle';
        body.frequency.setValueAtTime(isGhost ? 195 : 220, time);
        body.frequency.exponentialRampToValueAtTime(142, time + 0.055);
        const bg = ctx.createGain();
        bg.gain.setValueAtTime((isGhost ? 0.2 : 0.44) * vel, time);
        bg.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.06 : 0.11));
        body.connect(bg);
        bg.connect(this.drumBus);
        body.start(time);
        body.stop(time + 0.13);

        if (this.noiseBuffer) {
          const n = ctx.createBufferSource();
          n.buffer = this.noiseBuffer;
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 1100;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = isGhost ? 3800 : 7200;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime((isGhost ? 0.34 : 0.65) * vel, time);
          ng.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.07 : 0.17));
          n.connect(hp);
          hp.connect(lp);
          lp.connect(ng);
          ng.connect(this.drumBus);
          n.start(time);
          n.stop(time + 0.2);
        }
        break;
      }
      case 39: {
        // Clap (D#1) — 3 micro-layered noise bursts
        if (!this.noiseBuffer) break;
        [0, 0.011, 0.022].forEach((offset, idx) => {
          const n = ctx.createBufferSource();
          n.buffer = this.noiseBuffer!;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1350;
          bp.Q.value = 1.4;
          const g = ctx.createGain();
          const t = time + offset;
          g.gain.setValueAtTime(0.45 * vel, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + (idx === 2 ? 0.16 : 0.026));
          n.connect(bp);
          bp.connect(g);
          g.connect(this.drumBus!);
          n.start(t, Math.random() * 0.5, 0.19);
        });
        break;
      }
      case 42:
      case 44: {
        // Closed / Pedal Hi-Hat (F#1 / G#1)
        this.chokeOhh(time);
        if (!this.noiseBuffer) break;
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 7000;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.28 * vel, time);
        g.gain.exponentialRampToValueAtTime(0.0008, time + (midi === 44 ? 0.068 : 0.048));
        n.connect(hp);
        hp.connect(g);
        g.connect(this.drumBus);
        n.start(time, Math.random() * 0.6, 0.08);
        break;
      }
      case 46: {
        // Open Hi-Hat (A#1)
        this.chokeOhh(time);
        if (!this.noiseBuffer) break;
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6000;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.26 * vel, time);
        env.gain.exponentialRampToValueAtTime(0.0008, time + 0.28);
        const choke = ctx.createGain();
        choke.gain.value = 1;
        n.connect(hp);
        hp.connect(env);
        env.connect(choke);
        choke.connect(this.drumBus);
        n.start(time, Math.random() * 0.6, 0.34);
        this.activeOhhChoke = choke;
        break;
      }
      case 45:
      case 48: {
        // Low Tom (A1) / High Tom (C2)
        const base = midi === 45 ? 118 : 172;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * 1.35, time);
        osc.frequency.exponentialRampToValueAtTime(base * 0.72, time + 0.16);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.62 * vel, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(g);
        g.connect(this.drumBus);
        osc.start(time);
        osc.stop(time + 0.25);
        break;
      }
      case 49:
      case 51: {
        // Crash (C#2) / Ride (D#2)
        if (!this.noiseBuffer) break;
        const isCrash = midi === 49;
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = isCrash ? 4400 : 6200;
        const g = ctx.createGain();
        g.gain.setValueAtTime((isCrash ? 0.26 : 0.19) * vel, time);
        g.gain.exponentialRampToValueAtTime(0.0008, time + (isCrash ? 0.65 : 0.24));
        n.connect(hp);
        hp.connect(g);
        g.connect(this.drumBus);
        n.start(time, Math.random() * 0.5, isCrash ? 0.72 : 0.28);
        break;
      }
      default: {
        // Fallback percussive tick for unmapped drum keys
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToFrequency(midi) * 2, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.24 * vel, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
        osc.connect(g);
        g.connect(this.drumBus);
        osc.start(time);
        osc.stop(time + 0.08);
      }
    }
  }

  // --- Direct One-Shot Audition Helpers ---

  public async playSingleNote(
    category: AuditionCategory,
    midi: number,
    durationSec = 1.0,
    velocity = 0.84
  ): Promise<void> {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime + 0.008;
    this.scheduleNote(ctx, category, midi, now, durationSec, velocity, 0.78);
  }

  public async playStepGroup(
    category: AuditionCategory,
    notes: Array<{ midi: number; hand: AuditionHand; velocity?: number }>,
    transpose = 0
  ): Promise<void> {
    if (!notes.length) return;
    const ctx = await this.ensureContext();
    const baseTime = ctx.currentTime + 0.01;
    const polyScale = 1 / Math.sqrt(Math.max(1.4, notes.length));
    const strumSec =
      category === 'guitar' ? 0.026 : category === 'ep' || category === 'piano' ? 0.014 : 0;
    const dur =
      category === 'pad' ? 2.2 : category === 'bass' ? 0.75 : category === 'drum' ? 0.4 : 1.45;

    const sorted = [...notes].sort((a, b) => a.midi - b.midi);
    sorted.forEach((n, idx) => {
      const pitch = category === 'drum' ? n.midi : n.midi + transpose;
      this.scheduleNote(
        ctx,
        category,
        pitch,
        baseTime + idx * strumSec,
        dur,
        n.velocity ?? 0.84,
        polyScale
      );
    });
  }

  // --- Lookahead Loop Scheduler ---

  public async start(
    phrase: AuditionPhrase,
    options: { bpm: number; speed: number; transpose: number; loop: boolean }
  ): Promise<void> {
    this.stop();
    const ctx = await this.ensureContext();
    this.phrase = phrase;
    this.bpm = options.bpm;
    this.speed = options.speed;
    this.transpose = options.transpose;
    this.loop = options.loop;

    this.isPlaying = true;
    this.stepCursor = 0;
    this.nextStepTime = ctx.currentTime + 0.05;

    const lookaheadMs = 25;
    const scheduleAheadSec = 0.13;

    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.phrase) return;
      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
        const currentPhrase = this.phrase;
        if (this.stepCursor >= currentPhrase.totalSteps) {
          if (this.loop) {
            this.stepCursor = 0;
          } else {
            const stopDelayMs = Math.max(0, (this.nextStepTime - this.ctx.currentTime) * 1000 + 220);
            const stopId = window.setTimeout(() => this.stop(), stopDelayMs);
            this.uiTimers.push(stopId);
            if (this.timerId !== null) {
              window.clearInterval(this.timerId);
              this.timerId = null;
            }
            return;
          }
        }

        this.scheduleStep(this.ctx, currentPhrase, this.stepCursor, this.nextStepTime);
        const effBpm = Math.max(36, this.bpm * this.speed);
        const stepDur = 60 / effBpm / 4;
        this.nextStepTime += stepDur;
        this.stepCursor++;
      }
    };

    tick();
    this.timerId = window.setInterval(tick, lookaheadMs);
  }

  private scheduleStep(
    ctx: AudioContext,
    phrase: AuditionPhrase,
    step: number,
    baseTime: number
  ): void {
    const effBpm = Math.max(36, this.bpm * this.speed);
    const stepDur = 60 / effBpm / 4;
    const swingPct = phrase.swing ?? 0;
    const swingOffset = step % 2 === 1 ? (swingPct / 100) * 0.42 * stepDur : 0;
    const eventTime = baseTime + swingOffset;

    const stepEvents = phrase.events.filter((e) => e.step === step);
    const polyScale = 1 / Math.sqrt(Math.max(1.5, stepEvents.length));
    const strumSec =
      phrase.category === 'guitar' && stepEvents.length > 1
        ? 0.018
        : phrase.category === 'ep' && stepEvents.length > 2
          ? 0.012
          : 0;

    const sortedEvents = [...stepEvents].sort((a, b) => a.midi - b.midi);

    sortedEvents.forEach((ev, idx) => {
      const pitch = phrase.category === 'drum' ? ev.midi : ev.midi + this.transpose;
      const durSec = Math.max(0.08, ev.durationSteps * stepDur * 0.94);
      const t = eventTime + idx * strumSec;

      this.scheduleNote(ctx, phrase.category, pitch, t, durSec, ev.velocity ?? 0.82, polyScale);

      // Visual note-on / note-off tracking
      const keyId = `${step}-${pitch}-${ev.hand}-${idx}`;
      const onDelayMs = Math.max(0, (t - ctx.currentTime) * 1000);
      const offDelayMs = Math.max(onDelayMs + 75, onDelayMs + durSec * 1000);

      const onId = window.setTimeout(() => {
        if (!this.isPlaying) return;
        this.activeNoteMap.set(keyId, { midi: pitch, hand: ev.hand });
        this.emit();
      }, onDelayMs);

      const offId = window.setTimeout(() => {
        if (this.activeNoteMap.delete(keyId)) {
          this.emit();
        }
      }, offDelayMs);

      this.uiTimers.push(onId, offId);
    });

    // Step playhead visual update
    const stepDelayMs = Math.max(0, (eventTime - ctx.currentTime) * 1000);
    const stepUiId = window.setTimeout(() => {
      if (!this.isPlaying) return;
      this.currentStep = step;
      this.emit();
    }, stepDelayMs);
    this.uiTimers.push(stepUiId);

    if (this.uiTimers.length > 240) {
      this.uiTimers = this.uiTimers.slice(-160);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    for (const id of this.uiTimers) {
      window.clearTimeout(id);
    }
    this.uiTimers = [];
    this.activeNoteMap.clear();
    this.currentStep = -1;
    this.emit();
  }
}

export const auditionSynth = new AuditionSynthEngine();
