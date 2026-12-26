export type AppTab = 'theory' | 'foundations' | 'progression' | 'sequencer';

export type InstrumentViewMode = 'piano' | 'guitar' | 'split';

export type SynthVoiceMode = 'ep' | 'guitar';

export type VoicingStyle = 'basic' | 'neosoul' | 'rootless';

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'maj7'
  | 'maj9'
  | 'maj13'
  | '6/9'
  | 'm7'
  | 'm9'
  | 'm11'
  | '7'
  | '9'
  | '13'
  | '9sus4'
  | '7#9'
  | '7b9'
  | '7#5'
  | 'm7b5'
  | 'dim7';

export type IntervalRole = 'root' | 'third' | 'fifth' | 'seventh' | 'tension';

export interface VoicedNote {
  midi: number;
  pitchClass: number;
  noteName: string;
  octave: number;
  intervalLabel: string;
  role: IntervalRole;
}

export interface GuitarStringNote {
  /** 0 = 6th string (low E2), 5 = 1st string (high E4) */
  stringIndex: number;
  fret: number | null;
  midi: number | null;
  noteName: string | null;
  intervalLabel: string | null;
  role: IntervalRole | null;
  finger?: number;
}

export interface GuitarVoicing {
  id: string;
  label: string;
  rootString: 6 | 5 | 4;
  baseFret: number;
  strings: GuitarStringNote[];
  barre?: { fret: number; fromString: number; toString: number };
  tip: string;
}

export interface ChordQualityInfo {
  quality: ChordQuality;
  symbol: string;
  koreanName: string;
  category: 'major' | 'minor' | 'dominant' | 'altered' | 'diminished';
  formula: string;
  mood: string;
  usageTip: string;
  intervals: Array<{
    semitones: number;
    label: string;
    role: IntervalRole;
  }>;
  /** Interval offsets (semitones above root) for each piano voicing style */
  pianoVoicings: Record<VoicingStyle, Array<{ semitones: number; label: string; role: IntervalRole }>>;
}

export interface ChordSlot {
  id: string;
  root: number; // 0..11
  quality: ChordQuality;
  voicingStyle: VoicingStyle;
  beats: 2 | 4;
  roman?: string;
  note?: string;
}

export interface ProgressionPreset {
  id: string;
  title: string;
  subtitle: string;
  artistVibe: string;
  genre: 'Neo-Soul' | 'Lo-Fi' | 'Jazzhop' | 'R&B';
  keyRoot: number;
  keyMode: 'major' | 'minor';
  bpm: number;
  swing: number;
  recommendedBeatId: string;
  description: string;
  theoryTip: string;
  slots: Array<Omit<ChordSlot, 'id'>>;
}

export interface CadencePreset {
  id: string;
  title: string;
  romanPattern: string;
  tag: string;
  keyRoot: number;
  bpm: number;
  description: string;
  whyItWorks: string;
  slots: Array<Omit<ChordSlot, 'id'>>;
}

export type DrumTrackId = 'kick' | 'snare' | 'rim' | 'chh' | 'ohh' | 'shaker';

/** 0 = off, 1 = ghost, 2 = normal, 3 = accent */
export type StepVelocity = 0 | 1 | 2 | 3;

export type DrumPattern = Record<DrumTrackId, StepVelocity[]>;

export interface BeatPreset {
  id: string;
  name: string;
  koreanName: string;
  vibe: string;
  difficulty: '입문' | '중급' | '실전';
  bpm: number;
  swing: number;
  snareLaybackMs: number;
  hatDriftMs: number;
  recommendedProgressionId: string;
  summary: string;
  breakdown: {
    kick: string;
    snare: string;
    hatsAndFeel: string;
  };
  pattern: DrumPattern;
}

export interface EpFxSettings {
  tine: number; // 0..1 (Rhodes bell attack)
  tremoloDepth: number; // 0..1
  tremoloRate: number; // Hz 1..8
  wobble: number; // 0..1 (Lo-Fi tape pitch flutter)
  lpfCutoff: number; // Hz 900..8000
  reverb: number; // 0..1
  strumMs: number; // 0..45ms
}

export interface MixerSettings {
  epEnabled: boolean;
  epVolume: number; // 0..1
  drumsEnabled: boolean;
  drumsVolume: number; // 0..1
  vinylEnabled: boolean;
  vinylVolume: number; // 0..1
}

export interface GrooveSettings {
  bpm: number; // 58..120
  swing: number; // 0..65 (%)
  snareLaybackMs: number; // -15..35 ms
  hatDriftMs: number; // 0..20 ms
}

// --- Multi-Tool Studio & Preset SoundCheck Types ---

export type StudioToolId = 'home' | 'beatmaker' | 'soundcheck' | 'scalejam' | 'chorddrill';

export type AuditionCategory = 'piano' | 'ep' | 'pad' | 'guitar' | 'bass' | 'drum';

export type AuditionHand = 'lh' | 'rh' | 'drum';

export interface AuditionNoteEvent {
  /** Start step in 16th-note units (0..totalSteps-1) */
  step: number;
  /** Note length in 16th-note units */
  durationSteps: number;
  /** MIDI pitch (for drums: GM drum note e.g. 36=Kick, 38=Snare, 42=CHH) */
  midi: number;
  /** Hand/role coloring on keyboard and MIDI clip */
  hand: AuditionHand;
  /** 0.1..1.0 velocity */
  velocity?: number;
  /** Optional index linking this note to a step-by-step practice card */
  groupIndex?: number;
}

export interface AuditionStepGroup {
  label: string;
  sublabel: string;
  /** MIDI notes sounded when clicking this practice step */
  midis: Array<{ midi: number; hand: AuditionHand; velocity?: number }>;
  /** Start step in the timeline (for highlighting / seeking) */
  startStep: number;
}

export type AuditionPhraseMode = 'famous' | 'basic';

export interface AuditionPhrase {
  id: string;
  category: AuditionCategory;
  mode: AuditionPhraseMode;
  artist?: string;
  title: string;
  englishTag: string;
  difficulty: '초쉬움' | '쉬움' | '감성';
  whiteKeysOnly?: boolean;
  bpm: number;
  swing?: number; // 0..50 (%)
  totalSteps: 16 | 32 | 64;
  /** Default musical key label (e.g. "C Major / Am" or "GM Drum Map") */
  defaultKeyLabel: string;
  /** Short description of what it sounds like & how to audition presets with it */
  description: string;
  /** Practical keyboard playing guide */
  handGuide: {
    left?: string;
    right?: string;
    tip: string;
  };
  /** Acoustic qualities to listen for in the DAW preset */
  checkpoints: string[];
  /** Step-by-step practice cards (click to audition & freeze on keyboard) */
  steps: AuditionStepGroup[];
  /** Full timed MIDI events for loop playback & Ableton clip view */
  events: AuditionNoteEvent[];
}
