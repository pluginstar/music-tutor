import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Disc3,
  Drum,
  GraduationCap,
  Layers,
  LayoutGrid,
  Minus,
  Play,
  Plus,
  Square,
} from 'lucide-react';
import { formatChordName, shouldPreferSharps } from '../data/chords';
import { AppTab, ChordSlot, EpFxSettings, GrooveSettings, MixerSettings } from '../types/music';

interface HeaderTransportProps {
  onBackHome?: () => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentDrumStep: number;
  playingChordIndex: number;
  progressionTitle: string;
  slots: ChordSlot[];
  keyRoot: number;
  beatName: string;
  groove: GrooveSettings;
  onGrooveChange: (next: Partial<GrooveSettings>) => void;
  mixer: MixerSettings;
  onMixerChange: (next: Partial<MixerSettings>) => void;
  epFx: EpFxSettings;
  onEpFxChange: (next: Partial<EpFxSettings>) => void;
}

const NAV_TABS: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'theory', label: '이론', icon: BookOpen },
  { id: 'foundations', label: '기초', icon: GraduationCap },
  { id: 'progression', label: '실전 코드진행', icon: Layers },
  { id: 'sequencer', label: '비트 시퀀서', icon: Drum },
];

export const HeaderTransport: React.FC<HeaderTransportProps> = ({
  onBackHome,
  activeTab,
  onTabChange,
  isPlaying,
  onTogglePlay,
  currentDrumStep,
  playingChordIndex,
  progressionTitle,
  slots,
  keyRoot,
  beatName,
  groove,
  onGrooveChange,
  mixer,
  onMixerChange,
  epFx,
  onEpFxChange,
}) => {
  const activeBeat = currentDrumStep >= 0 ? Math.floor(currentDrumStep / 4) : -1;
  const preferSharps = shouldPreferSharps(keyRoot);

  return (
    <header className="sticky top-0 z-30 border-b border-[#363942] bg-[#17181b]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Row: Brand + Main Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-[#2b2d33]">
          <div className="flex items-center gap-3 py-3">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#24262c] hover:bg-[#2f323a] border border-[#3a3e48] text-xs font-medium text-[#d5dbe6] transition-colors cursor-pointer"
                title="4개 도구 선택 화면으로 돌아가기"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#e8a317]" />
                <LayoutGrid className="w-3.5 h-3.5 text-[#939aa6] hidden sm:inline" />
                <span>도구 선택</span>
              </button>
            )}
            <div className="flex items-center gap-2.5">
              <h1 className="font-[var(--font-display)] text-[22px] font-bold tracking-[-0.02em] text-[#f5f7fa] leading-none [text-box-trim:trim-both] [text-box-edge:cap_alphabetic]">
                BeatMaker
              </h1>
              <span className="inline-flex items-center leading-none text-[10px] font-mono font-bold uppercase tracking-wider text-[#e8a317] [text-box-trim:trim-both] [text-box-edge:cap_alphabetic]">
                NEO-SOUL · LO-FI
              </span>
            </div>
          </div>

          {/* 4 Learning Modules Navigation */}
          <nav className="flex items-center gap-1 overflow-x-auto -mb-px" aria-label="학습 섹션">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-3.5 border-b-2 text-left transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[#e8a317] text-[#f5f7fa]'
                      : 'border-transparent text-[#939aa6] hover:text-[#f5f7fa]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#e8a317]' : 'text-[#7c8390]'}`} />
                  <span className="text-xs font-semibold leading-tight">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Second Row: Master Transport, Tempo, Swing, Lo-Fi Filter & Live Stem Mix */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
          {/* Left: Play/Stop + Beat LEDs + BPM */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onTogglePlay}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg font-mono font-semibold border transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-[#2b2d33] hover:bg-[#363942] text-[#f5f7fa] border-[#4b505c]'
                  : 'bg-[#e8a317] hover:bg-[#f2b22e] text-[#101113] border-transparent'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  STOP
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  PLAY
                </>
              )}
            </button>

            {/* 4-Beat Sync LEDs */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#212327] border border-[#32353d]">
              {[0, 1, 2, 3].map((b) => (
                <span
                  key={b}
                  className={`w-2 h-2 rounded-full transition-all duration-75 ${
                    activeBeat === b
                      ? 'bg-[#e8a317] scale-110'
                      : 'bg-[#363942]'
                  }`}
                />
              ))}
            </div>

            {/* BPM Stepper */}
            <div className="flex items-center gap-1.5 bg-[#212327] border border-[#32353d] rounded-lg px-2 py-1">
              <span className="text-[10px] font-mono uppercase text-[#939aa6]">BPM</span>
              <button
                type="button"
                aria-label="BPM 감소"
                onClick={() => onGrooveChange({ bpm: Math.max(58, groove.bpm - 2) })}
                className="p-0.5 rounded hover:bg-[#30333b] text-[#c4cad4] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono font-bold text-[#f5f7fa] w-7 text-center">{groove.bpm}</span>
              <button
                type="button"
                aria-label="BPM 증가"
                onClick={() => onGrooveChange({ bpm: Math.min(120, groove.bpm + 2) })}
                className="p-0.5 rounded hover:bg-[#30333b] text-[#c4cad4] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Swing Quick Slider */}
            <label className="hidden md:flex items-center gap-2 bg-[#212327] border border-[#32353d] rounded-lg px-2.5 py-1">
              <span className="text-[10px] font-mono uppercase text-[#939aa6]">Swing</span>
              <input
                type="range"
                min={0}
                max={60}
                value={groove.swing}
                onChange={(e) => onGrooveChange({ swing: Number(e.target.value) })}
                className="studio-slider w-16"
              />
              <span className="font-mono text-[11px] text-[#e8a317] w-7 text-right">{groove.swing}%</span>
            </label>

            {/* Lo-Fi Warmth Filter */}
            <label className="hidden lg:flex items-center gap-2 bg-[#212327] border border-[#32353d] rounded-lg px-2.5 py-1">
              <span className="text-[10px] font-mono uppercase text-[#939aa6]">Lo-Fi LPF</span>
              <input
                type="range"
                min={1000}
                max={6800}
                step={100}
                value={epFx.lpfCutoff}
                onChange={(e) => onEpFxChange({ lpfCutoff: Number(e.target.value) })}
                className="studio-slider w-16"
              />
              <span className="font-mono text-[11px] text-[#e8a317] w-11 text-right">
                {(epFx.lpfCutoff / 1000).toFixed(1)}k
              </span>
            </label>
          </div>

          {/* Right: Live Jam Stems (EP / DRUMS / VINYL) */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase text-[#838a97] hidden sm:inline mr-1">
              Mix Stems
            </span>
            <button
              type="button"
              onClick={() => onMixerChange({ epEnabled: !mixer.epEnabled })}
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                mixer.epEnabled
                  ? 'bg-[#e8a317]/18 border-[#e8a317]/75 text-[#e8a317]'
                  : 'bg-[#212327] border-[#363942] text-[#686f7c] line-through'
              }`}
            >
              EP
            </button>
            <button
              type="button"
              onClick={() => onMixerChange({ drumsEnabled: !mixer.drumsEnabled })}
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                mixer.drumsEnabled
                  ? 'bg-[#e8a317]/18 border-[#e8a317]/75 text-[#e8a317]'
                  : 'bg-[#212327] border-[#363942] text-[#686f7c] line-through'
              }`}
            >
              DRUMS
            </button>
            <button
              type="button"
              onClick={() => onMixerChange({ vinylEnabled: !mixer.vinylEnabled })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                mixer.vinylEnabled
                  ? 'bg-[#e8a317]/18 border-[#e8a317]/75 text-[#e8a317]'
                  : 'bg-[#212327] border-[#363942] text-[#686f7c] line-through'
              }`}
            >
              <Disc3 className={`w-3 h-3 ${isPlaying && mixer.vinylEnabled ? 'animate-spin' : ''}`} />
              VINYL
            </button>
          </div>
        </div>

        {/* Third Row: Active Chord Progression & Beat Style Readout */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 py-1.5 border-t border-[#25272d] text-[11px]">
          <button
            type="button"
            onClick={() => onTabChange('progression')}
            className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-left cursor-pointer group min-w-0"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#838a97]">
              CHORD
            </span>
            <span className="font-semibold text-[#c4cad4] group-hover:text-[#f5f7fa] transition-colors">
              {progressionTitle}
            </span>
            <span className="text-[#454954]">·</span>
            <span className="font-mono flex flex-wrap items-center gap-1 text-[#939aa6]">
              {slots.map((slot, idx) => {
                const isLive = isPlaying && mixer.epEnabled && playingChordIndex === idx;
                return (
                  <React.Fragment key={slot.id}>
                    {idx > 0 && <span className="text-[#4b505c]">→</span>}
                    <span className={isLive ? 'text-[#e8a317] font-bold' : 'text-[#c4cad4]'}>
                      {formatChordName(slot.root, slot.quality, preferSharps)}
                    </span>
                  </React.Fragment>
                );
              })}
            </span>
          </button>

          <span className="hidden sm:inline-block h-3 w-px bg-[#363942]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onTabChange('sequencer')}
            className="flex items-center gap-2 text-left cursor-pointer group shrink-0"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#838a97]">
              BEAT
            </span>
            <span className="font-semibold text-[#c4cad4] group-hover:text-[#f5f7fa] transition-colors">
              {beatName}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
