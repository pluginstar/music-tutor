import { ChordQuality } from '../types/music';
import { getNoteName, midiToNoteName } from './chords';

export type AllKeyProgressionId =
  | 'major_251'
  | 'minor_251'
  | 'turnaround_1625'
  | 'backdoor_251'
  | 'citypop_436251'
  | 'pop_1564';

export type ChordDrillVoicingStyle = 'basic' | 'shell' | 'smoothA' | 'smoothB';

export type AutoAdvancePattern = 'off' | 'fourths' | 'chromatic_down' | 'whole_down' | 'random';

export interface ProgressionTypeMeta {
  id: AllKeyProgressionId;
  label: string;
  shortLabel: string;
  romanSummary: string;
  genreTag: string;
  isMinorKey: boolean;
  description: string;
}

export const ALL_KEY_PROGRESSIONS: ProgressionTypeMeta[] = [
  {
    id: 'major_251',
    label: 'Major 2-5-1',
    shortLabel: 'Major 2-5-1',
    romanSummary: 'ii9 – V13 – Imaj9',
    genreTag: '재즈 · R&B 기본',
    isMinorKey: false,
    description: '모든 화성의 중심이 되는 메이저 2-5-1. ii→V에서 오른손 1음만 움직이는 스무스 보이스리딩이 핵심입니다.',
  },
  {
    id: 'minor_251',
    label: 'Minor 2-5-1',
    shortLabel: 'Minor 2-5-1',
    romanSummary: 'iiø7 – V7alt – im9',
    genreTag: '재즈 · 네오소울',
    isMinorKey: true,
    description: '하프 디미니시(m7b5)와 얼터드 도미넌트(7alt)의 긴장감이 어두운 마이너 I로 해결되는 필수 마이너 진행입니다.',
  },
  {
    id: 'turnaround_1625',
    label: '1-6-2-5 턴어라운드',
    shortLabel: '1-6-2-5',
    romanSummary: 'Imaj9 – VI7b9 – ii9 – V13',
    genreTag: '스탠다드 · R&B 루프',
    isMinorKey: false,
    description: '2-5-1 앞에 I→VI7(세컨더리 도미넌트)을 붙여 끊김 없이 순환시키는 재즈·네오소울 대표 루프입니다.',
  },
  {
    id: 'backdoor_251',
    label: '백도어 2-5-1',
    shortLabel: '백도어 (iv–bVII–I)',
    romanSummary: 'iv9 – bVII13 – Imaj9',
    genreTag: '네오소울 · 로우파이',
    isMinorKey: false,
    description: '메이저 키에 마이너 4도(iv)와 bVII13을 빌려와 아련하고 세련된 감성을 만드는 모달 인터체인지 치트키입니다.',
  },
  {
    id: 'citypop_436251',
    label: '4-3-6-2-5-1 시티팝',
    shortLabel: '4-3-6-2-5-1',
    romanSummary: 'IV – III7 – vi – ii – V – I',
    genreTag: 'K-Pop · 시티팝 · R&B',
    isMinorKey: false,
    description: '대중음악에서 가장 사랑받는 하행 순환 진행. IV 출발과 III7→vi 꺾임, 공통음(1음) 유지가 포인트입니다.',
  },
  {
    id: 'pop_1564',
    label: '1-5-6-4 팝 발라드',
    shortLabel: '1-5-6-4',
    romanSummary: 'I – V/7 – vi – IV',
    genreTag: '모던 팝 · 발라드',
    isMinorKey: false,
    description: '팝·발라드 국룰 4코드에 베이스 순차 하행(1→7→6→4) 슬래시 코드를 결합해 부드럽게 이어 치는 실전 진행입니다.',
  },
];

export interface CircleKeyInfo {
  pitchClass: number; // 0..11
  majorLabel: string;
  minorLabel: string;
  preferSharps: boolean;
  sharpsOrFlats: string;
}

/** Standard Jazz Circle of Fourths practice order starting from C */
export const CIRCLE_OF_FOURTHS_KEYS: CircleKeyInfo[] = [
  { pitchClass: 0, majorLabel: 'C', minorLabel: 'Cm', preferSharps: false, sharpsOrFlats: '0' },
  { pitchClass: 5, majorLabel: 'F', minorLabel: 'Fm', preferSharps: false, sharpsOrFlats: '1b' },
  { pitchClass: 10, majorLabel: 'Bb', minorLabel: 'Bbm', preferSharps: false, sharpsOrFlats: '2b' },
  { pitchClass: 3, majorLabel: 'Eb', minorLabel: 'Ebm', preferSharps: false, sharpsOrFlats: '3b' },
  { pitchClass: 8, majorLabel: 'Ab', minorLabel: 'Abm', preferSharps: false, sharpsOrFlats: '4b' },
  { pitchClass: 1, majorLabel: 'Db', minorLabel: 'C#m', preferSharps: false, sharpsOrFlats: '5b' },
  { pitchClass: 6, majorLabel: 'Gb', minorLabel: 'F#m', preferSharps: false, sharpsOrFlats: '6b' },
  { pitchClass: 11, majorLabel: 'B', minorLabel: 'Bm', preferSharps: true, sharpsOrFlats: '5#' },
  { pitchClass: 4, majorLabel: 'E', minorLabel: 'Em', preferSharps: true, sharpsOrFlats: '4#' },
  { pitchClass: 9, majorLabel: 'A', minorLabel: 'Am', preferSharps: true, sharpsOrFlats: '3#' },
  { pitchClass: 2, majorLabel: 'D', minorLabel: 'Dm', preferSharps: true, sharpsOrFlats: '2#' },
  { pitchClass: 7, majorLabel: 'G', minorLabel: 'Gm', preferSharps: true, sharpsOrFlats: '1#' },
];

export interface ChordDrillNote {
  midi: number;
  noteName: string;
  interval: string;
  hand: 'lh' | 'rh';
  isGuideTone: boolean;
}

export interface ChordDrillChordStep {
  index: number;
  roman: string;
  chordSymbol: string;
  rootPc: number;
  guitarQuality: ChordQuality;
  isMinorChord: boolean;
  isHalfDim?: boolean;
  beats: 2 | 4 | 8;
  roleTip: string;
  notes: ChordDrillNote[];
}

export interface VoiceLeadingLink {
  fromRoman: string;
  toRoman: string;
  commonMidis: number[];
  commonLabels: string[];
  moves: Array<{ fromMidi: number; toMidi: number; fromLabel: string; toLabel: string; diff: number }>;
  summary: string;
}

export interface ChordDrillProgressionData {
  progressionId: AllKeyProgressionId;
  keyRoot: number;
  keyLabel: string;
  isMinorKey: boolean;
  voicingStyle: ChordDrillVoicingStyle;
  preferSharps: boolean;
  chords: ChordDrillChordStep[];
  links: VoiceLeadingLink[];
}

export const VOICING_STYLE_META: Array<{
  id: ChordDrillVoicingStyle;
  label: string;
  shortDesc: string;
}> = [
  {
    id: 'smoothA',
    label: 'Smooth A (세션 스무스)',
    shortDesc: '공통음을 최대한 고정해 손 이동을 최소화하는 실전 보이스리딩',
  },
  {
    id: 'smoothB',
    label: 'Smooth B (전위/오픈)',
    shortDesc: '7음을 아래로 배치해 중저음이 포근한 재즈·R&B 보이싱',
  },
  {
    id: 'shell',
    label: 'Shell (가벼운 3음)',
    shortDesc: '손가락 부담이 적은 왼손 루트 + 오른손 핵심 3음 보이싱',
  },
  {
    id: 'basic',
    label: 'Basic (기본 7th)',
    shortDesc: '루트부터 차례로 쌓아 코드 구성음을 명확히 익히는 기본형',
  },
];

interface RhOffsetSpec {
  semi: number;
  interval: string;
  isGuide: boolean;
}

interface ChordRecipe {
  roman: string;
  rootOffset: number; // semitones above keyRoot
  bassOffset?: number; // optional slash bass offset above keyRoot
  symbolSuffix: (isBasic: boolean) => string;
  guitarQuality: ChordQuality;
  isMinorChord: boolean;
  isHalfDim?: boolean;
  beats: 2 | 4 | 8;
  roleTip: string;
  rhByStyle: Record<ChordDrillVoicingStyle, RhOffsetSpec[]>;
}

function getPreferSharps(keyRoot: number, isMinorKey: boolean): boolean {
  if (!isMinorKey) {
    return [2, 4, 7, 9, 11].includes(keyRoot);
  }
  return [1, 4, 6, 11].includes(keyRoot);
}

function anchorBassMidi(pc: number): number {
  let midi = 36 + pc;
  if (midi < 40) midi += 12; // keep comfortably in E2..Eb3
  return midi;
}

function centerRhCluster(midis: number[], targetCenter = 67): number {
  const avg = midis.reduce((a, b) => a + b, 0) / midis.length;
  if (avg > targetCenter + 6) return -12;
  if (avg < targetCenter - 6) return 12;
  return 0;
}

function analyzeVoiceLeading(
  from: ChordDrillChordStep,
  to: ChordDrillChordStep,
  preferSharps: boolean
): VoiceLeadingLink {
  const fromRh = from.notes.filter((n) => n.hand === 'rh').map((n) => n.midi).sort((a, b) => a - b);
  const toRh = to.notes.filter((n) => n.hand === 'rh').map((n) => n.midi).sort((a, b) => a - b);

  const toSet = new Set(toRh);
  const commonMidis = fromRh.filter((m) => toSet.has(m));
  const commonSet = new Set(commonMidis);

  const unmatchedFrom = fromRh.filter((m) => !commonSet.has(m));
  const unmatchedTo = toRh.filter((m) => !commonSet.has(m));

  // Find minimum-total-distance pairing (exact for <=5 moving voices)
  const moves: VoiceLeadingLink['moves'] = [];
  const n = Math.min(unmatchedFrom.length, unmatchedTo.length);
  if (n > 0) {
    let bestPerm: number[] | null = null;
    let bestCost = Infinity;
    const indices = unmatchedTo.map((_, i) => i);

    const search = (depth: number, chosen: number[], usedMask: number, cost: number) => {
      if (cost >= bestCost) return;
      if (depth === n) {
        bestCost = cost;
        bestPerm = [...chosen];
        return;
      }
      for (let i = 0; i < indices.length; i++) {
        if (usedMask & (1 << i)) continue;
        const d = Math.abs(unmatchedTo[i] - unmatchedFrom[depth]);
        chosen.push(i);
        search(depth + 1, chosen, usedMask | (1 << i), cost + d);
        chosen.pop();
      }
    };

    search(0, [], 0, 0);
    const matched = bestPerm ?? indices.slice(0, n);
    for (let i = 0; i < n; i++) {
      const fm = unmatchedFrom[i];
      const tm = unmatchedTo[matched[i]];
      moves.push({
        fromMidi: fm,
        toMidi: tm,
        fromLabel: midiToNoteName(fm, preferSharps),
        toLabel: midiToNoteName(tm, preferSharps),
        diff: tm - fm,
      });
    }
  }

  const commonLabels = commonMidis.map((m) => midiToNoteName(m, preferSharps));
  const summary =
    moves.length === 1
      ? `오른손 ${commonLabels.length}개 음 고정! ${moves[0].fromLabel} → ${moves[0].toLabel} 딱 1음만 이동`
      : commonLabels.length > 0
        ? `공통음 ${commonLabels.join('·')} 유지 + ${moves.map((m) => `${m.fromLabel}→${m.toLabel}`).join(', ')}`
        : moves.map((m) => `${m.fromLabel}→${m.toLabel}`).join(', ');

  return {
    fromRoman: from.roman,
    toRoman: to.roman,
    commonMidis,
    commonLabels,
    moves,
    summary,
  };
}

// --- Shared Musical Chord Recipes (all RH semitones expressed relative to key tonicRef!) ---

const II_MAJOR: ChordRecipe = {
  roman: 'ii9',
  rootOffset: 2,
  symbolSuffix: (b) => (b ? 'm7' : 'm9'),
  guitarQuality: 'm9',
  isMinorChord: true,
  beats: 4,
  roleTip: '부드럽게 긴장을 여는 서브도미넌트 마이너',
  rhByStyle: {
    smoothA: [
      { semi: 5, interval: 'b3', isGuide: true },
      { semi: 9, interval: '5', isGuide: false },
      { semi: 12, interval: 'b7', isGuide: true },
      { semi: 16, interval: '9', isGuide: false },
    ],
    smoothB: [
      { semi: 0, interval: 'b7', isGuide: true },
      { semi: 4, interval: '9', isGuide: false },
      { semi: 5, interval: 'b3', isGuide: true },
      { semi: 9, interval: '5', isGuide: false },
    ],
    shell: [
      { semi: 5, interval: 'b3', isGuide: true },
      { semi: 12, interval: 'b7', isGuide: true },
      { semi: 16, interval: '9', isGuide: false },
    ],
    basic: [
      { semi: 2, interval: '1', isGuide: false },
      { semi: 5, interval: 'b3', isGuide: true },
      { semi: 9, interval: '5', isGuide: false },
      { semi: 12, interval: 'b7', isGuide: true },
    ],
  },
};

const V_MAJOR: ChordRecipe = {
  roman: 'V13',
  rootOffset: 7,
  symbolSuffix: (b) => (b ? '7' : '13'),
  guitarQuality: '13',
  isMinorChord: false,
  beats: 4,
  roleTip: '3음과 b7음이 토닉(I)으로 강하게 이끄는 도미넌트',
  rhByStyle: {
    smoothA: [
      { semi: 5, interval: 'b7', isGuide: true },
      { semi: 9, interval: '9', isGuide: false },
      { semi: 11, interval: '3', isGuide: true },
      { semi: 16, interval: '13', isGuide: false },
    ],
    smoothB: [
      { semi: -1, interval: '3', isGuide: true },
      { semi: 4, interval: '13', isGuide: false },
      { semi: 5, interval: 'b7', isGuide: true },
      { semi: 9, interval: '9', isGuide: false },
    ],
    shell: [
      { semi: 5, interval: 'b7', isGuide: true },
      { semi: 11, interval: '3', isGuide: true },
      { semi: 16, interval: '13', isGuide: false },
    ],
    basic: [
      { semi: 7, interval: '1', isGuide: false },
      { semi: 11, interval: '3', isGuide: true },
      { semi: 14, interval: '5', isGuide: false },
      { semi: 17, interval: 'b7', isGuide: true },
    ],
  },
};

const I_MAJOR: ChordRecipe = {
  roman: 'Imaj9',
  rootOffset: 0,
  symbolSuffix: (b) => (b ? 'maj7' : 'maj9'),
  guitarQuality: 'maj9',
  isMinorChord: false,
  beats: 8,
  roleTip: '따뜻한 7·9음으로 포근하게 안착하는 토닉 해결',
  rhByStyle: {
    smoothA: [
      { semi: 4, interval: '3', isGuide: true },
      { semi: 7, interval: '5', isGuide: false },
      { semi: 11, interval: '7', isGuide: true },
      { semi: 14, interval: '9', isGuide: false },
    ],
    smoothB: [
      { semi: -1, interval: '7', isGuide: true },
      { semi: 2, interval: '9', isGuide: false },
      { semi: 4, interval: '3', isGuide: true },
      { semi: 7, interval: '5', isGuide: false },
    ],
    shell: [
      { semi: 4, interval: '3', isGuide: true },
      { semi: 11, interval: '7', isGuide: true },
      { semi: 14, interval: '9', isGuide: false },
    ],
    basic: [
      { semi: 0, interval: '1', isGuide: false },
      { semi: 4, interval: '3', isGuide: true },
      { semi: 7, interval: '5', isGuide: false },
      { semi: 11, interval: '7', isGuide: true },
    ],
  },
};

const RECIPES_BY_PROGRESSION: Record<AllKeyProgressionId, ChordRecipe[]> = {
  major_251: [II_MAJOR, V_MAJOR, I_MAJOR],

  minor_251: [
    {
      roman: 'iiø7',
      rootOffset: 2,
      symbolSuffix: () => 'm7b5',
      guitarQuality: 'm7b5',
      isMinorChord: true,
      isHalfDim: true,
      beats: 4,
      roleTip: 'b5음이 애절한 긴장을 여는 하프 디미니시',
      rhByStyle: {
        smoothA: [
          { semi: 5, interval: 'b3', isGuide: true },
          { semi: 8, interval: 'b5', isGuide: false },
          { semi: 12, interval: 'b7', isGuide: true },
          { semi: 14, interval: '1', isGuide: false },
        ],
        smoothB: [
          { semi: 0, interval: 'b7', isGuide: true },
          { semi: 2, interval: '1', isGuide: false },
          { semi: 5, interval: 'b3', isGuide: true },
          { semi: 8, interval: 'b5', isGuide: false },
        ],
        shell: [
          { semi: 5, interval: 'b3', isGuide: true },
          { semi: 8, interval: 'b5', isGuide: false },
          { semi: 12, interval: 'b7', isGuide: true },
        ],
        basic: [
          { semi: 2, interval: '1', isGuide: false },
          { semi: 5, interval: 'b3', isGuide: true },
          { semi: 8, interval: 'b5', isGuide: false },
          { semi: 12, interval: 'b7', isGuide: true },
        ],
      },
    },
    {
      roman: 'V7alt',
      rootOffset: 7,
      symbolSuffix: (b) => (b ? '7b9' : '7alt'),
      guitarQuality: '7b9',
      isMinorChord: false,
      beats: 4,
      roleTip: 'b9·b13 텐션이 어두운 마이너 해결력을 극대화',
      rhByStyle: {
        smoothA: [
          { semi: 5, interval: 'b7', isGuide: true },
          { semi: 8, interval: 'b9', isGuide: false },
          { semi: 11, interval: '3', isGuide: true },
          { semi: 15, interval: 'b13', isGuide: false },
        ],
        smoothB: [
          { semi: -1, interval: '3', isGuide: true },
          { semi: 3, interval: 'b13', isGuide: false },
          { semi: 5, interval: 'b7', isGuide: true },
          { semi: 8, interval: 'b9', isGuide: false },
        ],
        shell: [
          { semi: 5, interval: 'b7', isGuide: true },
          { semi: 8, interval: 'b9', isGuide: false },
          { semi: 11, interval: '3', isGuide: true },
        ],
        basic: [
          { semi: 7, interval: '1', isGuide: false },
          { semi: 11, interval: '3', isGuide: true },
          { semi: 14, interval: '5', isGuide: false },
          { semi: 17, interval: 'b7', isGuide: true },
          { semi: 20, interval: 'b9', isGuide: false },
        ],
      },
    },
    {
      roman: 'im9',
      rootOffset: 0,
      symbolSuffix: (b) => (b ? 'm7' : 'm9'),
      guitarQuality: 'm9',
      isMinorChord: true,
      beats: 8,
      roleTip: '어둡지만 세련된 m9 마이너 토닉 해결',
      rhByStyle: {
        smoothA: [
          { semi: 3, interval: 'b3', isGuide: true },
          { semi: 7, interval: '5', isGuide: false },
          { semi: 10, interval: 'b7', isGuide: true },
          { semi: 14, interval: '9', isGuide: false },
        ],
        smoothB: [
          { semi: -2, interval: 'b7', isGuide: true },
          { semi: 2, interval: '9', isGuide: false },
          { semi: 3, interval: 'b3', isGuide: true },
          { semi: 7, interval: '5', isGuide: false },
        ],
        shell: [
          { semi: 3, interval: 'b3', isGuide: true },
          { semi: 10, interval: 'b7', isGuide: true },
          { semi: 14, interval: '9', isGuide: false },
        ],
        basic: [
          { semi: 0, interval: '1', isGuide: false },
          { semi: 3, interval: 'b3', isGuide: true },
          { semi: 7, interval: '5', isGuide: false },
          { semi: 10, interval: 'b7', isGuide: true },
        ],
      },
    },
  ],

  // 1 - 6 - 2 - 5 Turnaround (4 + 4 + 4 + 4 beats)
  turnaround_1625: [
    { ...I_MAJOR, beats: 4, roleTip: '안정적인 토닉(I)에서 순환 루프를 시작' },
    {
      roman: 'VI7b9',
      rootOffset: 9,
      symbolSuffix: (b) => (b ? '7' : '7b9'),
      guitarQuality: '7b9',
      isMinorChord: false,
      beats: 4,
      roleTip: 'ii 코드로 강하게 당겨주는 세컨더리 도미넌트 (V7/ii)',
      rhByStyle: {
        smoothA: [
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 10, interval: 'b9', isGuide: false },
          { semi: 13, interval: '3', isGuide: true },
        ],
        smoothB: [
          { semi: 1, interval: '3', isGuide: true },
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 10, interval: 'b9', isGuide: false },
        ],
        shell: [
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 10, interval: 'b9', isGuide: false },
          { semi: 13, interval: '3', isGuide: true },
        ],
        basic: [
          { semi: 1, interval: '3', isGuide: true },
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 9, interval: '1', isGuide: false },
        ],
      },
    },
    II_MAJOR,
    V_MAJOR,
  ],

  // Backdoor 2-5-1: iv9 -> bVII13 -> Imaj9 (4 + 4 + 8 beats)
  backdoor_251: [
    {
      roman: 'iv9',
      rootOffset: 5,
      symbolSuffix: (b) => (b ? 'm7' : 'm9'),
      guitarQuality: 'm9',
      isMinorChord: true,
      beats: 4,
      roleTip: '동주단조에서 빌려온 마이너 4도 (아련함의 시작)',
      rhByStyle: {
        smoothA: [
          { semi: 3, interval: 'b7', isGuide: true },
          { semi: 7, interval: '9', isGuide: false },
          { semi: 8, interval: 'b3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
        ],
        smoothB: [
          { semi: 0, interval: '5', isGuide: false },
          { semi: 3, interval: 'b7', isGuide: true },
          { semi: 7, interval: '9', isGuide: false },
          { semi: 8, interval: 'b3', isGuide: true },
        ],
        shell: [
          { semi: 3, interval: 'b7', isGuide: true },
          { semi: 8, interval: 'b3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
        ],
        basic: [
          { semi: 5, interval: '1', isGuide: false },
          { semi: 8, interval: 'b3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
          { semi: 15, interval: 'b7', isGuide: true },
        ],
      },
    },
    {
      roman: 'bVII13',
      rootOffset: 10,
      symbolSuffix: (b) => (b ? '7' : '13'),
      guitarQuality: '13',
      isMinorChord: false,
      beats: 4,
      roleTip: '온음 아래 도미넌트 — iv9에서 딱 1음만 내려 부드럽게 연결!',
      rhByStyle: {
        smoothA: [
          { semi: 2, interval: '3', isGuide: true },
          { semi: 7, interval: '13', isGuide: false },
          { semi: 8, interval: 'b7', isGuide: true },
          { semi: 12, interval: '9', isGuide: false },
        ],
        smoothB: [
          { semi: 0, interval: '9', isGuide: false },
          { semi: 2, interval: '3', isGuide: true },
          { semi: 7, interval: '13', isGuide: false },
          { semi: 8, interval: 'b7', isGuide: true },
        ],
        shell: [
          { semi: 2, interval: '3', isGuide: true },
          { semi: 7, interval: '13', isGuide: false },
          { semi: 8, interval: 'b7', isGuide: true },
        ],
        basic: [
          { semi: 10, interval: '1', isGuide: false },
          { semi: 14, interval: '3', isGuide: true },
          { semi: 17, interval: '5', isGuide: false },
          { semi: 20, interval: 'b7', isGuide: true },
        ],
      },
    },
    {
      ...I_MAJOR,
      beats: 8,
      roleTip: 'bVII13에서 온음 위로 스르륵 미끄러져 안착하는 네오소울 토닉',
      rhByStyle: {
        smoothA: [
          { semi: 2, interval: '9', isGuide: false },
          { semi: 4, interval: '3', isGuide: true },
          { semi: 7, interval: '5', isGuide: false },
          { semi: 11, interval: '7', isGuide: true },
        ],
        smoothB: I_MAJOR.rhByStyle.smoothB,
        shell: [
          { semi: 2, interval: '9', isGuide: false },
          { semi: 4, interval: '3', isGuide: true },
          { semi: 11, interval: '7', isGuide: true },
        ],
        basic: I_MAJOR.rhByStyle.basic,
      },
    },
  ],

  // 4 - 3 - 6 - 2 - 5 - 1 City Pop / K-Pop / R&B (2 + 2 + 4 + 2 + 2 + 4 = 16 beats)
  citypop_436251: [
    {
      roman: 'IVmaj9',
      rootOffset: 5,
      symbolSuffix: (b) => (b ? 'maj7' : 'maj9'),
      guitarQuality: 'maj9',
      isMinorChord: false,
      beats: 2,
      roleTip: '화사하게 문을 여는 시티팝·K-Pop IV 출발',
      rhByStyle: {
        smoothA: [
          { semi: 4, interval: '7', isGuide: true },
          { semi: 7, interval: '9', isGuide: false },
          { semi: 9, interval: '3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
        ],
        smoothB: [
          { semi: 0, interval: '5', isGuide: false },
          { semi: 4, interval: '7', isGuide: true },
          { semi: 7, interval: '9', isGuide: false },
          { semi: 9, interval: '3', isGuide: true },
        ],
        shell: [
          { semi: 4, interval: '7', isGuide: true },
          { semi: 9, interval: '3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
        ],
        basic: [
          { semi: 5, interval: '1', isGuide: false },
          { semi: 9, interval: '3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
          { semi: 16, interval: '7', isGuide: true },
        ],
      },
    },
    {
      roman: 'III7#5',
      rootOffset: 4,
      symbolSuffix: (b) => (b ? '7' : '7#5'),
      guitarQuality: '7#5',
      isMinorChord: false,
      beats: 2,
      roleTip: 'vi 마이너로 애절하게 꺾어주는 세컨더리 도미넌트',
      rhByStyle: {
        smoothA: [
          { semi: 2, interval: 'b7', isGuide: true },
          { semi: 5, interval: 'b9', isGuide: false },
          { semi: 8, interval: '3', isGuide: true },
          { semi: 12, interval: '#5', isGuide: false },
        ],
        smoothB: [
          { semi: 0, interval: '#5', isGuide: false },
          { semi: 2, interval: 'b7', isGuide: true },
          { semi: 5, interval: 'b9', isGuide: false },
          { semi: 8, interval: '3', isGuide: true },
        ],
        shell: [
          { semi: 2, interval: 'b7', isGuide: true },
          { semi: 8, interval: '3', isGuide: true },
          { semi: 12, interval: '#5', isGuide: false },
        ],
        basic: [
          { semi: 4, interval: '1', isGuide: false },
          { semi: 8, interval: '3', isGuide: true },
          { semi: 12, interval: '#5', isGuide: false },
          { semi: 14, interval: 'b7', isGuide: true },
        ],
      },
    },
    {
      roman: 'vi9',
      rootOffset: 9,
      symbolSuffix: (b) => (b ? 'm7' : 'm9'),
      guitarQuality: 'm9',
      isMinorChord: true,
      beats: 4,
      roleTip: 'III7의 긴장을 받아주는 감성 중심 vi 마이너',
      rhByStyle: {
        smoothA: [
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 11, interval: '9', isGuide: false },
          { semi: 12, interval: 'b3', isGuide: true },
        ],
        smoothB: [
          { semi: 0, interval: 'b3', isGuide: true },
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 11, interval: '9', isGuide: false },
        ],
        shell: [
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 11, interval: '9', isGuide: false },
          { semi: 12, interval: 'b3', isGuide: true },
        ],
        basic: [
          { semi: 0, interval: 'b3', isGuide: true },
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 9, interval: '1', isGuide: false },
        ],
      },
    },
    { ...II_MAJOR, beats: 2, roleTip: '2-5-1 해결 구간으로 자연스럽게 진입' },
    { ...V_MAJOR, beats: 2, roleTip: 'ii9에서 오른손 1음만 내려 I로 직행' },
    { ...I_MAJOR, beats: 4, roleTip: '시원하고 따뜻하게 마무리되는 토닉' },
  ],

  // 1 - 5/7 - 6 - 4 Modern Pop / Ballad (4 + 4 + 4 + 4 beats)
  pop_1564: [
    { ...I_MAJOR, beats: 4, roleTip: '밝고 안정적인 팝 발라드 시작 토닉' },
    {
      roman: 'V/7',
      rootOffset: 7,
      bassOffset: 11, // 1st inversion slash chord! e.g. G/B in C
      symbolSuffix: () => '',
      guitarQuality: 'maj',
      isMinorChord: false,
      beats: 4,
      roleTip: '베이스가 반음 내려가며(1→7→6) 매끄럽게 이어주는 슬래시 코드',
      rhByStyle: {
        smoothA: [
          { semi: 2, interval: '5', isGuide: false },
          { semi: 7, interval: '1', isGuide: true },
          { semi: 11, interval: '3', isGuide: true },
          { semi: 14, interval: '5', isGuide: false },
        ],
        smoothB: [
          { semi: -1, interval: '3', isGuide: true },
          { semi: 2, interval: '5', isGuide: false },
          { semi: 7, interval: '1', isGuide: true },
          { semi: 9, interval: '9', isGuide: false },
        ],
        shell: [
          { semi: 2, interval: '5', isGuide: false },
          { semi: 7, interval: '1', isGuide: true },
          { semi: 11, interval: '3', isGuide: true },
        ],
        basic: [
          { semi: 7, interval: '1', isGuide: false },
          { semi: 11, interval: '3', isGuide: true },
          { semi: 14, interval: '5', isGuide: false },
        ],
      },
    },
    {
      roman: 'vi9',
      rootOffset: 9,
      symbolSuffix: (b) => (b ? 'm7' : 'm9'),
      guitarQuality: 'm9',
      isMinorChord: true,
      beats: 4,
      roleTip: 'V/7에서 베이스가 한 칸 더 내려와 감성을 깊게 만드는 vi',
      rhByStyle: {
        smoothA: [
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 11, interval: '9', isGuide: false },
          { semi: 12, interval: 'b3', isGuide: true },
        ],
        smoothB: [
          { semi: 0, interval: 'b3', isGuide: true },
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 11, interval: '9', isGuide: false },
        ],
        shell: [
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 12, interval: 'b3', isGuide: true },
        ],
        basic: [
          { semi: 0, interval: 'b3', isGuide: true },
          { semi: 4, interval: '5', isGuide: false },
          { semi: 7, interval: 'b7', isGuide: true },
          { semi: 9, interval: '1', isGuide: false },
        ],
      },
    },
    {
      roman: 'IVmaj9',
      rootOffset: 5,
      symbolSuffix: (b) => (b ? 'maj7' : 'maj9'),
      guitarQuality: 'maj9',
      isMinorChord: false,
      beats: 4,
      roleTip: 'vi9에서 딱 1음만 내려 따뜻하게 여운을 남기는 IV',
      rhByStyle: {
        smoothA: [
          { semi: 4, interval: '7', isGuide: true },
          { semi: 7, interval: '9', isGuide: false },
          { semi: 9, interval: '3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
        ],
        smoothB: [
          { semi: 0, interval: '5', isGuide: false },
          { semi: 4, interval: '7', isGuide: true },
          { semi: 7, interval: '9', isGuide: false },
          { semi: 9, interval: '3', isGuide: true },
        ],
        shell: [
          { semi: 4, interval: '7', isGuide: true },
          { semi: 9, interval: '3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
        ],
        basic: [
          { semi: 5, interval: '1', isGuide: false },
          { semi: 9, interval: '3', isGuide: true },
          { semi: 12, interval: '5', isGuide: false },
          { semi: 16, interval: '7', isGuide: true },
        ],
      },
    },
  ],
};

export function buildAllKeyProgression(
  progressionId: AllKeyProgressionId,
  keyRoot: number,
  voicingStyle: ChordDrillVoicingStyle
): ChordDrillProgressionData {
  const meta =
    ALL_KEY_PROGRESSIONS.find((p) => p.id === progressionId) ?? ALL_KEY_PROGRESSIONS[0];
  const preferSharps = getPreferSharps(keyRoot, meta.isMinorKey);
  const keyName = getNoteName(keyRoot, preferSharps);
  const recipes = RECIPES_BY_PROGRESSION[progressionId];
  const isBasic = voicingStyle === 'basic';

  const tonicRef = keyRoot <= 5 ? 60 + keyRoot : 48 + keyRoot;

  // Compute one shared octave shift across all chords in the progression to keep RH centered & voice-leading intact
  const firstMidis = recipes[0].rhByStyle[voicingStyle].map((o) => tonicRef + o.semi);
  const sharedShift = centerRhCluster(firstMidis, 67);

  const chords: ChordDrillChordStep[] = recipes.map((rec, idx) => {
    const rootPc = (keyRoot + rec.rootOffset) % 12;
    const bassPc =
      rec.bassOffset !== undefined ? (keyRoot + rec.bassOffset) % 12 : rootPc;
    const rootName = getNoteName(rootPc, preferSharps);
    const bassName = getNoteName(bassPc, preferSharps);
    const suffix = rec.symbolSuffix(isBasic);
    const chordSymbol =
      rec.bassOffset !== undefined ? `${rootName}${suffix}/${bassName}` : `${rootName}${suffix}`;

    const bassMidi = anchorBassMidi(bassPc);
    const rhNotes: ChordDrillNote[] = rec.rhByStyle[voicingStyle].map((o) => {
      const midi = tonicRef + o.semi + sharedShift;
      return {
        midi,
        noteName: midiToNoteName(midi, preferSharps),
        interval: o.interval,
        hand: 'rh',
        isGuideTone: o.isGuide,
      };
    });

    return {
      index: idx,
      roman: rec.roman,
      chordSymbol,
      rootPc,
      guitarQuality: rec.guitarQuality,
      isMinorChord: rec.isMinorChord,
      isHalfDim: rec.isHalfDim,
      beats: rec.beats,
      roleTip: rec.roleTip,
      notes: [
        {
          midi: bassMidi,
          noteName: midiToNoteName(bassMidi, preferSharps),
          interval: rec.bassOffset !== undefined ? 'Bass' : 'R',
          hand: 'lh',
          isGuideTone: false,
        },
        ...rhNotes,
      ],
    };
  });

  const links: VoiceLeadingLink[] = [];
  for (let i = 0; i < chords.length - 1; i++) {
    links.push(analyzeVoiceLeading(chords[i], chords[i + 1], preferSharps));
  }

  return {
    progressionId,
    keyRoot,
    keyLabel: meta.isMinorKey ? `${keyName} Minor` : `${keyName} Major`,
    isMinorKey: meta.isMinorKey,
    voicingStyle,
    preferSharps,
    chords,
    links,
  };
}

export function getNextKeyRoot(currentKeyRoot: number, pattern: AutoAdvancePattern): number {
  switch (pattern) {
    case 'fourths':
      return (currentKeyRoot + 5) % 12;
    case 'chromatic_down':
      return (currentKeyRoot + 11) % 12;
    case 'whole_down':
      return (currentKeyRoot + 10) % 12;
    case 'random': {
      const candidates = Array.from({ length: 12 }, (_, i) => i).filter(
        (k) => k !== currentKeyRoot
      );
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
    case 'off':
    default:
      return currentKeyRoot;
  }
}
