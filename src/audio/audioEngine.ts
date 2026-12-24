import { getGuitarVoicings, getPianoVoicing, getRecommendedGuitarVoicingIndex, midiToFrequency } from '../data/chords';
import {
  ChordSlot,
  DrumPattern,
  DrumTrackId,
  EpFxSettings,
  GrooveSettings,
  MixerSettings,
  StepVelocity,
  SynthVoiceMode,
} from '../types/music';

type TransportListener = (state: {
  isPlaying: boolean;
  drumStep: number;
  chordIndex: number;
}) => void;

class SoulcraftAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private vinylBuffer: AudioBuffer | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;

  // Buses & FX
  private masterGain: GainNode | null = null;
  private masterComp: DynamicsCompressorNode | null = null;
  private epBus: GainNode | null = null;
  private epLpf: BiquadFilterNode | null = null;
  private epTremoloGain: GainNode | null = null;
  private epTremoloLfo: OscillatorNode | null = null;
  private epTremoloDepthNode: GainNode | null = null;
  private epWobbleDelay: DelayNode | null = null;
  private epWobbleLfo: OscillatorNode | null = null;
  private epWobbleDepthNode: GainNode | null = null;
  private epReverbSend: GainNode | null = null;
  private drumsBus: GainNode | null = null;
  private drumsLpf: BiquadFilterNode | null = null;
  private vinylGain: GainNode | null = null;

  // Open hi-hat choke tracker (separate node so natural decay envelope is never cancelled)
  private activeOhhChoke: GainNode | null = null;

  // Transport state
  private isPlaying = false;
  private timerId: number | null = null;
  private nextStepTime = 0;
  private globalStep = 0;
  private uiTimers: number[] = [];

  // Preview sequence timers (for Theory A/B or Cadence demos)
  private previewTimers: number[] = [];

  // Live musical state synced from React
  private progression: ChordSlot[] = [];
  private drumPattern: DrumPattern = {
    kick: Array(16).fill(0),
    snare: Array(16).fill(0),
    rim: Array(16).fill(0),
    chh: Array(16).fill(0),
    ohh: Array(16).fill(0),
    shaker: Array(16).fill(0),
  };
  private trackMutes: Record<DrumTrackId, boolean> = {
    kick: false,
    snare: false,
    rim: false,
    chh: false,
    ohh: false,
    shaker: false,
  };
  private trackSolos: Record<DrumTrackId, boolean> = {
    kick: false,
    snare: false,
    rim: false,
    chh: false,
    ohh: false,
    shaker: false,
  };
  private groove: GrooveSettings = {
    bpm: 84,
    swing: 34,
    snareLaybackMs: 14,
    hatDriftMs: 8,
  };
  private epFx: EpFxSettings = {
    tine: 0.58,
    tremoloDepth: 0.28,
    tremoloRate: 3.4,
    wobble: 0.22,
    lpfCutoff: 3400,
    reverb: 0.34,
    strumMs: 22,
  };
  private mixer: MixerSettings = {
    epEnabled: true,
    epVolume: 0.85,
    drumsEnabled: true,
    drumsVolume: 0.85,
    vinylEnabled: true,
    vinylVolume: 0.28,
  };
  private synthVoice: SynthVoiceMode = 'ep';
  private listeners = new Set<TransportListener>();

  public subscribe(listener: TransportListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(drumStep: number, chordIndex: number): void {
    for (const listener of this.listeners) {
      listener({ isPlaying: this.isPlaying, drumStep, chordIndex });
    }
  }

  public async ensureContext(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.setupGraph(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  private setupGraph(ctx: AudioContext): void {
    // Master dynamics chain
    this.masterComp = ctx.createDynamicsCompressor();
    this.masterComp.threshold.value = -14;
    this.masterComp.knee.value = 18;
    this.masterComp.ratio.value = 4;
    this.masterComp.attack.value = 0.008;
    this.masterComp.release.value = 0.18;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.88;

    this.masterComp.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Warm Reverb Convolver
    const reverb = ctx.createConvolver();
    reverb.buffer = this.createReverbImpulse(ctx, 2.2, 2.6);

    const reverbLpf = ctx.createBiquadFilter();
    reverbLpf.type = 'lowpass';
    reverbLpf.frequency.value = 2800;

    reverb.connect(reverbLpf);
    reverbLpf.connect(this.masterComp);

    // EP Bus -> Soft Tape Saturation -> LPF -> Tape Wobble Delay -> Tremolo -> Master + Reverb
    this.epBus = ctx.createGain();
    this.epBus.gain.value = this.mixer.epEnabled ? this.mixer.epVolume : 0;

    const epSat = ctx.createWaveShaper();
    epSat.curve = this.createWarmCurve(1.6);
    epSat.oversample = '2x';

    this.epLpf = ctx.createBiquadFilter();
    this.epLpf.type = 'lowpass';
    this.epLpf.frequency.value = this.epFx.lpfCutoff;
    this.epLpf.Q.value = 0.7;

    // Subtle analog tape wow/flutter via modulated short delay
    this.epWobbleDelay = ctx.createDelay(0.05);
    this.epWobbleDelay.delayTime.value = 0.012;

    this.epWobbleLfo = ctx.createOscillator();
    this.epWobbleLfo.type = 'sine';
    this.epWobbleLfo.frequency.value = 1.45;

    this.epWobbleDepthNode = ctx.createGain();
    this.epWobbleDepthNode.gain.value = this.epFx.wobble * 0.0018;
    this.epWobbleLfo.connect(this.epWobbleDepthNode);
    this.epWobbleDepthNode.connect(this.epWobbleDelay.delayTime);
    this.epWobbleLfo.start();

    // Rhodes Suitcase Tremolo
    this.epTremoloGain = ctx.createGain();
    this.epTremoloGain.gain.value = 1.0 - this.epFx.tremoloDepth * 0.25;

    this.epTremoloLfo = ctx.createOscillator();
    this.epTremoloLfo.type = 'sine';
    this.epTremoloLfo.frequency.value = this.epFx.tremoloRate;

    this.epTremoloDepthNode = ctx.createGain();
    this.epTremoloDepthNode.gain.value = this.epFx.tremoloDepth * 0.24;
    this.epTremoloLfo.connect(this.epTremoloDepthNode);
    this.epTremoloDepthNode.connect(this.epTremoloGain.gain);
    this.epTremoloLfo.start();

    this.epReverbSend = ctx.createGain();
    this.epReverbSend.gain.value = this.epFx.reverb * 0.55;

    this.epBus.connect(epSat);
    epSat.connect(this.epLpf);
    this.epLpf.connect(this.epWobbleDelay);
    this.epWobbleDelay.connect(this.epTremoloGain);
    this.epTremoloGain.connect(this.masterComp);
    this.epTremoloGain.connect(this.epReverbSend);
    this.epReverbSend.connect(reverb);

    // Drums Bus -> Subtle Lo-Fi Warmth -> Master + small room send
    this.drumsBus = ctx.createGain();
    this.drumsBus.gain.value = this.mixer.drumsEnabled ? this.mixer.drumsVolume : 0;

    this.drumsLpf = ctx.createBiquadFilter();
    this.drumsLpf.type = 'lowpass';
    this.drumsLpf.frequency.value = Math.min(12000, this.epFx.lpfCutoff * 2.4 + 2200);
    this.drumsLpf.Q.value = 0.5;

    const drumSat = ctx.createWaveShaper();
    drumSat.curve = this.createWarmCurve(2.2);

    const drumRoomSend = ctx.createGain();
    drumRoomSend.gain.value = 0.1;

    this.drumsBus.connect(drumSat);
    drumSat.connect(this.drumsLpf);
    this.drumsLpf.connect(this.masterComp);
    this.drumsLpf.connect(drumRoomSend);
    drumRoomSend.connect(reverb);

    // Vinyl Crackle Bus
    this.vinylGain = ctx.createGain();
    this.vinylGain.gain.value = 0;
    this.vinylGain.connect(this.masterComp);

    // Shared Noise & Vinyl Buffers
    this.noiseBuffer = this.createNoiseBuffer(ctx, 2.0);
    this.vinylBuffer = this.createVinylBuffer(ctx, 7.0);
  }

  private createWarmCurve(drive: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return curve;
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
        // One-pole lowpass smoothing for warm studio plate feel
        prev = prev * 0.68 + white * 0.32;
        data[i] = prev * env * 0.5;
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

  private createVinylBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft warm pink noise floor
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        let sample = (b0 + b1 + b2) * 0.075;

        // Subtle sparse vinyl dust crackles
        const r = Math.random();
        if (r > 0.99972) {
          sample += (Math.random() * 0.48 + 0.15) * (Math.random() > 0.5 ? 1 : -1);
        } else if (r < 0.00018) {
          sample += (Math.random() * 0.16) * (Math.random() > 0.5 ? 1 : -1);
        }
        data[i] = sample;
      }
    }
    return buffer;
  }

  private updateVinylPlayback(): void {
    if (!this.ctx || !this.vinylGain || !this.vinylBuffer) return;
    const shouldPlayVinyl = this.isPlaying && this.mixer.vinylEnabled && this.mixer.vinylVolume > 0.01;

    if (shouldPlayVinyl) {
      if (!this.vinylSource) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.vinylBuffer;
        src.loop = true;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 320;
        src.connect(hp);
        hp.connect(this.vinylGain);
        src.start();
        this.vinylSource = src;
      }
      this.vinylGain.gain.setTargetAtTime(this.mixer.vinylVolume * 0.55, this.ctx.currentTime, 0.08);
    } else {
      this.vinylGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      if (this.vinylSource && !this.isPlaying) {
        const srcToStop = this.vinylSource;
        this.vinylSource = null;
        window.setTimeout(() => {
          try {
            srcToStop.stop();
          } catch {
            // already stopped
          }
        }, 180);
      }
    }
  }

  // --- Live Parameter Updaters ---

  public setProgression(slots: ChordSlot[]): void {
    this.progression = slots;
  }

  public setDrumPattern(pattern: DrumPattern): void {
    this.drumPattern = pattern;
  }

  public setTrackStates(
    mutes: Record<DrumTrackId, boolean>,
    solos: Record<DrumTrackId, boolean>
  ): void {
    this.trackMutes = mutes;
    this.trackSolos = solos;
  }

  public setGroove(groove: GrooveSettings): void {
    this.groove = groove;
  }

  public setSynthVoice(voice: SynthVoiceMode): void {
    this.synthVoice = voice;
  }

  public setEpFx(fx: EpFxSettings): void {
    this.epFx = fx;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.epLpf?.frequency.setTargetAtTime(fx.lpfCutoff, now, 0.04);
    this.drumsLpf?.frequency.setTargetAtTime(Math.min(12500, fx.lpfCutoff * 2.4 + 2200), now, 0.04);
    this.epReverbSend?.gain.setTargetAtTime(fx.reverb * 0.55, now, 0.04);
    this.epTremoloLfo?.frequency.setTargetAtTime(fx.tremoloRate, now, 0.04);
    this.epTremoloDepthNode?.gain.setTargetAtTime(fx.tremoloDepth * 0.24, now, 0.04);
    this.epTremoloGain?.gain.setTargetAtTime(1.0 - fx.tremoloDepth * 0.25, now, 0.04);
    this.epWobbleDepthNode?.gain.setTargetAtTime(fx.wobble * 0.0018, now, 0.04);
  }

  public setMixer(mixer: MixerSettings): void {
    this.mixer = mixer;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.epBus?.gain.setTargetAtTime(mixer.epEnabled ? mixer.epVolume : 0, now, 0.03);
    this.drumsBus?.gain.setTargetAtTime(mixer.drumsEnabled ? mixer.drumsVolume : 0, now, 0.03);
    this.updateVinylPlayback();
  }

  // --- Synthesizers ---

  private scheduleRhodesNote(
    ctx: AudioContext,
    midi: number,
    startTime: number,
    duration: number,
    velocity: number,
    polyScale: number
  ): void {
    if (!this.epBus) return;
    const freq = midiToFrequency(midi);
    const peakGain = Math.min(0.45, velocity * polyScale * 0.72);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, startTime);
    voiceGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.007);
    voiceGain.gain.exponentialRampToValueAtTime(peakGain * 0.42, startTime + Math.min(duration * 0.7, 0.9));
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.34);
    voiceGain.connect(this.epBus);

    // 1. Fundamental Rhodes tone (warm sine with micro human detune)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.detune.setValueAtTime((Math.random() - 0.5) * 3.5, startTime);

    const g1 = ctx.createGain();
    g1.gain.value = 0.72;
    osc1.connect(g1);
    g1.connect(voiceGain);

    // 2. Warm 2nd harmonic body (decays faster than fundamental)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.2 * (0.65 + velocity * 0.35), startTime);
    g2.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration, 0.75));
    osc2.connect(g2);
    g2.connect(voiceGain);

    // 3. Woody 3rd harmonic bark (Rhodes suitcase reed warmth)
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, startTime);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.085 * (0.4 + this.epFx.tine * 0.8), startTime);
    g3.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.24);
    osc3.connect(g3);
    g3.connect(voiceGain);

    // 4. Classic Rhodes Tine Bell Attack (5x harmonic transient ping)
    if (freq * 5 < 8500 && this.epFx.tine > 0.02) {
      const tineOsc = ctx.createOscillator();
      tineOsc.type = 'sine';
      tineOsc.frequency.setValueAtTime(freq * 5, startTime);
      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(0.11 * this.epFx.tine * velocity, startTime);
      tineGain.gain.exponentialRampToValueAtTime(0.0005, startTime + 0.07);
      tineOsc.connect(tineGain);
      tineGain.connect(voiceGain);
      tineOsc.start(startTime);
      tineOsc.stop(startTime + 0.09);
    }

    const stopAt = startTime + duration + 0.4;
    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  private scheduleGuitarNote(
    ctx: AudioContext,
    midi: number,
    startTime: number,
    duration: number,
    velocity: number,
    polyScale: number
  ): void {
    if (!this.epBus) return;
    const freq = midiToFrequency(midi);
    const peakGain = Math.min(0.42, velocity * polyScale * 0.68);

    // Warm hollow-body Neo-Soul neck pickup filter sweep
    const pluckFilter = ctx.createBiquadFilter();
    pluckFilter.type = 'lowpass';
    pluckFilter.Q.value = 1.3;
    pluckFilter.frequency.setValueAtTime(Math.min(5200, freq * 6.5), startTime);
    pluckFilter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.7), startTime + 0.22);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, startTime);
    voiceGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
    voiceGain.gain.exponentialRampToValueAtTime(peakGain * 0.34, startTime + Math.min(duration * 0.65, 0.75));
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.28);

    pluckFilter.connect(voiceGain);
    voiceGain.connect(this.epBus);

    const oscTri = ctx.createOscillator();
    oscTri.type = 'triangle';
    oscTri.frequency.setValueAtTime(freq, startTime);
    oscTri.detune.setValueAtTime((Math.random() - 0.5) * 4, startTime);

    const oscSaw = ctx.createOscillator();
    oscSaw.type = 'sawtooth';
    oscSaw.frequency.setValueAtTime(freq, startTime);
    oscSaw.detune.setValueAtTime((Math.random() - 0.5) * 4, startTime);

    const triGain = ctx.createGain();
    triGain.gain.value = 0.72;
    const sawGain = ctx.createGain();
    sawGain.gain.value = 0.24;

    oscTri.connect(triGain);
    oscSaw.connect(sawGain);
    triGain.connect(pluckFilter);
    sawGain.connect(pluckFilter);

    const stopAt = startTime + duration + 0.35;
    oscTri.start(startTime);
    oscSaw.start(startTime);
    oscTri.stop(stopAt);
    oscSaw.stop(stopAt);
  }

  public async playSingleNote(midi: number, voice?: SynthVoiceMode, duration = 1.1): Promise<void> {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime + 0.01;
    const mode = voice ?? this.synthVoice;
    if (mode === 'guitar') {
      this.scheduleGuitarNote(ctx, midi, now, duration, 0.82, 0.75);
    } else {
      this.scheduleRhodesNote(ctx, midi, now, duration, 0.85, 0.75);
    }
  }

  public async playChordNotes(
    midis: number[],
    options?: {
      voice?: SynthVoiceMode;
      duration?: number;
      strumMs?: number;
      startTime?: number;
      velocity?: number;
    }
  ): Promise<void> {
    if (!midis.length) return;
    const ctx = await this.ensureContext();
    const baseTime = options?.startTime ?? ctx.currentTime + 0.01;
    const voice = options?.voice ?? this.synthVoice;
    const duration = options?.duration ?? 1.8;
    const strumSec = (options?.strumMs ?? this.epFx.strumMs) / 1000;
    const baseVel = options?.velocity ?? 0.82;
    const polyScale = 1 / Math.sqrt(Math.max(1.5, midis.length));

    const sorted = [...midis].sort((a, b) => a - b);
    sorted.forEach((midi, idx) => {
      const jitter = (Math.random() - 0.5) * 0.004;
      const t = Math.max(ctx.currentTime + 0.002, baseTime + idx * strumSec + jitter);
      // Natural Neo-Soul touch: gentle root + slightly brighter top voicing notes
      const vel = Math.min(1, Math.max(0.45, baseVel + (idx === sorted.length - 1 ? 0.06 : 0) + (Math.random() - 0.5) * 0.08));
      if (voice === 'guitar') {
        this.scheduleGuitarNote(ctx, midi, t, duration, vel, polyScale);
      } else {
        this.scheduleRhodesNote(ctx, midi, t, duration, vel, polyScale);
      }
    });
  }

  // --- Drum Synthesizers ---

  private scheduleDrumHit(ctx: AudioContext, track: DrumTrackId, velocityLevel: StepVelocity, time: number): void {
    if (!this.drumsBus || velocityLevel === 0) return;
    const velMap: Record<StepVelocity, number> = { 0: 0, 1: 0.3, 2: 0.74, 3: 1.0 };
    const vel = velMap[velocityLevel];

    switch (track) {
      case 'kick':
        this.triggerKick(ctx, time, vel);
        break;
      case 'snare':
        this.triggerSnare(ctx, time, vel, velocityLevel === 1);
        break;
      case 'rim':
        this.triggerRim(ctx, time, vel);
        break;
      case 'chh':
        this.triggerChh(ctx, time, vel, velocityLevel === 1);
        break;
      case 'ohh':
        this.triggerOhh(ctx, time, vel);
        break;
      case 'shaker':
        this.triggerShaker(ctx, time, vel);
        break;
    }
  }

  private triggerKick(ctx: AudioContext, time: number, vel: number): void {
    if (!this.drumsBus) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.052);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.24);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.95 * vel, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.29);

    osc.connect(gain);
    gain.connect(this.drumsBus);
    osc.start(time);
    osc.stop(time + 0.32);

    // Dusty MPC attack thump
    if (this.noiseBuffer) {
      const click = ctx.createBufferSource();
      click.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 1.2;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.18 * vel, time);
      cg.gain.exponentialRampToValueAtTime(0.001, time + 0.018);
      click.connect(bp);
      bp.connect(cg);
      cg.connect(this.drumsBus);
      click.start(time);
      click.stop(time + 0.025);
    }
  }

  private triggerSnare(ctx: AudioContext, time: number, vel: number, isGhost: boolean): void {
    if (!this.drumsBus) return;

    // Shell body
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(isGhost ? 190 : 215, time);
    body.frequency.exponentialRampToValueAtTime(145, time + 0.05);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime((isGhost ? 0.2 : 0.42) * vel, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.055 : 0.11));

    body.connect(bodyGain);
    bodyGain.connect(this.drumsBus);
    body.start(time);
    body.stop(time + 0.13);

    // Crisp dry Neo-Soul snare wires
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = isGhost ? 1400 : 1050;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = isGhost ? 3400 : 6800;

      const ng = ctx.createGain();
      ng.gain.setValueAtTime((isGhost ? 0.34 : 0.62) * vel, time);
      ng.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.068 : 0.165));

      noise.connect(hp);
      hp.connect(lp);
      lp.connect(ng);
      ng.connect(this.drumsBus);
      noise.start(time);
      noise.stop(time + 0.2);
    }
  }

  private triggerRim(ctx: AudioContext, time: number, vel: number): void {
    if (!this.drumsBus) return;
    // Resonant wooden rim click
    const freqs = [430, 920, 1780];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, time);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, time + 0.025);

      const g = ctx.createGain();
      g.gain.setValueAtTime((idx === 1 ? 0.48 : 0.24) * vel, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.038);

      osc.connect(g);
      g.connect(this.drumsBus!);
      osc.start(time);
      osc.stop(time + 0.045);
    });

    if (this.noiseBuffer) {
      const snap = ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.45 * vel, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.028);
      snap.connect(bp);
      bp.connect(g);
      g.connect(this.drumsBus);
      snap.start(time);
      snap.stop(time + 0.035);
    }
  }

  private chokeActiveOhh(time: number): void {
    if (!this.activeOhhChoke) return;
    const choke = this.activeOhhChoke;
    this.activeOhhChoke = null;
    try {
      choke.gain.cancelScheduledValues(time);
      choke.gain.setValueAtTime(1, time);
      choke.gain.linearRampToValueAtTime(0.0001, time + 0.015);
    } catch {
      // ignore
    }
  }

  private triggerChh(ctx: AudioContext, time: number, vel: number, isGhost: boolean): void {
    if (!this.drumsBus || !this.noiseBuffer) return;

    // Choke open hi-hat cleanly without cancelling its natural decay envelope
    this.chokeActiveOhh(time);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6800;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 9600;
    bp.Q.value = 0.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28 * vel, time);
    g.gain.exponentialRampToValueAtTime(0.0008, time + (isGhost ? 0.03 : 0.052));

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(g);
    g.connect(this.drumsBus);
    const offset = Math.random() * Math.max(0, this.noiseBuffer.duration - 0.1);
    noise.start(time, offset, 0.07);
  }

  private triggerOhh(ctx: AudioContext, time: number, vel: number): void {
    if (!this.drumsBus || !this.noiseBuffer) return;

    // Choke any previously ringing open hi-hat cleanly
    this.chokeActiveOhh(time);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5600;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 11500;

    const envGain = ctx.createGain();
    envGain.gain.setValueAtTime(0.24 * vel, time);
    envGain.gain.exponentialRampToValueAtTime(0.0008, time + 0.27);

    const chokeGain = ctx.createGain();
    chokeGain.gain.setValueAtTime(1, time);

    noise.connect(hp);
    hp.connect(lp);
    lp.connect(envGain);
    envGain.connect(chokeGain);
    chokeGain.connect(this.drumsBus);
    const offset = Math.random() * Math.max(0, this.noiseBuffer.duration - 0.35);
    noise.start(time, offset, 0.32);

    this.activeOhhChoke = chokeGain;
  }

  private triggerShaker(ctx: AudioContext, time: number, vel: number): void {
    if (!this.drumsBus || !this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 5400;
    bp.Q.value = 1.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(0.16 * vel, time + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.072);

    noise.connect(bp);
    bp.connect(g);
    g.connect(this.drumsBus);
    noise.start(time);
    noise.stop(time + 0.085);
  }

  public async previewDrumTrack(track: DrumTrackId, velocity: StepVelocity = 2): Promise<void> {
    const ctx = await this.ensureContext();
    this.scheduleDrumHit(ctx, track, velocity, ctx.currentTime + 0.008);
  }

  // --- Transport Lookahead Scheduler ---

  public async start(): Promise<void> {
    this.stopPreviewSequence();
    const ctx = await this.ensureContext();
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.globalStep = 0;
    this.nextStepTime = ctx.currentTime + 0.05;
    this.updateVinylPlayback();

    const lookaheadMs = 25;
    const scheduleAheadSec = 0.12;

    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
        this.scheduleStep(this.ctx, this.globalStep, this.nextStepTime);
        const stepDuration = 60 / this.groove.bpm / 4;
        this.nextStepTime += stepDuration;
        this.globalStep++;
      }
    };

    tick();
    this.timerId = window.setInterval(tick, lookaheadMs);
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
    this.updateVinylPlayback();
    this.emit(-1, -1);
  }

  public async toggle(): Promise<void> {
    if (this.isPlaying) {
      this.stop();
    } else {
      await this.start();
    }
  }

  private getSlotAtStep(step: number): { slotIndex: number; isChordStart: boolean; durationSteps: number } {
    if (!this.progression.length) {
      return { slotIndex: -1, isChordStart: false, durationSteps: 16 };
    }
    const totalSteps = this.progression.reduce((sum, s) => sum + s.beats * 4, 0);
    const modStep = step % totalSteps;
    let cursor = 0;
    for (let i = 0; i < this.progression.length; i++) {
      const len = this.progression[i].beats * 4;
      if (modStep >= cursor && modStep < cursor + len) {
        return {
          slotIndex: i,
          isChordStart: modStep === cursor,
          durationSteps: len,
        };
      }
      cursor += len;
    }
    return { slotIndex: 0, isChordStart: false, durationSteps: 16 };
  }

  private scheduleStep(ctx: AudioContext, globalStep: number, baseTime: number): void {
    const stepDur = 60 / this.groove.bpm / 4;
    const drumStep = globalStep % 16;

    // Swing offset on odd 16th notes
    const isOffbeat16 = drumStep % 2 === 1;
    const swingOffset = isOffbeat16 ? (this.groove.swing / 100) * 0.46 * stepDur : 0;
    const swungTime = baseTime + swingOffset;

    // 1. Schedule Chord Progression (EP / Guitar)
    const { slotIndex, isChordStart, durationSteps } = this.getSlotAtStep(globalStep);
    if (isChordStart && slotIndex >= 0 && this.mixer.epEnabled) {
      const slot = this.progression[slotIndex];
      const chordDurSec = Math.max(0.45, durationSteps * stepDur * 0.94);

      let midis: number[];
      if (this.synthVoice === 'guitar') {
        const voicings = getGuitarVoicings(slot.root, slot.quality);
        const rec = voicings[getRecommendedGuitarVoicingIndex(voicings)];
        midis = rec.strings.map((s) => s.midi).filter((m): m is number => m !== null);
      } else {
        midis = getPianoVoicing(slot.root, slot.quality, slot.voicingStyle).map((n) => n.midi);
      }

      void this.playChordNotes(midis, {
        voice: this.synthVoice,
        duration: chordDurSec,
        startTime: baseTime,
        velocity: 0.84,
      });
    }

    // 2. Schedule Drums with Dilla Micro-timing
    if (this.mixer.drumsEnabled) {
      const anySolo = Object.values(this.trackSolos).some(Boolean);
      const tracks: DrumTrackId[] = ['kick', 'snare', 'rim', 'chh', 'ohh', 'shaker'];

      for (const track of tracks) {
        if (anySolo ? !this.trackSolos[track] : this.trackMutes[track]) continue;
        const vel = this.drumPattern[track]?.[drumStep] ?? 0;
        if (vel === 0) continue;

        let microOffset = 0;
        if (track === 'snare' || track === 'rim') {
          microOffset = this.groove.snareLaybackMs / 1000;
        } else if (track === 'chh' || track === 'ohh' || track === 'shaker') {
          // Subtle musical human drift (slightly pushed/pulled)
          const driftWave = Math.sin(drumStep * 1.7 + globalStep * 0.35);
          microOffset = driftWave * (this.groove.hatDriftMs / 1000);
        }

        const hitTime = Math.max(ctx.currentTime + 0.002, swungTime + microOffset);
        this.scheduleDrumHit(ctx, track, vel, hitTime);
      }
    }

    // 3. Schedule UI visual sync callback
    const delayMs = Math.max(0, (swungTime - ctx.currentTime) * 1000);
    const uiId = window.setTimeout(() => {
      if (!this.isPlaying) return;
      this.emit(drumStep, slotIndex);
    }, delayMs);
    this.uiTimers.push(uiId);
    if (this.uiTimers.length > 64) {
      this.uiTimers.shift();
    }
  }

  // --- Standalone Sequence Preview (for Theory A/B & Foundations Cadences) ---

  public stopPreviewSequence(): void {
    for (const id of this.previewTimers) {
      window.clearTimeout(id);
    }
    this.previewTimers = [];
  }

  public async playPreviewSequence(
    chords: Array<{ root: number; quality: ChordSlot['quality']; voicingStyle: ChordSlot['voicingStyle']; beats?: number }>,
    bpm: number,
    onChordStep: (index: number) => void,
    onComplete: () => void
  ): Promise<void> {
    if (this.isPlaying) {
      this.stop();
    }
    this.stopPreviewSequence();
    const ctx = await this.ensureContext();

    let offsetSec = 0.03;
    const beatSec = 60 / bpm;

    chords.forEach((ch, index) => {
      const durSec = (ch.beats ?? 4) * beatSec;
      const startTime = ctx.currentTime + offsetSec;

      let midis: number[];
      if (this.synthVoice === 'guitar') {
        const voicings = getGuitarVoicings(ch.root, ch.quality);
        const rec = voicings[getRecommendedGuitarVoicingIndex(voicings)];
        midis = rec.strings.map((s) => s.midi).filter((m): m is number => m !== null);
      } else {
        midis = getPianoVoicing(ch.root, ch.quality, ch.voicingStyle).map((n) => n.midi);
      }

      void this.playChordNotes(midis, {
        voice: this.synthVoice,
        duration: durSec * 0.93,
        startTime,
        velocity: 0.85,
      });

      const uiTimer = window.setTimeout(() => {
        onChordStep(index);
      }, Math.max(0, offsetSec * 1000));
      this.previewTimers.push(uiTimer);

      offsetSec += durSec;
    });

    const endTimer = window.setTimeout(() => {
      onComplete();
    }, offsetSec * 1000 + 120);
    this.previewTimers.push(endTimer);
  }
}

export const audioEngine = new SoulcraftAudioEngine();
