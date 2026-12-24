import {
  ChordQuality,
  ChordQualityInfo,
  GuitarStringNote,
  GuitarVoicing,
  IntervalRole,
  VoicedNote,
  VoicingStyle,
} from '../types/music';

export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

/** Keys that naturally prefer sharps in chord symbols */
const SHARP_ROOTS = new Set([2, 4, 7, 9, 11]); // D, E, G, A, B

export function getNoteName(pitchClass: number, preferSharps = false): string {
  const pc = ((pitchClass % 12) + 12) % 12;
  return preferSharps ? NOTE_NAMES_SHARP[pc] : NOTE_NAMES_FLAT[pc];
}

export function shouldPreferSharps(keyRoot: number): boolean {
  return SHARP_ROOTS.has(((keyRoot % 12) + 12) % 12);
}

export function midiToNoteName(midi: number, preferSharps = false): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${getNoteName(pc, preferSharps)}${octave}`;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Standard guitar tuning MIDI pitches: 6th (E2) to 1st (E4) */
export const GUITAR_OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const;
export const GUITAR_STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'] as const;

export const CHORD_QUALITIES: Record<ChordQuality, ChordQualityInfo> = {
  maj: {
    quality: 'maj',
    symbol: '',
    koreanName: '메이저 트라이어드',
    category: 'major',
    formula: '1 - 3 - 5',
    mood: '밝고 단정한 기본 3화음',
    usageTip: '7th/9th 텐션을 더하기 전, 기본 뼈대를 비교해보는 기준 코드입니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 12, label: 'R', role: 'root' },
        { semitones: 16, label: '3', role: 'third' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 12, label: 'R', role: 'root' },
      ],
    },
  },
  min: {
    quality: 'min',
    symbol: 'm',
    koreanName: '마이너 트라이어드',
    category: 'minor',
    formula: '1 - b3 - 5',
    mood: '차분하고 서정적인 기본 단3화음',
    usageTip: '여기에 b7과 9th를 얹는 순간 단조로움이 네오소울 감성으로 바뀝니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 3, label: 'b3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 12, label: 'R', role: 'root' },
        { semitones: 15, label: 'b3', role: 'third' },
      ],
      rootless: [
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 12, label: 'R', role: 'root' },
      ],
    },
  },
  maj7: {
    quality: 'maj7',
    symbol: 'maj7',
    koreanName: '메이저 세븐스',
    category: 'major',
    formula: '1 - 3 - 5 - 7',
    mood: '따뜻하고 노을 지는 듯한 로우파이 대표 무드',
    usageTip: 'I 코드나 IV 코드에 가장 기본으로 사용합니다. EP로 굴려 치면 바로 로우파이 감성이 납니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 11, label: '7', role: 'seventh' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 11, label: '7', role: 'seventh' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  maj9: {
    quality: 'maj9',
    symbol: 'maj9',
    koreanName: '메이저 나인스',
    category: 'major',
    formula: '1 - 3 - 5 - 7 - 9',
    mood: '몽글몽글하고 세련된 네오소울의 상징',
    usageTip: '오른손에 3-5-7-9(루트 위 단7화음!)를 잡으면 왼손 루트와 어우러져 환상적인 벨벳 톤이 됩니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 11, label: '7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  maj13: {
    quality: 'maj13',
    symbol: 'maj13',
    koreanName: '메이저 서틴스',
    category: 'major',
    formula: '1 - 3 - 7 - 9 - 13',
    mood: '탁 트인 도시의 밤, 고급스러운 재즈 R&B',
    usageTip: '5음을 생략하고 7-9-3-13을 배치하면 Rhodes EP의 배음이 뭉개지지 않고 영롱하게 퍼집니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 11, label: '7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
      { semitones: 21, label: '13', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 21, label: '13', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 21, label: '13', role: 'tension' },
      ],
      rootless: [
        { semitones: 11, label: '7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 21, label: '13', role: 'tension' },
      ],
    },
  },
  '6/9': {
    quality: '6/9',
    symbol: '6/9',
    koreanName: '식스 나인',
    category: 'major',
    formula: '1 - 3 - 5 - 6 - 9',
    mood: '포근하고 레트로한 재즈힙합/보사노바 엔딩',
    usageTip: '4도 간격(3-6-9-5)의 맑은 울림 덕분에 곡의 종지(I 코드)에 쓰면 깔끔하게 안착합니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 9, label: '6', role: 'tension' },
      { semitones: 14, label: '9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 9, label: '6', role: 'tension' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 9, label: '6', role: 'tension' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 9, label: '6', role: 'tension' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
    },
  },
  m7: {
    quality: 'm7',
    symbol: 'm7',
    koreanName: '마이너 세븐스',
    category: 'minor',
    formula: '1 - b3 - 5 - b7',
    mood: '부드럽고 그루비한 소울/힙합의 뼈대',
    usageTip: 'ii, iii, vi 코드의 기본 형태이며, 모든 네오소울 진행의 50% 이상을 차지합니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 3, label: 'b3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 15, label: 'b3', role: 'third' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  m9: {
    quality: 'm9',
    symbol: 'm9',
    koreanName: '마이너 나인스',
    category: 'minor',
    formula: '1 - b3 - 5 - b7 - 9',
    mood: '비 오는 새벽, 가장 네오소울다운 시그니처 코드',
    usageTip: 'b3와 9음이 반음(단2도)으로 살짝 부딪히는 클러스터(9-b3)가 몽환적인 EP 질감을 만듭니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 3, label: 'b3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 15, label: 'b3', role: 'third' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  m11: {
    quality: 'm11',
    symbol: 'm11',
    koreanName: '마이너 일레븐스',
    category: 'minor',
    formula: '1 - b3 - 5 - b7 - 9 - 11',
    mood: '로버트 글래스퍼 / 디안젤로 스타일의 풍성하고 신비로운 울림',
    usageTip: 'm9 위에 11음(완전4도)을 얹으면 붕 뜨는 듯한 모던 R&B/네오소울 공간감이 생깁니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 3, label: 'b3', role: 'third' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
      { semitones: 17, label: '11', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 17, label: '11', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 15, label: 'b3', role: 'third' },
        { semitones: 17, label: '11', role: 'tension' },
      ],
      rootless: [
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 15, label: 'b3', role: 'third' },
        { semitones: 17, label: '11', role: 'tension' },
      ],
    },
  },
  '7': {
    quality: '7',
    symbol: '7',
    koreanName: '도미넌트 세븐스',
    category: 'dominant',
    formula: '1 - 3 - 5 - b7',
    mood: '다음 코드로 강하게 이끌어주는 블루지한 긴장감',
    usageTip: '3음과 b7음 사이의 트라이톤(증4도)이 해결(Resolution) 에너지를 만듭니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  '9': {
    quality: '9',
    symbol: '9',
    koreanName: '도미넌트 나인스',
    category: 'dominant',
    formula: '1 - 3 - 5 - b7 - 9',
    mood: '펑키하고 세련된 소울/재즈 V 코드',
    usageTip: '기본 7th보다 훨씬 부드럽고 그루비해지며, 백도어 진행(bVII9)에도 자주 쓰입니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
    },
  },
  '13': {
    quality: '13',
    symbol: '13',
    koreanName: '도미넌트 서틴스',
    category: 'dominant',
    formula: '1 - 3 - b7 - 9 - 13',
    mood: '달콤하고 고급스러운 2-5-1의 해결사',
    usageTip: 'ii9 → V13 → Imaj9 에서 V7 대신 V13을 쓰면 탑노트가 부드럽게 이어집니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
      { semitones: 21, label: '13', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 21, label: '13', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 21, label: '13', role: 'tension' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 9, label: '13', role: 'tension' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  '9sus4': {
    quality: '9sus4',
    symbol: '9sus4',
    koreanName: '나인 서스포 (소울 일레븐)',
    category: 'dominant',
    formula: '1 - 4 - 5 - b7 - 9',
    mood: '가스펠·R&B의 영혼, 3음을 비워둔 여백의 미',
    usageTip: '피아노에서는 오른손에 한 음 아래 메이저7(예: G9sus4 = Fmaj7/G)을 치면 즉각 네오소울 V 코드가 됩니다!',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 5, label: '4', role: 'tension' },
      { semitones: 7, label: '5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 14, label: '9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 5, label: '4', role: 'tension' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 17, label: '11', role: 'tension' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 17, label: '11', role: 'tension' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
    },
  },
  '7#9': {
    quality: '7#9',
    symbol: '7#9',
    koreanName: '세븐 샵나인 (얼터드 소울)',
    category: 'altered',
    formula: '1 - 3 - b7 - #9',
    mood: '끈적하고 치명적인 소울·마이너 해결 텐션',
    usageTip: '마이너 코드(예: vi 또는 ii)로 가기 직전 세컨더리 도미넌트에 쓰면 네오소울 특유의 쫀득함이 폭발합니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 15, label: '#9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 15, label: '#9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 15, label: '#9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 20, label: 'b13', role: 'tension' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 8, label: 'b13', role: 'tension' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 15, label: '#9', role: 'tension' },
      ],
    },
  },
  '7b9': {
    quality: '7b9',
    symbol: '7b9',
    koreanName: '세븐 플랫나인',
    category: 'altered',
    formula: '1 - 3 - b7 - b9',
    mood: '애절하고 영화 같은 재즈 느와르 긴장감',
    usageTip: '3-5-b7-b9가 감7화음(dim7)을 이루기 때문에 마이너 타깃 코드로 자연스럽게 빨려 들어갑니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 10, label: 'b7', role: 'seventh' },
      { semitones: 13, label: 'b9', role: 'tension' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 13, label: 'b9', role: 'tension' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 13, label: 'b9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 19, label: '5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 7, label: '5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 13, label: 'b9', role: 'tension' },
      ],
    },
  },
  '7#5': {
    quality: '7#5',
    symbol: '7#5',
    koreanName: '어그멘티드 도미넌트',
    category: 'altered',
    formula: '1 - 3 - #5 - b7',
    mood: '가스펠/글래스퍼 스타일의 몽환적이고 상승하는 긴장감',
    usageTip: '#5(b13) 음이 다음 코드의 9음이나 3음으로 반음 연결되면서 극적인 턴어라운드를 만듭니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 4, label: '3', role: 'third' },
      { semitones: 8, label: '#5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 8, label: '#5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
        { semitones: 16, label: '3', role: 'third' },
        { semitones: 20, label: '#5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 4, label: '3', role: 'third' },
        { semitones: 8, label: '#5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 14, label: '9', role: 'tension' },
      ],
    },
  },
  m7b5: {
    quality: 'm7b5',
    symbol: 'm7b5',
    koreanName: '하프 디미니쉬드 (ø7)',
    category: 'diminished',
    formula: '1 - b3 - b5 - b7',
    mood: '아련하고 쓸쓸한 마이너 2-5-1의 시작점',
    usageTip: '마이너 키의 iiø7 코드로, 바로 뒤에 V7#9 또는 V7b9를 붙이면 완벽한 감성 소울이 됩니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 3, label: 'b3', role: 'third' },
      { semitones: 6, label: 'b5', role: 'fifth' },
      { semitones: 10, label: 'b7', role: 'seventh' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 6, label: 'b5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 15, label: 'b3', role: 'third' },
        { semitones: 18, label: 'b5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 6, label: 'b5', role: 'fifth' },
        { semitones: 10, label: 'b7', role: 'seventh' },
        { semitones: 17, label: '11', role: 'tension' },
      ],
    },
  },
  dim7: {
    quality: 'dim7',
    symbol: 'dim7',
    koreanName: '디미니쉬드 세븐스',
    category: 'diminished',
    formula: '1 - b3 - b5 - bb7',
    mood: '두 코드 사이를 자석처럼 이어주는 반음 패싱 코드',
    usageTip: 'IVmaj7 → #IVdim7 → V 또는 I → #Idim7 → ii 처럼 반음 상행 연결에 쓰면 단번에 프로 사운드가 납니다.',
    intervals: [
      { semitones: 0, label: 'R', role: 'root' },
      { semitones: 3, label: 'b3', role: 'third' },
      { semitones: 6, label: 'b5', role: 'fifth' },
      { semitones: 9, label: 'bb7', role: 'seventh' },
    ],
    pianoVoicings: {
      basic: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 6, label: 'b5', role: 'fifth' },
        { semitones: 9, label: 'bb7', role: 'seventh' },
      ],
      neosoul: [
        { semitones: 0, label: 'R', role: 'root' },
        { semitones: 9, label: 'bb7', role: 'seventh' },
        { semitones: 15, label: 'b3', role: 'third' },
        { semitones: 18, label: 'b5', role: 'fifth' },
      ],
      rootless: [
        { semitones: 3, label: 'b3', role: 'third' },
        { semitones: 6, label: 'b5', role: 'fifth' },
        { semitones: 9, label: 'bb7', role: 'seventh' },
        { semitones: 12, label: 'R', role: 'root' },
      ],
    },
  },
};

export const QUALITY_ORDER: ChordQuality[] = [
  'maj7',
  'maj9',
  'maj13',
  '6/9',
  'm7',
  'm9',
  'm11',
  '7',
  '9',
  '13',
  '9sus4',
  '7#9',
  '7b9',
  '7#5',
  'm7b5',
  'dim7',
];

export const CHORD_CATEGORY_COLOR: Record<ChordQualityInfo['category'], string> = {
  major: 'text-[#e8a317]',
  minor: 'text-[#2ee66b]',
  dominant: 'text-[#ff6b6b]',
  altered: 'text-[#f5e642]',
  diminished: 'text-[#c4cad4]',
};

export function getChordCategoryColor(quality: ChordQuality): string {
  return CHORD_CATEGORY_COLOR[CHORD_QUALITIES[quality].category];
}

export function formatChordName(root: number, quality: ChordQuality, preferSharps = false): string {
  return `${getNoteName(root, preferSharps)}${CHORD_QUALITIES[quality].symbol}`;
}

/**
 * Computes MIDI notes in the Rhodes sweet spot (F2=41 to G5=79)
 * Base root sits in A2(45) .. Ab3(56) so all extensions stay inside 3 octaves.
 */
export function getPianoVoicing(
  root: number,
  quality: ChordQuality,
  style: VoicingStyle = 'neosoul',
  preferSharps = false
): VoicedNote[] {
  const pc = ((root % 12) + 12) % 12;
  // Map pitch class into [45..56] (A2..Ab3)
  const baseRootMidi = pc >= 9 ? 36 + pc : 48 + pc;
  const info = CHORD_QUALITIES[quality];
  const voicingSpec = info.pianoVoicings[style];

  return voicingSpec
    .map((item) => {
      let midi = baseRootMidi + item.semitones;
      if (style === 'rootless' && midi < 53) {
        midi += 12;
      }
      while (midi > 79) midi -= 12;
      while (midi < 41) midi += 12;
      const notePc = ((midi % 12) + 12) % 12;
      return {
        midi,
        pitchClass: notePc,
        noteName: getNoteName(notePc, preferSharps),
        octave: Math.floor(midi / 12) - 1,
        intervalLabel: item.label,
        role: item.role,
      };
    })
    .sort((a, b) => a.midi - b.midi);
}

interface GuitarShapeTemplate {
  id: string;
  label: string;
  rootString: 6 | 5 | 4;
  /** Fret offset from rootFret for each string [6th..1st], null = muted */
  offsets: Array<number | null>;
  fingers?: Array<number | undefined>;
  barre?: { offset: number; fromString: number; toString: number };
  tip: string;
}

const GUITAR_SHAPES: Record<ChordQuality, GuitarShapeTemplate[]> = {
  maj: [
    {
      id: 'e-form',
      label: '6번줄 루트 (E-Form)',
      rootString: 6,
      offsets: [0, 2, 2, 1, 0, 0],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { offset: 0, fromString: 0, toString: 5 },
      tip: '가장 기본적인 6번줄 바레 폼. 네오소울에서는 주로 7th/9th로 확장해 씁니다.',
    },
    {
      id: 'a-form',
      label: '5번줄 루트 (A-Form)',
      rootString: 5,
      offsets: [null, 0, 2, 2, 2, 0],
      fingers: [undefined, 1, 3, 3, 3, 1],
      tip: '5번줄 루트 기본 3화음. 4·3·2번줄을 약지 바레로 잡습니다.',
    },
  ],
  min: [
    {
      id: 'e-form',
      label: '6번줄 루트 (Em-Form)',
      rootString: 6,
      offsets: [0, 2, 2, 0, 0, 0],
      fingers: [1, 3, 4, 1, 1, 1],
      barre: { offset: 0, fromString: 0, toString: 5 },
      tip: '6번줄 루트 마이너 바레 코드입니다.',
    },
    {
      id: 'a-form',
      label: '5번줄 루트 (Am-Form)',
      rootString: 5,
      offsets: [null, 0, 2, 2, 1, 0],
      fingers: [undefined, 1, 3, 4, 2, 1],
      barre: { offset: 0, fromString: 1, toString: 5 },
      tip: '5번줄 루트 마이너 바레 코드입니다.',
    },
  ],
  maj7: [
    {
      id: 'shell-6',
      label: '6번줄 루트 (네오소울 쉘)',
      rootString: 6,
      offsets: [0, null, 1, 1, 0, null],
      fingers: [1, undefined, 3, 4, 2, undefined],
      tip: '5번줄을 검지 배로 뮤트하고 6-4-3-2번줄만 핑거스타일이나 부드러운 다운스트럼으로 칩니다.',
    },
    {
      id: 'a-form',
      label: '5번줄 루트 (A-Form)',
      rootString: 5,
      offsets: [null, 0, 2, 1, 2, 0],
      fingers: [undefined, 1, 3, 2, 4, 1],
      barre: { offset: 0, fromString: 1, toString: 5 },
      tip: '풍성한 풀 바레 maj7 폼. 1번줄까지 아르페지오로 훑어주면 따뜻한 로우파이 톤이 됩니다.',
    },
    {
      id: 'drop2-4',
      label: '4번줄 루트 (Drop-2)',
      rootString: 4,
      offsets: [null, null, 0, 2, 2, 2],
      fingers: [undefined, undefined, 1, 3, 3, 3],
      tip: '베이스와 겹치지 않는 상단 4현 네오소울 보이싱! 약지 하나로 3·2·1번줄을 눌러 깔끔하게 냅니다.',
    },
  ],
  maj9: [
    {
      id: 'a-maj9',
      label: '5번줄 루트 (시그니처 maj9)',
      rootString: 5,
      offsets: [null, 0, -1, 1, 0, null],
      fingers: [undefined, 2, 1, 4, 3, undefined],
      tip: '네오소울/로우파이 기타리스트의 #1 필수 폼! 5-4-3-2번줄이 R-3-7-9로 완벽하게 정렬됩니다.',
    },
    {
      id: 'e-maj9',
      label: '6번줄 루트 (Thumb/Spread)',
      rootString: 6,
      offsets: [0, null, 1, 1, 0, 2],
      fingers: [1, undefined, 2, 3, 1, 4],
      tip: '1번줄 새끼손가락(9th)이 멜로디처럼 반짝이는 리치 보이싱입니다.',
    },
    {
      id: 'd-maj9',
      label: '4번줄 루트 (상단 아르페지오)',
      rootString: 4,
      offsets: [null, null, 0, -1, 2, 0],
      fingers: [undefined, undefined, 2, 1, 4, 3],
      tip: '4-3-2-1번줄의 밝은 음역으로 로우파이 아르페지오 리프를 만들 때 최고입니다.',
    },
  ],
  maj13: [
    {
      id: 'e-maj13',
      label: '6번줄 루트 (재즈 maj13)',
      rootString: 6,
      offsets: [0, null, 1, 1, 2, null],
      fingers: [1, undefined, 2, 3, 4, undefined],
      tip: '6번줄 maj7 폼에서 2번줄만 2프렛(13th) 올려잡으면 단번에 세련된 maj13이 됩니다!',
    },
    {
      id: 'a-maj13',
      label: '5번줄 루트 (풀 텐션)',
      rootString: 5,
      offsets: [null, 0, -1, 1, 0, 2],
      fingers: [undefined, 2, 1, 3, 2, 4],
      tip: '5번줄 maj9 폼 위에 1번줄 13th 텐션을 더해 탑노트를 강조합니다.',
    },
  ],
  '6/9': [
    {
      id: 'a-69',
      label: '5번줄 루트 (보사/재즈 6/9)',
      rootString: 5,
      offsets: [null, 0, -1, -1, 0, 0],
      fingers: [undefined, 2, 1, 1, 3, 4],
      tip: '검지로 4·3번줄을 동시에 누르고, 약지·새끼로 2·1번줄을 잡는 보사노바/재즈힙합 핵심 폼입니다.',
    },
    {
      id: 'e-69',
      label: '6번줄 루트 (컴팩트 6/9)',
      rootString: 6,
      offsets: [0, -1, -1, -1, 0, null],
      fingers: [2, 1, 1, 1, 3, undefined],
      tip: '단 2프렛 폭 안에 5음이 모두 들어가는 손편한 재즈 엔딩 폼입니다.',
    },
  ],
  m7: [
    {
      id: 'e-neosoul-m7',
      label: '6번줄 루트 (네오소울 1-프렛 폼)',
      rootString: 6,
      offsets: [0, null, 0, 0, 0, null],
      fingers: [2, undefined, 3, 3, 3, undefined],
      tip: '톰 미쉬 / 네오소울 기타의 절대 공식! 엄지(또는 중지)로 6번줄, 약지 바레로 4·3·2번줄을 잡고 새끼손가락으로 9th/11th 해머온을 넣습니다.',
    },
    {
      id: 'a-m7',
      label: '5번줄 루트 (A-Form m7)',
      rootString: 5,
      offsets: [null, 0, 2, 0, 1, 0],
      fingers: [undefined, 1, 3, 1, 2, 1],
      barre: { offset: 0, fromString: 1, toString: 5 },
      tip: '가장 깔끔한 5번줄 m7 바레 폼. 4번줄에서 해머온 꾸밈음을 넣기 좋습니다.',
    },
    {
      id: 'd-m7',
      label: '4번줄 루트 (Drop-2)',
      rootString: 4,
      offsets: [null, null, 0, 2, 1, 1],
      fingers: [undefined, undefined, 1, 4, 2, 3],
      tip: '컴핑(반주)에서 가볍게 끊어 치기 좋은 상단 4현 보이싱입니다.',
    },
  ],
  m9: [
    {
      id: 'a-m9',
      label: '5번줄 루트 (네오소울 시그니처 m9)',
      rootString: 5,
      offsets: [null, 0, -2, 0, 0, null],
      fingers: [undefined, 2, 1, 3, 4, undefined],
      tip: '모든 네오소울/로우파이 트랙의 필수 m9! 중지(R)-검지(b3)-약지(b7)-새끼(9)로 잡으며 슬라이드 진입이 기가 막힙니다.',
    },
    {
      id: 'e-m9',
      label: '6번줄 루트 (1번줄 9th 강조)',
      rootString: 6,
      offsets: [0, null, 0, 0, 0, 2],
      fingers: [1, undefined, 2, 2, 2, 4],
      tip: '6번줄 m7 폼에 1번줄 2프렛 위(9th)를 새끼손가락으로 얹어 멜로디 감성을 살립니다.',
    },
  ],
  m11: [
    {
      id: 'e-m11',
      label: '6번줄 루트 (네오소울 m11)',
      rootString: 6,
      offsets: [0, null, 0, 0, -2, null],
      fingers: [2, undefined, 3, 4, 1, undefined],
      tip: '2번줄에 11음(완전4도)을 배치해 몽글몽글하게 울리는 전형적인 R&B/네오소울 기타 m11입니다.',
    },
    {
      id: 'a-m11',
      label: '5번줄 루트 (글래스퍼 스타일 m11)',
      rootString: 5,
      offsets: [null, 0, 0, 0, 1, 0],
      fingers: [undefined, 1, 1, 1, 2, 1],
      barre: { offset: 0, fromString: 1, toString: 5 },
      tip: '검지 바레 + 중지 하나만 2번줄에 얹으면 완성! 5-4-3번줄의 4도 쌓기가 환상적입니다.',
    },
  ],
  '7': [
    {
      id: 'e-dom7',
      label: '6번줄 루트 (재즈 쉘 7)',
      rootString: 6,
      offsets: [0, null, 0, 1, 0, null],
      fingers: [1, undefined, 2, 4, 3, undefined],
      tip: '군더더기 없는 4성부 도미넌트 쉘 보이싱입니다.',
    },
    {
      id: 'a-dom7',
      label: '5번줄 루트 (A-Form 7)',
      rootString: 5,
      offsets: [null, 0, 2, 0, 2, 0],
      fingers: [undefined, 1, 3, 1, 4, 1],
      barre: { offset: 0, fromString: 1, toString: 5 },
      tip: '5번줄 기준 기본 도미넌트 7th 폼입니다.',
    },
  ],
  '9': [
    {
      id: 'a-dom9',
      label: '5번줄 루트 (펑크/소울 9th)',
      rootString: 5,
      offsets: [null, 0, -1, 0, 0, 0],
      fingers: [undefined, 2, 1, 3, 3, 3],
      tip: '중지(5번줄)-검지(4번줄)-약지 바레(3·2·1번줄)! 펑크, 소울, 로우파이 만능 도미넌트 폼입니다.',
    },
    {
      id: 'e-dom9',
      label: '6번줄 루트 (6현 9th)',
      rootString: 6,
      offsets: [0, null, 0, 1, 0, 2],
      fingers: [1, undefined, 2, 3, 1, 4],
      tip: '6번줄 7th 폼에 1번줄 9음을 추가한 보이싱입니다.',
    },
  ],
  '13': [
    {
      id: 'e-dom13',
      label: '6번줄 루트 (네오소울 필수 13)',
      rootString: 6,
      offsets: [0, null, 0, 1, 2, null],
      fingers: [1, undefined, 2, 3, 4, undefined],
      tip: '2-5-1에서 V 코드에 무조건 통하는 #1 재즈/네오소울 13th 폼! R-b7-3-13의 완벽한 균형.',
    },
    {
      id: 'a-dom13',
      label: '5번줄 루트 (9+13 풀 보이싱)',
      rootString: 5,
      offsets: [null, 0, -1, 0, 0, 2],
      fingers: [undefined, 2, 1, 3, 3, 4],
      tip: '5번줄 9th 폼에 새끼손가락으로 1번줄 13th를 얹어 화려한 해결감을 줍니다.',
    },
  ],
  '9sus4': [
    {
      id: 'a-9sus4',
      label: '5번줄 루트 (원-바레 9sus4)',
      rootString: 5,
      offsets: [null, 0, 0, 0, 0, 0],
      fingers: [undefined, 1, 1, 1, 1, 1],
      barre: { offset: 0, fromString: 1, toString: 5 },
      tip: '검지 하나로 5~1번줄을 한 프렛에 쭉 누르는 마법의 소울 9sus4! 여기서 2번줄을 올리면 바로 13으로 이어집니다.',
    },
    {
      id: 'e-9sus4',
      label: '6번줄 루트 (쉘 9sus4)',
      rootString: 6,
      offsets: [0, null, 0, -1, -2, null],
      fingers: [3, undefined, 4, 2, 1, undefined],
      tip: '6번줄 루트 위에서 b7-9-11이 따뜻하게 퍼지는 가스펠 9sus4 폼입니다.',
    },
  ],
  '7#9': [
    {
      id: 'a-7s9',
      label: '5번줄 루트 (헨드릭스/네오소울 7#9)',
      rootString: 5,
      offsets: [null, 0, -1, 0, 1, null],
      fingers: [undefined, 2, 1, 3, 4, undefined],
      tip: '5번줄 9th 폼에서 2번줄만 반음(1프렛) 올린 전설의 7#9! 마이너 코드로 해결할 때 강렬한 소울 텐션을 줍니다.',
    },
    {
      id: 'd-7s9',
      label: '4번줄 루트 (상단 얼터드)',
      rootString: 4,
      offsets: [null, null, 0, -1, 1, 1],
      fingers: [undefined, undefined, 2, 1, 3, 4],
      tip: '하이 포지션에서 찰랑거리는 네오소울 턴어라운드용 4현 7#9입니다.',
    },
  ],
  '7b9': [
    {
      id: 'a-7b9',
      label: '5번줄 루트 (재즈 7b9)',
      rootString: 5,
      offsets: [null, 0, -1, 0, -1, null],
      fingers: [undefined, 2, 1, 3, 1, undefined],
      tip: '검지로 4·2번줄을 누르는 컴팩트 7b9! 마이너 2-5-1에서 V 코드로 쓰면 애절한 해결이 됩니다.',
    },
    {
      id: 'e-7b9',
      label: '6번줄 루트 (6현 7b9)',
      rootString: 6,
      offsets: [0, null, 0, 1, 0, 1],
      fingers: [1, undefined, 2, 3, 1, 4],
      tip: '1번줄에 b9 탑노트가 뚜렷하게 들리는 6번줄 7b9 보이싱입니다.',
    },
  ],
  '7#5': [
    {
      id: 'e-7s5',
      label: '6번줄 루트 (가스펠 7#5)',
      rootString: 6,
      offsets: [0, null, 0, 1, 1, null],
      fingers: [1, undefined, 2, 3, 4, undefined],
      tip: '6번줄 13 폼에서 2번줄을 반음 내리면 바로 7#5(7b13)! 네오소울에서 가장 사랑받는 얼터드 그립입니다.',
    },
    {
      id: 'a-7s5',
      label: '5번줄 루트 (쉘 7#5)',
      rootString: 5,
      offsets: [null, 0, -1, 0, null, 1],
      fingers: [undefined, 2, 1, 3, undefined, 4],
      tip: '1번줄 #5 텐션이 다음 코드의 9음으로 자연스럽게 이어집니다.',
    },
  ],
  m7b5: [
    {
      id: 'e-m7b5',
      label: '6번줄 루트 (마이너 2-5-1 ø7)',
      rootString: 6,
      offsets: [0, null, 0, 0, -1, null],
      fingers: [2, undefined, 3, 4, 1, undefined],
      tip: '6번줄 m7 폼에서 2번줄(5음)만 반음 낮춘 형태! 바로 V7#9로 넘어가기 최적의 위치입니다.',
    },
    {
      id: 'a-m7b5',
      label: '5번줄 루트 (A-Form ø7)',
      rootString: 5,
      offsets: [null, 0, 1, 0, 1, null],
      fingers: [undefined, 1, 3, 2, 4, undefined],
      tip: '5번줄 기준 가장 많이 쓰이는 하프 디미니쉬드 폼입니다.',
    },
  ],
  dim7: [
    {
      id: 'e-dim7',
      label: '6번줄 루트 (패싱 dim7)',
      rootString: 6,
      offsets: [0, null, -1, 0, -1, null],
      fingers: [2, undefined, 1, 3, 1, undefined],
      tip: '반음 상행 패싱 코드의 핵심! 3프렛 간격으로 평행 이동해도 모두 같은 구성음이 되는 대칭 코드입니다.',
    },
    {
      id: 'a-dim7',
      label: '5번줄 루트 (A-Form dim7)',
      rootString: 5,
      offsets: [null, 0, 1, -1, 1, null],
      fingers: [undefined, 2, 3, 1, 4, undefined],
      tip: '5번줄 루트 진행 사이를 부드럽게 연결하는 감7화음 패싱 폼입니다.',
    },
  ],
};

function classifyIntervalFromRoot(semitoneDiff: number, quality: ChordQuality): { label: string; role: IntervalRole } {
  const pc = ((semitoneDiff % 12) + 12) % 12;
  const info = CHORD_QUALITIES[quality];
  const exact = info.intervals.find((i) => ((i.semitones % 12) + 12) % 12 === pc);
  if (exact) return { label: exact.label, role: exact.role };

  const fallback: Record<number, { label: string; role: IntervalRole }> = {
    0: { label: 'R', role: 'root' },
    1: { label: 'b9', role: 'tension' },
    2: { label: '9', role: 'tension' },
    3: { label: quality === '7#9' ? '#9' : 'b3', role: quality === '7#9' ? 'tension' : 'third' },
    4: { label: '3', role: 'third' },
    5: { label: '11', role: 'tension' },
    6: { label: 'b5', role: 'fifth' },
    7: { label: '5', role: 'fifth' },
    8: { label: '#5', role: 'fifth' },
    9: { label: quality === 'dim7' ? 'bb7' : '13', role: quality === 'dim7' ? 'seventh' : 'tension' },
    10: { label: 'b7', role: 'seventh' },
    11: { label: '7', role: 'seventh' },
  };
  return fallback[pc];
}

export function getGuitarVoicings(
  root: number,
  quality: ChordQuality,
  preferSharps = false
): GuitarVoicing[] {
  const pc = ((root % 12) + 12) % 12;
  const templates = GUITAR_SHAPES[quality];

  return templates.map((tpl) => {
    const rootStrIndex = tpl.rootString === 6 ? 0 : tpl.rootString === 5 ? 1 : 2;
    const openPc = GUITAR_OPEN_MIDI[rootStrIndex] % 12;
    let rootFret = (pc - openPc + 12) % 12;

    const validOffsets = tpl.offsets.filter((o): o is number => o !== null);
    const minOffset = Math.min(...validOffsets);
    if (rootFret + minOffset < 0) {
      rootFret += 12;
    }
    // Avoid awkward 0-fret movable shapes if a barre is needed at fret 0
    if (rootFret === 0 && minOffset < 0) {
      rootFret = 12;
    }

    const strings: GuitarStringNote[] = tpl.offsets.map((offset, stringIndex) => {
      if (offset === null) {
        return {
          stringIndex,
          fret: null,
          midi: null,
          noteName: null,
          intervalLabel: null,
          role: null,
        };
      }
      const fret = rootFret + offset;
      const midi = GUITAR_OPEN_MIDI[stringIndex] + fret;
      const notePc = midi % 12;
      const { label, role } = classifyIntervalFromRoot(notePc - pc, quality);
      return {
        stringIndex,
        fret,
        midi,
        noteName: getNoteName(notePc, preferSharps),
        intervalLabel: label,
        role,
        finger: fret === 0 ? undefined : tpl.fingers?.[stringIndex],
      };
    });

    const frettedPositions = strings
      .map((s) => s.fret)
      .filter((f): f is number => f !== null && f > 0);
    const minFret = frettedPositions.length ? Math.min(...frettedPositions) : 1;
    const maxFret = frettedPositions.length ? Math.max(...frettedPositions) : 4;
    const baseFret = maxFret <= 5 ? 1 : minFret;

    const barre =
      tpl.barre && rootFret + tpl.barre.offset > 0
        ? {
            fret: rootFret + tpl.barre.offset,
            fromString: tpl.barre.fromString,
            toString: tpl.barre.toString,
          }
        : undefined;

    return {
      id: tpl.id,
      label: tpl.label,
      rootString: tpl.rootString,
      baseFret,
      strings,
      barre,
      tip: tpl.tip,
    };
  });
}

/** Pick the most natural mid-neck voicing index (prefers frets 2..9) */
export function getRecommendedGuitarVoicingIndex(voicings: GuitarVoicing[]): number {
  let bestIdx = 0;
  let bestScore = Infinity;
  voicings.forEach((v, idx) => {
    const frets = v.strings.map((s) => s.fret).filter((f): f is number => f !== null && f > 0);
    const avg = frets.length ? frets.reduce((a, b) => a + b, 0) / frets.length : 1;
    // Prefer center of neck around fret 5, slight bonus to first signature template
    const score = Math.abs(avg - 5.2) + idx * 0.6;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

/** Format 6-string ASCII TAB lines (High e on top, Low E on bottom) for a single voicing */
export function formatGuitarTabLines(voicing: GuitarVoicing): string[] {
  // Display top-to-bottom: 1st string (e) down to 6th string (E)
  const displayOrder = [5, 4, 3, 2, 1, 0];
  return displayOrder.map((strIdx) => {
    const label = GUITAR_STRING_NAMES[strIdx];
    const fret = voicing.strings[strIdx].fret;
    const cell = fret === null ? 'x-' : fret >= 10 ? `${fret}` : `${fret}-`;
    return `${label}|--${cell}--|`;
  });
}

/** Computes a Roman numeral label relative to a key root (Major reference) */
export function getRomanNumeral(chordRoot: number, quality: ChordQuality, keyRoot: number): string {
  const diff = ((chordRoot - keyRoot) % 12 + 12) % 12;
  const degreeNames: Record<number, string> = {
    0: 'I',
    1: 'bII',
    2: 'II',
    3: 'bIII',
    4: 'III',
    5: 'IV',
    6: '#IV',
    7: 'V',
    8: 'bVI',
    9: 'VI',
    10: 'bVII',
    11: 'VII',
  };
  const base = degreeNames[diff];
  const isMinorFamily = quality === 'min' || quality === 'm7' || quality === 'm9' || quality === 'm11' || quality === 'm7b5';
  const isDim = quality === 'dim7';

  const numeral = isMinorFamily || isDim ? base.toLowerCase() : base;
  const suffixMap: Record<ChordQuality, string> = {
    maj: '',
    min: '',
    maj7: 'maj7',
    maj9: 'maj9',
    maj13: 'maj13',
    '6/9': '6/9',
    m7: '7',
    m9: '9',
    m11: '11',
    '7': '7',
    '9': '9',
    '13': '13',
    '9sus4': '9sus4',
    '7#9': '7#9',
    '7b9': '7b9',
    '7#5': '7#5',
    m7b5: 'ø7',
    dim7: '°7',
  };

  return `${numeral}${suffixMap[quality]}`;
}
