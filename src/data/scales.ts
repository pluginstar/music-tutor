import { getNoteName, GUITAR_OPEN_MIDI, shouldPreferSharps } from './chords';

export type ScaleId =
  | 'minor_pentatonic'
  | 'major_pentatonic'
  | 'blues'
  | 'dorian'
  | 'major'
  | 'natural_minor'
  | 'mixolydian'
  | 'harmonic_minor';

export type ScaleNoteRole = 'root' | 'guide' | 'blue' | 'color';

export interface ScaleDegree {
  semitone: number; // 0..11
  label: string;
  role: ScaleNoteRole;
}

export interface ScaleLickStep {
  /** Start step in 16th notes (0..15) */
  step: number;
  durationSteps: number;
  /** Offset in semitones above keyRoot (e.g. 0 = root, 3 = b3, 12 = octave) */
  semitoneOffset: number;
  velocity?: number;
}

export interface ScaleLick {
  id: string;
  title: string;
  vibe: string;
  tip: string;
  steps: ScaleLickStep[];
}

export interface ScaleDefinition {
  id: ScaleId;
  name: string;
  koreanName: string;
  family: 'minor' | 'major' | 'dominant';
  formula: string;
  mood: string;
  adlibTip: string;
  degrees: ScaleDegree[];
  licks: ScaleLick[];
}

export type BackingGrooveId = 'lofi' | 'neosoul' | 'funk';

export interface BackingGrooveMeta {
  id: BackingGrooveId;
  label: string;
  defaultBpm: number;
  swing: number;
  desc: string;
}

export const BACKING_GROOVES: BackingGrooveMeta[] = [
  {
    id: 'lofi',
    label: 'Lo-Fi Chill',
    defaultBpm: 84,
    swing: 24,
    desc: '느긋한 2코드 로우파이 반주',
  },
  {
    id: 'neosoul',
    label: 'Neo-Soul',
    defaultBpm: 90,
    swing: 28,
    desc: '몽글한 9th 코드 네오소울 그루브',
  },
  {
    id: 'funk',
    label: 'Funk Jam',
    defaultBpm: 104,
    swing: 14,
    desc: '쫀득한 16비트 펑크 잼 트랙',
  },
];

export const SCALES: ScaleDefinition[] = [
  {
    id: 'minor_pentatonic',
    name: 'Minor Pentatonic',
    koreanName: '마이너 펜타토닉',
    family: 'minor',
    formula: '1 - b3 - 4 - 5 - b7',
    mood: '어디에 쳐도 어색하지 않은 만능 애드립 스케일 (R&B · 힙합 · 록 · 로우파이)',
    adlibTip: '5개 음만 쓰기 때문에 아무 순서로 눌러도 듣기 좋습니다. b3과 5음에서 머물렀다 1음(루트)으로 착지해 보세요.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 3, label: 'b3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 10, label: 'b7', role: 'guide' },
    ],
    licks: [
      {
        id: 'mp-1',
        title: '네오소울 기본 상승 릭',
        vibe: '초쉬움 · R&B',
        tip: 'b7에서 1(루트)로 미끄러지듯 들어가고 b3-4-5로 올라가며 호흡을 줍니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: -2, velocity: 0.78 },
          { step: 2, durationSteps: 2, semitoneOffset: 0, velocity: 0.88 },
          { step: 4, durationSteps: 2, semitoneOffset: 3, velocity: 0.85 },
          { step: 6, durationSteps: 2, semitoneOffset: 5, velocity: 0.88 },
          { step: 8, durationSteps: 4, semitoneOffset: 7, velocity: 0.92 },
          { step: 12, durationSteps: 2, semitoneOffset: 5, velocity: 0.8 },
          { step: 14, durationSteps: 2, semitoneOffset: 3, velocity: 0.82 },
        ],
      },
      {
        id: 'mp-2',
        title: '고음 꺾기 & 루트 해결',
        vibe: '감성 · 로우파이',
        tip: '높은 옥타브 루트(12)에서 b7-5-4-b3으로 부드럽게 내려와 루트에 안착합니다.',
        steps: [
          { step: 0, durationSteps: 3, semitoneOffset: 12, velocity: 0.9 },
          { step: 3, durationSteps: 1, semitoneOffset: 10, velocity: 0.8 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 6, durationSteps: 2, semitoneOffset: 5, velocity: 0.82 },
          { step: 8, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 10, durationSteps: 6, semitoneOffset: 0, velocity: 0.9 },
        ],
      },
      {
        id: 'mp-3',
        title: '싱코페이션 펑크 프레이즈',
        vibe: '리듬 · 그루브',
        tip: '짧게 끊어 치는 16비트 엇박 리듬이 펜타토닉을 훨씬 프로답게 만듭니다.',
        steps: [
          { step: 0, durationSteps: 1, semitoneOffset: 0, velocity: 0.9 },
          { step: 2, durationSteps: 1, semitoneOffset: 3, velocity: 0.84 },
          { step: 3, durationSteps: 2, semitoneOffset: 5, velocity: 0.88 },
          { step: 6, durationSteps: 2, semitoneOffset: 7, velocity: 0.9 },
          { step: 8, durationSteps: 1, semitoneOffset: 10, velocity: 0.88 },
          { step: 10, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 12, durationSteps: 4, semitoneOffset: 12, velocity: 0.92 },
        ],
      },
    ],
  },
  {
    id: 'blues',
    name: 'Blues Scale',
    koreanName: '블루스 스케일',
    family: 'minor',
    formula: '1 - b3 - 4 - b5 - 5 - b7',
    mood: 'b5(블루노트) 반음 꺾기로 소울풀하고 끈적한 애드립 사운드',
    adlibTip: '보라색 b5(블루노트)는 길게 머물기보다 4→b5→5 또는 5→b5→4로 빠르게 스쳐 지나가듯 치면 소울 감성이 폭발합니다.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 3, label: 'b3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 6, label: 'b5', role: 'blue' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 10, label: 'b7', role: 'guide' },
    ],
    licks: [
      {
        id: 'bl-1',
        title: '클래식 블루노트 턴 (4-b5-5)',
        vibe: '블루스 · 소울',
        tip: '4 → b5 → 5 반음 3연타를 부드럽게 굴려 치는 것이 포인트입니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 2, durationSteps: 1, semitoneOffset: 5, velocity: 0.84 },
          { step: 3, durationSteps: 1, semitoneOffset: 6, velocity: 0.88 },
          { step: 4, durationSteps: 4, semitoneOffset: 7, velocity: 0.92 },
          { step: 8, durationSteps: 1, semitoneOffset: 6, velocity: 0.82 },
          { step: 9, durationSteps: 1, semitoneOffset: 5, velocity: 0.82 },
          { step: 10, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 12, durationSteps: 4, semitoneOffset: 0, velocity: 0.9 },
        ],
      },
      {
        id: 'bl-2',
        title: '네오소울 5-b5-4 하행 릭',
        vibe: 'R&B · 재즈',
        tip: 'b7에서 시작해 블루노트를 스쳐 내려오며 세련된 마무리를 만듭니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 10, velocity: 0.88 },
          { step: 2, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 4, durationSteps: 1, semitoneOffset: 6, velocity: 0.86 },
          { step: 5, durationSteps: 2, semitoneOffset: 5, velocity: 0.84 },
          { step: 8, durationSteps: 2, semitoneOffset: 3, velocity: 0.86 },
          { step: 10, durationSteps: 2, semitoneOffset: 0, velocity: 0.88 },
          { step: 12, durationSteps: 4, semitoneOffset: 3, velocity: 0.82 },
        ],
      },
      {
        id: 'bl-3',
        title: '고음 블루스 클라이맥스',
        vibe: '솔로 포인트',
        tip: '옥타브 위 루트(12)와 b3(15)를 찍고 내려오면 솔로의 절정 구간을 만들 수 있습니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 2, durationSteps: 2, semitoneOffset: 10, velocity: 0.88 },
          { step: 4, durationSteps: 2, semitoneOffset: 12, velocity: 0.92 },
          { step: 6, durationSteps: 2, semitoneOffset: 15, velocity: 0.94 },
          { step: 8, durationSteps: 2, semitoneOffset: 12, velocity: 0.86 },
          { step: 10, durationSteps: 1, semitoneOffset: 6, velocity: 0.84 },
          { step: 11, durationSteps: 1, semitoneOffset: 5, velocity: 0.82 },
          { step: 12, durationSteps: 4, semitoneOffset: 0, velocity: 0.9 },
        ],
      },
    ],
  },
  {
    id: 'major_pentatonic',
    name: 'Major Pentatonic',
    koreanName: '메이저 펜타토닉',
    family: 'major',
    formula: '1 - 2 - 3 - 5 - 6',
    mood: '밝고 따뜻하며 서정적인 팝 · 가스펠 · 어쿠스틱 애드립 스케일',
    adlibTip: '2→3 반음 느낌의 슬라이드와 6음(따뜻한 컬러음)을 자주 쓰면 시티팝·가스펠 특유의 포근한 멜로디가 나옵니다.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 2, label: '2', role: 'color' },
      { semitone: 4, label: '3', role: 'guide' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 9, label: '6', role: 'color' },
    ],
    licks: [
      {
        id: 'majp-1',
        title: '따뜻한 팝/가스펠 상행',
        vibe: '밝음 · 가스펠',
        tip: '1-2-3-5-6으로 부드럽게 올라갔다 5음에 여운을 남깁니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 0, velocity: 0.84 },
          { step: 2, durationSteps: 2, semitoneOffset: 2, velocity: 0.82 },
          { step: 4, durationSteps: 2, semitoneOffset: 4, velocity: 0.88 },
          { step: 6, durationSteps: 2, semitoneOffset: 7, velocity: 0.88 },
          { step: 8, durationSteps: 4, semitoneOffset: 9, velocity: 0.92 },
          { step: 12, durationSteps: 4, semitoneOffset: 7, velocity: 0.86 },
        ],
      },
      {
        id: 'majp-2',
        title: '시티팝 6-5-3-2-1 하행',
        vibe: '시티팝 · 청량',
        tip: '높은 루트에서 6-5-3-2-1로 떨어지며 깔끔하게 문장을 끝맺습니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 12, velocity: 0.9 },
          { step: 2, durationSteps: 2, semitoneOffset: 9, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 6, durationSteps: 2, semitoneOffset: 4, velocity: 0.86 },
          { step: 8, durationSteps: 2, semitoneOffset: 2, velocity: 0.82 },
          { step: 10, durationSteps: 6, semitoneOffset: 0, velocity: 0.9 },
        ],
      },
      {
        id: 'majp-3',
        title: 'R&B 2-3 꾸밈음 프레이즈',
        vibe: 'R&B · 스윗',
        tip: '2음에서 3음으로 빠르게 치고 들어가면 달콤한 R&B 보컬 런 느낌이 납니다.',
        steps: [
          { step: 0, durationSteps: 1, semitoneOffset: 2, velocity: 0.8 },
          { step: 1, durationSteps: 3, semitoneOffset: 4, velocity: 0.9 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: 9, velocity: 0.88 },
          { step: 8, durationSteps: 2, semitoneOffset: 12, velocity: 0.92 },
          { step: 10, durationSteps: 2, semitoneOffset: 9, velocity: 0.84 },
          { step: 12, durationSteps: 4, semitoneOffset: 4, velocity: 0.88 },
        ],
      },
    ],
  },
  {
    id: 'dorian',
    name: 'Dorian Mode',
    koreanName: '도리안 모드',
    family: 'minor',
    formula: '1 - 2 - b3 - 4 - 5 - 6 - b7',
    mood: '세련되고 도시적인 네오소울 · 펑크 · 모던 재즈 마이너 사운드',
    adlibTip: '마이너인데 밝은 장6도(6음)가 들어간 게 핵심! b3 → 6 도약이나 6 → b7 → 1 라인이 도리안의 시그니처입니다.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 2, label: '2', role: 'color' },
      { semitone: 3, label: 'b3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 9, label: '6', role: 'blue' },
      { semitone: 10, label: 'b7', role: 'guide' },
    ],
    licks: [
      {
        id: 'dor-1',
        title: '도리안 6음(컬러음) 포인트 릭',
        vibe: '네오소울 · 시그니처',
        tip: '보라색 6음을 강조했다가 5음으로 내려오면 즉시 세련된 재즈/네오소울 색채가 납니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 0, velocity: 0.86 },
          { step: 2, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 6, durationSteps: 4, semitoneOffset: 9, velocity: 0.92 },
          { step: 10, durationSteps: 2, semitoneOffset: 7, velocity: 0.82 },
          { step: 12, durationSteps: 2, semitoneOffset: 5, velocity: 0.82 },
          { step: 14, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
        ],
      },
      {
        id: 'dor-2',
        title: 'm9 아르페지오 애드립',
        vibe: '재즈 · 퓨전',
        tip: '1-b3-5-b7-9(2)로 펼쳐 올라가는 m9 아르페지오를 쓰면 프로 연주자처럼 들립니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 0, velocity: 0.86 },
          { step: 2, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: 10, velocity: 0.88 },
          { step: 8, durationSteps: 4, semitoneOffset: 14, velocity: 0.92 },
          { step: 12, durationSteps: 2, semitoneOffset: 12, velocity: 0.84 },
          { step: 14, durationSteps: 2, semitoneOffset: 9, velocity: 0.86 },
        ],
      },
      {
        id: 'dor-3',
        title: '펑크 도리안 리듬 턴',
        vibe: '펑크 · 그루브',
        tip: 'b7-6-5 짧은 하행으로 리듬에 바운스를 실어 보세요.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 10, velocity: 0.9 },
          { step: 2, durationSteps: 1, semitoneOffset: 9, velocity: 0.84 },
          { step: 3, durationSteps: 3, semitoneOffset: 7, velocity: 0.88 },
          { step: 6, durationSteps: 2, semitoneOffset: 5, velocity: 0.84 },
          { step: 8, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 10, durationSteps: 2, semitoneOffset: 2, velocity: 0.8 },
          { step: 12, durationSteps: 4, semitoneOffset: 0, velocity: 0.9 },
        ],
      },
    ],
  },
  {
    id: 'major',
    name: 'Major (Ionian)',
    koreanName: '메이저 스케일',
    family: 'major',
    formula: '1 - 2 - 3 - 4 - 5 - 6 - 7',
    mood: '모든 화성의 기준이 되는 가장 밝고 안정적인 기본 장음계',
    adlibTip: '4음은 코드와 부딪힐 수 있으니 스쳐 지나가고, 1·3·5·7(코드톤)과 9(2음)에 착지하면 깔끔합니다.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 2, label: '2', role: 'color' },
      { semitone: 4, label: '3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 9, label: '6', role: 'color' },
      { semitone: 11, label: '7', role: 'guide' },
    ],
    licks: [
      {
        id: 'maj-1',
        title: 'maj7 감성 아르페지오 라인',
        vibe: '발라드 · 로우파이',
        tip: '1-3-5-7-9(2)로 올라가며 메이저 세븐스의 아련한 분위기를 만듭니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 0, velocity: 0.84 },
          { step: 2, durationSteps: 2, semitoneOffset: 4, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: 11, velocity: 0.9 },
          { step: 8, durationSteps: 4, semitoneOffset: 14, velocity: 0.92 },
          { step: 12, durationSteps: 4, semitoneOffset: 12, velocity: 0.86 },
        ],
      },
      {
        id: 'maj-2',
        title: '서정적 순차 하행 멜로디',
        vibe: 'OST · 팝',
        tip: '7-6-5-4-3으로 계단처럼 내려와 3음에 머물면 듣기 편안한 멜로디가 됩니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 11, velocity: 0.88 },
          { step: 2, durationSteps: 2, semitoneOffset: 9, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 6, durationSteps: 2, semitoneOffset: 5, velocity: 0.82 },
          { step: 8, durationSteps: 4, semitoneOffset: 4, velocity: 0.9 },
          { step: 12, durationSteps: 2, semitoneOffset: 2, velocity: 0.8 },
          { step: 14, durationSteps: 2, semitoneOffset: 0, velocity: 0.86 },
        ],
      },
    ],
  },
  {
    id: 'natural_minor',
    name: 'Natural Minor (Aeolian)',
    koreanName: '내추럴 마이너',
    family: 'minor',
    formula: '1 - 2 - b3 - 4 - 5 - b6 - b7',
    mood: '아련하고 드라마틱한 발라드 · 힙합 · 시네마틱 단음계',
    adlibTip: 'b6 → 5 반음 하행이 내추럴 마이너 특유의 애절한 감정을 끌어냅니다.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 2, label: '2', role: 'color' },
      { semitone: 3, label: 'b3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 8, label: 'b6', role: 'blue' },
      { semitone: 10, label: 'b7', role: 'guide' },
    ],
    licks: [
      {
        id: 'nm-1',
        title: 'b6 → 5 애절한 감성 라인',
        vibe: '발라드 · 드라마틱',
        tip: 'b6에서 5로 반음 내려오는 감정에 집중해서 연주해 보세요.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 0, velocity: 0.84 },
          { step: 2, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: 8, velocity: 0.92 },
          { step: 8, durationSteps: 4, semitoneOffset: 7, velocity: 0.88 },
          { step: 12, durationSteps: 2, semitoneOffset: 5, velocity: 0.82 },
          { step: 14, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
        ],
      },
      {
        id: 'nm-2',
        title: '서정적 9(2)-b3 선율',
        vibe: '로우파이 · 힙합',
        tip: '2음(9th)을 길게 눌러주면 마이너 코드 위로 깊은 여운이 생깁니다.',
        steps: [
          { step: 0, durationSteps: 4, semitoneOffset: 2, velocity: 0.88 },
          { step: 4, durationSteps: 2, semitoneOffset: 3, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: 5, velocity: 0.84 },
          { step: 8, durationSteps: 2, semitoneOffset: 8, velocity: 0.88 },
          { step: 10, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 12, durationSteps: 4, semitoneOffset: 0, velocity: 0.9 },
        ],
      },
    ],
  },
  {
    id: 'mixolydian',
    name: 'Mixolydian Mode',
    koreanName: '믹솔리디안 모드',
    family: 'dominant',
    formula: '1 - 2 - 3 - 4 - 5 - 6 - b7',
    mood: '도미넌트 7th 코드 위에서 경쾌하고 펑키하게 굴러가는 그루브 스케일',
    adlibTip: '장3도(3)와 단7도(b7)의 조합이 펑크·블루스 록의 핵심! 1-3-5-b7 도미넌트 아르페지오를 적극 활용해 보세요.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 2, label: '2', role: 'color' },
      { semitone: 4, label: '3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 9, label: '6', role: 'color' },
      { semitone: 10, label: 'b7', role: 'blue' },
    ],
    licks: [
      {
        id: 'mix-1',
        title: '도미넌트 9th 펑크 리프',
        vibe: '펑크 · 소울',
        tip: '3음과 b7음을 강조하면 도미넌트 7th 그루브가 단번에 살아납니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 0, velocity: 0.88 },
          { step: 2, durationSteps: 2, semitoneOffset: 4, velocity: 0.88 },
          { step: 4, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: 10, velocity: 0.92 },
          { step: 8, durationSteps: 2, semitoneOffset: 9, velocity: 0.84 },
          { step: 10, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 12, durationSteps: 4, semitoneOffset: 4, velocity: 0.88 },
        ],
      },
      {
        id: 'mix-2',
        title: '비밥 믹솔리디안 하행',
        vibe: '재즈 · 2-5-1 V코드',
        tip: '12 → b7 → 6 → 5 → 4 → 3으로 매끄럽게 떨어지는 V7 정석 라인입니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 12, velocity: 0.88 },
          { step: 2, durationSteps: 2, semitoneOffset: 10, velocity: 0.88 },
          { step: 4, durationSteps: 2, semitoneOffset: 9, velocity: 0.84 },
          { step: 6, durationSteps: 2, semitoneOffset: 7, velocity: 0.84 },
          { step: 8, durationSteps: 2, semitoneOffset: 5, velocity: 0.82 },
          { step: 10, durationSteps: 6, semitoneOffset: 4, velocity: 0.9 },
        ],
      },
    ],
  },
  {
    id: 'harmonic_minor',
    name: 'Harmonic Minor',
    koreanName: '하모닉 마이너',
    family: 'minor',
    formula: '1 - 2 - b3 - 4 - 5 - b6 - 7',
    mood: '이국적이고 긴장감 넘치는 클래식 · 마이너 2-5-1 · 네오클래시컬 사운드',
    adlibTip: 'b6와 7음 사이의 넓은 간격(증2도)이 독특한 긴장감을 만듭니다. 7 → 1 반음 해결이 강렬합니다.',
    degrees: [
      { semitone: 0, label: '1', role: 'root' },
      { semitone: 2, label: '2', role: 'color' },
      { semitone: 3, label: 'b3', role: 'guide' },
      { semitone: 5, label: '4', role: 'color' },
      { semitone: 7, label: '5', role: 'guide' },
      { semitone: 8, label: 'b6', role: 'color' },
      { semitone: 11, label: '7', role: 'blue' },
    ],
    licks: [
      {
        id: 'hm-1',
        title: '이국적 b6 – 7 – 1 텐션 해결',
        vibe: '클래식 · 마이너 V7',
        tip: 'b6 → 7 → 1로 올라가는 순간 하모닉 마이너 특유의 드라마틱한 긴장이 완성됩니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
          { step: 2, durationSteps: 2, semitoneOffset: 8, velocity: 0.88 },
          { step: 4, durationSteps: 2, semitoneOffset: 11, velocity: 0.92 },
          { step: 6, durationSteps: 4, semitoneOffset: 12, velocity: 0.94 },
          { step: 10, durationSteps: 2, semitoneOffset: 11, velocity: 0.84 },
          { step: 12, durationSteps: 2, semitoneOffset: 8, velocity: 0.84 },
          { step: 14, durationSteps: 2, semitoneOffset: 7, velocity: 0.86 },
        ],
      },
      {
        id: 'hm-2',
        title: '네오클래시컬 하행 아르페지오',
        vibe: '드라마틱 · 솔로',
        tip: '5 → b3 → 1 → 7(아래) → 1 순으로 감아 돌며 강한 종지감을 줍니다.',
        steps: [
          { step: 0, durationSteps: 2, semitoneOffset: 7, velocity: 0.88 },
          { step: 2, durationSteps: 2, semitoneOffset: 3, velocity: 0.84 },
          { step: 4, durationSteps: 2, semitoneOffset: 0, velocity: 0.86 },
          { step: 6, durationSteps: 2, semitoneOffset: -1, velocity: 0.9 },
          { step: 8, durationSteps: 8, semitoneOffset: 0, velocity: 0.94 },
        ],
      },
    ],
  },
];

export function getScaleById(id: ScaleId): ScaleDefinition {
  return SCALES.find((s) => s.id === id) ?? SCALES[0];
}

export function getScaleDegreeMap(
  keyRoot: number,
  scale: ScaleDefinition
): Map<number, ScaleDegree> {
  const map = new Map<number, ScaleDegree>();
  scale.degrees.forEach((d) => {
    const pc = (keyRoot + d.semitone) % 12;
    map.set(pc, d);
  });
  return map;
}

/**
 * Compute guitar fretboard Box 1..5 fret windows for a given keyRoot.
 * Box 1 anchors around the 6th-string root fret (so E = 0..4, A = 5..9, C = 8..12).
 */
export function getGuitarBoxRange(
  keyRoot: number,
  boxIndex: 0 | 1 | 2 | 3 | 4 | 5
): { minFret: number; maxFret: number; label: string } {
  if (boxIndex === 0) {
    return { minFret: 0, maxFret: 15, label: '전체 지판 (0–15F)' };
  }
  // 6th string open is E (pc=4)
  const rootOn6th = (keyRoot - 4 + 12) % 12;
  const baseRootFret = rootOn6th === 0 ? 0 : rootOn6th;
  // Standard 5 box offsets (approx every 2-3 frets along the neck)
  const boxOffsets = [0, 2, 5, 7, 10];
  let start = (baseRootFret + boxOffsets[boxIndex - 1]) % 12;
  if (start > 11) start -= 12;
  const minFret = Math.max(0, start - 1);
  const maxFret = Math.min(15, minFret + 4);
  return {
    minFret,
    maxFret,
    label: `Box ${boxIndex} (${minFret}–${maxFret}F)`,
  };
}

export interface GuitarFretNote {
  stringIndex: number; // 0 = 6th (low E), 5 = 1st (high e)
  fret: number;
  midi: number;
  noteName: string;
  degree: ScaleDegree;
  inBox: boolean;
}

export function buildGuitarScaleNotes(
  keyRoot: number,
  scale: ScaleDefinition,
  boxIndex: 0 | 1 | 2 | 3 | 4 | 5
): GuitarFretNote[] {
  const degreeMap = getScaleDegreeMap(keyRoot, scale);
  const preferSharps = shouldPreferSharps(keyRoot);
  const { minFret, maxFret } = getGuitarBoxRange(keyRoot, boxIndex);
  const notes: GuitarFretNote[] = [];

  for (let s = 0; s < 6; s++) {
    const openMidi = GUITAR_OPEN_MIDI[s];
    for (let fret = 0; fret <= 15; fret++) {
      const midi = openMidi + fret;
      const pc = midi % 12;
      const degree = degreeMap.get(pc);
      if (!degree) continue;
      notes.push({
        stringIndex: s,
        fret,
        midi,
        noteName: getNoteName(pc, preferSharps),
        degree,
        inBox: boxIndex === 0 || (fret >= minFret && fret <= maxFret),
      });
    }
  }
  return notes;
}

/** Find a clean MIDI base root around middle C (C4=60) for lick playback */
export function getScaleLickBaseMidi(keyRoot: number): number {
  // Place root in C4..B4 (60..71), shifting down slightly for high roots (G..B -> G3..B3)
  return keyRoot >= 7 ? 48 + keyRoot : 60 + keyRoot;
}
