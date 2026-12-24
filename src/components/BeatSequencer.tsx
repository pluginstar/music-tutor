import React, { useState } from 'react';
import {
  Activity,
  Disc3,
  Eraser,
  Music2,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import { BEAT_PRESETS, DRUM_TRACKS } from '../data/beats';
import { formatChordName, getRomanNumeral, shouldPreferSharps } from '../data/chords';
import { PROGRESSION_PRESETS } from '../data/progressions';
import {
  BeatPreset,
  ChordSlot,
  DrumPattern,
  DrumTrackId,
  GrooveSettings,
  MixerSettings,
  ProgressionPreset,
  StepVelocity,
} from '../types/music';

interface BeatSequencerProps {
  pattern: DrumPattern;
  activeBeatId: string;
  trackMutes: Record<DrumTrackId, boolean>;
  trackSolos: Record<DrumTrackId, boolean>;
  groove: GrooveSettings;
  mixer: MixerSettings;
  isPlaying: boolean;
  currentStep: number;
  progression: ChordSlot[];
  keyRoot: number;
  activeProgressionId: string | null;
  playingChordIndex: number;
  onPatternChange: (next: DrumPattern) => void;
  onSelectBeatPreset: (preset: BeatPreset, alsoLoadProgression?: boolean) => void;
  onToggleMute: (track: DrumTrackId) => void;
  onToggleSolo: (track: DrumTrackId) => void;
  onGrooveChange: (next: Partial<GrooveSettings>) => void;
  onMixerChange: (next: Partial<MixerSettings>) => void;
  onLoadProgression: (preset: ProgressionPreset) => void;
  onTogglePlay: () => void;
}

type BrushMode = StepVelocity;

const SUBDIVISIONS = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];

export const BeatSequencer: React.FC<BeatSequencerProps> = ({
  pattern,
  activeBeatId,
  trackMutes,
  trackSolos,
  groove,
  mixer,
  isPlaying,
  currentStep,
  progression,
  keyRoot,
  activeProgressionId,
  playingChordIndex,
  onPatternChange,
  onSelectBeatPreset,
  onToggleMute,
  onToggleSolo,
  onGrooveChange,
  onMixerChange,
  onLoadProgression,
  onTogglePlay,
}) => {
  const [brush, setBrush] = useState<BrushMode>(2);

  const activeBeat = BEAT_PRESETS.find((b) => b.id === activeBeatId) ?? BEAT_PRESETS[0];
  const preferSharps = shouldPreferSharps(keyRoot);

  const handleStepClick = (track: DrumTrackId, stepIdx: number) => {
    const cur = pattern[track][stepIdx];
    let nextVel: StepVelocity;
    if (brush === 0) {
      nextVel = 0;
    } else if (cur === 0) {
      nextVel = brush;
    } else {
      // Cycle in place: 기본(2) -> 강하게(3) -> 약하게(1) -> 꺼짐(0)
      const cycleMap: Record<1 | 2 | 3, StepVelocity> = { 2: 3, 3: 1, 1: 0 };
      nextVel = cycleMap[cur];
    }

    const updated: DrumPattern = {
      ...pattern,
      [track]: pattern[track].map((v, i) => (i === stepIdx ? nextVel : v)),
    };
    onPatternChange(updated);

    if (nextVel > 0 && !isPlaying) {
      void audioEngine.previewDrumTrack(track, nextVel);
    }
  };

  const handleStepRightClick = (e: React.MouseEvent, track: DrumTrackId, stepIdx: number) => {
    e.preventDefault();
    const updated: DrumPattern = {
      ...pattern,
      [track]: pattern[track].map((v, i) => (i === stepIdx ? 0 : v)),
    };
    onPatternChange(updated);
  };

  const handleClearPattern = () => {
    onPatternChange({
      kick: Array(16).fill(0),
      snare: Array(16).fill(0),
      rim: Array(16).fill(0),
      chh: Array(16).fill(0),
      ohh: Array(16).fill(0),
      shaker: Array(16).fill(0),
    });
  };

  const handleResetToPreset = () => {
    onSelectBeatPreset(activeBeat, false);
  };

  const anySolo = Object.values(trackSolos).some(Boolean);

  // Micro-timing visualizer helper: compute horizontal shift in SVG coords (0..400 for 4 beats = 16 steps)
  const stepMs = (60 / groove.bpm / 4) * 1000;
  const snareShiftPx = (groove.snareLaybackMs / stepMs) * 24;
  const swingShiftPx = (groove.swing / 100) * 0.46 * 24;

  return (
    <div className="space-y-6">
      {/* 1. 6 Beat Archetype Cards */}
      <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8a317]">
              Beat Archetypes · 6 Neo-Soul & Lo-Fi Grooves
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#f5f7fa]">
              스텝시퀀서로 배우는 네오소울 · 로우파이 6대 비트 유형
            </h2>
          </div>
          <span className="text-xs text-[#939aa6]">
            비트를 고르면 패턴·스윙·딜라 레이백이 자동 로드되고 리듬 해부 가이드가 표시됩니다.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BEAT_PRESETS.map((beat) => {
            const isSelected = beat.id === activeBeatId;
            return (
              <button
                key={beat.id}
                type="button"
                onClick={() => onSelectBeatPreset(beat, false)}
                className={`p-3.5 rounded-xl border bg-[#17181b] text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#e8a317]'
                    : 'border-[#2e3138] hover:border-[#555a66]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-semibold text-[#e8a317]">
                      {beat.difficulty}
                    </span>
                    <span className="font-mono text-[10px] text-[#939aa6]">
                      {beat.bpm} BPM · Swing {beat.swing}%
                      {beat.snareLaybackMs >= 16 ? ` · Lay +${beat.snareLaybackMs}ms` : ''}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#f5f7fa] leading-snug">{beat.name}</div>
                </div>
                <div className="text-[11px] text-[#838a97] truncate mt-2.5 pt-2.5 border-t border-[#2e3138]">
                  {beat.vibe}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Beat Breakdown Lesson Card */}
        <div className="rounded-xl bg-[#17181b] border border-[#2e3138] p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-[240px]">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#f5f7fa]">{activeBeat.name}</span>
                <span className="text-xs text-[#e8a317]">— {activeBeat.koreanName}</span>
              </div>
              <p className="text-xs text-[#c4cad4] leading-relaxed">{activeBeat.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectBeatPreset(activeBeat, true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#e8a317]/15 hover:bg-[#e8a317]/25 border border-[#e8a317]/50 text-xs font-semibold text-[#e8a317] cursor-pointer transition-colors shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" /> 어울리는 EP 코드진행과 함께 합주
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-lg bg-[#212327] border border-[#2e3138] p-2.5">
              <div className="font-mono text-[11px] font-bold text-[#e8a317] mb-1">1. KICK (킥 포켓)</div>
              <p className="text-[#c4cad4] leading-relaxed">{activeBeat.breakdown.kick}</p>
            </div>
            <div className="rounded-lg bg-[#212327] border border-[#2e3138] p-2.5">
              <div className="font-mono text-[11px] font-bold text-[#ff6b6b] mb-1">2. SNARE & 약음</div>
              <p className="text-[#c4cad4] leading-relaxed">{activeBeat.breakdown.snare}</p>
            </div>
            <div className="rounded-lg bg-[#212327] border border-[#2e3138] p-2.5">
              <div className="font-mono text-[11px] font-bold text-[#2ee66b] mb-1">3. HI-HAT & SWING</div>
              <p className="text-[#c4cad4] leading-relaxed">{activeBeat.breakdown.hatsAndFeel}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive 16-Step Drum Machine Grid */}
      <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="sm:w-[154px] shrink-0">
            <button
              type="button"
              onClick={onTogglePlay}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                isPlaying
                  ? 'bg-[#2b2d33] hover:bg-[#363942] text-[#f5f7fa] border-[#4b505c]'
                  : 'bg-[#e8a317]/12 hover:bg-[#e8a317]/22 text-[#e8a317] border-[#e8a317]/65'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" /> 정지
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" /> 비트 재생
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-y-2 gap-x-4 ml-auto">
            {/* Velocity Brush Selector */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#838a97] select-none">
                Velocity
              </span>
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#17181b] border border-[#363942] p-0.5 text-[11px]">
                {(
                  [
                    { id: 3, label: '강하게' },
                    { id: 2, label: '기본' },
                    { id: 1, label: '약하게' },
                    { id: 0, label: '지우기' },
                  ] as Array<{ id: BrushMode; label: string }>
                ).map((b) => (
                  <button
                    key={String(b.id)}
                    type="button"
                    onClick={() => setBrush(b.id)}
                    className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                      brush === b.id
                        ? 'bg-[#2b2d33] text-[#f5f7fa] font-semibold'
                        : 'text-[#939aa6] hover:text-[#f5f7fa]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetToPreset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2b2d33] hover:bg-[#34373f] border border-[#3e424c] text-xs text-[#c4cad4] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> 프리셋 복원
              </button>
              <button
                type="button"
                onClick={handleClearPattern}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2b2d33] hover:bg-[#3b1c1f] border border-[#3e424c] text-xs text-[#c4cad4] hover:text-[#ff6b6b] cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" /> 전체 비우기
              </button>
            </div>
          </div>
        </div>

        {/* 16-Step Matrix */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[620px] space-y-1.5">
            {/* Subdivision Header Row */}
            <div className="grid grid-cols-[154px_repeat(16,minmax(0,1fr))] gap-1 items-center pb-1">
              <div className="text-[10px] font-mono uppercase text-[#838a97] pl-1">
                Track · M / S
              </div>
              {SUBDIVISIONS.map((sub, i) => {
                const isBeatHead = i % 4 === 0;
                const isCurrent = isPlaying && currentStep === i;
                return (
                  <div
                    key={i}
                    className={`text-center font-mono text-[11px] py-1 rounded transition-colors ${
                      isCurrent
                        ? 'bg-[#e8a317] text-[#101113] font-bold'
                        : isBeatHead
                          ? 'bg-[#2b2d33] text-[#f5f7fa] font-bold'
                          : 'text-[#737a87]'
                    }`}
                  >
                    {sub}
                  </div>
                );
              })}
            </div>

            {/* 6 Drum Track Rows */}
            {DRUM_TRACKS.map((track) => {
              const isMuted = trackMutes[track.id];
              const isSolo = trackSolos[track.id];
              const isSilenced = anySolo ? !isSolo : isMuted;

              return (
                <div
                  key={track.id}
                  className={`grid grid-cols-[154px_repeat(16,minmax(0,1fr))] gap-1 items-center ${
                    isSilenced ? 'opacity-45' : ''
                  }`}
                >
                  {/* Track Label + Preview + Mute/Solo */}
                  <div className="flex items-center justify-between gap-1 bg-[#17181b] border border-[#2e3138] rounded-lg px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => void audioEngine.previewDrumTrack(track.id, 2)}
                      title={`${track.name} 소리 미리듣기`}
                      className="flex items-center gap-1.5 text-left min-w-0 cursor-pointer group"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: track.color }}
                      />
                      <span className="text-xs font-semibold text-[#f5f7fa] group-hover:text-[#e8a317] truncate">
                        {track.name}
                      </span>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleMute(track.id)}
                        className={`w-5 h-5 rounded font-mono text-[10px] font-bold cursor-pointer ${
                          isMuted
                            ? 'bg-[#ff4747] text-[#ffffff]'
                            : 'bg-[#2b2d33] text-[#838a97] hover:text-[#f5f7fa]'
                        }`}
                      >
                        M
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSolo(track.id)}
                        className={`w-5 h-5 rounded font-mono text-[10px] font-bold cursor-pointer ${
                          isSolo
                            ? 'bg-[#e8a317] text-[#101113]'
                            : 'bg-[#2b2d33] text-[#838a97] hover:text-[#f5f7fa]'
                        }`}
                      >
                        S
                      </button>
                    </div>
                  </div>

                  {/* 16 Pads */}
                  {pattern[track.id].map((vel, stepIdx) => {
                    const isCurrent = isPlaying && currentStep === stepIdx;
                    const beatGroupBg =
                      Math.floor(stepIdx / 4) % 2 === 0 ? 'bg-[#17181b]' : 'bg-[#1e2025]';
                    return (
                      <button
                        key={stepIdx}
                        type="button"
                        onClick={() => handleStepClick(track.id, stepIdx)}
                        onContextMenu={(e) => handleStepRightClick(e, track.id, stepIdx)}
                        title={`Step ${stepIdx + 1} (${SUBDIVISIONS[stepIdx]}) — 우클릭: 지우기`}
                        className={`h-10 rounded-lg border relative transition-all cursor-pointer flex items-center justify-center ${beatGroupBg} ${
                          isCurrent
                            ? 'ring-1 ring-[#e8a317] border-[#e8a317]'
                            : vel > 0
                              ? 'border-[#4b505c]'
                              : 'border-[#2c2f36] hover:border-[#464a56]'
                        }`}
                      >
                        {vel === 1 && (
                          <div
                            className="w-[54%] h-[46%] rounded-[5px]"
                            style={{
                              backgroundColor: track.color,
                              opacity: 0.58,
                            }}
                          />
                        )}
                        {vel === 2 && (
                          <div
                            className="w-[78%] h-[68%] rounded-md"
                            style={{
                              backgroundColor: track.color,
                              opacity: 0.72,
                            }}
                          />
                        )}
                        {vel === 3 && (
                          <div
                            className="w-[78%] h-[68%] rounded-md flex flex-col justify-between p-1"
                            style={{
                              backgroundColor: track.color,
                            }}
                          >
                            <span className="w-full h-1 rounded-full bg-[#ffffff]/90" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pad Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#939aa6] pt-1 border-t border-[#2e3138]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-3.5 rounded-[4px] bg-[#e8a317] p-[2px] inline-flex flex-col">
                <span className="w-full h-[2px] rounded-full bg-[#ffffff]/90" />
              </span>
              강하게 (100%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-3.5 rounded-[4px] bg-[#e8a317]/72 inline-block" /> 기본 (74%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-3.5 inline-flex items-center justify-center">
                <span className="w-2 h-2 rounded-[2px] bg-[#e8a317]/60 inline-block" />
              </span>
              약하게 (30%)
            </span>
          </div>
          <span>빈 칸 클릭: 선택한 벨로시티 입력 · 제자리 재클릭: 순환 · 우클릭: 삭제</span>
        </div>
      </section>

      {/* 3. Bottom Row: Groove Lab (Dilla Micro-Timing) + Live EP Jam Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Groove Lab */}
        <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#e8a317]" />
              <h3 className="text-base font-bold text-[#f5f7fa]">
                그루브 랩 · 스윙 & 딜라 마이크로타이밍
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#e8a317]">Human Feel Engine</span>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="rounded-xl bg-[#17181b] border border-[#2e3138] p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#f5f7fa]">Swing</span>
                <span className="font-mono text-[#e8a317]">{groove.swing}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                value={groove.swing}
                onChange={(e) => onGrooveChange({ swing: Number(e.target.value) })}
                className="studio-slider w-full"
              />
              <span className="text-[10px] text-[#838a97] block">짝수 16분음표를 뒤로 밀어 바운스 생성</span>
            </label>

            <label className="rounded-xl bg-[#17181b] border border-[#2e3138] p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#f5f7fa]">Snare Layback</span>
                <span className="font-mono text-[#ff6b6b]">
                  {groove.snareLaybackMs >= 0 ? `+${groove.snareLaybackMs}` : groove.snareLaybackMs}ms
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={35}
                value={groove.snareLaybackMs}
                onChange={(e) => onGrooveChange({ snareLaybackMs: Number(e.target.value) })}
                className="studio-slider w-full"
              />
              <span className="text-[10px] text-[#838a97] block">
                +20ms 이상: 제이 딜라식 느긋한 뒷박 포켓
              </span>
            </label>

            <label className="rounded-xl bg-[#17181b] border border-[#2e3138] p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#f5f7fa]">Hi-Hat Drift</span>
                <span className="font-mono text-[#2ee66b]">±{groove.hatDriftMs}ms</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={groove.hatDriftMs}
                onChange={(e) => onGrooveChange({ hatDriftMs: Number(e.target.value) })}
                className="studio-slider w-full"
              />
              <span className="text-[10px] text-[#838a97] block">하이햇 미세 흔들림 (언퀀타이즈 감성)</span>
            </label>
          </div>

          {/* Visual Micro-Timing Diagram */}
          <div className="rounded-xl bg-[#101113] border border-[#2e3138] p-3">
            <div className="flex items-center justify-between text-[11px] mb-2">
              <span className="font-mono text-[#939aa6]">타이밍 격자 시각화 (점선 = 정박 퀀타이즈)</span>
              <span className="text-[#ff6b6b] font-mono">
                {groove.snareLaybackMs > 12
                  ? 'Laid-Back (취한 듯한 딜라 포켓)'
                  : groove.snareLaybackMs < -4
                    ? 'Rushed (앞박 긴장감)'
                    : 'Tight Pocket (정박 안정감)'}
              </span>
            </div>
            <svg viewBox="0 0 420 74" className="w-full h-auto">
              {/* Quantized vertical lines (16 steps across 18..402) */}
              {Array.from({ length: 16 }).map((_, i) => {
                const x = 18 + i * 24;
                const isBeat = i % 4 === 0;
                return (
                  <g key={i}>
                    <line
                      x1={x}
                      y1={10}
                      x2={x}
                      y2={58}
                      stroke={isBeat ? '#4b505c' : '#2c2f36'}
                      strokeDasharray={isBeat ? 'none' : '2 2'}
                      strokeWidth={isBeat ? 1.4 : 1}
                    />
                    {isBeat && (
                      <text
                        x={x}
                        y={70}
                        textAnchor="middle"
                        fontSize={9}
                        fontFamily="JetBrains Mono, monospace"
                        fill="#838a97"
                      >
                        Beat {i / 4 + 1}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Swung Hat markers (top row y=22) */}
              {Array.from({ length: 16 }).map((_, i) => {
                if (pattern.chh[i] === 0) return null;
                const x = 18 + i * 24 + (i % 2 === 1 ? swingShiftPx : 0);
                return (
                  <circle
                    key={`h-${i}`}
                    cx={x}
                    cy={22}
                    r={3.5}
                    fill="#2ee66b"
                    opacity={0.9}
                  />
                );
              })}

              {/* Laid-back Snare/Rim markers (bottom row y=44) */}
              {Array.from({ length: 16 }).map((_, i) => {
                if (pattern.snare[i] === 0 && pattern.rim[i] === 0) return null;
                const gridX = 18 + i * 24 + (i % 2 === 1 ? swingShiftPx : 0);
                const actualX = Math.max(8, Math.min(412, gridX + snareShiftPx));
                return (
                  <g key={`s-${i}`}>
                    {Math.abs(actualX - gridX) > 1.5 && (
                      <line
                        x1={gridX}
                        y1={44}
                        x2={actualX}
                        y2={44}
                        stroke="#ff4747"
                        strokeWidth={2}
                        opacity={0.7}
                      />
                    )}
                    <rect
                      x={actualX - 4}
                      y={38}
                      width={8}
                      height={12}
                      rx={2}
                      fill="#ff4747"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Live EP Jam Companion & Mix Levels */}
        <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Music2 className="w-4 h-4 text-[#e8a317]" />
                <h3 className="text-base font-bold text-[#f5f7fa]">
                  Rhodes EP 코드진행과 실시간 합주 (Jam)
                </h3>
              </div>
              <select
                aria-label="합주할 코드진행 선택"
                value={activeProgressionId ?? ''}
                onChange={(e) => {
                  const found = PROGRESSION_PRESETS.find((p) => p.id === e.target.value);
                  if (found) onLoadProgression(found);
                }}
                className="bg-[#17181b] border border-[#363942] rounded-lg px-2.5 py-1 text-xs text-[#f5f7fa] focus:border-[#e8a317] outline-none cursor-pointer"
              >
                {!activeProgressionId && <option value="">커스텀 코드진행</option>}
                {PROGRESSION_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.genre})
                  </option>
                ))}
              </select>
            </div>

            {/* Active Progression Sync Display */}
            <div className="grid grid-cols-4 gap-2">
              {progression.map((slot, idx) => {
                const isLive = isPlaying && mixer.epEnabled && playingChordIndex === idx;
                return (
                  <div
                    key={slot.id}
                    className={`rounded-xl border bg-[#17181b] text-[#f5f7fa] px-2.5 py-2 text-center transition-colors ${
                      isLive
                        ? 'border-[#e8a317]'
                        : 'border-[#2e3138]'
                    }`}
                  >
                    <div className="font-mono text-sm font-bold truncate">
                      {formatChordName(slot.root, slot.quality, preferSharps)}
                    </div>
                    <div
                      className={`font-mono text-[10px] ${
                        isLive ? 'text-[#e8a317]' : 'text-[#838a97]'
                      }`}
                    >
                      {slot.roman || getRomanNumeral(slot.root, slot.quality, keyRoot)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stem Mixer Faders */}
          <div className="rounded-xl bg-[#17181b] border border-[#2e3138] p-3.5 space-y-2.5">
            <div className="text-[11px] font-mono uppercase text-[#939aa6] flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#e8a317]" /> Live Studio Mixer
            </div>

            {[
              {
                label: 'Rhodes EP',
                enabled: mixer.epEnabled,
                volume: mixer.epVolume,
                onToggle: () => onMixerChange({ epEnabled: !mixer.epEnabled }),
                onVolume: (v: number) => onMixerChange({ epVolume: v }),
                accent: 'text-[#e8a317]',
              },
              {
                label: 'Drum Machine',
                enabled: mixer.drumsEnabled,
                volume: mixer.drumsVolume,
                onToggle: () => onMixerChange({ drumsEnabled: !mixer.drumsEnabled }),
                onVolume: (v: number) => onMixerChange({ drumsVolume: v }),
                accent: 'text-[#ff6b6b]',
              },
              {
                label: 'Vinyl Crackle',
                enabled: mixer.vinylEnabled,
                volume: mixer.vinylVolume,
                onToggle: () => onMixerChange({ vinylEnabled: !mixer.vinylEnabled }),
                onVolume: (v: number) => onMixerChange({ vinylVolume: v }),
                accent: 'text-[#2ee66b]',
              },
            ].map((stem) => (
              <div key={stem.label} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={stem.onToggle}
                  className={`w-28 text-left px-2 py-1 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                    stem.enabled
                      ? `bg-[#212327] border-[#3e424c] ${stem.accent}`
                      : 'bg-[#17181b] border-[#2b2d33] text-[#5f6673] line-through'
                  }`}
                >
                  {stem.label === 'Vinyl Crackle' && <Disc3 className="w-3 h-3 inline mr-1" />}
                  {stem.label}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={stem.volume}
                  onChange={(e) => stem.onVolume(Number(e.target.value))}
                  className="studio-slider flex-1"
                />
                <span className="font-mono text-[11px] text-[#939aa6] w-9 text-right">
                  {Math.round(stem.volume * 100)}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
