import { CadencePreset, ChordQuality, ProgressionPreset } from '../types/music';

/**
 * 10 curated Neo-Soul & Lo-Fi progressions (musically verified voicings & harmonic roles)
 * Pitch classes: C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11
 */
export const PROGRESSION_PRESETS: ProgressionPreset[] = [
  {
    id: 'midnight-rhodes',
    title: 'Midnight Rhodes',
    subtitle: 'ii9 → V13 → Imaj9 → VI7#9 (네오소울 클래식 턴어라운드)',
    artistVibe: "D'Angelo / Erykah Badu Style",
    genre: 'Neo-Soul',
    keyRoot: 3, // Eb Major
    keyMode: 'major',
    bpm: 84,
    swing: 38,
    recommendedBeatId: 'dilla-drunk',
    description:
      '네오소울의 교과서 같은 Eb 메이저 2-5-1-6 순환 진행입니다. 마지막 C7#9이 다시 Fm9으로 빨려 들어가듯 턴어라운드를 만듭니다.',
    theoryTip:
      'VI 코드를 원래 다이아토닉인 Cm7 대신 세컨더리 도미넌트 C7#9(V7/ii)으로 바꾸는 순간 쫀득한 소울 텐션이 생깁니다.',
    slots: [
      { root: 5, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9', note: '부드러운 시작, 9음 클러스터' },
      { root: 10, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'V13', note: '달콤한 도미넌트 텐션' },
      { root: 3, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9', note: '따뜻한 토닉 안착' },
      { root: 0, quality: '7#9', voicingStyle: 'neosoul', beats: 4, roman: 'VI7#9', note: 'ii9로 돌아가는 얼터드 턴어라운드' },
    ],
  },
  {
    id: 'rainy-window',
    title: 'Rainy Window',
    subtitle: 'IVmaj9 → iii7 → ii9 → V13 (로우파이 4-3-2-5 하행)',
    artistVibe: 'Lo-Fi Chillhop / Study Beats',
    genre: 'Lo-Fi',
    keyRoot: 5, // F Major
    keyMode: 'major',
    bpm: 76,
    swing: 26,
    recommendedBeatId: 'dusty-chillhop',
    description:
      '비 오는 창밖을 바라보는 듯한 가장 사랑받는 로우파이 4-3-2-5 진행입니다. I 코드로 완전히 닫지 않아 루프가 무한히 편안하게 이어집니다.',
    theoryTip:
      '베이스가 Bb → A → G 로 순차 하행하며 안정적인 보이스 리딩을 만들고, 마지막 C13이 다시 Bbmaj9으로 부드럽게 순환합니다.',
    slots: [
      { root: 10, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj9', note: '따뜻하고 열린 서브도미넌트 출발' },
      { root: 9, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'iii7', note: '서정적인 순차 하행' },
      { root: 7, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9', note: '몽글한 로우파이 감성 핵심' },
      { root: 0, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'V13', note: '자연스러운 루프 복귀' },
    ],
  },
  {
    id: 'dilla-donuts',
    title: 'Donuts Cassette',
    subtitle: 'IVmaj9 → iii7 → ii9 → V9sus4 (Db 메이저 벨벳 루프)',
    artistVibe: 'J Dilla / Slum Village Vibe',
    genre: 'Neo-Soul',
    keyRoot: 1, // Db Major
    keyMode: 'major',
    bpm: 86,
    swing: 44,
    recommendedBeatId: 'dilla-drunk',
    description:
      '검은 건반 위주의 Db 키 특유의 묵직하고 벨벳 같은 Rhodes 톤. 마지막을 V9sus4로 띄워놓아 취한 듯한 딜라 비트와 환상적으로 어울립니다.',
    theoryTip:
      'Ab9sus4는 오른손에 Gb/Ab 또는 Gbmaj7 형태를 얹는 것과 같아서, 3음이 없는 몽환적인 여운을 남깁니다.',
    slots: [
      { root: 6, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj9', note: '풍성한 Gbmaj9 패드 질감' },
      { root: 5, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'iii7', note: '차분한 Fm7 연결' },
      { root: 3, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9', note: '깊은 Ebm9 포켓' },
      { root: 8, quality: '9sus4', voicingStyle: 'neosoul', beats: 4, roman: 'V9sus4', note: '3음을 비운 소울 서스펜션' },
    ],
  },
  {
    id: 'tom-misch-groove',
    title: 'South London Bounce',
    subtitle: 'im9 → IV13 → bVIImaj9 → V7#9 (도리안 펑키 소울)',
    artistVibe: 'Tom Misch / FKJ Style',
    genre: 'Neo-Soul',
    keyRoot: 2, // D Minor / Dorian
    keyMode: 'minor',
    bpm: 92,
    swing: 34,
    recommendedBeatId: 'neosoul-pocket',
    description:
      'Dm9에서 G13으로 이어지는 도리안(Dorian) 모드 특유의 세련되고 그루비한 펑키 네오소울 진행입니다. 기타 컷팅과 EP 컴핑 모두 찰떡입니다.',
    theoryTip:
      'D 마이너에서 원래 iv 코드는 Gm7이지만, 도리안 스케일의 자연6음(B)을 써서 G13(IV13)으로 바꾸면 어둡지 않고 세련된 그루브가 살아납니다.',
    slots: [
      { root: 2, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'im9', note: '도리안 그루브의 중심' },
      { root: 7, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'IV13', note: '도리안 시그니처(B음 포함)' },
      { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'bVIImaj9', note: '시원하게 열리는 휴식감' },
      { root: 9, quality: '7#9', voicingStyle: 'neosoul', beats: 4, roman: 'V7#9', note: 'Dm9으로 되감는 펑키 텐션' },
    ],
  },
  {
    id: 'nujabes-nostalgia',
    title: 'Luv(sic) Nostalgia',
    subtitle: 'IVmaj9 → III7#9 → vim9 → ii9 → V13 (재즈힙합 클래식)',
    artistVibe: 'Nujabes / Uyama Hiroto Style',
    genre: 'Jazzhop',
    keyRoot: 0, // C Major
    keyMode: 'major',
    bpm: 90,
    swing: 46,
    recommendedBeatId: 'jazzhop-nujabes',
    description:
      '일본 재즈힙합 특유의 아련하고 서정적인 진행. Fmaj9에서 E7#9을 거쳐 Am9으로 가는 감정선이 압권입니다.',
    theoryTip:
      'E7#9은 Am9으로 가기 위한 세컨더리 도미넌트(V7/vi)입니다. 마지막 마디를 Gm9 → C13(2박씩)으로 쪼개면 Fmaj9으로 다시 돌아가는 2-5-1이 완성됩니다!',
    slots: [
      { root: 5, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj9', note: '아련한 노스탤지어 시작' },
      { root: 4, quality: '7#9', voicingStyle: 'neosoul', beats: 4, roman: 'V7/vi', note: 'Am9으로 당기는 세컨더리 도미넌트' },
      { root: 9, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'vim9', note: '가슴을 울리는 마이너 해결' },
      { root: 7, quality: 'm9', voicingStyle: 'neosoul', beats: 2, roman: 'ii/IV', note: 'Fmaj9을 향한 짧은 ii' },
      { root: 0, quality: '13', voicingStyle: 'neosoul', beats: 2, roman: 'V/IV', note: 'Fmaj9으로 돌아가는 V13' },
    ],
  },
  {
    id: 'glasper-gospel',
    title: 'Black Radio Velvet',
    subtitle: 'IVmaj9 → III7#5 → vim11 → II13 (가스펠-재즈 소울)',
    artistVibe: 'Robert Glasper / Moonchild Style',
    genre: 'Neo-Soul',
    keyRoot: 8, // Ab Major
    keyMode: 'major',
    bpm: 80,
    swing: 40,
    recommendedBeatId: 'neosoul-pocket',
    description:
      'm11과 7#5를 과감하게 섞어 밀도 높은 현대 네오소울 화성을 만듭니다. EP 트레몰로를 살짝 걸고 들어보세요.',
    theoryTip:
      'C7#5의 #5음(Ab)이 다음 Fm11의 b3음(Ab)으로 공통음 유지(Common Tone)되면서 고급스럽게 연결됩니다.',
    slots: [
      { root: 1, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj9', note: '묵직하고 따뜻한 Dbmaj9' },
      { root: 0, quality: '7#5', voicingStyle: 'neosoul', beats: 4, roman: 'III7#5', note: '가스펠 특유의 #5 텐션' },
      { root: 5, quality: 'm11', voicingStyle: 'neosoul', beats: 4, roman: 'vim11', note: '깊고 신비로운 11th 공간감' },
      { root: 10, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'II13', note: '세컨더리 도미넌트 브라이트 턴' },
    ],
  },
  {
    id: 'dreamy-modal',
    title: 'Tape Drift (Modal Interchange)',
    subtitle: 'Imaj9 → ivm9 → bVII13 → bIIImaj9 (모달 인터체인지 몽환 진행)',
    artistVibe: 'Joji / Lo-Fi Dreamscape',
    genre: 'Lo-Fi',
    keyRoot: 0, // C Major
    keyMode: 'major',
    bpm: 74,
    swing: 24,
    recommendedBeatId: 'dusty-chillhop',
    description:
      '메이저 키에서 마이너 키의 코드들(ivm9, bVII13, bIIImaj9)을 빌려와 꿈꾸는 듯한 비현실적 로우파이 무드를 만듭니다.',
    theoryTip:
      'Fm9 → Bb13은 원래 Eb 키의 2-5 진행(백도어 진행)! 여기서 Ebmaj9으로 해결했다가 다시 Cmaj9으로 시네마틱하게 점프합니다.',
    slots: [
      { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9', note: '포근한 C 메이저 출발' },
      { root: 5, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ivm9', note: '마이너에서 빌려온 아련한 전환' },
      { root: 10, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'bVII13', note: '백도어 도미넌트' },
      { root: 3, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'bIIImaj9', note: '몽환적인 컬러 시프트' },
    ],
  },
  {
    id: 'passing-dim-workout',
    title: 'Neo-Soul Passing Walk',
    subtitle: 'IVmaj7 → #IVdim7 → V9sus4 → III7#9 → vim9 → II13',
    artistVibe: 'Gospel R&B / Neo-Soul Keyboard',
    genre: 'R&B',
    keyRoot: 3, // Eb Major
    keyMode: 'major',
    bpm: 78,
    swing: 32,
    recommendedBeatId: 'halftime-rnb',
    description:
      '네오소울 건반 주자들이 가장 많이 쓰는 반음 패싱 코드(#IVdim7)와 2박 분할 진행을 한 번에 익히는 실전 6코드 워크아웃입니다.',
    theoryTip:
      'Abmaj7(4도)과 Bb9sus4(5도) 사이에 반음 계단인 Adim7을 2박 끼워 넣는 것만으로 베이스 라인이 프로 R&B 세션처럼 살아납니다.',
    slots: [
      { root: 8, quality: 'maj7', voicingStyle: 'neosoul', beats: 2, roman: 'IVmaj7', note: 'Ab에서 시작' },
      { root: 9, quality: 'dim7', voicingStyle: 'neosoul', beats: 2, roman: '#IV°7', note: '반음 상행 패싱 코드!' },
      { root: 10, quality: '9sus4', voicingStyle: 'neosoul', beats: 2, roman: 'V9sus4', note: 'Bb로 부드럽게 도달' },
      { root: 7, quality: '7#9', voicingStyle: 'neosoul', beats: 2, roman: 'V7/vi', note: 'Cm9으로 진입하는 텐션' },
      { root: 0, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'vim9', note: 'Cm9 깊은 해결' },
      { root: 5, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'II13', note: '따뜻한 2차 도미넌트 마무리' },
    ],
  },
  {
    id: 'velvet-rnb',
    title: '2AM Velvet R&B',
    subtitle: 'vim9 → iii7 → ii9 → V9sus4 (부드러운 심야 알앤비)',
    artistVibe: 'Frank Ocean / H.E.R. / Daniel Caesar',
    genre: 'R&B',
    keyRoot: 7, // G Major
    keyMode: 'major',
    bpm: 72,
    swing: 18,
    recommendedBeatId: 'halftime-rnb',
    description:
      '마이너 감성으로 시작해 9sus4로 여운을 남기는 슬로우 잼 R&B 진행. 기타 아르페지오와 하프타임 비트에 완벽합니다.',
    theoryTip:
      'G 메이저의 6도(Em9)로 시작하면 슬프면서도 지나치게 무겁지 않은 현대 R&B 톤이 나옵니다.',
    slots: [
      { root: 4, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'vim9', note: '감성적인 Em9 오프닝' },
      { root: 11, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'iii7', note: '차분하게 가라앉는 Bm7' },
      { root: 9, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9', note: '따뜻한 Am9 브리지' },
      { root: 2, quality: '9sus4', voicingStyle: 'neosoul', beats: 4, roman: 'V9sus4', note: '열린 엔딩의 D9sus4' },
    ],
  },
  {
    id: 'minor-251-boom',
    title: '90s Dusty Minor',
    subtitle: 'im9 → bVImaj9 → iiø7 → V7b9 (올드스쿨 마이너 붐뱁)',
    artistVibe: '90s Boom Bap / MF DOOM / Pete Rock',
    genre: 'Lo-Fi',
    keyRoot: 9, // A Minor
    keyMode: 'minor',
    bpm: 84,
    swing: 32,
    recommendedBeatId: 'boombap-90s',
    description:
      '묵직한 90년대 로우파이 붐뱁의 정석 마이너 진행. 하프 디미니쉬드(Bm7b5)와 E7b9의 어두운 재즈 샘플링 무드가 일품입니다.',
    theoryTip:
      '마이너 키에서 iiø7 → V7b9 → im9 (Bm7b5 → E7b9 → Am9)는 가장 강렬하고 어두운 재즈 힙합 케이던스입니다.',
    slots: [
      { root: 9, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'im9', note: '묵직한 Am9 샘플 무드' },
      { root: 5, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'bVImaj9', note: '드라마틱한 Fmaj9 확장' },
      { root: 11, quality: 'm7b5', voicingStyle: 'neosoul', beats: 4, roman: 'iiø7', note: '재즈 느와르 하프디미니쉬' },
      { root: 4, quality: '7b9', voicingStyle: 'neosoul', beats: 4, roman: 'V7b9', note: 'Am9으로 강하게 끌어당김' },
    ],
  },
];

/**
 * 6 Essential Cadences for Foundations section
 */
export const ESSENTIAL_CADENCES: CadencePreset[] = [
  {
    id: 'cad-major-251',
    title: '메이저 2-5-1 (네오소울 기본형)',
    romanPattern: 'ii9 → V13 → Imaj9',
    tag: '가장 필수',
    keyRoot: 0, // C Major
    bpm: 80,
    description: '재즈, 로우파이, 네오소울의 알파이자 오메가. 기본 7th 대신 9th와 13th를 얹는 것이 핵심입니다.',
    whyItWorks:
      'Dm9의 7음(C)이 G13의 3음(B)으로 반음 내려가고, G13의 b7음(F)이 Cmaj9의 3음(E)으로 반음 해결되는 교과서적 가이드톤 보이스 리딩!',
    slots: [
      { root: 2, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9' },
      { root: 7, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'V13' },
      { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
      { root: 0, quality: '6/9', voicingStyle: 'neosoul', beats: 4, roman: 'I6/9' },
    ],
  },
  {
    id: 'cad-minor-251',
    title: '마이너 2-5-1 (애절한 소울/붐뱁)',
    romanPattern: 'iiø7 → V7#9 → im9',
    tag: '마이너 핵심',
    keyRoot: 9, // A Minor
    bpm: 78,
    description: '새벽 감성 로우파이와 90년대 재즈힙합에서 가장 많이 들리는 마이너 종지입니다.',
    whyItWorks:
      'Bm7b5의 b5음(F)과 E7#9의 #9음(G)이 어두운 색채를 만들고, Am9의 9음(B)과 b3음(C)으로 매끄럽게 안착합니다.',
    slots: [
      { root: 11, quality: 'm7b5', voicingStyle: 'neosoul', beats: 4, roman: 'iiø7' },
      { root: 4, quality: '7#9', voicingStyle: 'neosoul', beats: 4, roman: 'V7#9' },
      { root: 9, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'im9' },
      { root: 9, quality: 'm11', voicingStyle: 'neosoul', beats: 4, roman: 'im11' },
    ],
  },
  {
    id: 'cad-4321',
    title: 'R&B / 로우파이 4-3-2-1 하행',
    romanPattern: 'IVmaj9 → iii7 → ii9 → Imaj9',
    tag: '로우파이 단골',
    keyRoot: 5, // F Major
    bpm: 76,
    description: '스케일을 따라 계단처럼 천천히 내려오는 가장 편안하고 노스탤직한 진행입니다.',
    whyItWorks:
      '모든 코드가 한 칸씩 내려가므로 손 모양(기타 프렛보드 & 피아노 보이싱)도 평행 이동하듯 자연스럽게 이어집니다.',
    slots: [
      { root: 10, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj9' },
      { root: 9, quality: 'm7', voicingStyle: 'neosoul', beats: 4, roman: 'iii7' },
      { root: 7, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9' },
      { root: 5, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
    ],
  },
  {
    id: 'cad-backdoor',
    title: '네오소울 백도어 진행 (Backdoor)',
    romanPattern: 'ivm9 → bVII13 → Imaj9',
    tag: '감성 반전',
    keyRoot: 0, // C Major
    bpm: 78,
    description: '정문(V7) 대신 뒷문(bVII13)으로 Imaj9에 들어오는 세련된 네오소울 시그니처입니다.',
    whyItWorks:
      'C 메이저인데 마이너의 iv(Fm9)와 bVII(Bb13)를 빌려와, Bb → C 온음 상행으로 뜻밖의 따뜻한 감동을 줍니다.',
    slots: [
      { root: 5, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ivm9' },
      { root: 10, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'bVII13' },
      { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
      { root: 0, quality: 'maj13', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj13' },
    ],
  },
  {
    id: 'cad-tritone',
    title: '트라이톤 대리 (반음 하행 2-b2-1)',
    romanPattern: 'ii9 → bII13 → Imaj9',
    tag: '재즈 고급',
    keyRoot: 0, // C Major
    bpm: 80,
    description: 'V7(G7) 대신 트라이톤(증4도) 관계인 Db13으로 바꿔 베이스가 D → Db → C 반음으로 미끄러지게 합니다.',
    whyItWorks:
      'G7의 핵심 3·b7음(B, F)과 Db7의 3·b7음(F, Cb=B)이 완벽히 똑같기 때문에 기능은 유지되면서 세련된 반음 베이스가 생깁니다.',
    slots: [
      { root: 2, quality: 'm9', voicingStyle: 'neosoul', beats: 4, roman: 'ii9' },
      { root: 1, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'bII13' },
      { root: 0, quality: 'maj9', voicingStyle: 'neosoul', beats: 4, roman: 'Imaj9' },
      { root: 9, quality: '7#5', voicingStyle: 'neosoul', beats: 4, roman: 'VI7#5' },
    ],
  },
  {
    id: 'cad-passing-dim',
    title: '가스펠 패싱 디미니쉬드',
    romanPattern: 'IVmaj7 → #IV°7 → V9sus4 → V13',
    tag: '연결 치트키',
    keyRoot: 3, // Eb Major
    bpm: 78,
    description: 'IV와 V 사이에 반음 감7화음(#IV°7)을 넣어 가스펠/네오소울 특유의 고급 연결감을 만듭니다.',
    whyItWorks:
      '베이스가 Ab → A → Bb 반음으로 올라가며 긴장감을 쌓고, V9sus4에서 V13으로 살짝 풀며 1도를 기대하게 만듭니다.',
    slots: [
      { root: 8, quality: 'maj7', voicingStyle: 'neosoul', beats: 4, roman: 'IVmaj7' },
      { root: 9, quality: 'dim7', voicingStyle: 'neosoul', beats: 4, roman: '#IV°7' },
      { root: 10, quality: '9sus4', voicingStyle: 'neosoul', beats: 4, roman: 'V9sus4' },
      { root: 10, quality: '13', voicingStyle: 'neosoul', beats: 4, roman: 'V13' },
    ],
  },
];

export interface ChordSuggestion {
  root: number;
  quality: ChordQuality;
  tag: string;
  reason: string;
}

/**
 * Generates musically smart Neo-Soul / Lo-Fi next-chord suggestions given the current key & last chord.
 */
export function getSmartNextChordSuggestions(keyRoot: number, lastRoot: number): ChordSuggestion[] {
  const k = ((keyRoot % 12) + 12) % 12;
  const rel = ((lastRoot - k) % 12 + 12) % 12;

  const suggestions: ChordSuggestion[] = [];

  // Context-aware functional transitions
  if (rel === 2) {
    // Currently on ii -> suggest V13, V9sus4, bII13 (tritone sub)
    suggestions.push(
      { root: (k + 7) % 12, quality: '13', tag: 'V13 (정석)', reason: 'ii9 뒤 가장 달콤한 도미넌트' },
      { root: (k + 7) % 12, quality: '9sus4', tag: 'V9sus4 (소울)', reason: '여백 있는 가스펠 서스펜션' },
      { root: (k + 1) % 12, quality: '13', tag: 'bII13 (트라이톤)', reason: '반음 하행 재즈 대리 코드' },
      { root: (k + 5) % 12, quality: 'm9', tag: 'ivm9 (차용)', reason: '아련한 마이너 컬러 전환' }
    );
  } else if (rel === 7 || rel === 1) {
    // Currently on V or bII -> resolve to Imaj9, vim9 (deceptive), or IVmaj9
    suggestions.push(
      { root: k, quality: 'maj9', tag: 'Imaj9 (해결)', reason: '따뜻한 토닉 안착' },
      { root: (k + 9) % 12, quality: 'm9', tag: 'vim9 (위종지)', reason: 'I 대신 감성 마이너로 우회' },
      { root: (k + 5) % 12, quality: 'maj9', tag: 'IVmaj9 (루프)', reason: 'I을 생략해 몽환적 루프 유지' },
      { root: (k + 3) % 12, quality: 'maj9', tag: 'bIIImaj9 (몽환)', reason: '모달 인터체인지 깜짝 해결' }
    );
  } else if (rel === 5) {
    // Currently on IV -> #IVdim7 passing, iii7, III7#9, V9sus4, ivm9
    suggestions.push(
      { root: (k + 4) % 12, quality: 'm7', tag: 'iii7 (하행)', reason: '로우파이 4-3-2 순차 하행' },
      { root: (k + 4) % 12, quality: '7#9', tag: 'V7/vi (소울)', reason: 'vim9로 강하게 연결' },
      { root: (k + 6) % 12, quality: 'dim7', tag: '#IV°7 (패싱)', reason: 'V로 올라가는 반음 계단' },
      { root: (k + 5) % 12, quality: 'm9', tag: 'ivm9 (백도어)', reason: 'IV → iv 감성 변주' }
    );
  } else if (rel === 9) {
    // Currently on vi -> ii9, II13, IVmaj9, iii7
    suggestions.push(
      { root: (k + 2) % 12, quality: 'm9', tag: 'ii9 (정석)', reason: '6-2-5-1 소울 순환' },
      { root: (k + 2) % 12, quality: '13', tag: 'II13 (브라이트)', reason: '세컨더리 도미넌트 확장' },
      { root: (k + 5) % 12, quality: 'maj9', tag: 'IVmaj9 (안정)', reason: '부드러운 서브도미넌트' },
      { root: (k + 10) % 12, quality: '13', tag: 'bVII13 (백도어)', reason: '몽환적인 네오소울 점프' }
    );
  } else {
    // Default rich palette in key
    suggestions.push(
      { root: (k + 2) % 12, quality: 'm9', tag: 'ii9', reason: '2-5-1 시작 코드' },
      { root: (k + 5) % 12, quality: 'maj9', tag: 'IVmaj9', reason: '따뜻한 서브도미넌트' },
      { root: (k + 9) % 12, quality: '7#9', tag: 'VI7#9', reason: 'ii9로 당기는 턴어라운드' },
      { root: (k + 7) % 12, quality: '9sus4', tag: 'V9sus4', reason: '소울 도미넌트 서스펜션' }
    );
  }

  // Always add 2 universal Neo-Soul spice options if not duplicated
  const extras: ChordSuggestion[] = [
    { root: (k + 9) % 12, quality: 'm11', tag: 'vim11 (신비)', reason: '모던 네오소울 11th 질감' },
    { root: (k + 10) % 12, quality: '13', tag: 'bVII13 (백도어)', reason: '메이저 토닉으로의 뒷문 해결' },
    { root: (k + 2) % 12, quality: 'm9', tag: 'ii9 (기본)', reason: '가장 유연한 마이너 나인스' },
  ];

  for (const ex of extras) {
    if (suggestions.length >= 6) break;
    if (!suggestions.some((s) => s.root === ex.root && s.quality === ex.quality)) {
      suggestions.push(ex);
    }
  }

  return suggestions;
}
