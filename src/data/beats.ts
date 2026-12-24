import { BeatPreset, DrumTrackId } from '../types/music';

export interface DrumTrackMeta {
  id: DrumTrackId;
  name: string;
  shortName: string;
  role: string;
  color: string;
}

export const DRUM_TRACKS: DrumTrackMeta[] = [
  { id: 'kick', name: 'Kick', shortName: 'KCK', role: '묵직한 저역 펀치 & 포켓 중심', color: '#ff4747' },
  { id: 'snare', name: 'Snare', shortName: 'SNR', role: '2·4박 백비트 & 약음 포켓', color: '#e8a317' },
  { id: 'rim', name: 'Rimshot', shortName: 'RIM', role: '로우파이 특유의 우드 스틱 질감', color: '#f5f7fa' },
  { id: 'chh', name: 'Closed Hat', shortName: 'CHH', role: '스윙과 16비트 그루브 추진력', color: '#2ee66b' },
  { id: 'ohh', name: 'Open Hat', shortName: 'OHH', role: '숨구멍 & 싱코페이션 포인트', color: '#f5e642' },
  { id: 'shaker', name: 'Shaker', shortName: 'SHK', role: '미세한 네오소울 공기감 텍스처', color: '#c4cad4' },
];

/**
 * 16-step grid: indices 0..15
 * Beat 1: 0 (1), 1 (e), 2 (&), 3 (a)
 * Beat 2: 4 (2), 5 (e), 6 (&), 7 (a)
 * Beat 3: 8 (3), 9 (e), 10 (&), 11 (a)
 * Beat 4: 12 (4), 13 (e), 14 (&), 15 (a)
 * Values: 0 = Off, 1 = Ghost, 2 = Normal, 3 = Accent
 */
export const BEAT_PRESETS: BeatPreset[] = [
  {
    id: 'boombap-90s',
    name: '90s Boom Bap',
    koreanName: '올드스쿨 로우파이 붐뱁',
    vibe: 'J Dilla / Pete Rock / Classic Lo-Fi',
    difficulty: '입문',
    bpm: 84,
    swing: 32,
    snareLaybackMs: 6,
    hatDriftMs: 5,
    recommendedProgressionId: 'minor-251-boom',
    summary:
      '힙합 비트메이킹의 뿌리! 2박과 4박의 단단한 스네어 위에, 3박 직전/직후를 엇박으로 치고 들어오는 싱코페이션 킥(step 7, 10)이 고개를 끄덕이게 만듭니다.',
    breakdown: {
      kick: '1박(1)에 강하게 찍고, 2박 끝(7)과 3박 반(10)에 엇박 킥을 배치해 "붐-챡, 붐-붐-챡" 바운스를 만듭니다.',
      snare: '2박(5)과 4박(13)에 묵직한 액센트! 4박 끝자락(16)에 작은 고스트 스네어가 다음 마디로 이어줍니다.',
      hatsAndFeel: '8분음표 중심 하이햇에 32% 스윙을 걸어 MPC 샘플러 특유의 끈적한 리듬감을 완성합니다.',
    },
    pattern: {
      kick:   [3, 0, 0, 0, 0, 0, 0, 2, 0, 0, 3, 0, 0, 0, 0, 0],
      snare:  [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 1],
      rim:    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      chh:    [2, 0, 2, 0, 2, 0, 2, 1, 2, 0, 2, 0, 2, 0, 0, 1],
      ohh:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0],
      shaker: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    },
  },
  {
    id: 'dilla-drunk',
    name: 'J Dilla / Drunk Beat',
    koreanName: '제이 딜라 언퀀타이즈 그루브',
    vibe: 'J Dilla / Erykah Badu / D’Angelo',
    difficulty: '실전',
    bpm: 86,
    swing: 44,
    snareLaybackMs: 24,
    hatDriftMs: 14,
    recommendedProgressionId: 'midnight-rhodes',
    summary:
      '네오소울의 영혼! 퀀타이즈(격자 정렬)를 의도적으로 깨서 스네어는 +24ms 뒤로 느긋하게 밀고(Layback), 킥은 엇박으로 치고 들어가 취한 듯 흔들리는 포켓을 만듭니다.',
    breakdown: {
      kick: '1박(1) 이후 2박 바로 뒤(6)와 3박 끝(11), 4박 반(15)처럼 예측을 살짝 비켜가는 비대칭 킥 배치가 핵심입니다.',
      snare: '2·4박 스네어가 정박보다 24ms 늦게 떨어지면서 엄청나게 느긋하고 묵직한 그루브(Pocket)를 생성합니다.',
      hatsAndFeel: '강한 스윙(44%) + 하이햇 드리프트(14ms)로 사람이 직접 드럼을 치는 듯한 취기 어린 흔들림을 줍니다.',
    },
    pattern: {
      kick:   [3, 0, 0, 1, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 2, 0],
      snare:  [0, 0, 0, 0, 3, 0, 0, 1, 0, 0, 0, 0, 3, 0, 0, 0],
      rim:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
      chh:    [2, 0, 1, 2, 0, 0, 2, 0, 2, 0, 1, 2, 0, 0, 2, 1],
      ohh:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      shaker: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    },
  },
  {
    id: 'dusty-chillhop',
    name: 'Dusty Chillhop',
    koreanName: '비 오는 날 로우파이 칠합',
    vibe: 'Lofi Girl / Sleepy Study Beats',
    difficulty: '입문',
    bpm: 76,
    swing: 26,
    snareLaybackMs: 10,
    hatDriftMs: 6,
    recommendedProgressionId: 'rainy-window',
    summary:
      '과하지 않은 미니멀함이 생명인 스터디 로우파이 비트. 강한 스네어 대신 우디한 림샷(Rimshot)과 여백 있는 킥이 EP 코드의 울림을 방해하지 않고 받쳐줍니다.',
    breakdown: {
      kick: '1박(1)과 3박 반(11) 위주의 여유로운 배치! 빈 공간을 남겨두어야 Rhodes 코드의 잔향이 살아납니다.',
      snare: '스네어는 아주 작게 레이어하고, 2·4박의 주인공은 따뜻한 우드 림샷(Rimshot)에게 양보합니다.',
      hatsAndFeel: '느린 76 BPM에 부드러운 쉐이커와 간결한 하이햇으로 편안한 집중 무드를 만듭니다.',
    },
    pattern: {
      kick:   [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0],
      snare:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      rim:    [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
      chh:    [2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0],
      ohh:    [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
      shaker: [1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0],
    },
  },
  {
    id: 'neosoul-pocket',
    name: 'Neo-Soul Pocket',
    koreanName: '퀘스트러브 고스트노트 포켓',
    vibe: 'Questlove / The Roots / Tom Misch',
    difficulty: '중급',
    bpm: 90,
    swing: 36,
    snareLaybackMs: 14,
    hatDriftMs: 8,
    recommendedProgressionId: 'tom-misch-groove',
    summary:
      '라이브 네오소울 드러머의 핵심 테크닉인 "고스트 노트(Ghost Notes)"를 배우는 패턴! 2·4박 액센트 스네어 사이에 아주 작게 속삭이는 스네어(연한 주황색)가 쫀득한 탄력을 만듭니다.',
    breakdown: {
      kick: '1박(1) - 1박 끝(4) 더블 킥과 3박(9) - 3박 반(11) 리듬이 베이스 라인처럼 춤춥니다.',
      snare: '2·4박 액센트(5, 13) 사이 8, 10, 16번 스텝의 미세한 고스트 노트(벨로시티 1)가 진짜 프로 포켓의 비밀입니다!',
      hatsAndFeel: '16비트 하이햇에 강약(Normal-Ghost)을 교차시켜 지루하지 않고 찰랑이는 소울 드라이브를 만듭니다.',
    },
    pattern: {
      kick:   [3, 0, 0, 2, 0, 0, 0, 0, 2, 0, 2, 0, 0, 0, 0, 0],
      snare:  [0, 0, 0, 0, 3, 0, 0, 1, 0, 1, 0, 0, 3, 0, 0, 1],
      rim:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      chh:    [2, 1, 2, 1, 2, 1, 2, 0, 2, 1, 2, 1, 2, 1, 0, 1],
      ohh:    [0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0],
      shaker: [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    },
  },
  {
    id: 'halftime-rnb',
    name: 'Velvet Half-Time R&B',
    koreanName: '슬로우 잼 / 칠 알앤비',
    vibe: 'Frank Ocean / Bryson Tiller / Modern R&B',
    difficulty: '중급',
    bpm: 72,
    swing: 16,
    snareLaybackMs: 8,
    hatDriftMs: 4,
    recommendedProgressionId: 'velvet-rnb',
    summary:
      '느리고 깊은 현대 R&B/칠 트랩 포켓! 3박에 떨어지는 묵직한 백비트(하프타임 느낌) 또는 여유로운 싱코페이션 킥에 촘촘한 하이햇 대비를 줍니다.',
    breakdown: {
      kick: '1박(1) 후 2박 반(7)과 4박 직전(12), 끝자락(15)에 깊게 깔리는 현대적 R&B 싱코페이션입니다.',
      snare: '림샷과 스네어를 2·4박에 단단히 결합하고 스윙을 낮춰(16%) 또렷하고 미니멀한 세련미를 냅니다.',
      hatsAndFeel: '일부 구간에 16분음표 연속 하이햇(11-12, 15-16)을 넣어 현대 R&B 특유의 긴장감을 더합니다.',
    },
    pattern: {
      kick:   [3, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 2, 0],
      snare:  [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
      rim:    [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1],
      chh:    [2, 0, 2, 0, 2, 0, 2, 1, 2, 0, 2, 2, 2, 0, 2, 2],
      ohh:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      shaker: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    },
  },
  {
    id: 'jazzhop-nujabes',
    name: 'Nujabes Jazzhop',
    koreanName: '재즈힙합 스윙 그루브',
    vibe: 'Nujabes / Fat Jon / Samurai Champloo',
    difficulty: '중급',
    bpm: 90,
    swing: 48,
    snareLaybackMs: 10,
    hatDriftMs: 9,
    recommendedProgressionId: 'nujabes-nostalgia',
    summary:
      '재즈 라이드 심벌의 "칭-치키-칭-치키" 스윙감을 힙합 드럼에 녹여낸 누자베스 스타일! 높은 스윙(48%)과 오픈햇이 경쾌하면서도 아련한 에너지를 만듭니다.',
    breakdown: {
      kick: '1박(1), 2박 끝(8), 3박 반(11)의 경쾌한 재즈 힙합 바운스!',
      snare: '2·4박 스네어에 림샷 고스트 노트를 얹어 어쿠스틱 재즈 드럼 브러시 느낌을 살립니다.',
      hatsAndFeel: '48%의 깊은 트리플렛 스윙 위에서 오픈햇(3, 11)과 클로즈드햇이 교차하며 라이드 심벌처럼 춤춥니다.',
    },
    pattern: {
      kick:   [3, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0],
      snare:  [0, 0, 0, 0, 3, 0, 0, 0, 0, 1, 0, 0, 3, 0, 0, 0],
      rim:    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
      chh:    [2, 0, 0, 2, 2, 0, 2, 0, 2, 0, 0, 2, 2, 0, 2, 1],
      ohh:    [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0],
      shaker: [2, 0, 1, 2, 2, 0, 1, 2, 2, 0, 1, 2, 2, 0, 1, 2],
    },
  },
];
