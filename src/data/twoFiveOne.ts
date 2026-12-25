import { getNoteName, midiToNoteName } from './chords';

export type TwoFiveMode = 'major' | 'minor';

export type TwoFiveVoicingStyle = 'basic' | 'shell' | 'smoothA' | 'smoothB';

export type AutoAdvancePattern = 'off' | 'fourths' | 'chromatic_down' | 'whole_down' | 'random';

export interface CircleKeyInfo {
  pitchClass: number; // 0..11
  majorLabel: string;
  minorLabel: string;
  preferSharps: boolean;
  sharpsOrFlats: string;
}

/** Standard Jazz Circle of Fourths / Fifths practice order starting from C */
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

export interface TwoFiveNote {
  midi: number;
  noteName: string;
  interval: string;
  hand: 'lh' | 'rh';
  isGuideTone: boolean; // 3rd or 7th
}

export interface TwoFiveChordStep {
  index: 0 | 1 | 2;
  roman: string;
  chordSymbol: string;
  rootPc: number;
  beats: 4 | 8; // ii = 4 beats (1 bar), V = 4 beats (1 bar), I = 8 beats (2 bars)
  roleTip: string;
  notes: TwoFiveNote[];
}

export interface VoiceLeadingLink {
  fromRoman: string;
  toRoman: string;
  commonMidis: number[];
  commonLabels: string[];
  moves: Array<{ fromMidi: number; toMidi: number; fromLabel: string; toLabel: string; diff: number }>;
  summary: string;
}

export interface TwoFiveProgressionData {
  keyRoot: number;
  keyLabel: string;
  mode: TwoFiveMode;
  voicingStyle: TwoFiveVoicingStyle;
  preferSharps: boolean;
  chords: [TwoFiveChordStep, TwoFiveChordStep, TwoFiveChordStep];
  links: [VoiceLeadingLink, VoiceLeadingLink];
}

export const VOICING_STYLE_META: Array<{
  id: TwoFiveVoicingStyle;
  label: string;
  shortDesc: string;
}> = [
  {
    id: 'smoothA',
    label: 'Smooth A (3음 시작)',
    shortDesc: 'ii→V에서 오른손 딱 1음만 움직이는 재즈·네오소울 정석 보이싱',
  },
  {
    id: 'smoothB',
    label: 'Smooth B (7음 시작)',
    shortDesc: '7음을 바닥에 깔아 중저음이 더 포근한 세션 보이싱',
  },
  {
    id: 'shell',
    label: 'Shell (왼손 1-7 · 오른손 3-9)',
    shortDesc: '손가락 부담이 가장 적은 입문용 양손 쉘 보이싱',
  },
  {
    id: 'basic',
    label: 'Basic (기본 7th)',
    shortDesc: '루트부터 1-3-5-7 차례로 쌓아 코드 구성을 명확히 파악',
  },
];

function getPreferSharpsFor251(keyRoot: number, mode: TwoFiveMode): boolean {
  if (mode === 'major') {
    // D, E, G, A, B prefer sharps
    return [2, 4, 7, 9, 11].includes(keyRoot);
  }
  // Minor keys: Em(4), Bm(11), F#m(6), C#m(1) prefer sharps
  return [1, 4, 6, 11].includes(keyRoot);
}

/** Anchor bass root nicely in F2 (41) .. E3 (52) so left hand is always comfortable */
function anchorBassMidi(pc: number): number {
  let midi = 36 + pc; // C2..B2
  if (midi < 40) midi += 12; // keep >= E2 (40)
  return midi;
}

/**
 * Shift a whole right-hand voicing cluster by ±12 so its average pitch stays right around
 * the piano sweet spot (C4=60 .. C5=72) for ALL 12 keys!
 */
function centerRhCluster(midis: number[], targetCenter = 66): number[] {
  const avg = midis.reduce((a, b) => a + b, 0) / midis.length;
  let shift = 0;
  if (avg > targetCenter + 6) shift = -12;
  else if (avg < targetCenter - 6) shift = 12;
  return midis.map((m) => m + shift);
}

function buildRhNotes(
  baseMidi: number,
  offsets: Array<{ semi: number; interval: string; isGuide: boolean }>,
  preferSharps: boolean,
  octaveShift = 0
): TwoFiveNote[] {
  return offsets.map((o) => {
    const midi = baseMidi + o.semi + octaveShift;
    return {
      midi,
      noteName: midiToNoteName(midi, preferSharps),
      interval: o.interval,
      hand: 'rh',
      isGuideTone: o.isGuide,
    };
  });
}

function analyzeVoiceLeading(
  from: TwoFiveChordStep,
  to: TwoFiveChordStep,
  preferSharps: boolean
): VoiceLeadingLink {
  const fromRh = from.notes.filter((n) => n.hand === 'rh').map((n) => n.midi).sort((a, b) => a - b);
  const toRh = to.notes.filter((n) => n.hand === 'rh').map((n) => n.midi).sort((a, b) => a - b);

  const toSet = new Set(toRh);
  const commonMidis = fromRh.filter((m) => toSet.has(m));
  const commonSet = new Set(commonMidis);

  const unmatchedFrom = fromRh.filter((m) => !commonSet.has(m));
  const unmatchedTo = toRh.filter((m) => !commonSet.has(m));

  const moves: VoiceLeadingLink['moves'] = [];
  const usedTo = new Set<number>();

  for (const fm of unmatchedFrom) {
    let bestTarget: number | null = null;
    let bestDist = Infinity;
    for (const tm of unmatchedTo) {
      if (usedTo.has(tm)) continue;
      const dist = Math.abs(tm - fm);
      if (dist < bestDist) {
        bestDist = dist;
        bestTarget = tm;
      }
    }
    if (bestTarget !== null) {
      usedTo.add(bestTarget);
      moves.push({
        fromMidi: fm,
        toMidi: bestTarget,
        fromLabel: midiToNoteName(fm, preferSharps),
        toLabel: midiToNoteName(bestTarget, preferSharps),
        diff: bestTarget - fm,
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

export function buildTwoFiveOne(
  keyRoot: number,
  mode: TwoFiveMode,
  voicingStyle: TwoFiveVoicingStyle
): TwoFiveProgressionData {
  const preferSharps = getPreferSharpsFor251(keyRoot, mode);
  const keyName = getNoteName(keyRoot, preferSharps);

  const iiPc = (keyRoot + 2) % 12;
  const vPc = (keyRoot + 7) % 12;
  const iPc = keyRoot;

  const iiName = getNoteName(iiPc, preferSharps);
  const vName = getNoteName(vPc, preferSharps);
  const iName = getNoteName(iPc, preferSharps);

  const iiBass = anchorBassMidi(iiPc);
  const vBass = anchorBassMidi(vPc);
  const iBass = anchorBassMidi(iPc);

  // Use a single cohesive octave anchor relative to keyRoot so voice-leading stays identical in all 12 keys!
  // Reference root = C4 (60), shifted down to F3..E4 (53..64) so RH sits cleanly in C4..G5!
  const tonicRef = keyRoot <= 5 ? 60 + keyRoot : 48 + keyRoot;

  let iiRhOffsets: Array<{ semi: number; interval: string; isGuide: boolean }>;
  let vRhOffsets: Array<{ semi: number; interval: string; isGuide: boolean }>;
  let iRhOffsets: Array<{ semi: number; interval: string; isGuide: boolean }>;

  // Note: all offsets below are expressed relative to `tonicRef` so smooth voice-leading is mathematically exact!
  if (mode === 'major') {
    if (voicingStyle === 'smoothA') {
      // C Major example (tonicRef = 60):
      // Dm9:  F4(5), A4(9), C5(12), E5(16) -> intervals of ii: b3, 5, b7, 9
      // G13:  F4(5), A4(9), B4(11), E5(16) -> intervals of V:  b7, 9, 3, 13  (ONLY C5->B4 moves!)
      // Cmaj9:E4(4), G4(7), B4(11), D5(14) -> intervals of I:  3, 5, 7, 9
      iiRhOffsets = [
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 9, interval: '5', isGuide: false },
        { semi: 12, interval: 'b7', isGuide: true },
        { semi: 16, interval: '9', isGuide: false },
      ];
      vRhOffsets = [
        { semi: 5, interval: 'b7', isGuide: true },
        { semi: 9, interval: '9', isGuide: false },
        { semi: 11, interval: '3', isGuide: true },
        { semi: 16, interval: '13', isGuide: false },
      ];
      iRhOffsets = [
        { semi: 4, interval: '3', isGuide: true },
        { semi: 7, interval: '5', isGuide: false },
        { semi: 11, interval: '7', isGuide: true },
        { semi: 14, interval: '9', isGuide: false },
      ];
    } else if (voicingStyle === 'smoothB') {
      // C Major example:
      // Dm9:  C4(0), E4(4), F4(5), A4(9)  -> b7, 9, b3, 5
      // G13:  B3(-1),E4(4), F4(5), A4(9)  -> 3, 13, b7, 9 (ONLY C4->B3 moves!)
      // Cmaj9:B3(-1),D4(2), E4(4), G4(7)  -> 7, 9, 3, 5
      iiRhOffsets = [
        { semi: 0, interval: 'b7', isGuide: true },
        { semi: 4, interval: '9', isGuide: false },
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 9, interval: '5', isGuide: false },
      ];
      vRhOffsets = [
        { semi: -1, interval: '3', isGuide: true },
        { semi: 4, interval: '13', isGuide: false },
        { semi: 5, interval: 'b7', isGuide: true },
        { semi: 9, interval: '9', isGuide: false },
      ];
      iRhOffsets = [
        { semi: -1, interval: '7', isGuide: true },
        { semi: 2, interval: '9', isGuide: false },
        { semi: 4, interval: '3', isGuide: true },
        { semi: 7, interval: '5', isGuide: false },
      ];
    } else if (voicingStyle === 'shell') {
      // Light 3-note RH guide+tension over root bass
      iiRhOffsets = [
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 12, interval: 'b7', isGuide: true },
        { semi: 16, interval: '9', isGuide: false },
      ];
      vRhOffsets = [
        { semi: 5, interval: 'b7', isGuide: true },
        { semi: 11, interval: '3', isGuide: true },
        { semi: 16, interval: '13', isGuide: false },
      ];
      iRhOffsets = [
        { semi: 4, interval: '3', isGuide: true },
        { semi: 11, interval: '7', isGuide: true },
        { semi: 14, interval: '9', isGuide: false },
      ];
    } else {
      // Basic root-position 7th chords
      iiRhOffsets = [
        { semi: 2, interval: '1', isGuide: false },
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 9, interval: '5', isGuide: false },
        { semi: 12, interval: 'b7', isGuide: true },
      ];
      vRhOffsets = [
        { semi: 7, interval: '1', isGuide: false },
        { semi: 11, interval: '3', isGuide: true },
        { semi: 14, interval: '5', isGuide: false },
        { semi: 17, interval: 'b7', isGuide: true },
      ];
      iRhOffsets = [
        { semi: 0, interval: '1', isGuide: false },
        { semi: 4, interval: '3', isGuide: true },
        { semi: 7, interval: '5', isGuide: false },
        { semi: 11, interval: '7', isGuide: true },
      ];
    }
  } else {
    // MINOR 2-5-1 (iiø7 -> V7b9b13 -> im9)
    if (voicingStyle === 'smoothA') {
      // C Minor example (tonicRef = 60):
      // Dm7b5:     F4(5)[b3], Ab4(8)[b5], C5(12)[b7], D5(14)[1]
      // G7b9b13:   F4(5)[b7], Ab4(8)[b9], B4(11)[3],  Eb5(15)[b13]  (F4 & Ab4 stay! C5->B4, D5->Eb5!)
      // Cm9:       Eb4(3)[b3],G4(7)[5],   Bb4(10)[b7],D5(14)[9]
      iiRhOffsets = [
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 8, interval: 'b5', isGuide: false },
        { semi: 12, interval: 'b7', isGuide: true },
        { semi: 14, interval: '1', isGuide: false },
      ];
      vRhOffsets = [
        { semi: 5, interval: 'b7', isGuide: true },
        { semi: 8, interval: 'b9', isGuide: false },
        { semi: 11, interval: '3', isGuide: true },
        { semi: 15, interval: 'b13', isGuide: false },
      ];
      iRhOffsets = [
        { semi: 3, interval: 'b3', isGuide: true },
        { semi: 7, interval: '5', isGuide: false },
        { semi: 10, interval: 'b7', isGuide: true },
        { semi: 14, interval: '9', isGuide: false },
      ];
    } else if (voicingStyle === 'smoothB') {
      // C Minor B-Form:
      // Dm7b5:     C4(0)[b7], D4(2)[1],   F4(5)[b3], Ab4(8)[b5]
      // G7b9b13:   B3(-1)[3], Eb4(3)[b13],F4(5)[b7], Ab4(8)[b9]
      // Cm9:       Bb3(-2)[b7],D4(2)[9],  Eb4(3)[b3],G4(7)[5]
      iiRhOffsets = [
        { semi: 0, interval: 'b7', isGuide: true },
        { semi: 2, interval: '1', isGuide: false },
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 8, interval: 'b5', isGuide: false },
      ];
      vRhOffsets = [
        { semi: -1, interval: '3', isGuide: true },
        { semi: 3, interval: 'b13', isGuide: false },
        { semi: 5, interval: 'b7', isGuide: true },
        { semi: 8, interval: 'b9', isGuide: false },
      ];
      iRhOffsets = [
        { semi: -2, interval: 'b7', isGuide: true },
        { semi: 2, interval: '9', isGuide: false },
        { semi: 3, interval: 'b3', isGuide: true },
        { semi: 7, interval: '5', isGuide: false },
      ];
    } else if (voicingStyle === 'shell') {
      iiRhOffsets = [
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 8, interval: 'b5', isGuide: false },
        { semi: 12, interval: 'b7', isGuide: true },
      ];
      vRhOffsets = [
        { semi: 5, interval: 'b7', isGuide: true },
        { semi: 8, interval: 'b9', isGuide: false },
        { semi: 11, interval: '3', isGuide: true },
      ];
      iRhOffsets = [
        { semi: 3, interval: 'b3', isGuide: true },
        { semi: 10, interval: 'b7', isGuide: true },
        { semi: 14, interval: '9', isGuide: false },
      ];
    } else {
      iiRhOffsets = [
        { semi: 2, interval: '1', isGuide: false },
        { semi: 5, interval: 'b3', isGuide: true },
        { semi: 8, interval: 'b5', isGuide: false },
        { semi: 12, interval: 'b7', isGuide: true },
      ];
      vRhOffsets = [
        { semi: 7, interval: '1', isGuide: false },
        { semi: 11, interval: '3', isGuide: true },
        { semi: 14, interval: '5', isGuide: false },
        { semi: 17, interval: 'b7', isGuide: true },
        { semi: 20, interval: 'b9', isGuide: false },
      ];
      iRhOffsets = [
        { semi: 0, interval: '1', isGuide: false },
        { semi: 3, interval: 'b3', isGuide: true },
        { semi: 7, interval: '5', isGuide: false },
        { semi: 10, interval: 'b7', isGuide: true },
      ];
    }
  }

  // Center the 3 chords uniformly by computing a shared octave offset so voice-leading is never broken!
  const sampleMidis = iiRhOffsets.map((o) => tonicRef + o.semi);
  const centered = centerRhCluster(sampleMidis, 67);
  const sharedOctaveShift = centered[0] - sampleMidis[0];

  const isBasic = voicingStyle === 'basic';
  const iiSymbol =
    mode === 'major' ? (isBasic ? `${iiName}m7` : `${iiName}m9`) : `${iiName}m7b5`;
  const vSymbol =
    mode === 'major'
      ? isBasic
        ? `${vName}7`
        : `${vName}13`
      : isBasic
        ? `${vName}7b9`
        : `${vName}7alt`;
  const iSymbol =
    mode === 'major'
      ? isBasic
        ? `${iName}maj7`
        : `${iName}maj9`
      : isBasic
        ? `${iName}m7`
        : `${iName}m9`;

  const iiChord: TwoFiveChordStep = {
    index: 0,
    roman: mode === 'major' ? 'ii9' : 'iiø7',
    chordSymbol: iiSymbol,
    rootPc: iiPc,
    beats: 4,
    roleTip:
      mode === 'major'
        ? '출발점(서브도미넌트): 부드럽게 긴장을 여는 마이너 코드'
        : '마이너 출발점(하프 디미니시): b5음이 애절한 긴장감을 만듭니다',
    notes: [
      {
        midi: iiBass,
        noteName: midiToNoteName(iiBass, preferSharps),
        interval: 'R',
        hand: 'lh',
        isGuideTone: false,
      },
      ...buildRhNotes(tonicRef, iiRhOffsets, preferSharps, sharedOctaveShift),
    ],
  };

  const vChord: TwoFiveChordStep = {
    index: 1,
    roman: mode === 'major' ? 'V13' : 'V7alt',
    chordSymbol: vSymbol,
    rootPc: vPc,
    beats: 4,
    roleTip:
      mode === 'major'
        ? '긴장의 정점(도미넌트): 3음과 b7음이 I 코드로 강하게 이끌어 줍니다'
        : '얼터드 도미넌트: b9·b13 텐션이 어두운 마이너 I로 해결될 힘을 극대화합니다',
    notes: [
      {
        midi: vBass,
        noteName: midiToNoteName(vBass, preferSharps),
        interval: 'R',
        hand: 'lh',
        isGuideTone: false,
      },
      ...buildRhNotes(tonicRef, vRhOffsets, preferSharps, sharedOctaveShift),
    ],
  };

  const iChord: TwoFiveChordStep = {
    index: 2,
    roman: mode === 'major' ? 'Imaj9' : 'im9',
    chordSymbol: iSymbol,
    rootPc: iPc,
    beats: 8,
    roleTip:
      mode === 'major'
        ? '안정적 해결(토닉): 따뜻한 7·9음으로 포근하게 착지합니다'
        : '마이너 해결(토닉): 어둡지만 세련된 m9 울림으로 완성합니다',
    notes: [
      {
        midi: iBass,
        noteName: midiToNoteName(iBass, preferSharps),
        interval: 'R',
        hand: 'lh',
        isGuideTone: false,
      },
      ...buildRhNotes(tonicRef, iRhOffsets, preferSharps, sharedOctaveShift),
    ],
  };

  const link1 = analyzeVoiceLeading(iiChord, vChord, preferSharps);
  const link2 = analyzeVoiceLeading(vChord, iChord, preferSharps);

  return {
    keyRoot,
    keyLabel: mode === 'major' ? `${keyName} Major` : `${keyName} Minor`,
    mode,
    voicingStyle,
    preferSharps,
    chords: [iiChord, vChord, iChord],
    links: [link1, link2],
  };
}

export function getNextKeyRoot(currentKeyRoot: number, pattern: AutoAdvancePattern): number {
  switch (pattern) {
    case 'fourths':
      return (currentKeyRoot + 5) % 12; // C -> F -> Bb -> Eb ...
    case 'chromatic_down':
      return (currentKeyRoot + 11) % 12; // C -> B -> Bb -> A ...
    case 'whole_down':
      return (currentKeyRoot + 10) % 12; // C -> Bb -> Ab -> Gb ...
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
