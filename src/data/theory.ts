import { ChordQuality, VoicingStyle } from '../types/music';

export interface TheoryDemoChord {
  label: string;
  root: number;
  quality: ChordQuality;
  voicingStyle: VoicingStyle;
  caption: string;
}

export interface TheoryCompareSequence {
  title: string;
  badge: string;
  description: string;
  bpm: number;
  chords: Array<{ root: number; quality: ChordQuality; voicingStyle: VoicingStyle; beats?: number; roman?: string }>;
}

export interface TheoryChapter {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  summary: string;
  keyTakeaways: string[];
  type: 'color-ladder' | 'diatonic' | 'ab-compare';
  colorLadder?: TheoryDemoChord[];
  compareA?: TheoryCompareSequence;
  compareB?: TheoryCompareSequence;
  practiceTip: string;
}

export const THEORY_CHAPTERS: TheoryChapter[] = [
  {
    id: 'extensions',
    stepNumber: '01',
    title: '3화음에서 네오소울 컬러톤으로',
    subtitle: '왜 7th · 9th · 11th · 13th를 쌓을까?',
    summary:
      '일반 팝의 기본 3화음(1-3-5)은 단정하지만 다소 평면적입니다. 네오소울과 로우파이는 3화음 위에 7음(감정의 깊이)과 9·11·13음(공기감과 여운)을 얹어 EP 특유의 따뜻하고 몽글한 질감을 만듭니다. 아래 코드를 왼쪽에서 오른쪽으로 눌러보며 건반·타브와 소리의 변화를 직접 비교해보세요.',
    keyTakeaways: [
      '7th (maj7 / m7): 3화음에 즉각적인 따뜻함과 재즈 감성을 부여하는 첫 관문',
      '9th (maj9 / m9): 루트 위 2음을 한 옥타브 위에 배치 — 3음과 부딪히는 미세한 클러스터가 네오소울의 핵심',
      '11th / 13th (m11 / maj13): 5음을 과감히 비우고 상단 텐션을 얹어 넓은 공간감 생성',
    ],
    type: 'color-ladder',
    colorLadder: [
      { label: 'C (기본 3화음)', root: 0, quality: 'maj', voicingStyle: 'basic', caption: '1-3-5: 깔끔하지만 평면적' },
      { label: 'Cmaj7', root: 0, quality: 'maj7', voicingStyle: 'neosoul', caption: '+7음(B): 바로 노을 감성!' },
      { label: 'Cmaj9', root: 0, quality: 'maj9', voicingStyle: 'neosoul', caption: '+9음(D): 몽글한 로우파이 무드' },
      { label: 'Cmaj13', root: 0, quality: 'maj13', voicingStyle: 'neosoul', caption: '+13음(A): 세련된 시티팝/재즈 R&B' },
      { label: 'Am (단3화음)', root: 9, quality: 'min', voicingStyle: 'basic', caption: '1-b3-5: 단순한 슬픔' },
      { label: 'Am7', root: 9, quality: 'm7', voicingStyle: 'neosoul', caption: '+b7음(G): 부드러운 소울 뼈대' },
      { label: 'Am9', root: 9, quality: 'm9', voicingStyle: 'neosoul', caption: '+9음(B): 네오소울 시그니처' },
      { label: 'Am11', root: 9, quality: 'm11', voicingStyle: 'neosoul', caption: '+11음(D): 글래스퍼식 신비로운 확장' },
    ],
    practiceTip:
      '팁: 피아노 모드에서는 [Neo-Soul] 보이싱과 [Basic] 보이싱을 번갈아 눌러보고, 기타 모드에서는 5번줄 루트 maj9/m9 폼의 손가락 모양을 익혀두세요!',
  },
  {
    id: 'diatonic',
    stepNumber: '02',
    title: '다이아토닉 코드와 로마 숫자 읽기',
    subtitle: '키(Key) 하나를 알면 7개 코드의 역할이 보인다',
    summary:
      '메이저 스케일의 7개 음 위에 코드를 쌓으면 각 도수마다 고정된 성격(메이저/마이너/도미넌트/하프디미니쉬)이 생깁니다. 네오소울에서는 특히 IVmaj9, ii9, vim9, V13 네 가지가 핵심 주인공이며, 로마 숫자로 외워두면 어떤 키로 이조해도 바로 연주할 수 있습니다.',
    keyTakeaways: [
      '토닉(T - 안정): Imaj9, iii7, vim9 — 집처럼 편안하게 머무는 역할',
      '서브도미넌트(SD - 확장): ii9, IVmaj9 — 감정을 열고 출발시키는 로우파이 최애 시작 코드',
      '도미넌트(D - 긴장/해결): V13(또는 V9sus4), viiø7 — 다시 토닉으로 돌아가고 싶게 만드는 추진력',
    ],
    type: 'diatonic',
    practiceTip:
      '팁: 아래 키 선택기에서 C / Eb / F / Ab를 바꿔가며 IV → iii → ii → V 순서로 직접 눌러보세요. 키가 바뀌어도 감정의 흐름은 100% 동일합니다!',
  },
  {
    id: 'voice-leading',
    stepNumber: '03',
    title: '보이스 리딩과 네오소울 보이싱',
    subtitle: '같은 코드진행도 손이 점프하지 않으면 프로처럼 들린다',
    summary:
      '초보자가 같은 ii-V-I을 쳐도 어색하게 들리는 가장 큰 이유는 모든 코드를 기본 위치(Root Position)로 점프하며 치기 때문입니다. 프로 EP 연주자는 가이드톤(3음과 7음)이 반음이나 온음으로 부드럽게 미끄러지도록 배치(Voice Leading)합니다.',
    keyTakeaways: [
      '가이드톤 연결: Dm9의 7음(C) → G13의 3음(B) → Cmaj9의 7음(B)처럼 최소한의 움직임 유지',
      '왼손/오른손 분업: 왼손이 루트(+7음)를 단단히 잡으면 오른손은 3-5-7-9 클러스터에 집중',
      'Rootless 보이싱: 베이스 악기가 따로 있을 때 루트를 빼고 치면 믹스가 탁해지지 않고 맑아짐',
    ],
    type: 'ab-compare',
    compareA: {
      title: 'A. 기본 위치 점프 (Basic Close Voicing)',
      badge: '초보 스타일',
      description: '모든 코드를 루트부터 차례대로 쌓아 치면 음역이 위아래로 크게 출렁이고 뭉툭하게 들립니다.',
      bpm: 80,
      chords: [
        { root: 2, quality: 'm7', voicingStyle: 'basic', beats: 4, roman: 'ii7' },
        { root: 7, quality: '7', voicingStyle: 'basic', beats: 4, roman: 'V7' },
        { root: 0, quality: 'maj7', voicingStyle: 'basic', beats: 4, roman: 'Imaj7' },
        { root: 9, quality: 'm7', voicingStyle: 'basic', beats: 4, roman: 'vi7' },
      ],
    },
    compareB: {
      title: 'B. 네오소울 스프레드 & 텐션 (Smooth Voicing)',
      badge: '프로 세션 스타일',
      description: '9th/13th 텐션과 오픈 스프레드 보이싱을 적용하면 Rhodes 특유의 따뜻한 벨벳 울림이 자연스럽게 이어집니다.',
      bpm: 80,
      chords: [
        { root: 2, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9' },
        { root: 7, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'V13' },
        { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
        { root: 9, quality: 'm11', voicingStyle: 'neosoul', beats: 4, roman: 'vim11' },
      ],
    },
    practiceTip:
      '팁: A와 B를 번갈아 재생하며 피아노 건반 위의 음들이 얼마나 적게 움직이며 이어지는지 눈으로 확인해보세요!',
  },
  {
    id: 'passing-sec-dom',
    stepNumber: '04',
    title: '세컨더리 도미넌트 & 패싱 코드',
    subtitle: '네오소울 특유의 "쫀득한 연결감"의 비밀',
    summary:
      '다이아토닉 코드 4개만 돌리면 금방 심심해집니다. 이때 다음 마이너 코드로 가기 직전에 얼터드 도미넌트(7#9, 7#5)를 넣거나, 두 코드 사이에 반음 디미니쉬드(dim7)를 2박 끼워 넣으면 단숨에 가스펠/네오소울 프로 진행으로 변신합니다.',
    keyTakeaways: [
      '세컨더리 도미넌트: 타깃 코드 기준 완전5도 위 도미넌트(예: Am9 가기 전 E7#9)로 강하게 끌어당김',
      '상행 패싱 dim7: IVmaj7 → #IVdim7 → V 처럼 반음 계단으로 부드럽게 상승',
      '트라이톤 대리: V7 대신 반음 위 도미넌트(bII13)로 교체해 재즈 베이스 라인 완성',
    ],
    type: 'ab-compare',
    compareA: {
      title: 'A. 순수 다이아토닉 진행 (패싱 코드 없음)',
      badge: '기본 진행',
      description: 'C 메이저의 기본 IV → iii → vi → ii 진행입니다. 깔끔하지만 반전이 부족합니다.',
      bpm: 80,
      chords: [
        { root: 5, quality: 'maj7', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj7' },
        { root: 4, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'iii7' },
        { root: 9, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'vi7' },
        { root: 2, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'ii7' },
      ],
    },
    compareB: {
      title: 'B. 패싱 dim7 + 세컨더리 7#9 추가!',
      badge: '네오소울 업그레이드',
      description: 'F#dim7 반음 패싱과 E7#9(V7/vi), A7#5(V7/ii)을 배치해 코드가 자석처럼 다음 코드로 빨려 들어갑니다.',
      bpm: 80,
      chords: [
        { root: 5, quality: 'maj9', voicingStyle: 'neosoul', beats: 2, roman: 'IVmaj9' },
        { root: 6, quality: 'dim7', voicingStyle: 'neosoul', beats: 2, roman: '#IV°7' },
        { root: 4, quality: '7#9', voicingStyle: 'neosoul', beats: 4, roman: 'V7/vi' },
        { root: 9, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'vim9' },
        { root: 9, quality: '7#5', voicingStyle: 'neosoul', beats: 2, roman: 'V7/ii' },
        { root: 2, quality: 'm9', voicingStyle: 'neosoul', beats: 2, roman: 'ii9' },
      ],
    },
    practiceTip:
      '팁: B 진행의 2번째 코드(F#dim7)와 3번째 코드(E7#9)가 귀를 어떻게 사로잡는지 집중해서 들어보세요!',
  },
  {
    id: 'modal-interchange',
    stepNumber: '05',
    title: '모달 인터체인지 (Borrowed Chords)',
    subtitle: '밝은 메이저 안에 스며드는 새벽의 아련함',
    summary:
      '로우파이와 네오소울이 "행복하면서도 왠지 아련한" 이유! 같은 으뜸음(예: C 메이저 ↔ C 마이너)의 마이너 키에서 ivm9(Fm9), bVII13(Bb13), bVImaj9(Abmaj9), bIIImaj9(Ebmaj9) 코드를 슬쩍 빌려오기 때문입니다.',
    keyTakeaways: [
      'IV → iv (Fmaj9 → Fm9): 가장 즉각적으로 눈물샘을 자극하는 감성 전환 치트키',
      '백도어 진행 (ivm9 → bVII13 → Imaj9): 네오소울과 R&B에서 V7을 대체하는 우아한 해결',
      'bVImaj9 / bIIImaj9: 예상 밖의 영화 같은 장면 전환 효과',
    ],
    type: 'ab-compare',
    compareA: {
      title: 'A. 일반적인 메이저 종지 (IV → V → I)',
      badge: '정석 메이저',
      description: '밝고 정직하게 끝나는 기본 C 메이저 진행입니다.',
      bpm: 76,
      chords: [
        { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
        { root: 5, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj9' },
        { root: 7, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'V13' },
        { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
      ],
    },
    compareB: {
      title: 'B. 모달 인터체인지 적용 (IV → iv → bVII → I)',
      badge: '로우파이 아련함',
      description: 'Fmaj9 뒤에 Fm9(ivm9)과 Bb13(bVII13)을 빌려오자마자 단번에 몽환적인 로우파이 무드로 바뀝니다.',
      bpm: 76,
      chords: [
        { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
        { root: 5, quality: 'maj9', voicingStyle: 'neosoul', beats: 2, roman: 'IVmaj9' },
        { root: 5, quality: 'm9', voicingStyle: 'neosoul', beats: 2, roman: 'ivm9' },
        { root: 10, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'bVII13' },
        { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
      ],
    },
    practiceTip:
      '팁: 실전 코드진행 탭에서 "Tape Drift" 프리셋을 불러와 다양한 키로 이조해보며 차용 코드의 색채를 익혀보세요.',
  },
];

export interface DiatonicDegree {
  degree: string;
  semitones: number;
  quality: ChordQuality;
  func: 'Tonic' | 'Subdominant' | 'Dominant';
  koreanFunc: string;
  tip: string;
}

export const MAJOR_DIATONIC_DEGREES: DiatonicDegree[] = [
  { degree: 'Imaj9', semitones: 0, quality: 'maj9', func: 'Tonic', koreanFunc: '토닉 (집)', tip: '가장 편안한 중심 코드' },
  { degree: 'ii9', semitones: 2, quality: 'm9', func: 'Subdominant', koreanFunc: '서브도미넌트', tip: '2-5-1의 출발점이자 네오소울 최애' },
  { degree: 'iii7', semitones: 4, quality: 'm7', func: 'Tonic', koreanFunc: '토닉 대리', tip: '4-3-2 하행의 서정적 다리' },
  { degree: 'IVmaj9', semitones: 5, quality: 'maj9', func: 'Subdominant', koreanFunc: '서브도미넌트', tip: '로우파이 진행의 단골 첫 코드' },
  { degree: 'V13', semitones: 7, quality: '13', func: 'Dominant', koreanFunc: '도미넌트', tip: 'I으로 돌아가는 달콤한 긴장' },
  { degree: 'vim9', semitones: 9, quality: 'm9', func: 'Tonic', koreanFunc: '토닉 대리', tip: '감성적인 R&B/소울의 심장' },
  { degree: 'viiø7', semitones: 11, quality: 'm7b5', func: 'Dominant', koreanFunc: '도미넌트 대리', tip: 'iii7 → vi로 가는 마이너 2-5 시작' },
];
