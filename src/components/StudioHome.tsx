import React from 'react';
import {
  ArrowRight,
  Drum,
  Guitar,
  Keyboard,
  Layers,
  Sparkles,
} from 'lucide-react';
import { StudioToolId } from '../types/music';

interface StudioHomeProps {
  onSelectTool: (tool: Exclude<StudioToolId, 'home'>) => void;
}

interface ToolCardSpec {
  id: string;
  slotNumber: string;
  target: Exclude<StudioToolId, 'home'>;
  name: string;
  subtitle: string;
  koreanTitle: string;
  description: string;
  tags: string[];
  badge: 'ACTIVE' | 'NEW';
  icon: React.ComponentType<{ className?: string }>;
}

const STUDIO_TOOLS: ToolCardSpec[] = [
  {
    id: 'beatmaker',
    slotNumber: '01',
    target: 'beatmaker',
    name: 'BeatMaker',
    subtitle: 'NEO-SOUL · LO-FI STUDIO',
    koreanTitle: '코드진행 & 비트 시퀀서',
    description:
      '네오소울·로우파이 화성 이론, 코드 보이싱(피아노·기타), 16스텝 드럼 시퀀서와 딜라 그루브까지 한 번에 실습하고 합주합니다.',
    tags: ['Rhodes EP', '16-Step Drum', 'Chord Lab', 'Piano & Guitar'],
    badge: 'ACTIVE',
    icon: Drum,
  },
  {
    id: 'soundcheck',
    slotNumber: '02',
    target: 'soundcheck',
    name: 'SoundCheck',
    subtitle: 'PRESET AUDITION · KEYBOARD GUIDE',
    koreanTitle: '프리셋 사운드 체크',
    description:
      '프리셋을 고를 때 바로 쳐볼 수 있는 피아노·EP·패드·기타·베이스·드럼별 유명곡 리프와 기본 체크 패턴을 건반과 MIDI 클립으로 확인합니다.',
    tags: ['유명곡 24곡', '6 악기 카테고리', '건반 가이드', 'MIDI Clip'],
    badge: 'ACTIVE',
    icon: Keyboard,
  },
  {
    id: 'scalejam',
    slotNumber: '03',
    target: 'scalejam',
    name: 'ScaleJam',
    subtitle: 'PIANO & GUITAR · SCALE & AD-LIB',
    koreanTitle: '피아노·기타 스케일 & 애드립',
    description:
      '12키 × 8개 핵심 스케일을 피아노 건반과 기타 지판(CAGED Box 1~5)으로 동시에 확인하며, 실시간 잼 반주 위에서 애드립 릭을 따라 연습합니다.',
    tags: ['8 스케일/모드', '피아노 + 기타 지판', 'Box 1~5', '잼 반주 & 릭'],
    badge: 'NEW',
    icon: Guitar,
  },
  {
    id: 'twofiveone',
    slotNumber: '04',
    target: 'twofiveone',
    name: 'TwoFiveOne',
    subtitle: 'ALL 12 KEYS · 6 CORE PROGRESSIONS',
    koreanTitle: '전 12키 2-5-1 & 핵심 진행 마스터',
    description:
      '5도권 12키 전체에서 메이저·마이너 2-5-1은 물론 1-6-2-5, 백도어 2-5-1, 4-3-6-2-5-1 시티팝, 1-5-6-4 팝 발라드까지 스무스 보이스리딩과 자동 전조로 연습합니다.',
    tags: ['전 12키 × 6진행', '2-5-1 메이저/마이너', '스무스 보이스리딩', '자동 전조 드릴'],
    badge: 'NEW',
    icon: Layers,
  },
];

export const StudioHome: React.FC<StudioHomeProps> = ({ onSelectTool }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#2d3036] text-[#f4f6f9]">
      {/* Ableton Live Style Studio Header */}
      <header className="border-b border-[#4a505c] bg-[#343840]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#f0a922] text-[#14161a] flex items-center justify-center font-mono font-extrabold text-sm">
              MT
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-[var(--font-display)] text-lg font-bold tracking-tight text-[#f4f6f9] leading-none">
                  Music Tutor Studio
                </h1>
                <span className="px-1.5 py-0.5 rounded bg-[#262930] border border-[#4c5260] font-mono text-[10px] font-bold text-[#f0a922]">
                  4-TOOL SUITE
                </span>
              </div>
              <p className="text-[11px] text-[#b4bccb] mt-0.5">
                DAW 작업과 건반·기타 연습을 돕는 4개의 인터랙티브 스튜디오 도구
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-[#c5ccd8]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#282b32] border border-[#494f5c]">
              <span className="w-2 h-2 rounded-full bg-[#3be374]" />
              4 / 4 Active
            </span>
          </div>
        </div>
      </header>

      {/* Main 4-Tool Rack Selector */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center">
        <div className="mb-7 space-y-1.5">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#f0a922] font-semibold">
            Select Workspace Module
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f4f6f9]">
            사용할 스튜디오 도구를 선택하세요
          </h2>
          <p className="text-sm text-[#c5ccd8]">
            각 도구는 Web Audio 실시간 사운드와 건반·지판 시각화 가이드를 독립적으로 제공합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {STUDIO_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.target)}
                className="group rounded-2xl border border-[#525866] hover:border-[#f0a922] bg-[#3a3e47] hover:bg-[#3f444f] p-5 sm:p-6 text-left transition-all cursor-pointer flex flex-col justify-between gap-5 shadow-sm"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-[#282b32] border border-[#505664] group-hover:border-[#f0a922]/70 flex items-center justify-center text-[#f0a922] transition-colors">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#f0a922] font-semibold">
                          MODULE {tool.slotNumber} · {tool.subtitle}
                        </div>
                        <div className="font-[var(--font-display)] text-xl font-bold text-[#f4f6f9] tracking-tight">
                          {tool.name}
                        </div>
                      </div>
                    </div>

                    {tool.badge === 'NEW' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f0a922]/20 border border-[#f0a922]/70 font-mono text-[10px] font-bold text-[#f0a922]">
                        <Sparkles className="w-3 h-3" /> NEW
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#3be374]/15 border border-[#3be374]/55 font-mono text-[10px] font-bold text-[#3be374]">
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#f4f6f9]">{tool.koreanTitle}</h3>
                    <p className="text-xs sm:text-[13px] text-[#cfd5df] leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {tool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-[#2a2d34] border border-[#4a505c] font-mono text-[10.5px] text-[#cfd5df]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#4b515e] flex items-center justify-between text-xs font-semibold">
                  <span className="font-mono text-[11px] text-[#9ca4b3]">
                    MODULE {tool.slotNumber}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#f0a922] group-hover:translate-x-0.5 transition-transform">
                    도구 열기 <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-[#444955] py-4 text-center text-[11px] text-[#aeb6c4]">
        Music Tutor Studio · Ableton-Style Interactive Practice & Audition Toolkit
      </footer>
    </div>
  );
};
