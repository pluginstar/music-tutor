import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  Shuffle,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import { BEAT_PRESETS } from '../data/beats';
import {
  CHORD_QUALITIES,
  GUITAR_STRING_NAMES,
  NOTE_NAMES_FLAT,
  QUALITY_ORDER,
  formatChordName,
  getChordCategoryColor,
  getGuitarVoicings,
  getNoteName,
  getPianoVoicing,
  getRecommendedGuitarVoicingIndex,
  getRomanNumeral,
  shouldPreferSharps,
} from '../data/chords';
import {
  PROGRESSION_PRESETS,
  getSmartNextChordSuggestions,
} from '../data/progressions';
import {
  ChordQuality,
  ChordSlot,
  EpFxSettings,
  InstrumentViewMode,
  ProgressionPreset,
  SynthVoiceMode,
  VoicingStyle,
} from '../types/music';
import { InstrumentViewer } from './InstrumentViewer';

interface ProgressionLabProps {
  slots: ChordSlot[];
  keyRoot: number;
  activePresetId: string | null;
  activeBeatId: string;
  isCustomBeat: boolean;
  isPlaying: boolean;
  playingChordIndex: number;
  instrumentMode: InstrumentViewMode;
  onInstrumentModeChange: (mode: InstrumentViewMode) => void;
  synthVoice: SynthVoiceMode;
  onSynthVoiceChange: (voice: SynthVoiceMode) => void;
  epFx: EpFxSettings;
  onEpFxChange: (next: Partial<EpFxSettings>) => void;
  onSlotsChange: (next: ChordSlot[]) => void;
  onKeyRootChange: (nextKey: number) => void;
  onLoadPreset: (preset: ProgressionPreset) => void;
  onLoadMatchedBeat: (preset: ProgressionPreset) => void;
  onTogglePlay: () => void;
}

const GENRE_FILTERS = ['전체', 'Neo-Soul', 'Lo-Fi', 'Jazzhop', 'R&B'] as const;

const EP_TONE_PRESETS: Array<{ name: string; desc: string; fx: EpFxSettings }> = [
  {
    name: 'Rhodes Mk1 Classic',
    desc: '따뜻하고 선명한 네오소울 정석',
    fx: { tine: 0.62, tremoloDepth: 0.3, tremoloRate: 3.4, wobble: 0.14, lpfCutoff: 3900, reverb: 0.34, strumMs: 22 },
  },
  {
    name: 'Dusty Cassette Lo-Fi',
    desc: '로우패스 필터 + 테이프 흔들림',
    fx: { tine: 0.32, tremoloDepth: 0.16, tremoloRate: 2.2, wobble: 0.56, lpfCutoff: 1700, reverb: 0.44, strumMs: 28 },
  },
  {
    name: 'Dreamy Suitcase Bell',
    desc: '영롱한 벨 어택 + 깊은 트레몰로',
    fx: { tine: 0.85, tremoloDepth: 0.58, tremoloRate: 4.5, wobble: 0.24, lpfCutoff: 5200, reverb: 0.56, strumMs: 32 },
  },
];

export const ProgressionLab: React.FC<ProgressionLabProps> = ({
  slots,
  keyRoot,
  activePresetId,
  activeBeatId,
  isCustomBeat,
  isPlaying,
  playingChordIndex,
  instrumentMode,
  onInstrumentModeChange,
  synthVoice,
  onSynthVoiceChange,
  epFx,
  onEpFxChange,
  onSlotsChange,
  onKeyRootChange,
  onLoadPreset,
  onLoadMatchedBeat,
  onTogglePlay,
}) => {
  const [genreFilter, setGenreFilter] = useState<(typeof GENRE_FILTERS)[number]>('전체');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, slots.length - 1));
  const displayedIdx = isPlaying && playingChordIndex >= 0 && playingChordIndex < slots.length
    ? playingChordIndex
    : safeSelectedIdx;

  const displayedSlot = slots[displayedIdx] ?? slots[0];
  const selectedSlot = slots[safeSelectedIdx] ?? slots[0];
  const preferSharps = shouldPreferSharps(keyRoot);

  const activePreset = PROGRESSION_PRESETS.find((p) => p.id === activePresetId) ?? null;

  const filteredPresets = useMemo(
    () =>
      genreFilter === '전체'
        ? PROGRESSION_PRESETS
        : PROGRESSION_PRESETS.filter((p) => p.genre === genreFilter),
    [genreFilter]
  );

  const suggestions = useMemo(
    () => getSmartNextChordSuggestions(keyRoot, selectedSlot?.root ?? keyRoot),
    [keyRoot, selectedSlot?.root]
  );

  const auditionSlot = (slot: ChordSlot) => {
    if (isPlaying) return;
    const notes =
      synthVoice === 'guitar'
        ? (() => {
            const vs = getGuitarVoicings(slot.root, slot.quality, preferSharps);
            const rec = vs[getRecommendedGuitarVoicingIndex(vs)];
            return rec.strings.map((s) => s.midi).filter((m): m is number => m !== null);
          })()
        : getPianoVoicing(slot.root, slot.quality, slot.voicingStyle, preferSharps).map((n) => n.midi);
    void audioEngine.playChordNotes(notes, { voice: synthVoice, duration: 1.8 });
  };

  const updateSelectedSlot = (patch: Partial<ChordSlot>) => {
    const next = slots.map((s, idx) => {
      if (idx !== safeSelectedIdx) return s;
      const updated = { ...s, ...patch };
      updated.roman = getRomanNumeral(updated.root, updated.quality, keyRoot);
      return updated;
    });
    onSlotsChange(next);
    const updatedSlot = next[safeSelectedIdx];
    if (updatedSlot) auditionSlot(updatedSlot);
  };

  const handleTranspose = (semitones: number) => {
    const nextKey = ((keyRoot + semitones) % 12 + 12) % 12;
    const nextSlots = slots.map((s) => {
      const nextRoot = ((s.root + semitones) % 12 + 12) % 12;
      return {
        ...s,
        root: nextRoot,
        roman: getRomanNumeral(nextRoot, s.quality, nextKey),
      };
    });
    onKeyRootChange(nextKey);
    onSlotsChange(nextSlots);
    if (!isPlaying && nextSlots[safeSelectedIdx]) {
      auditionSlot(nextSlots[safeSelectedIdx]);
    }
  };

  const handleAddSlot = (root?: number, quality?: ChordQuality) => {
    if (slots.length >= 8) return;
    const r = root ?? (keyRoot + 2) % 12;
    const q: ChordQuality = quality ?? 'm9';
    const newSlot: ChordSlot = {
      id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      root: r,
      quality: q,
      voicingStyle: 'neosoul',
      beats: 4,
      roman: getRomanNumeral(r, q, keyRoot),
    };
    const next = [...slots, newSlot];
    onSlotsChange(next);
    setSelectedIdx(next.length - 1);
    auditionSlot(newSlot);
  };

  const handleDuplicateSlot = (idx: number) => {
    if (slots.length >= 8) return;
    const src = slots[idx];
    const clone: ChordSlot = {
      ...src,
      id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [...slots.slice(0, idx + 1), clone, ...slots.slice(idx + 1)];
    onSlotsChange(next);
    setSelectedIdx(idx + 1);
  };

  const handleDeleteSlot = (idx: number) => {
    if (slots.length <= 2) return;
    const next = slots.filter((_, i) => i !== idx);
    onSlotsChange(next);
    setSelectedIdx(Math.max(0, Math.min(safeSelectedIdx, next.length - 1)));
  };

  const handleMoveSlot = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slots.length) return;
    const next = [...slots];
    [next[idx], next[target]] = [next[target], next[idx]];
    onSlotsChange(next);
    setSelectedIdx(target);
  };

  const handleRandomPreset = () => {
    const candidates = PROGRESSION_PRESETS.filter((p) => p.id !== activePresetId);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? PROGRESSION_PRESETS[0];
    onLoadPreset(pick);
    setSelectedIdx(0);
  };

  // Precompute full-progression Guitar TAB columns when in guitar/split mode
  const fullProgressionTabs = useMemo(() => {
    return slots.map((slot) => {
      const voicings = getGuitarVoicings(slot.root, slot.quality, preferSharps);
      const rec = voicings[getRecommendedGuitarVoicingIndex(voicings)];
      return {
        slot,
        chordName: formatChordName(slot.root, slot.quality, preferSharps),
        voicing: rec,
      };
    });
  }, [slots, preferSharps]);

  const tabStringOrder = [5, 4, 3, 2, 1, 0];

  return (
    <div className="space-y-6">
      {/* 1. Reference Progression Preset Library */}
      <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8a317]">
              Reference Library · 10 Presets
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#f5f7fa]">
              네오소울 · 로우파이 실전 코드진행 레퍼런스
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {GENRE_FILTERS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenreFilter(g)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                  genreFilter === g
                    ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317] font-semibold'
                    : 'bg-[#17181b] text-[#939aa6] border-[#363942] hover:text-[#f5f7fa]'
                }`}
              >
                {g}
              </button>
            ))}
            <button
              type="button"
              onClick={handleRandomPreset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2b2d33] hover:bg-[#34373f] border border-[#3e424c] text-xs text-[#c4cad4] cursor-pointer transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#e8a317]" /> 랜덤
            </button>
          </div>
        </div>

        {/* Horizontal Preset Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {filteredPresets.map((preset) => {
            const isSelected = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onLoadPreset(preset);
                  setSelectedIdx(0);
                }}
                className={`p-3.5 rounded-xl border bg-[#17181b] text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#e8a317]'
                    : 'border-[#2e3138] hover:border-[#555a66]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] font-mono text-[#e8a317]">
                      {preset.genre}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#f5f7fa] leading-snug">
                    {preset.title}
                  </div>
                </div>
                <div className="text-[11px] text-[#939aa6] truncate mt-2.5 pt-2.5 border-t border-[#2e3138]">
                  {preset.artistVibe}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Preset Harmonic Analysis Bar */}
        {activePreset && (() => {
          const isBeatMatched = !isCustomBeat && activeBeatId === activePreset.recommendedBeatId;
          const recommendedBeatName =
            BEAT_PRESETS.find((b) => b.id === activePreset.recommendedBeatId)?.name ?? '';
          return (
            <div className="rounded-xl bg-[#17181b] border border-[#2e3138] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-[#e8a317]">{activePreset.title}</span>
                  <span className="text-[#838a97]">|</span>
                  <span className="font-mono text-[#c4cad4]">{activePreset.subtitle}</span>
                </div>
                <p className="text-xs text-[#c4cad4] leading-relaxed">{activePreset.description}</p>
                <p className="text-[11px] text-[#e8a317]">
                  <strong>화성 분석:</strong> {activePreset.theoryTip}
                </p>
              </div>
              <button
                type="button"
                disabled={isBeatMatched}
                title={recommendedBeatName ? `추천 비트: ${recommendedBeatName}` : undefined}
                onClick={() => onLoadMatchedBeat(activePreset)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold shrink-0 transition-colors ${
                  isBeatMatched
                    ? 'bg-[#1c1d21] border-[#2e3138] text-[#5f6673] cursor-default'
                    : 'bg-[#e8a317]/12 hover:bg-[#e8a317]/22 border-[#e8a317]/65 text-[#e8a317] cursor-pointer'
                }`}
              >
                <AudioLines className="w-3.5 h-3.5" />
                비트 프리셋 불러오기
              </button>
            </div>
          );
        })()}
      </section>

      {/* 2. Interactive Progression Sequencer / Builder */}
      <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base sm:text-lg font-bold text-[#f5f7fa]">
              코드진행 타임라인 & 빌더
            </h3>
            <span className="px-2.5 py-1 rounded-lg bg-[#17181b] border border-[#363942] font-mono text-xs text-[#e8a317]">
              Key: {getNoteName(keyRoot, preferSharps)}
            </span>
            {/* Transpose Controls */}
            <div className="flex items-center gap-1 bg-[#17181b] border border-[#363942] rounded-lg px-2 py-1 text-xs">
              <ArrowDownUp className="w-3.5 h-3.5 text-[#939aa6]" />
              <span className="text-[#939aa6] mr-1">이조</span>
              <button
                type="button"
                onClick={() => handleTranspose(-1)}
                className="px-1.5 py-0.5 rounded bg-[#2b2d33] hover:bg-[#363942] font-mono text-[#f5f7fa] cursor-pointer"
              >
                -1
              </button>
              <button
                type="button"
                onClick={() => handleTranspose(1)}
                className="px-1.5 py-0.5 rounded bg-[#2b2d33] hover:bg-[#363942] font-mono text-[#f5f7fa] cursor-pointer"
              >
                +1
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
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
                  <Volume2 className="w-3.5 h-3.5" /> 코드진행 재생
                </>
              )}
            </button>

            <button
              type="button"
              disabled={slots.length >= 8}
              onClick={() => handleAddSlot()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2b2d33] hover:bg-[#34373f] disabled:opacity-40 border border-[#3e424c] text-xs font-medium text-[#c4cad4] cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#e8a317]" /> 코드 추가 ({slots.length}/8)
            </button>
          </div>
        </div>

        {/* Chord Slots Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-3">
          {slots.map((slot, idx) => {
            const isLive = isPlaying && playingChordIndex === idx;
            const isSelected = !isPlaying && safeSelectedIdx === idx;
            const isActive = isLive || isSelected;
            const roman = slot.roman || getRomanNumeral(slot.root, slot.quality, keyRoot);
            return (
              <div
                key={slot.id}
                onClick={() => {
                  setSelectedIdx(idx);
                  auditionSlot(slot);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIdx(idx);
                    auditionSlot(slot);
                  }
                }}
                className={`rounded-xl border bg-[#17181b] p-3.5 transition-colors cursor-pointer relative flex flex-col justify-between gap-2 ${
                  isActive
                    ? 'border-[#e8a317]'
                    : 'border-[#2e3138] hover:border-[#4b505c]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-md font-mono text-[11px] font-bold flex items-center justify-center ${
                        isLive
                          ? 'bg-[#e8a317] text-[#101113]'
                          : 'bg-[#2b2d33] text-[#939aa6]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-mono text-xs text-[#e8a317] font-semibold">
                      {roman}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#2b2d33] text-[#939aa6]">
                    {slot.beats}박
                  </span>
                </div>

                <div>
                  <div className="font-mono text-2xl font-bold text-[#f5f7fa] tracking-tight">
                    {getNoteName(slot.root, preferSharps)}
                    <span className={getChordCategoryColor(slot.quality)}>
                      {CHORD_QUALITIES[slot.quality].symbol}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#939aa6] mt-0.5 truncate">
                    {slot.note || CHORD_QUALITIES[slot.quality].koreanName}
                  </div>
                </div>

                {/* Slot Quick Action Controls */}
                <div
                  className="flex items-center justify-between pt-2 border-t border-[#2b2d33]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[10px] font-mono uppercase text-[#e8a317]">
                    {slot.voicingStyle}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      title="왼쪽으로 이동"
                      disabled={idx === 0}
                      onClick={() => handleMoveSlot(idx, -1)}
                      className="p-1 rounded hover:bg-[#2e3138] disabled:opacity-30 text-[#939aa6] cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="오른쪽으로 이동"
                      disabled={idx === slots.length - 1}
                      onClick={() => handleMoveSlot(idx, 1)}
                      className="p-1 rounded hover:bg-[#2e3138] disabled:opacity-30 text-[#939aa6] cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="슬롯 복제"
                      disabled={slots.length >= 8}
                      onClick={() => handleDuplicateSlot(idx)}
                      className="p-1 rounded hover:bg-[#2e3138] disabled:opacity-30 text-[#939aa6] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="슬롯 삭제"
                      disabled={slots.length <= 2}
                      onClick={() => handleDeleteSlot(idx)}
                      className="p-1 rounded hover:bg-[#3b1c1f] disabled:opacity-30 text-[#939aa6] hover:text-[#ff6b6b] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Slot Editor & Smart Next-Chord Recommender */}
        {selectedSlot && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4 pt-2 border-t border-[#2e3138]">
            {/* Left: Slot Chord Controls */}
            <div className="rounded-xl bg-[#17181b] border border-[#2e3138] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#f5f7fa]">
                  선택된 슬롯 #{safeSelectedIdx + 1} 편집:{' '}
                  <strong className="font-mono text-[#f5f7fa]">
                    {getNoteName(selectedSlot.root, preferSharps)}
                    <span className={getChordCategoryColor(selectedSlot.quality)}>
                      {CHORD_QUALITIES[selectedSlot.quality].symbol}
                    </span>
                  </strong>
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[#939aa6]">길이:</span>
                  {([2, 4] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => updateSelectedSlot({ beats: b })}
                      className={`px-2 py-0.5 rounded font-mono cursor-pointer border ${
                        selectedSlot.beats === b
                          ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317]'
                          : 'bg-[#212327] border-[#363942] text-[#939aa6]'
                      }`}
                    >
                      {b}박 {b === 4 ? '(1마디)' : '(반마디)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Root picker */}
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1">
                {NOTE_NAMES_FLAT.map((n, pc) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => updateSelectedSlot({ root: pc, note: undefined })}
                    className={`py-1 rounded font-mono text-xs font-bold border cursor-pointer transition-colors ${
                      selectedSlot.root === pc
                        ? 'bg-[#e8a317] border-[#e8a317] text-[#17181b]'
                        : 'bg-[#212327] border-[#2e3138] text-[#c4cad4] hover:border-[#555a66]'
                    }`}
                  >
                    {getNoteName(pc, preferSharps)}
                  </button>
                ))}
              </div>

              {/* Quality picker */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
                {QUALITY_ORDER.map((q) => {
                  const catColor = getChordCategoryColor(q);
                  return (
                    <button
                      key={q}
                      type="button"
                      onClick={() => updateSelectedSlot({ quality: q, note: undefined })}
                      className={`py-1 px-1 rounded font-mono text-[11px] font-semibold border cursor-pointer transition-colors truncate ${
                        selectedSlot.quality === q
                          ? `bg-[#e8a317]/15 border-[#e8a317] ${catColor}`
                          : `bg-[#212327] border-[#2e3138] hover:border-[#4b505c] ${catColor}`
                      }`}
                    >
                      {CHORD_QUALITIES[q].symbol || 'maj'}
                    </button>
                  );
                })}
              </div>

              {/* Voicing selector */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-[#939aa6] mr-1">건반 보이싱:</span>
                {(['basic', 'neosoul', 'rootless'] as VoicingStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => updateSelectedSlot({ voicingStyle: style })}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-mono cursor-pointer border ${
                      selectedSlot.voicingStyle === style
                        ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317] font-semibold'
                        : 'bg-[#212327] border-[#363942] text-[#939aa6]'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Smart Neo-Soul Chord Recommender */}
            <div className="rounded-xl bg-[#17181b] border border-[#2e3138] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e8a317]">
                  <Sparkles className="w-3.5 h-3.5" />
                  다음 어울리는 네오소울 코드 추천
                </span>
                <span className="text-[10px] text-[#838a97]">클릭: 뒤에 추가 · 교체 가능</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {suggestions.map((sug, i) => (
                  <div
                    key={`${sug.root}-${sug.quality}-${i}`}
                    className="rounded-lg bg-[#212327] border border-[#363942] hover:border-[#e8a317]/60 p-2 flex flex-col justify-between gap-1.5 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (slots.length < 8) {
                          handleAddSlot(sug.root, sug.quality);
                        } else {
                          updateSelectedSlot({ root: sug.root, quality: sug.quality, note: sug.reason });
                        }
                      }}
                      className="text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-sm font-bold text-[#f5f7fa]">
                          {getNoteName(sug.root, preferSharps)}
                          <span className={getChordCategoryColor(sug.quality)}>
                            {CHORD_QUALITIES[sug.quality].symbol}
                          </span>
                        </span>
                        <Plus className="w-3.5 h-3.5 text-[#e8a317]" />
                      </div>
                      <div className="text-[10px] font-mono text-[#e8a317]">{sug.tag}</div>
                      <div className="text-[10px] text-[#838a97] leading-snug mt-0.5">
                        {sug.reason}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSlot({
                          root: sug.root,
                          quality: sug.quality,
                          note: sug.reason,
                        })
                      }
                      className="text-[10px] text-center py-0.5 rounded bg-[#2b2d33] hover:bg-[#363942] text-[#c4cad4] cursor-pointer"
                    >
                      #{safeSelectedIdx + 1} 슬롯 교체
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Live Synchronized Instrument Viewer (Piano / Guitar / Split) */}
      {displayedSlot && (
        <InstrumentViewer
          root={displayedSlot.root}
          quality={displayedSlot.quality}
          voicingStyle={displayedSlot.voicingStyle}
          onVoicingStyleChange={(style) => updateSelectedSlot({ voicingStyle: style })}
          instrumentMode={instrumentMode}
          onInstrumentModeChange={onInstrumentModeChange}
          synthVoice={synthVoice}
          onSynthVoiceChange={onSynthVoiceChange}
          preferSharps={preferSharps}
          romanLabel={displayedSlot.roman || getRomanNumeral(displayedSlot.root, displayedSlot.quality, keyRoot)}
          contextBadge={
            isPlaying
              ? `실시간 재생 중 (#${displayedIdx + 1})`
              : `선택된 슬롯 #${safeSelectedIdx + 1}`
          }
        />
      )}

      {/* 4. Full Progression 6-String Guitar TAB Sheet (visible in Guitar or Split mode) */}
      {(instrumentMode === 'guitar' || instrumentMode === 'split') && (
        <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8a317]">
                Full Progression Guitar TAB
              </span>
              <h3 className="text-base font-bold text-[#f5f7fa]">
                진행 전체 6현 기타 타브 악보 한눈에 보기
              </h3>
            </div>
            <span className="text-xs text-[#939aa6]">
              각 코드 컬럼을 클릭하면 기타 보이싱을 바로 들을 수 있습니다
            </span>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[560px] rounded-xl bg-[#101113] border border-[#2e3138] p-4 font-mono">
              {/* Chord Header Row */}
              <div className="flex items-center mb-2 pl-9">
                {fullProgressionTabs.map((item, idx) => {
                  const isLive = displayedIdx === idx;
                  return (
                    <button
                      key={item.slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedIdx(idx);
                        const midis = item.voicing.strings
                          .map((s) => s.midi)
                          .filter((m): m is number => m !== null);
                        void audioEngine.playChordNotes(midis, { voice: 'guitar', strumMs: 28 });
                      }}
                      className={`flex-1 min-w-[88px] text-center py-1 rounded-md transition-colors cursor-pointer ${
                        isLive
                          ? 'bg-[#e8a317]/20 text-[#e8a317] font-bold'
                          : 'text-[#c4cad4] hover:text-[#f5f7fa]'
                      }`}
                    >
                      <div className="text-xs font-bold">{item.chordName}</div>
                      <div className="text-[10px] text-[#838a97]">
                        {item.slot.roman || getRomanNumeral(item.slot.root, item.slot.quality, keyRoot)}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 6 Strings TAB Rows */}
              <div className="space-y-1">
                {tabStringOrder.map((strIdx) => (
                  <div key={strIdx} className="flex items-center text-xs">
                    <span className="w-7 text-[#939aa6] font-bold">{GUITAR_STRING_NAMES[strIdx]}</span>
                    <span className="w-2 text-[#454954]">|</span>
                    {fullProgressionTabs.map((item, idx) => {
                      const s = item.voicing.strings[strIdx];
                      const isLive = displayedIdx === idx;
                      return (
                        <div
                          key={`${item.slot.id}-${strIdx}`}
                          className={`flex-1 min-w-[88px] flex items-center justify-center relative py-0.5 ${
                            isLive ? 'bg-[#e8a317]/8' : ''
                          }`}
                        >
                          <span className="absolute inset-x-0 h-px bg-[#363942]" />
                          <span
                            className={`relative px-1.5 rounded bg-[#101113] font-bold ${
                              s.fret === null
                                ? 'text-[#5f6673]'
                                : isLive
                                  ? 'text-[#e8a317]'
                                  : 'text-[#f5f7fa]'
                            }`}
                          >
                            {s.fret === null ? 'x' : s.fret}
                          </span>
                          <span className="absolute right-0 text-[#2e3138]">|</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Rhodes EP & Lo-Fi FX Rack */}
      <section className="rounded-2xl border border-[#363942] bg-[#212327] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#e8a317]" />
            <h3 className="text-sm sm:text-base font-bold text-[#f5f7fa]">
              Rhodes EP & Lo-Fi 톤 랙 (Sound Shaping)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {EP_TONE_PRESETS.map((p) => {
              const isMatched =
                Math.abs(epFx.tine - p.fx.tine) < 0.001 &&
                Math.abs(epFx.tremoloDepth - p.fx.tremoloDepth) < 0.001 &&
                Math.abs(epFx.wobble - p.fx.wobble) < 0.001 &&
                Math.abs(epFx.lpfCutoff - p.fx.lpfCutoff) < 1 &&
                Math.abs(epFx.reverb - p.fx.reverb) < 0.001 &&
                Math.abs(epFx.strumMs - p.fx.strumMs) < 0.5;
              return (
                <button
                  key={p.name}
                  type="button"
                  title={p.desc}
                  onClick={() => onEpFxChange(p.fx)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    isMatched
                      ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317] font-semibold'
                      : 'bg-[#17181b] text-[#939aa6] border-[#363942] hover:text-[#f5f7fa]'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              label: 'Tine Bell',
              sub: 'Rhodes 벨 어택',
              value: epFx.tine,
              display: `${Math.round(epFx.tine * 100)}%`,
              min: 0,
              max: 1,
              step: 0.02,
              onChange: (v: number) => onEpFxChange({ tine: v }),
            },
            {
              label: 'Tremolo',
              sub: '수트케이스 흔들림',
              value: epFx.tremoloDepth,
              display: `${Math.round(epFx.tremoloDepth * 100)}%`,
              min: 0,
              max: 1,
              step: 0.02,
              onChange: (v: number) => onEpFxChange({ tremoloDepth: v }),
            },
            {
              label: 'Tape Wobble',
              sub: '카세트 피치 워블',
              value: epFx.wobble,
              display: `${Math.round(epFx.wobble * 100)}%`,
              min: 0,
              max: 1,
              step: 0.02,
              onChange: (v: number) => onEpFxChange({ wobble: v }),
            },
            {
              label: 'Lo-Fi Filter',
              sub: '로우패스 따뜻함',
              value: epFx.lpfCutoff,
              display: `${(epFx.lpfCutoff / 1000).toFixed(1)}kHz`,
              min: 900,
              max: 7200,
              step: 100,
              onChange: (v: number) => onEpFxChange({ lpfCutoff: v }),
            },
            {
              label: 'Warm Reverb',
              sub: '스튜디오 공간감',
              value: epFx.reverb,
              display: `${Math.round(epFx.reverb * 100)}%`,
              min: 0,
              max: 1,
              step: 0.02,
              onChange: (v: number) => onEpFxChange({ reverb: v }),
            },
            {
              label: 'Strum Roll',
              sub: '건반/현 굴림 간격',
              value: epFx.strumMs,
              display: `${epFx.strumMs}ms`,
              min: 0,
              max: 45,
              step: 1,
              onChange: (v: number) => onEpFxChange({ strumMs: v }),
            },
          ].map((ctrl) => (
            <label
              key={ctrl.label}
              className="rounded-xl bg-[#17181b] border border-[#2e3138] p-3 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-[#f5f7fa]">{ctrl.label}</span>
                <span className="font-mono text-[11px] text-[#e8a317]">{ctrl.display}</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.value}
                onChange={(e) => ctrl.onChange(Number(e.target.value))}
                className="studio-slider w-full"
              />
              <span className="text-[10px] text-[#838a97]">{ctrl.sub}</span>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
};
