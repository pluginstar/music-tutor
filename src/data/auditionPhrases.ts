import { AuditionCategory, AuditionNoteEvent, AuditionPhrase, AuditionPhraseMode } from '../types/music';
import { FAMOUS_AUDITION_PHRASES } from './famousPhrases';

export interface AuditionCategoryMeta {
  id: AuditionCategory;
  label: string;
  koreanLabel: string;
  shortDesc: string;
  keyRangeHint: string;
}

export const AUDITION_CATEGORIES: AuditionCategoryMeta[] = [
  {
    id: 'piano',
    label: 'Piano',
    koreanLabel: '피아노',
    shortDesc: '그랜드 · 펠트 · 업라이트 음색 및 다이내믹 확인',
    keyRangeHint: 'C3 – C5 중심',
  },
  {
    id: 'ep',
    label: 'EP',
    koreanLabel: '일렉트릭 피아노',
    shortDesc: 'Rhodes · Wurlitzer 타인 어택과 따뜻한 중음 확인',
    keyRangeHint: 'C3 – G5 중심',
  },
  {
    id: 'pad',
    label: 'Pad',
    koreanLabel: '패드',
    shortDesc: '어택 타임 · 필터 열림 · 스테레오 공간감 확인',
    keyRangeHint: 'C3 – G5 오픈 보이싱',
  },
  {
    id: 'guitar',
    label: 'Guitar',
    koreanLabel: '기타',
    shortDesc: '건반에서 기타답게 들리는 아르페지오 · 촙 리프',
    keyRangeHint: 'E3 – E5 중심',
  },
  {
    id: 'bass',
    label: 'Bass',
    koreanLabel: '베이스',
    shortDesc: '저음 펀치감 · 서브 에너지 · 옥타브 밸런스 확인',
    keyRangeHint: 'E1 – E3 저음역',
  },
  {
    id: 'drum',
    label: 'Drum',
    koreanLabel: '드럼 (GM 건반)',
    shortDesc: 'Ableton Drum Rack / GM 표준 건반 매핑 기준 패턴',
    keyRangeHint: 'C1(MIDI 36) – D#2',
  },
];

// Helper to cleanly build chord hits
function chordEvents(
  step: number,
  durationSteps: number,
  midis: number[],
  hand: 'lh' | 'rh',
  velocity = 0.82,
  groupIndex?: number
): AuditionNoteEvent[] {
  return midis.map((midi) => ({
    step,
    durationSteps,
    midi,
    hand,
    velocity,
    groupIndex,
  }));
}

const BASIC_RAW_PHRASES: Array<Omit<AuditionPhrase, 'mode'>> = [
  // =========================================================================
  // 1. PIANO
  // =========================================================================
  {
    id: 'piano-pop-ballad',
    category: 'piano',
    title: '팝 발라드 국룰 4코드',
    englishTag: 'C – G – Am – F',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 84,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '누구나 들으면 바로 아는 가장 익숙한 발라드 코드 진행. 피아노 프리셋의 기본 톤, 중저음 울림, 서스테인 길이를 3초 만에 파악할 수 있습니다.',
    handGuide: {
      left: 'C3 → G2 → A2 → F2 (한 음씩 길게)',
      right: 'C4-E4-G4 → B3-D4-G4 → C4-E4-A4 → C4-F4-A4',
      tip: '오른손은 거의 제자리에서 손가락만 1~2개씩 바꿔 누르면 자연스럽게 연결됩니다.',
    },
    checkpoints: ['중저음 바디감', '코드 밸런스', '서스테인 여운'],
    steps: [
      {
        label: '1. C',
        sublabel: 'C3 + C4·E4·G4',
        startStep: 0,
        midis: [
          { midi: 48, hand: 'lh', velocity: 0.82 },
          { midi: 60, hand: 'rh', velocity: 0.8 },
          { midi: 64, hand: 'rh', velocity: 0.82 },
          { midi: 67, hand: 'rh', velocity: 0.85 },
        ],
      },
      {
        label: '2. G/B',
        sublabel: 'G2 + B3·D4·G4',
        startStep: 8,
        midis: [
          { midi: 43, hand: 'lh', velocity: 0.82 },
          { midi: 59, hand: 'rh', velocity: 0.78 },
          { midi: 62, hand: 'rh', velocity: 0.8 },
          { midi: 67, hand: 'rh', velocity: 0.84 },
        ],
      },
      {
        label: '3. Am',
        sublabel: 'A2 + C4·E4·A4',
        startStep: 16,
        midis: [
          { midi: 45, hand: 'lh', velocity: 0.82 },
          { midi: 60, hand: 'rh', velocity: 0.8 },
          { midi: 64, hand: 'rh', velocity: 0.82 },
          { midi: 69, hand: 'rh', velocity: 0.85 },
        ],
      },
      {
        label: '4. F',
        sublabel: 'F2 + C4·F4·A4',
        startStep: 24,
        midis: [
          { midi: 41, hand: 'lh', velocity: 0.82 },
          { midi: 60, hand: 'rh', velocity: 0.78 },
          { midi: 65, hand: 'rh', velocity: 0.82 },
          { midi: 69, hand: 'rh', velocity: 0.84 },
        ],
      },
    ],
    events: [
      // Bar 1: C (0..7) & G (8..15)
      ...chordEvents(0, 8, [48], 'lh', 0.82, 0),
      ...chordEvents(0, 4, [60, 64, 67], 'rh', 0.84, 0),
      ...chordEvents(4, 2, [60, 64, 67], 'rh', 0.68, 0),
      ...chordEvents(6, 2, [64, 67], 'rh', 0.74, 0),

      ...chordEvents(8, 8, [43], 'lh', 0.82, 1),
      ...chordEvents(8, 4, [59, 62, 67], 'rh', 0.82, 1),
      ...chordEvents(12, 2, [59, 62, 67], 'rh', 0.66, 1),
      ...chordEvents(14, 2, [62, 67], 'rh', 0.74, 1),

      // Bar 2: Am (16..23) & F (24..31)
      ...chordEvents(16, 8, [45], 'lh', 0.82, 2),
      ...chordEvents(16, 4, [60, 64, 69], 'rh', 0.84, 2),
      ...chordEvents(20, 2, [60, 64, 69], 'rh', 0.68, 2),
      ...chordEvents(22, 2, [64, 69], 'rh', 0.75, 2),

      ...chordEvents(24, 8, [41], 'lh', 0.82, 3),
      ...chordEvents(24, 4, [60, 65, 69], 'rh', 0.82, 3),
      ...chordEvents(28, 4, [60, 65, 69], 'rh', 0.72, 3),
    ],
  },
  {
    id: 'piano-felt-arpeggio',
    category: 'piano',
    title: '감성 OST 아르페지오',
    englishTag: 'Fmaj7 – G6 – Em7 – Am7',
    difficulty: '쉬움',
    whiteKeysOnly: true,
    bpm: 88,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '영화 음악·지브리 스타일의 맑은 8비트 펼침화음. 펠트 피아노나 리버브가 걸린 감성 그랜드 프리셋의 고음 맑기와 노트 분리도를 확인하기 좋습니다.',
    handGuide: {
      left: 'F2-C3 → G2-D3 → E2-B2 → A2-E3 (5도 간격)',
      right: '한 음씩 위아래로 맑게 굴리기 (A4-G4-E4)',
      tip: '페달을 밟고 치는 느낌으로 각 음이 겹치며 퍼지는 잔향을 들어보세요.',
    },
    checkpoints: ['고음부 맑기', '노트 분리도', '해머 노이즈·잔향'],
    steps: [
      {
        label: '1. Fmaj7',
        sublabel: 'F2·C3 + E4·A4·G4',
        startStep: 0,
        midis: [
          { midi: 41, hand: 'lh' },
          { midi: 48, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 69, hand: 'rh' },
        ],
      },
      {
        label: '2. G6',
        sublabel: 'G2·D3 + D4·G4·E4',
        startStep: 8,
        midis: [
          { midi: 43, hand: 'lh' },
          { midi: 50, hand: 'lh' },
          { midi: 62, hand: 'rh' },
          { midi: 67, hand: 'rh' },
        ],
      },
      {
        label: '3. Em7',
        sublabel: 'E2·B2 + D4·G4·B4',
        startStep: 16,
        midis: [
          { midi: 40, hand: 'lh' },
          { midi: 47, hand: 'lh' },
          { midi: 62, hand: 'rh' },
          { midi: 71, hand: 'rh' },
        ],
      },
      {
        label: '4. Am9',
        sublabel: 'A2·E3 + G4·B4·C5',
        startStep: 24,
        midis: [
          { midi: 45, hand: 'lh' },
          { midi: 52, hand: 'lh' },
          { midi: 67, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
    ],
    events: [
      // Fmaj7
      { step: 0, durationSteps: 8, midi: 41, hand: 'lh', velocity: 0.78, groupIndex: 0 },
      { step: 2, durationSteps: 6, midi: 48, hand: 'lh', velocity: 0.66, groupIndex: 0 },
      { step: 0, durationSteps: 4, midi: 64, hand: 'rh', velocity: 0.76, groupIndex: 0 },
      { step: 2, durationSteps: 4, midi: 69, hand: 'rh', velocity: 0.82, groupIndex: 0 },
      { step: 4, durationSteps: 4, midi: 67, hand: 'rh', velocity: 0.74, groupIndex: 0 },
      { step: 6, durationSteps: 2, midi: 64, hand: 'rh', velocity: 0.68, groupIndex: 0 },
      // G6
      { step: 8, durationSteps: 8, midi: 43, hand: 'lh', velocity: 0.78, groupIndex: 1 },
      { step: 10, durationSteps: 6, midi: 50, hand: 'lh', velocity: 0.66, groupIndex: 1 },
      { step: 8, durationSteps: 4, midi: 62, hand: 'rh', velocity: 0.76, groupIndex: 1 },
      { step: 10, durationSteps: 4, midi: 67, hand: 'rh', velocity: 0.82, groupIndex: 1 },
      { step: 12, durationSteps: 4, midi: 64, hand: 'rh', velocity: 0.72, groupIndex: 1 },
      { step: 14, durationSteps: 2, midi: 62, hand: 'rh', velocity: 0.68, groupIndex: 1 },
      // Em7
      { step: 16, durationSteps: 8, midi: 40, hand: 'lh', velocity: 0.78, groupIndex: 2 },
      { step: 18, durationSteps: 6, midi: 47, hand: 'lh', velocity: 0.66, groupIndex: 2 },
      { step: 16, durationSteps: 4, midi: 62, hand: 'rh', velocity: 0.76, groupIndex: 2 },
      { step: 18, durationSteps: 4, midi: 67, hand: 'rh', velocity: 0.82, groupIndex: 2 },
      { step: 20, durationSteps: 4, midi: 71, hand: 'rh', velocity: 0.85, groupIndex: 2 },
      { step: 22, durationSteps: 2, midi: 67, hand: 'rh', velocity: 0.7, groupIndex: 2 },
      // Am9
      { step: 24, durationSteps: 8, midi: 45, hand: 'lh', velocity: 0.78, groupIndex: 3 },
      { step: 26, durationSteps: 6, midi: 52, hand: 'lh', velocity: 0.68, groupIndex: 3 },
      { step: 24, durationSteps: 4, midi: 67, hand: 'rh', velocity: 0.78, groupIndex: 3 },
      { step: 26, durationSteps: 4, midi: 71, hand: 'rh', velocity: 0.82, groupIndex: 3 },
      { step: 28, durationSteps: 4, midi: 72, hand: 'rh', velocity: 0.86, groupIndex: 3 },
    ],
  },
  {
    id: 'piano-dynamic-touch',
    category: 'piano',
    title: '다이내믹 강약 테스트 (약 → 강)',
    englishTag: 'Velocity & Attack Check',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 92,
    totalSteps: 16,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '같은 코드를 여리게(pp) 치다가 점점 세게(ff) 쳐서, 건반 터치 세기에 따라 피아노 음색이 얼마나 밝게 열리는지 확인하는 체크 프레이즈입니다.',
    handGuide: {
      left: 'C3 → F2 (옥타브 또는 단음)',
      right: 'E4-G4-C5를 점점 세게 4번 타건',
      tip: '실제 건반에서도 처음 두 번은 아주 살살, 뒤 두 번은 힘 있게 눌러 필터/샘플 레이어 변화를 들어보세요.',
    },
    checkpoints: ['벨로시티 반응성', '강타 시 어택감', '약음 부드러움'],
    steps: [
      {
        label: '1. pp (아주 약하게)',
        sublabel: 'C3 + E4·G4·C5',
        startStep: 0,
        midis: [
          { midi: 48, hand: 'lh', velocity: 0.32 },
          { midi: 64, hand: 'rh', velocity: 0.34 },
          { midi: 67, hand: 'rh', velocity: 0.34 },
          { midi: 72, hand: 'rh', velocity: 0.36 },
        ],
      },
      {
        label: '2. mp (부드럽게)',
        sublabel: 'C3 + E4·G4·C5',
        startStep: 4,
        midis: [
          { midi: 48, hand: 'lh', velocity: 0.56 },
          { midi: 64, hand: 'rh', velocity: 0.58 },
          { midi: 67, hand: 'rh', velocity: 0.58 },
          { midi: 72, hand: 'rh', velocity: 0.6 },
        ],
      },
      {
        label: '3. mf (또렷하게)',
        sublabel: 'F2 + F4·A4·C5',
        startStep: 8,
        midis: [
          { midi: 41, hand: 'lh', velocity: 0.78 },
          { midi: 65, hand: 'rh', velocity: 0.8 },
          { midi: 69, hand: 'rh', velocity: 0.8 },
          { midi: 72, hand: 'rh', velocity: 0.82 },
        ],
      },
      {
        label: '4. ff (강하게)',
        sublabel: 'G2 + G4·B4·D5',
        startStep: 12,
        midis: [
          { midi: 43, hand: 'lh', velocity: 0.98 },
          { midi: 67, hand: 'rh', velocity: 0.98 },
          { midi: 71, hand: 'rh', velocity: 0.98 },
          { midi: 74, hand: 'rh', velocity: 1.0 },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 4, [48], 'lh', 0.34, 0),
      ...chordEvents(0, 4, [64, 67, 72], 'rh', 0.35, 0),
      ...chordEvents(4, 4, [48], 'lh', 0.58, 1),
      ...chordEvents(4, 4, [64, 67, 72], 'rh', 0.6, 1),
      ...chordEvents(8, 4, [41], 'lh', 0.8, 2),
      ...chordEvents(8, 4, [65, 69, 72], 'rh', 0.82, 2),
      ...chordEvents(12, 4, [43], 'lh', 0.98, 3),
      ...chordEvents(12, 4, [67, 71, 74], 'rh', 1.0, 3),
    ],
  },
  {
    id: 'piano-lofi-jazz',
    category: 'piano',
    title: '로우파이 재즈 2-5-1',
    englishTag: 'Dm9 – G13 – Cmaj9',
    difficulty: '감성',
    whiteKeysOnly: true,
    bpm: 78,
    swing: 22,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '흰건반만으로 잡는 세련된 재즈 9th 보이싱. 업라이트·로우파이 피아노에서 음들이 뭉치지 않고 따뜻하게 섞이는지 확인합니다.',
    handGuide: {
      left: 'D3 → G2 → C3 (루트만 편안하게)',
      right: 'F4-A4-C5-E5 → F4-A4-B4-E5 → E4-G4-B4-D5',
      tip: 'Dm9에서 G13으로 갈 때 오른손 C5만 B4로 반음 내리면 끝! 정말 치기 쉽습니다.',
    },
    checkpoints: ['텐션 음 뭉침 여부', '따뜻한 중음 배음', '로우파이 무드'],
    steps: [
      {
        label: '1. Dm9',
        sublabel: 'D3 + F4·A4·C5·E5',
        startStep: 0,
        midis: [
          { midi: 50, hand: 'lh' },
          { midi: 65, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 72, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
      {
        label: '2. G13',
        sublabel: 'G2 + F4·A4·B4·E5',
        startStep: 8,
        midis: [
          { midi: 43, hand: 'lh' },
          { midi: 65, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
      {
        label: '3. Cmaj9',
        sublabel: 'C3 + E4·G4·B4·D5',
        startStep: 16,
        midis: [
          { midi: 48, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 67, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 74, hand: 'rh' },
        ],
      },
      {
        label: '4. Am9',
        sublabel: 'A2 + G4·B4·C5·E5',
        startStep: 24,
        midis: [
          { midi: 45, hand: 'lh' },
          { midi: 67, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 72, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [50], 'lh', 0.78, 0),
      ...chordEvents(0, 6, [65, 69, 72, 76], 'rh', 0.78, 0),
      ...chordEvents(8, 8, [43], 'lh', 0.78, 1),
      ...chordEvents(8, 6, [65, 69, 71, 76], 'rh', 0.76, 1),
      ...chordEvents(16, 8, [48], 'lh', 0.8, 2),
      ...chordEvents(16, 8, [64, 67, 71, 74], 'rh', 0.8, 2),
      ...chordEvents(24, 8, [45], 'lh', 0.76, 3),
      ...chordEvents(24, 6, [67, 71, 72, 76], 'rh', 0.74, 3),
    ],
  },

  // =========================================================================
  // 2. EP (ELECTRIC PIANO)
  // =========================================================================
  {
    id: 'ep-neosoul-251',
    category: 'ep',
    title: '로즈(Rhodes) 정석 2-5-1',
    englishTag: 'Dm9 – G13 – Cmaj9',
    difficulty: '감성',
    whiteKeysOnly: true,
    bpm: 82,
    swing: 26,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      'EP 프리셋을 불러오면 프로듀서들이 습관처럼 치는 네오소울 코드. 로즈 특유의 맑은 타인(종소리) 어택과 따뜻한 바디감을 단번에 판단합니다.',
    handGuide: {
      left: 'D3 → G2 → C3 → A2',
      right: 'F4-A4-C5-E5 → F4-A4-B4-E5 → E4-G4-B4-D5',
      tip: '화음을 한 번에 딱 누르기보다 저음부터 고음으로 살짝 굴려 치면(아르페지오) EP 매력이 배가 됩니다.',
    },
    checkpoints: ['타인(벨) 어택', '중음 따뜻함', '트레몰로/코러스'],
    steps: [
      {
        label: '1. Dm9',
        sublabel: 'D3 + F4·A4·C5·E5',
        startStep: 0,
        midis: [
          { midi: 50, hand: 'lh' },
          { midi: 65, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 72, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
      {
        label: '2. G13',
        sublabel: 'G2 + F4·A4·B4·E5',
        startStep: 8,
        midis: [
          { midi: 43, hand: 'lh' },
          { midi: 65, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
      {
        label: '3. Cmaj9',
        sublabel: 'C3 + E4·G4·B4·D5',
        startStep: 16,
        midis: [
          { midi: 48, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 67, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 74, hand: 'rh' },
        ],
      },
      {
        label: '4. Cmaj9 (탑노트)',
        sublabel: 'E5 – D5 멜로디 터치',
        startStep: 24,
        midis: [
          { midi: 48, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [50], 'lh', 0.82, 0),
      ...chordEvents(0, 5, [65, 69, 72, 76], 'rh', 0.82, 0),
      ...chordEvents(6, 2, [65, 69, 72, 76], 'rh', 0.62, 0),

      ...chordEvents(8, 8, [43], 'lh', 0.82, 1),
      ...chordEvents(8, 6, [65, 69, 71, 76], 'rh', 0.8, 1),

      ...chordEvents(16, 16, [48], 'lh', 0.84, 2),
      ...chordEvents(16, 8, [64, 67, 71, 74], 'rh', 0.84, 2),
      { step: 24, durationSteps: 4, midi: 76, hand: 'rh', velocity: 0.78, groupIndex: 3 },
      { step: 28, durationSteps: 4, midi: 74, hand: 'rh', velocity: 0.72, groupIndex: 3 },
    ],
  },
  {
    id: 'ep-citypop-walkdown',
    category: 'ep',
    title: '시티팝 / R&B 반짝이는 하행',
    englishTag: 'Fmaj7 – Em7 – Dm7 – Cmaj7',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 96,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '똑같은 손 모양 그대로 흰건반 한 칸씩 내려오는 초간단 진행. 치기는 너무 쉬운데 EP 특유의 몽글하고 세련된 코러스 질감이 확 살아납니다.',
    handGuide: {
      left: 'F2 → E2 → D2 → C2 (차례대로 내려오기)',
      right: 'A4-C5-E5 → G4-B4-D5 → F4-A4-C5 → E4-G4-B4',
      tip: '오른손 1-3-5 손가락 간격을 고정하고 왼쪽으로 한 칸씩 평행 이동만 하세요!',
    },
    checkpoints: ['코러스·페이저 질감', '부드러운 디케이', '화음 투명도'],
    steps: [
      {
        label: '1. Fmaj7',
        sublabel: 'F2 + A4·C5·E5',
        startStep: 0,
        midis: [
          { midi: 41, hand: 'lh' },
          { midi: 69, hand: 'rh' },
          { midi: 72, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
      {
        label: '2. Em7',
        sublabel: 'E2 + G4·B4·D5',
        startStep: 8,
        midis: [
          { midi: 40, hand: 'lh' },
          { midi: 67, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 74, hand: 'rh' },
        ],
      },
      {
        label: '3. Dm7',
        sublabel: 'D2 + F4·A4·C5',
        startStep: 16,
        midis: [
          { midi: 38, hand: 'lh' },
          { midi: 65, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
      {
        label: '4. Cmaj7',
        sublabel: 'C2 + E4·G4·B4',
        startStep: 24,
        midis: [
          { midi: 36, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 67, hand: 'rh' },
          { midi: 71, hand: 'rh' },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [41], 'lh', 0.8, 0),
      ...chordEvents(0, 6, [69, 72, 76], 'rh', 0.82, 0),
      ...chordEvents(6, 2, [69, 72, 76], 'rh', 0.65, 0),

      ...chordEvents(8, 8, [40], 'lh', 0.8, 1),
      ...chordEvents(8, 6, [67, 71, 74], 'rh', 0.8, 1),
      ...chordEvents(14, 2, [67, 71, 74], 'rh', 0.65, 1),

      ...chordEvents(16, 8, [38], 'lh', 0.8, 2),
      ...chordEvents(16, 6, [65, 69, 72], 'rh', 0.8, 2),
      ...chordEvents(22, 2, [65, 69, 72], 'rh', 0.65, 2),

      ...chordEvents(24, 8, [36], 'lh', 0.82, 3),
      ...chordEvents(24, 8, [64, 67, 71], 'rh', 0.84, 3),
    ],
  },
  {
    id: 'ep-wurli-funk',
    category: 'ep',
    title: '월리처 펑키 스타카토',
    englishTag: 'Am7 – D9 Bark Groove',
    difficulty: '쉬움',
    bpm: 102,
    swing: 18,
    totalSteps: 16,
    defaultKeyLabel: 'A Dorian',
    description:
      '짧고 쫀득하게 끊어 치는 16비트 펑크 그루브. 강하게 칠 때 찢어지는 월리처·로즈 특유의 바크(Bark/드라이브) 반응을 체크하기 좋습니다.',
    handGuide: {
      left: 'A2 → D3 (짧게 톡톡)',
      right: 'G4-C5-E5 → F#4-C5-E5 (스타카토)',
      tip: '건반에서 손을 빨리 떼며 강하게 치면 EP 앰프 드라이브 질감이 확 드러납니다.',
    },
    checkpoints: ['벨로시티 드라이브(Bark)', '짧은 릴리즈 깔끔함', '리듬 펀치'],
    steps: [
      {
        label: '1. Am7 (강)',
        sublabel: 'A2 + G4·C5·E5',
        startStep: 0,
        midis: [
          { midi: 45, hand: 'lh', velocity: 0.94 },
          { midi: 67, hand: 'rh', velocity: 0.92 },
          { midi: 72, hand: 'rh', velocity: 0.94 },
          { midi: 76, hand: 'rh', velocity: 0.95 },
        ],
      },
      {
        label: '2. Am7 (싱코)',
        sublabel: '엇박 짧은 스타카토',
        startStep: 6,
        midis: [
          { midi: 67, hand: 'rh', velocity: 0.78 },
          { midi: 72, hand: 'rh', velocity: 0.8 },
          { midi: 76, hand: 'rh', velocity: 0.82 },
        ],
      },
      {
        label: '3. D9 (강)',
        sublabel: 'D3 + F#4·C5·E5',
        startStep: 8,
        midis: [
          { midi: 50, hand: 'lh', velocity: 0.94 },
          { midi: 66, hand: 'rh', velocity: 0.92 },
          { midi: 72, hand: 'rh', velocity: 0.94 },
          { midi: 76, hand: 'rh', velocity: 0.95 },
        ],
      },
      {
        label: '4. D9 (턴어라운드)',
        sublabel: '마지막 박자 튕기기',
        startStep: 14,
        midis: [
          { midi: 66, hand: 'rh', velocity: 0.86 },
          { midi: 72, hand: 'rh', velocity: 0.88 },
          { midi: 76, hand: 'rh', velocity: 0.9 },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 2, [45], 'lh', 0.94, 0),
      ...chordEvents(0, 2, [67, 72, 76], 'rh', 0.94, 0),
      ...chordEvents(3, 1, [67, 72, 76], 'rh', 0.66, 0),
      ...chordEvents(6, 2, [45], 'lh', 0.8, 1),
      ...chordEvents(6, 2, [67, 72, 76], 'rh', 0.84, 1),

      ...chordEvents(8, 2, [50], 'lh', 0.94, 2),
      ...chordEvents(8, 2, [66, 72, 76], 'rh', 0.95, 2),
      ...chordEvents(11, 1, [66, 72, 76], 'rh', 0.68, 2),
      ...chordEvents(14, 2, [50], 'lh', 0.86, 3),
      ...chordEvents(14, 2, [66, 72, 76], 'rh', 0.9, 3),
    ],
  },
  {
    id: 'ep-lofi-twocord',
    category: 'ep',
    title: '새벽 로우파이 2코드 드림',
    englishTag: 'Am9 – Fmaj9',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 74,
    totalSteps: 32,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '딱 두 코드만 천천히 길게 눌러 들으며, 로우파이 EP 프리셋의 테이프 피치 흔들림(Wobble), 노이즈, 따뜻한 로우패스 필터 질감을 감상합니다.',
    handGuide: {
      left: 'A2 (길게) → F2 (길게)',
      right: 'G4-B4-C5-E5 → E4-G4-A4-C5',
      tip: '코드를 누른 채 2초 이상 가만히 유지하면서 소리가 사라지는 꼬리(Decay)를 집중해 들어보세요.',
    },
    checkpoints: ['서스테인 꼬리', '테이프 워블/노이즈', '포근한 로우패스'],
    steps: [
      {
        label: '1. Am9 (1마디)',
        sublabel: 'A2 + G4·B4·C5·E5',
        startStep: 0,
        midis: [
          { midi: 45, hand: 'lh', velocity: 0.76 },
          { midi: 67, hand: 'rh', velocity: 0.72 },
          { midi: 71, hand: 'rh', velocity: 0.74 },
          { midi: 72, hand: 'rh', velocity: 0.76 },
          { midi: 76, hand: 'rh', velocity: 0.78 },
        ],
      },
      {
        label: '2. Fmaj9 (2마디)',
        sublabel: 'F2 + E4·G4·A4·C5',
        startStep: 16,
        midis: [
          { midi: 41, hand: 'lh', velocity: 0.76 },
          { midi: 64, hand: 'rh', velocity: 0.72 },
          { midi: 67, hand: 'rh', velocity: 0.74 },
          { midi: 69, hand: 'rh', velocity: 0.76 },
          { midi: 72, hand: 'rh', velocity: 0.78 },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 15, [45], 'lh', 0.76, 0),
      ...chordEvents(0, 15, [67, 71, 72, 76], 'rh', 0.76, 0),
      ...chordEvents(16, 15, [41], 'lh', 0.76, 1),
      ...chordEvents(16, 15, [64, 67, 69, 72], 'rh', 0.76, 1),
    ],
  },

  // =========================================================================
  // 3. PAD
  // =========================================================================
  {
    id: 'pad-cinematic-swell',
    category: 'pad',
    title: '시네마틱 오픈 5도 스웰',
    englishTag: 'C5 – Am(add9) – Fmaj7',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 72,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '음 간격을 넓게 벌린(Open) 3~4음 패드 진행. 패드 프리셋의 어택 속도(얼마나 천천히 피어오르는지)와 스테레오 공간감을 가장 깔끔하게 확인합니다.',
    handGuide: {
      left: 'C3 → A2 → F2 → G2 (아주 천천히)',
      right: 'G4-C5-D5 (오른손은 거의 고정!)',
      tip: '패드는 음을 너무 많이 뭉쳐 누르면 탁해집니다. 왼손 1음 + 오른손 2~3음만 길게 눌러보세요.',
    },
    checkpoints: ['어택 타임(부드러운 진입)', '스테레오 넓이', '릴리즈 꼬리'],
    steps: [
      {
        label: '1. Cadd9',
        sublabel: 'C3 + G4·C5·D5',
        startStep: 0,
        midis: [
          { midi: 48, hand: 'lh', velocity: 0.78 },
          { midi: 67, hand: 'rh', velocity: 0.74 },
          { midi: 72, hand: 'rh', velocity: 0.76 },
          { midi: 74, hand: 'rh', velocity: 0.72 },
        ],
      },
      {
        label: '2. Am7(11)',
        sublabel: 'A2 + G4·C5·D5',
        startStep: 8,
        midis: [
          { midi: 45, hand: 'lh', velocity: 0.78 },
          { midi: 67, hand: 'rh', velocity: 0.74 },
          { midi: 72, hand: 'rh', velocity: 0.76 },
          { midi: 74, hand: 'rh', velocity: 0.72 },
        ],
      },
      {
        label: '3. Fmaj7(13)',
        sublabel: 'F2 + A4·C5·E5',
        startStep: 16,
        midis: [
          { midi: 41, hand: 'lh', velocity: 0.78 },
          { midi: 69, hand: 'rh', velocity: 0.74 },
          { midi: 72, hand: 'rh', velocity: 0.76 },
          { midi: 76, hand: 'rh', velocity: 0.74 },
        ],
      },
      {
        label: '4. Gsus4',
        sublabel: 'G2 + G4·C5·D5',
        startStep: 24,
        midis: [
          { midi: 43, hand: 'lh', velocity: 0.78 },
          { midi: 67, hand: 'rh', velocity: 0.74 },
          { midi: 72, hand: 'rh', velocity: 0.76 },
          { midi: 74, hand: 'rh', velocity: 0.74 },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [48], 'lh', 0.78, 0),
      ...chordEvents(0, 8, [67, 72, 74], 'rh', 0.74, 0),

      ...chordEvents(8, 8, [45], 'lh', 0.78, 1),
      ...chordEvents(8, 8, [67, 72, 74], 'rh', 0.74, 1),

      ...chordEvents(16, 8, [41], 'lh', 0.78, 2),
      ...chordEvents(16, 8, [69, 72, 76], 'rh', 0.74, 2),

      ...chordEvents(24, 8, [43], 'lh', 0.78, 3),
      ...chordEvents(24, 8, [67, 72, 74], 'rh', 0.74, 3),
    ],
  },
  {
    id: 'pad-dream-sus2',
    category: 'pad',
    title: '몽환적인 Sus2 드림 패드',
    englishTag: 'Csus2 – Gsus2 – Asus2 – Fmaj7',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 76,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '메이저/마이너 색채를 뺀 Sus2 보이싱. 어떤 곡에도 잘 녹아드는 앰비언트/아날로그 패드인지, 중음역이 탁하지 않고 맑은지 바로 확인할 수 있습니다.',
    handGuide: {
      left: 'C3 → G2 → A2 → F2',
      right: 'D4-G4-C5 → A4-D5 → B4-E5 → A4-C5-E5',
      tip: '화음이 바뀔 때 앞 코드의 잔향(Release)이 다음 코드와 지저분하게 겹치지 않는지 들어보세요.',
    },
    checkpoints: ['고음 쉬머(Shimmer)', '중역대 탁함 여부', '코드 전환 자연스러움'],
    steps: [
      {
        label: '1. Csus2',
        sublabel: 'C3 + D4·G4·C5',
        startStep: 0,
        midis: [
          { midi: 48, hand: 'lh' },
          { midi: 62, hand: 'rh' },
          { midi: 67, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
      {
        label: '2. Gsus2',
        sublabel: 'G2 + D4·A4·D5',
        startStep: 8,
        midis: [
          { midi: 43, hand: 'lh' },
          { midi: 62, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 74, hand: 'rh' },
        ],
      },
      {
        label: '3. Asus2',
        sublabel: 'A2 + E4·B4·E5',
        startStep: 16,
        midis: [
          { midi: 45, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 76, hand: 'rh' },
        ],
      },
      {
        label: '4. Fmaj7',
        sublabel: 'F2 + E4·A4·C5',
        startStep: 24,
        midis: [
          { midi: 41, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [48], 'lh', 0.78, 0),
      ...chordEvents(0, 8, [62, 67, 72], 'rh', 0.74, 0),
      ...chordEvents(8, 8, [43], 'lh', 0.78, 1),
      ...chordEvents(8, 8, [62, 69, 74], 'rh', 0.74, 1),
      ...chordEvents(16, 8, [45], 'lh', 0.78, 2),
      ...chordEvents(16, 8, [64, 71, 76], 'rh', 0.74, 2),
      ...chordEvents(24, 8, [41], 'lh', 0.78, 3),
      ...chordEvents(24, 8, [64, 69, 72], 'rh', 0.74, 3),
    ],
  },
  {
    id: 'pad-dark-rnb',
    category: 'pad',
    title: '다크 R&B / 신스웨이브 패드',
    englishTag: 'Am9 – Em9 – Fmaj7 – Dm9',
    difficulty: '쉬움',
    whiteKeysOnly: true,
    bpm: 70,
    totalSteps: 32,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '깊고 어두운 마이너 무드. 다크 패드 프리셋에서 저음이 지나치게 부밍(Booming)하지 않는지, LFO/필터 움직임이 멋있는지 확인합니다.',
    handGuide: {
      left: 'A2 → E2 → F2 → D2',
      right: 'B4-C5-E5 → B4-D5-G5 → A4-C5-E5 → A4-C5-E5',
      tip: '왼손을 한 옥타브 아래로 내려 쳐보며 저음역 필터가 답답해지지 않는지도 테스트해 보세요.',
    },
    checkpoints: ['저음 무게감', '필터/LFO 움직임', '어두운 공간감'],
    steps: [
      {
        label: '1. Am9',
        sublabel: 'A2 + E4·B4·C5',
        startStep: 0,
        midis: [
          { midi: 45, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 71, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
      {
        label: '2. Em7',
        sublabel: 'E2 + D4·G4·B4',
        startStep: 8,
        midis: [
          { midi: 40, hand: 'lh' },
          { midi: 62, hand: 'rh' },
          { midi: 67, hand: 'rh' },
          { midi: 71, hand: 'rh' },
        ],
      },
      {
        label: '3. Fmaj7',
        sublabel: 'F2 + E4·A4·C5',
        startStep: 16,
        midis: [
          { midi: 41, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 69, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
      {
        label: '4. Dm9',
        sublabel: 'D2 + E4·F4·A4·C5',
        startStep: 24,
        midis: [
          { midi: 38, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 65, hand: 'rh' },
          { midi: 69, hand: 'rh' },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [45], 'lh', 0.8, 0),
      ...chordEvents(0, 8, [64, 71, 72], 'rh', 0.72, 0),
      ...chordEvents(8, 8, [40], 'lh', 0.8, 1),
      ...chordEvents(8, 8, [62, 67, 71], 'rh', 0.72, 1),
      ...chordEvents(16, 8, [41], 'lh', 0.8, 2),
      ...chordEvents(16, 8, [64, 69, 72], 'rh', 0.72, 2),
      ...chordEvents(24, 8, [38], 'lh', 0.8, 3),
      ...chordEvents(24, 8, [64, 65, 69], 'rh', 0.72, 3),
    ],
  },
  {
    id: 'pad-airy-high',
    category: 'pad',
    title: '하이 옥타브 텍스처 & 에어 체크',
    englishTag: 'High Shimmer Pad',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 74,
    totalSteps: 16,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '보컬 뒤를 감싸는 고음역 패드 테스트. 높은 옥타브에서 길게 눌렀을 때 귀를 찌르는 치찰음이나 거친 금속음이 없는지 점검합니다.',
    handGuide: {
      left: 'C4 → F3 (부드러운 중음 받침)',
      right: 'G4-C5-D5-G5 (고음역 길게 누르기)',
      tip: '보컬/멜로디 위에 얇게 깔아줄 패드를 고를 때 가장 정확한 체크 방법입니다.',
    },
    checkpoints: ['고음 귀 피로도', '에어리한 질감', '보컬 대역 간섭'],
    steps: [
      {
        label: '1. Cadd9 High',
        sublabel: 'C4 + G4·D5·G5',
        startStep: 0,
        midis: [
          { midi: 60, hand: 'lh', velocity: 0.7 },
          { midi: 67, hand: 'rh', velocity: 0.68 },
          { midi: 74, hand: 'rh', velocity: 0.7 },
          { midi: 79, hand: 'rh', velocity: 0.68 },
        ],
      },
      {
        label: '2. Fmaj9 High',
        sublabel: 'F3 + A4·E5·G5',
        startStep: 8,
        midis: [
          { midi: 53, hand: 'lh', velocity: 0.7 },
          { midi: 69, hand: 'rh', velocity: 0.68 },
          { midi: 76, hand: 'rh', velocity: 0.7 },
          { midi: 79, hand: 'rh', velocity: 0.68 },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [60], 'lh', 0.7, 0),
      ...chordEvents(0, 8, [67, 74, 79], 'rh', 0.68, 0),
      ...chordEvents(8, 8, [53], 'lh', 0.7, 1),
      ...chordEvents(8, 8, [69, 76, 79], 'rh', 0.68, 1),
    ],
  },

  // =========================================================================
  // 4. GUITAR
  // =========================================================================
  {
    id: 'guitar-fingerpicking',
    category: 'guitar',
    title: '어쿠스틱 핑거피킹 아르페지오',
    englishTag: 'Am – F – C – G Picking',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 92,
    totalSteps: 32,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '기타 줄을 하나씩 뜯는 핑거스타일 패턴. 건반에서 화음을 뭉쳐 치지 않고 한 음씩 짚으면 어쿠스틱/나일론 기타 프리셋의 진짜 음색이 바로 살아납니다.',
    handGuide: {
      left: 'A2 → F2 → C3 → G2 (엄지로 6·5번줄 베이스)',
      right: 'E3-A3-C4-E4 처럼 아래에서 위로 한 음씩 톡톡',
      tip: '건반에서 3화음을 동시에 누르면 피아노처럼 들립니다. 꼭 1음씩 순서대로 뜯듯 눌러보세요.',
    },
    checkpoints: ['피킹 어택 질감', '바디 울림', '현 잔향 자연스러움'],
    steps: [
      {
        label: '1. Am 핑거링',
        sublabel: 'A2 → E3 → A3 → C4',
        startStep: 0,
        midis: [
          { midi: 45, hand: 'lh' },
          { midi: 52, hand: 'rh' },
          { midi: 57, hand: 'rh' },
          { midi: 60, hand: 'rh' },
        ],
      },
      {
        label: '2. F 핑거링',
        sublabel: 'F2 → C3 → F3 → A3',
        startStep: 8,
        midis: [
          { midi: 41, hand: 'lh' },
          { midi: 48, hand: 'rh' },
          { midi: 53, hand: 'rh' },
          { midi: 57, hand: 'rh' },
        ],
      },
      {
        label: '3. C 핑거링',
        sublabel: 'C3 → G3 → C4 → E4',
        startStep: 16,
        midis: [
          { midi: 48, hand: 'lh' },
          { midi: 55, hand: 'rh' },
          { midi: 60, hand: 'rh' },
          { midi: 64, hand: 'rh' },
        ],
      },
      {
        label: '4. G 핑거링',
        sublabel: 'G2 → D3 → G3 → B3',
        startStep: 24,
        midis: [
          { midi: 43, hand: 'lh' },
          { midi: 50, hand: 'rh' },
          { midi: 55, hand: 'rh' },
          { midi: 59, hand: 'rh' },
        ],
      },
    ],
    events: [
      // Am: A2(45), E3(52), A3(57), C4(60)
      { step: 0, durationSteps: 8, midi: 45, hand: 'lh', velocity: 0.84, groupIndex: 0 },
      { step: 2, durationSteps: 4, midi: 52, hand: 'rh', velocity: 0.72, groupIndex: 0 },
      { step: 4, durationSteps: 4, midi: 57, hand: 'rh', velocity: 0.78, groupIndex: 0 },
      { step: 6, durationSteps: 2, midi: 60, hand: 'rh', velocity: 0.82, groupIndex: 0 },
      // F: F2(41), C3(48), F3(53), A3(57)
      { step: 8, durationSteps: 8, midi: 41, hand: 'lh', velocity: 0.84, groupIndex: 1 },
      { step: 10, durationSteps: 4, midi: 48, hand: 'rh', velocity: 0.72, groupIndex: 1 },
      { step: 12, durationSteps: 4, midi: 53, hand: 'rh', velocity: 0.78, groupIndex: 1 },
      { step: 14, durationSteps: 2, midi: 57, hand: 'rh', velocity: 0.82, groupIndex: 1 },
      // C: C3(48), G3(55), C4(60), E4(64)
      { step: 16, durationSteps: 8, midi: 48, hand: 'lh', velocity: 0.84, groupIndex: 2 },
      { step: 18, durationSteps: 4, midi: 55, hand: 'rh', velocity: 0.72, groupIndex: 2 },
      { step: 20, durationSteps: 4, midi: 60, hand: 'rh', velocity: 0.78, groupIndex: 2 },
      { step: 22, durationSteps: 2, midi: 64, hand: 'rh', velocity: 0.82, groupIndex: 2 },
      // G: G2(43), D3(50), G3(55), B3(59)
      { step: 24, durationSteps: 8, midi: 43, hand: 'lh', velocity: 0.84, groupIndex: 3 },
      { step: 26, durationSteps: 4, midi: 50, hand: 'rh', velocity: 0.72, groupIndex: 3 },
      { step: 28, durationSteps: 4, midi: 55, hand: 'rh', velocity: 0.78, groupIndex: 3 },
      { step: 30, durationSteps: 2, midi: 59, hand: 'rh', velocity: 0.82, groupIndex: 3 },
    ],
  },
  {
    id: 'guitar-neosoul-doublestop',
    category: 'guitar',
    title: '네오소울 클린 일렉 더블스탑',
    englishTag: 'R&B Double-Stop Riff',
    difficulty: '쉬움',
    whiteKeysOnly: true,
    bpm: 84,
    swing: 24,
    totalSteps: 16,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '두 음씩(더블스탑) 살짝 꺾어 치는 R&B 일렉기타 시그니처 프레이즈. 스트랫 넥 픽업 특유의 몽글한 클린 톤과 리버브 감성을 바로 체크합니다.',
    handGuide: {
      left: 'A2 → D3 (가볍게 베이스)',
      right: 'G4+C5 → A4+D5 → G4+C5 (두 손가락으로 톡톡)',
      tip: '4도 간격 두 음(G-C, A-D)만 번갈아 눌러도 바로 R&B 일렉기타 느낌이 납니다.',
    },
    checkpoints: ['클린 톤 따뜻함', '중음 펀치', '리버브/딜레이 공간'],
    steps: [
      {
        label: '1. Am7 스탑',
        sublabel: 'A2 + G4·C5',
        startStep: 0,
        midis: [
          { midi: 45, hand: 'lh' },
          { midi: 67, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
      {
        label: '2. 해머온 4도',
        sublabel: 'A4·D5 (위로 톡)',
        startStep: 4,
        midis: [
          { midi: 69, hand: 'rh' },
          { midi: 74, hand: 'rh' },
        ],
      },
      {
        label: '3. Dm7 스탑',
        sublabel: 'D3 + F4·C5',
        startStep: 8,
        midis: [
          { midi: 50, hand: 'lh' },
          { midi: 65, hand: 'rh' },
          { midi: 72, hand: 'rh' },
        ],
      },
      {
        label: '4. 마무리 리프',
        sublabel: 'E4·A4 → G4·C5',
        startStep: 12,
        midis: [
          { midi: 64, hand: 'rh' },
          { midi: 69, hand: 'rh' },
        ],
      },
    ],
    events: [
      { step: 0, durationSteps: 8, midi: 45, hand: 'lh', velocity: 0.78, groupIndex: 0 },
      ...chordEvents(0, 3, [67, 72], 'rh', 0.82, 0),
      ...chordEvents(4, 2, [69, 74], 'rh', 0.86, 1),
      ...chordEvents(6, 2, [67, 72], 'rh', 0.76, 1),

      { step: 8, durationSteps: 8, midi: 50, hand: 'lh', velocity: 0.78, groupIndex: 2 },
      ...chordEvents(8, 3, [65, 72], 'rh', 0.82, 2),
      ...chordEvents(12, 2, [64, 69], 'rh', 0.78, 3),
      ...chordEvents(14, 2, [67, 72], 'rh', 0.84, 3),
    ],
  },
  {
    id: 'guitar-funk-chop',
    category: 'guitar',
    title: '펑크 / 디스코 16비트 촙 리프',
    englishTag: 'Funky High Triad Chops',
    difficulty: '쉬움',
    whiteKeysOnly: true,
    bpm: 108,
    totalSteps: 16,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '고음 3음을 아주 짧게 끊어 치는 나일 로저스 스타일 리듬 기타. 기타 프리셋의 찰랑거리는 어택과 짧은 스타카토 반응 속도를 확인합니다.',
    handGuide: {
      right: 'G4-C5-E5 ↔ A4-C5-E5 (높은 음역에서 아주 짧게)',
      tip: '건반을 툭 치고 바로 떼세요! 딜레이나 와우(Wah)가 걸린 프리셋에서 진가가 나옵니다.',
    },
    checkpoints: ['찰랑이는 하이 톤', '빠른 어택 반응', '짧은 릴리즈'],
    steps: [
      {
        label: '1. 다운 촙',
        sublabel: 'G4·C5·E5 (짧게)',
        startStep: 0,
        midis: [
          { midi: 67, hand: 'rh', velocity: 0.9 },
          { midi: 72, hand: 'rh', velocity: 0.92 },
          { midi: 76, hand: 'rh', velocity: 0.95 },
        ],
      },
      {
        label: '2. 업비트 촙',
        sublabel: '16분 엇박 강조',
        startStep: 6,
        midis: [
          { midi: 69, hand: 'rh', velocity: 0.86 },
          { midi: 72, hand: 'rh', velocity: 0.88 },
          { midi: 76, hand: 'rh', velocity: 0.9 },
        ],
      },
      {
        label: '3. 2연타 촙',
        sublabel: 'G4·B4·D5 → G4·C5·E5',
        startStep: 10,
        midis: [
          { midi: 67, hand: 'rh', velocity: 0.85 },
          { midi: 71, hand: 'rh', velocity: 0.86 },
          { midi: 74, hand: 'rh', velocity: 0.88 },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 1, [67, 72, 76], 'rh', 0.92, 0),
      ...chordEvents(3, 1, [67, 72, 76], 'rh', 0.72, 0),
      ...chordEvents(6, 1, [69, 72, 76], 'rh', 0.9, 1),
      ...chordEvents(8, 1, [69, 72, 76], 'rh', 0.76, 1),
      ...chordEvents(10, 1, [67, 71, 74], 'rh', 0.88, 2),
      ...chordEvents(14, 2, [67, 72, 76], 'rh', 0.94, 2),
    ],
  },
  {
    id: 'guitar-indie-strum',
    category: 'guitar',
    title: '인디팝 몽환 오픈 스트럼',
    englishTag: 'Fmaj7 – Cmaj7 Lush Strum',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 88,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '코러스·리버브가 묻은 드림팝/인디 기타 프리셋 체크용 2코드 루프. 1-5-10 오픈 보이싱으로 기타 스트로크의 풍성한 울림을 테스트합니다.',
    handGuide: {
      left: 'F2-C3 → C3-G3',
      right: 'A3-E4 → E4-B4 (넓게 펼쳐서)',
      tip: '음들을 아래에서 위로 아주 빠르게 스르륵 굴려 치면 진짜 기타 스트럼처럼 들립니다.',
    },
    checkpoints: ['코드 겹침 선명도', '코러스·리버브 공간감'],
    steps: [
      {
        label: '1. Fmaj7 오픈',
        sublabel: 'F2·C3 + A3·E4',
        startStep: 0,
        midis: [
          { midi: 41, hand: 'lh' },
          { midi: 48, hand: 'lh' },
          { midi: 57, hand: 'rh' },
          { midi: 64, hand: 'rh' },
        ],
      },
      {
        label: '2. Cmaj7 오픈',
        sublabel: 'C3·G3 + E4·B4',
        startStep: 16,
        midis: [
          { midi: 48, hand: 'lh' },
          { midi: 55, hand: 'lh' },
          { midi: 64, hand: 'rh' },
          { midi: 71, hand: 'rh' },
        ],
      },
    ],
    events: [
      ...chordEvents(0, 8, [41, 48], 'lh', 0.82, 0),
      ...chordEvents(0, 8, [57, 64], 'rh', 0.8, 0),
      ...chordEvents(8, 6, [41, 48], 'lh', 0.7, 0),
      ...chordEvents(8, 6, [57, 64], 'rh', 0.74, 0),

      ...chordEvents(16, 8, [48, 55], 'lh', 0.82, 1),
      ...chordEvents(16, 8, [64, 71], 'rh', 0.8, 1),
      ...chordEvents(24, 6, [48, 55], 'lh', 0.7, 1),
      ...chordEvents(24, 6, [64, 71], 'rh', 0.74, 1),
    ],
  },

  // =========================================================================
  // 5. BASS
  // =========================================================================
  {
    id: 'bass-octave-bounce',
    category: 'bass',
    title: '팝 / R&B 루트-옥타브 바운스',
    englishTag: 'A – F – C – G Octave',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 96,
    totalSteps: 32,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '저음 루트와 한 옥타브 위 음을 번갈아 치는 가장 쉽고 확실한 베이스 테스트. 서브 펀치감과 중음역 존재감을 동시에 판단할 수 있습니다.',
    handGuide: {
      left: 'A1↔A2 → F1↔F2 → C2↔C3 → G1↔G2',
      tip: '저음이 너무 웅웅거리지 않고 옥타브 위 음과 볼륨 밸런스가 잘 맞는지 확인하세요.',
    },
    checkpoints: ['저음 펀치감', '옥타브 볼륨 균형', '노트 끝 깔끔함'],
    steps: [
      {
        label: '1. A 옥타브',
        sublabel: 'A1 → A2',
        startStep: 0,
        midis: [
          { midi: 33, hand: 'lh', velocity: 0.92 },
          { midi: 45, hand: 'lh', velocity: 0.82 },
        ],
      },
      {
        label: '2. F 옥타브',
        sublabel: 'F1 → F2',
        startStep: 8,
        midis: [
          { midi: 29, hand: 'lh', velocity: 0.92 },
          { midi: 41, hand: 'lh', velocity: 0.82 },
        ],
      },
      {
        label: '3. C 옥타브',
        sublabel: 'C2 → C3',
        startStep: 16,
        midis: [
          { midi: 36, hand: 'lh', velocity: 0.92 },
          { midi: 48, hand: 'lh', velocity: 0.82 },
        ],
      },
      {
        label: '4. G 옥타브',
        sublabel: 'G1 → G2',
        startStep: 24,
        midis: [
          { midi: 31, hand: 'lh', velocity: 0.92 },
          { midi: 43, hand: 'lh', velocity: 0.82 },
        ],
      },
    ],
    events: [
      { step: 0, durationSteps: 3, midi: 33, hand: 'lh', velocity: 0.92, groupIndex: 0 },
      { step: 4, durationSteps: 2, midi: 45, hand: 'lh', velocity: 0.8, groupIndex: 0 },
      { step: 6, durationSteps: 2, midi: 33, hand: 'lh', velocity: 0.86, groupIndex: 0 },

      { step: 8, durationSteps: 3, midi: 29, hand: 'lh', velocity: 0.92, groupIndex: 1 },
      { step: 12, durationSteps: 2, midi: 41, hand: 'lh', velocity: 0.8, groupIndex: 1 },
      { step: 14, durationSteps: 2, midi: 29, hand: 'lh', velocity: 0.86, groupIndex: 1 },

      { step: 16, durationSteps: 3, midi: 36, hand: 'lh', velocity: 0.92, groupIndex: 2 },
      { step: 20, durationSteps: 2, midi: 48, hand: 'lh', velocity: 0.8, groupIndex: 2 },
      { step: 22, durationSteps: 2, midi: 36, hand: 'lh', velocity: 0.86, groupIndex: 2 },

      { step: 24, durationSteps: 3, midi: 31, hand: 'lh', velocity: 0.92, groupIndex: 3 },
      { step: 28, durationSteps: 2, midi: 43, hand: 'lh', velocity: 0.8, groupIndex: 3 },
      { step: 30, durationSteps: 2, midi: 31, hand: 'lh', velocity: 0.86, groupIndex: 3 },
    ],
  },
  {
    id: 'bass-funk-groove',
    category: 'bass',
    title: '펑크 / 디스코 16비트 그루브',
    englishTag: 'A Minor Pentatonic Groove',
    difficulty: '쉬움',
    whiteKeysOnly: true,
    bpm: 104,
    totalSteps: 16,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '흰건반 4개 음(A-C-D-E)만으로 만드는 쫀득한 펑크 베이스라인. 일렉·슬랩·모그 신스 베이스의 어택 탄력과 빠른 연타 선명도를 확인합니다.',
    handGuide: {
      left: 'A1 – G1 – A1 – C2 – D2 – E2 (한 손 5손가락 영역)',
      tip: '짧게 끊어 치는 음과 길게 누르는 음의 대비를 주면 프리셋 그루브가 바로 살아납니다.',
    },
    checkpoints: ['어택 탄력감', '빠른 연타 선명도', '중저음 그루브'],
    steps: [
      {
        label: '1. 루트 펀치',
        sublabel: 'A1 → A1',
        startStep: 0,
        midis: [{ midi: 33, hand: 'lh', velocity: 0.94 }],
      },
      {
        label: '2. 업비트 턴',
        sublabel: 'G1 → A1',
        startStep: 6,
        midis: [
          { midi: 31, hand: 'lh', velocity: 0.82 },
          { midi: 33, hand: 'lh', velocity: 0.9 },
        ],
      },
      {
        label: '3. 펜타 상행',
        sublabel: 'C2 → D2',
        startStep: 10,
        midis: [
          { midi: 36, hand: 'lh', velocity: 0.88 },
          { midi: 38, hand: 'lh', velocity: 0.9 },
        ],
      },
      {
        label: '4. 5도 마무리',
        sublabel: 'E2 → G2',
        startStep: 14,
        midis: [
          { midi: 40, hand: 'lh', velocity: 0.92 },
          { midi: 43, hand: 'lh', velocity: 0.84 },
        ],
      },
    ],
    events: [
      { step: 0, durationSteps: 2, midi: 33, hand: 'lh', velocity: 0.95, groupIndex: 0 },
      { step: 3, durationSteps: 1, midi: 33, hand: 'lh', velocity: 0.78, groupIndex: 0 },
      { step: 6, durationSteps: 1, midi: 31, hand: 'lh', velocity: 0.82, groupIndex: 1 },
      { step: 7, durationSteps: 2, midi: 33, hand: 'lh', velocity: 0.9, groupIndex: 1 },
      { step: 10, durationSteps: 2, midi: 36, hand: 'lh', velocity: 0.88, groupIndex: 2 },
      { step: 12, durationSteps: 2, midi: 38, hand: 'lh', velocity: 0.9, groupIndex: 2 },
      { step: 14, durationSteps: 1, midi: 40, hand: 'lh', velocity: 0.92, groupIndex: 3 },
      { step: 15, durationSteps: 1, midi: 43, hand: 'lh', velocity: 0.84, groupIndex: 3 },
    ],
  },
  {
    id: 'bass-808-sub',
    category: 'bass',
    title: '트랩 / 힙합 808 서브 바운스',
    englishTag: '808 Sub & Octave Slide',
    difficulty: '초쉬움',
    whiteKeysOnly: true,
    bpm: 132,
    totalSteps: 32,
    defaultKeyLabel: 'A Minor (흰건반)',
    description:
      '묵직하게 길게 끄는 808 서브 베이스 패턴. 저음 에너지, 디스토션 배음, 옥타브 점프 시 글라이드(Portamento) 반응을 확인하기 딱 좋습니다.',
    handGuide: {
      left: 'A1 (길게) → A2 (점프) → F1 (길게) → E1 (길게)',
      tip: '글라이드(Glide)가 켜진 808 프리셋이라면 앞 음을 떼기 직전에 다음 음을 겹쳐 눌러보세요.',
    },
    checkpoints: ['서브 저음 에너지', '배음/디스토션', '글라이드/서스테인'],
    steps: [
      {
        label: '1. A1 서브',
        sublabel: 'A1 묵직하게 1박',
        startStep: 0,
        midis: [{ midi: 33, hand: 'lh', velocity: 0.96 }],
      },
      {
        label: '2. A2 점프',
        sublabel: '한 옥타브 위로 톡',
        startStep: 10,
        midis: [{ midi: 45, hand: 'lh', velocity: 0.9 }],
      },
      {
        label: '3. F1 드롭',
        sublabel: '깊은 저음 F1',
        startStep: 16,
        midis: [{ midi: 29, hand: 'lh', velocity: 0.96 }],
      },
      {
        label: '4. E1 해결',
        sublabel: '가장 낮은 E1',
        startStep: 24,
        midis: [{ midi: 28, hand: 'lh', velocity: 0.95 }],
      },
    ],
    events: [
      { step: 0, durationSteps: 6, midi: 33, hand: 'lh', velocity: 0.96, groupIndex: 0 },
      { step: 6, durationSteps: 4, midi: 33, hand: 'lh', velocity: 0.86, groupIndex: 0 },
      { step: 10, durationSteps: 4, midi: 45, hand: 'lh', velocity: 0.9, groupIndex: 1 },
      { step: 14, durationSteps: 2, midi: 36, hand: 'lh', velocity: 0.82, groupIndex: 1 },

      { step: 16, durationSteps: 8, midi: 29, hand: 'lh', velocity: 0.96, groupIndex: 2 },
      { step: 24, durationSteps: 6, midi: 28, hand: 'lh', velocity: 0.95, groupIndex: 3 },
      { step: 30, durationSteps: 2, midi: 31, hand: 'lh', velocity: 0.85, groupIndex: 3 },
    ],
  },
  {
    id: 'bass-neosoul-walk',
    category: 'bass',
    title: '네오소울 / 재즈 워킹 라인',
    englishTag: 'D – G – C – A Smooth Walk',
    difficulty: '쉬움',
    whiteKeysOnly: true,
    bpm: 84,
    swing: 22,
    totalSteps: 32,
    defaultKeyLabel: 'C Major (흰건반)',
    description:
      '부드럽게 연결되는 2-5-1 워킹 베이스. 핑거 베이스나 업라이트(콘트라베이스) 프리셋의 따뜻하고 둥근 중저음 톤을 확인하는 데 최적입니다.',
    handGuide: {
      left: 'D2 → F2 → G1 → B1 → C2 → E2 → A1 → C2',
      tip: '음과 음 사이를 끊지 않고 매끄럽게 이어 치며(레가토) 부드러운 저음 연결을 들어보세요.',
    },
    checkpoints: ['라운드한 중저음', '음 연결 자연스러움', '우디한 질감'],
    steps: [
      {
        label: '1. Dm 라인',
        sublabel: 'D2 → F2',
        startStep: 0,
        midis: [
          { midi: 38, hand: 'lh' },
          { midi: 41, hand: 'lh' },
        ],
      },
      {
        label: '2. G 라인',
        sublabel: 'G1 → B1',
        startStep: 8,
        midis: [
          { midi: 31, hand: 'lh' },
          { midi: 35, hand: 'lh' },
        ],
      },
      {
        label: '3. C 라인',
        sublabel: 'C2 → E2',
        startStep: 16,
        midis: [
          { midi: 36, hand: 'lh' },
          { midi: 40, hand: 'lh' },
        ],
      },
      {
        label: '4. A 턴어라운드',
        sublabel: 'A1 → C2',
        startStep: 24,
        midis: [
          { midi: 33, hand: 'lh' },
          { midi: 36, hand: 'lh' },
        ],
      },
    ],
    events: [
      { step: 0, durationSteps: 4, midi: 38, hand: 'lh', velocity: 0.88, groupIndex: 0 },
      { step: 4, durationSteps: 4, midi: 41, hand: 'lh', velocity: 0.82, groupIndex: 0 },
      { step: 8, durationSteps: 4, midi: 31, hand: 'lh', velocity: 0.88, groupIndex: 1 },
      { step: 12, durationSteps: 4, midi: 35, hand: 'lh', velocity: 0.82, groupIndex: 1 },
      { step: 16, durationSteps: 4, midi: 36, hand: 'lh', velocity: 0.9, groupIndex: 2 },
      { step: 20, durationSteps: 4, midi: 40, hand: 'lh', velocity: 0.82, groupIndex: 2 },
      { step: 24, durationSteps: 4, midi: 33, hand: 'lh', velocity: 0.86, groupIndex: 3 },
      { step: 28, durationSteps: 4, midi: 36, hand: 'lh', velocity: 0.8, groupIndex: 3 },
    ],
  },

  // =========================================================================
  // 6. DRUM (GM Standard Keyboard Mapping: C1=36 Kick, D1=38 Snare, F#1=42 CHH)
  // =========================================================================
  {
    id: 'drum-boombap-3key',
    category: 'drum',
    title: '기본 붐뱁 / 힙합 (건반 3키)',
    englishTag: 'C1 Kick · D1 Snare · F#1 Hat',
    difficulty: '초쉬움',
    bpm: 88,
    swing: 22,
    totalSteps: 16,
    defaultKeyLabel: 'GM Drum Map (Ableton C1=Kick)',
    description:
      '건반 딱 3개(C1 킥 · D1 스네어 · F#1 하이햇)만으로 드럼 킷 프리셋의 전체 밸런스를 3초 만에 테스트하는 가장 실용적인 패턴입니다.',
    handGuide: {
      left: '왼손: C1(킥) · D1(스네어)',
      right: '오른손: F#1(클로즈 하이햇) 8비트로 톡톡',
      tip: 'Ableton Drum Rack과 대부분의 VST 드럼은 C1(MIDI 36)=킥, D1=스네어, F#1=하이햇으로 통일되어 있습니다.',
    },
    checkpoints: ['킥·스네어 밸런스', '하이햇 선명도', '킷 전체 통일감'],
    steps: [
      {
        label: '1박 · Kick + Hat',
        sublabel: 'C1 + F#1',
        startStep: 0,
        midis: [
          { midi: 36, hand: 'drum', velocity: 0.96 },
          { midi: 42, hand: 'drum', velocity: 0.78 },
        ],
      },
      {
        label: '2박 · Snare + Hat',
        sublabel: 'D1 + F#1',
        startStep: 4,
        midis: [
          { midi: 38, hand: 'drum', velocity: 0.94 },
          { midi: 42, hand: 'drum', velocity: 0.76 },
        ],
      },
      {
        label: '3박 · Kick 2연타',
        sublabel: 'C1 (엇박 킥)',
        startStep: 10,
        midis: [
          { midi: 36, hand: 'drum', velocity: 0.9 },
          { midi: 42, hand: 'drum', velocity: 0.78 },
        ],
      },
      {
        label: '4박 · Snare + OHH',
        sublabel: 'D1 + A#1(오픈햇)',
        startStep: 12,
        midis: [
          { midi: 38, hand: 'drum', velocity: 0.94 },
          { midi: 46, hand: 'drum', velocity: 0.74 },
        ],
      },
    ],
    events: [
      // Kick (36)
      { step: 0, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.96, groupIndex: 0 },
      { step: 7, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.76, groupIndex: 1 },
      { step: 10, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.92, groupIndex: 2 },
      // Snare (38)
      { step: 4, durationSteps: 2, midi: 38, hand: 'drum', velocity: 0.94, groupIndex: 1 },
      { step: 12, durationSteps: 2, midi: 38, hand: 'drum', velocity: 0.94, groupIndex: 3 },
      // Closed Hat (42) 8th notes
      { step: 0, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.78, groupIndex: 0 },
      { step: 2, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.62, groupIndex: 0 },
      { step: 4, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.78, groupIndex: 1 },
      { step: 6, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.62, groupIndex: 1 },
      { step: 8, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.78, groupIndex: 2 },
      { step: 10, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.64, groupIndex: 2 },
      { step: 12, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.78, groupIndex: 3 },
      // Open Hat (46) on last "and"
      { step: 14, durationSteps: 2, midi: 46, hand: 'drum', velocity: 0.74, groupIndex: 3 },
    ],
  },
  {
    id: 'drum-house-4otf',
    category: 'drum',
    title: '하우스 / 댄스 포온더플로어',
    englishTag: 'C1 Kick · D#1 Clap · A#1 OHH',
    difficulty: '초쉬움',
    bpm: 122,
    totalSteps: 16,
    defaultKeyLabel: 'GM Drum Map (Ableton C1=Kick)',
    description:
      '매 박자 킥(C1) + 2·4박 클랩(D#1) + 엇박 오픈 하이햇(A#1). 일렉트로닉/하우스/팝 드럼 킷의 펀치감과 클랩 공간감을 단번에 테스트합니다.',
    handGuide: {
      left: 'C1(킥) 1-2-3-4 정박 연타',
      right: 'D#1(클랩) 2·4박 + A#1(오픈햇) 사이사이 엇박',
      tip: 'C1과 A#1을 번갈아 누르며 "쿵-치-쿵-치" 리듬만 쳐도 하우스 킷 느낌이 바로 옵니다.',
    },
    checkpoints: ['킥 펀치 & 서브', '클랩 타격감', '오픈 하이햇 길이'],
    steps: [
      {
        label: '1박 · Kick',
        sublabel: 'C1 정박 킥',
        startStep: 0,
        midis: [{ midi: 36, hand: 'drum', velocity: 0.98 }],
      },
      {
        label: '1& · Open Hat',
        sublabel: 'A#1 엇박 오픈햇',
        startStep: 2,
        midis: [{ midi: 46, hand: 'drum', velocity: 0.8 }],
      },
      {
        label: '2박 · Kick + Clap',
        sublabel: 'C1 + D#1',
        startStep: 4,
        midis: [
          { midi: 36, hand: 'drum', velocity: 0.96 },
          { midi: 39, hand: 'drum', velocity: 0.92 },
        ],
      },
      {
        label: '4& · Open Hat',
        sublabel: 'A#1 리듬 연결',
        startStep: 14,
        midis: [{ midi: 46, hand: 'drum', velocity: 0.82 }],
      },
    ],
    events: [
      // 4-on-the-floor Kick (36)
      { step: 0, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.98, groupIndex: 0 },
      { step: 4, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.96, groupIndex: 2 },
      { step: 8, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.98, groupIndex: 0 },
      { step: 12, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.96, groupIndex: 2 },
      // Clap (39) on 2 and 4
      { step: 4, durationSteps: 2, midi: 39, hand: 'drum', velocity: 0.92, groupIndex: 2 },
      { step: 12, durationSteps: 2, midi: 39, hand: 'drum', velocity: 0.92, groupIndex: 2 },
      // Offbeat Open Hat (46)
      { step: 2, durationSteps: 2, midi: 46, hand: 'drum', velocity: 0.8, groupIndex: 1 },
      { step: 6, durationSteps: 2, midi: 46, hand: 'drum', velocity: 0.8, groupIndex: 1 },
      { step: 10, durationSteps: 2, midi: 46, hand: 'drum', velocity: 0.8, groupIndex: 1 },
      { step: 14, durationSteps: 2, midi: 46, hand: 'drum', velocity: 0.82, groupIndex: 3 },
      // Subtle Closed Hat (42)
      { step: 0, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.52, groupIndex: 0 },
      { step: 8, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.52, groupIndex: 0 },
    ],
  },
  {
    id: 'drum-lofi-rim',
    category: 'drum',
    title: '로우파이 / R&B 림샷 칠 그루브',
    englishTag: 'C1 Kick · C#1 Rim · F#1 Hat',
    difficulty: '쉬움',
    bpm: 80,
    swing: 32,
    totalSteps: 16,
    defaultKeyLabel: 'GM Drum Map (Ableton C1=Kick)',
    description:
      '스네어 대신 나무 림샷(C#1)과 약한 고스트 노트를 섞은 느긋한 그루브. 어쿠스틱/로우파이 드럼 킷의 따뜻한 질감과 약음 표현력을 테스트합니다.',
    handGuide: {
      left: 'C1(킥) + C#1(림샷)',
      right: 'F#1(하이햇) 강-약 번갈아 치기',
      tip: 'C1과 바로 위 검은건반 C#1만 번갈아 눌러도 부드러운 로우파이 리듬을 바로 느낄 수 있습니다.',
    },
    checkpoints: ['림샷 나무 질감', '고스트(약음) 표현력', '따뜻한 어쿠스틱 톤'],
    steps: [
      {
        label: '1박 · Kick + Hat',
        sublabel: 'C1 + F#1',
        startStep: 0,
        midis: [
          { midi: 36, hand: 'drum', velocity: 0.9 },
          { midi: 42, hand: 'drum', velocity: 0.72 },
        ],
      },
      {
        label: '2박 · Rimshot',
        sublabel: 'C#1 (검은건반)',
        startStep: 4,
        midis: [
          { midi: 37, hand: 'drum', velocity: 0.88 },
          { midi: 42, hand: 'drum', velocity: 0.7 },
        ],
      },
      {
        label: '고스트 스네어',
        sublabel: 'D1 아주 살살',
        startStep: 9,
        midis: [{ midi: 38, hand: 'drum', velocity: 0.36 }],
      },
      {
        label: '4박 · Rim + Ride',
        sublabel: 'C#1 + D#2',
        startStep: 12,
        midis: [
          { midi: 37, hand: 'drum', velocity: 0.88 },
          { midi: 51, hand: 'drum', velocity: 0.62 },
        ],
      },
    ],
    events: [
      { step: 0, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.9, groupIndex: 0 },
      { step: 6, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.72, groupIndex: 1 },
      { step: 11, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.84, groupIndex: 2 },
      // Rimshot (37)
      { step: 4, durationSteps: 2, midi: 37, hand: 'drum', velocity: 0.88, groupIndex: 1 },
      { step: 12, durationSteps: 2, midi: 37, hand: 'drum', velocity: 0.88, groupIndex: 3 },
      // Ghost snare (38 soft)
      { step: 9, durationSteps: 1, midi: 38, hand: 'drum', velocity: 0.36, groupIndex: 2 },
      { step: 15, durationSteps: 1, midi: 38, hand: 'drum', velocity: 0.34, groupIndex: 3 },
      // Hats (42)
      { step: 0, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.72, groupIndex: 0 },
      { step: 2, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.5, groupIndex: 0 },
      { step: 4, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.72, groupIndex: 1 },
      { step: 6, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.5, groupIndex: 1 },
      { step: 8, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.7, groupIndex: 2 },
      { step: 10, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.5, groupIndex: 2 },
      { step: 12, durationSteps: 2, midi: 51, hand: 'drum', velocity: 0.62, groupIndex: 3 },
    ],
  },
  {
    id: 'drum-trap-halftime',
    category: 'drum',
    title: '트랩 / 모던 R&B 하프타임',
    englishTag: 'C1 · D1+D#1 Layer · F#1 Roll',
    difficulty: '쉬움',
    bpm: 134,
    totalSteps: 16,
    defaultKeyLabel: 'GM Drum Map (Ableton C1=Kick)',
    description:
      '3박에 묵직하게 떨어지는 스네어+클랩 레이어와 16비트 하이햇 롤. 모던 힙합/트랩 킷의 날카로운 하이햇과 킥 타격감을 점검합니다.',
    handGuide: {
      left: 'C1(킥) 1박·엇박 + D1·D#1 동시에 3박',
      right: 'F#1(하이햇) 일정하게 누르다 끝에 16비트 연타',
      tip: '3박에서 D1(스네어)과 D#1(클랩)을 같이 눌러 레이어 질감을 들어보세요.',
    },
    checkpoints: ['킥 타격감', '스네어+클랩 레이어', '하이햇 롤 선명도'],
    steps: [
      {
        label: '1박 · Kick + Hat',
        sublabel: 'C1 + F#1',
        startStep: 0,
        midis: [
          { midi: 36, hand: 'drum', velocity: 0.98 },
          { midi: 42, hand: 'drum', velocity: 0.76 },
        ],
      },
      {
        label: '3박 · Snare + Clap',
        sublabel: 'D1 + D#1 동시 타건',
        startStep: 8,
        midis: [
          { midi: 38, hand: 'drum', velocity: 0.92 },
          { midi: 39, hand: 'drum', velocity: 0.9 },
          { midi: 42, hand: 'drum', velocity: 0.76 },
        ],
      },
      {
        label: '하이햇 롤',
        sublabel: 'F#1 빠른 연타',
        startStep: 13,
        midis: [{ midi: 42, hand: 'drum', velocity: 0.82 }],
      },
    ],
    events: [
      // Kick (36)
      { step: 0, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.98, groupIndex: 0 },
      { step: 6, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.88, groupIndex: 0 },
      { step: 10, durationSteps: 2, midi: 36, hand: 'drum', velocity: 0.92, groupIndex: 1 },
      // Layered Snare (38) + Clap (39) on beat 3 (step 8)
      { step: 8, durationSteps: 2, midi: 38, hand: 'drum', velocity: 0.92, groupIndex: 1 },
      { step: 8, durationSteps: 2, midi: 39, hand: 'drum', velocity: 0.9, groupIndex: 1 },
      // 8th Hats + 16th Roll at end
      { step: 0, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.76, groupIndex: 0 },
      { step: 2, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.62, groupIndex: 0 },
      { step: 4, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.74, groupIndex: 0 },
      { step: 6, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.64, groupIndex: 0 },
      { step: 8, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.76, groupIndex: 1 },
      { step: 10, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.64, groupIndex: 1 },
      { step: 12, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.74, groupIndex: 2 },
      { step: 13, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.82, groupIndex: 2 },
      { step: 14, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.86, groupIndex: 2 },
      { step: 15, durationSteps: 1, midi: 42, hand: 'drum', velocity: 0.9, groupIndex: 2 },
    ],
  },
];

export const BASIC_AUDITION_PHRASES: AuditionPhrase[] = BASIC_RAW_PHRASES.map((p) => ({
  ...p,
  mode: 'basic',
}));

export const AUDITION_PHRASES: AuditionPhrase[] = [
  ...FAMOUS_AUDITION_PHRASES,
  ...BASIC_AUDITION_PHRASES,
];

export function getPhrasesByCategory(
  category: AuditionCategory,
  mode?: AuditionPhraseMode
): AuditionPhrase[] {
  return AUDITION_PHRASES.filter(
    (p) => p.category === category && (mode === undefined || p.mode === mode)
  );
}
