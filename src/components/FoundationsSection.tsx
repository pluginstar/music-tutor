import React, { useEffect, useState } from 'react';
import { ArrowRight, Lightbulb, Play, Square } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import {
  CHORD_QUALITIES,
  NOTE_NAMES_FLAT,
  QUALITY_ORDER,
  formatChordName,
  getPianoVoicing,
} from '../data/chords';
import { ESSENTIAL_CADENCES } from '../data/progressions';
import {
  CadencePreset,
  ChordQuality,
  ChordSlot,
  InstrumentViewMode,
  SynthVoiceMode,
  VoicingStyle,
} from '../types/music';
import { InstrumentViewer } from './InstrumentViewer';

interface FoundationsSectionProps {
  instrumentMode: InstrumentViewMode;
  onInstrumentModeChange: (mode: InstrumentViewMode) => void;
  synthVoice: SynthVoiceMode;
  onSynthVoiceChange: (voice: SynthVoiceMode) => void;
  onSendToLab: (slots: Array<Omit<ChordSlot, 'id'>>, keyRoot: number, bpm: number) => void;
}

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  major: { label: '메이저 텐션', color: 'text-[#e8a317]' },
  minor: { label: '마이너 소울', color: 'text-[#2ee66b]' },
  dominant: { label: '도미넌트', color: 'text-[#ff6b6b]' },
  altered: { label: '얼터드 (쫀득함)', color: 'text-[#f5e642]' },
  diminished: { label: '패싱 / 디미니쉬', color: 'text-[#c4cad4]' },
};

export const FoundationsSection: React.FC<FoundationsSectionProps> = ({
  instrumentMode,
  onInstrumentModeChange,
  synthVoice,
  onSynthVoiceChange,
  onSendToLab,
}) => {
  const [root, setRoot] = useState<number>(2); // D
  const [quality, setQuality] = useState<ChordQuality>('m9');
  const [voicingStyle, setVoicingStyle] = useState<VoicingStyle>('neosoul');
  const [activeRoman, setActiveRoman] = useState<string | undefined>(undefined);
  const [activeCadenceId, setActiveCadenceId] = useState<string | null>(null);
  const [playingSlotIdx, setPlayingSlotIdx] = useState<number>(-1);

  useEffect(() => {
    return () => {
      audioEngine.stopPreviewSequence();
    };
  }, []);

  const stopCadence = () => {
    audioEngine.stopPreviewSequence();
    setActiveCadenceId(null);
    setPlayingSlotIdx(-1);
  };

  const selectChord = (nextRoot: number, nextQuality: ChordQuality, nextVoicing = voicingStyle) => {
    stopCadence();
    setRoot(nextRoot);
    setQuality(nextQuality);
    setVoicingStyle(nextVoicing);
    setActiveRoman(undefined);
    const notes = getPianoVoicing(nextRoot, nextQuality, nextVoicing).map((n) => n.midi);
    void audioEngine.playChordNotes(notes, { voice: synthVoice, duration: 1.9 });
  };

  const handlePlayCadence = (cadence: CadencePreset) => {
    if (activeCadenceId === cadence.id) {
      stopCadence();
      return;
    }
    setActiveCadenceId(cadence.id);
    void audioEngine.playPreviewSequence(
      cadence.slots,
      cadence.bpm,
      (idx) => {
        setPlayingSlotIdx(idx);
        const slot = cadence.slots[idx];
        if (slot) {
          setRoot(slot.root);
          setQuality(slot.quality);
          setVoicingStyle(slot.voicingStyle);
          setActiveRoman(slot.roman);
        }
      },
      () => {
        setActiveCadenceId(null);
        setPlayingSlotIdx(-1);
      }
    );
  };

  const info = CHORD_QUALITIES[quality];

  return (
    <div className="space-y-6">
      {/* Part 1: Interactive Chord Dictionary & Voicing Explorer */}
      <section className="rounded-2xl border border-[#363942] bg-[#212327] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8a317]">
              Foundations · Part 01
            </span>
            <h2 className="text-xl font-bold text-[#f5f7fa]">
              네오소울 · 로우파이 필수 코드 해부실
            </h2>
          </div>
          <p className="text-xs text-[#939aa6]">
            루트와 코드 퀄리티를 고르면 즉시 Rhodes EP로 울리며 아래 피아노 건반과 기타 타브가 바뀝니다.
          </p>
        </div>

        {/* 12 Root Selector */}
        <div className="space-y-2">
          <div className="text-xs font-mono text-[#939aa6]">1. 루트 음 (Root Note)</div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {NOTE_NAMES_FLAT.map((name, pc) => (
              <button
                key={name}
                type="button"
                onClick={() => selectChord(pc, quality)}
                className={`py-2 rounded-lg font-mono text-sm font-bold border transition-all cursor-pointer ${
                  root === pc
                    ? 'bg-[#e8a317] border-[#e8a317] text-[#17181b]'
                    : 'bg-[#17181b] border-[#363942] text-[#c4cad4] hover:border-[#5b606e] hover:text-[#f5f7fa]'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* 16 Quality Selector grouped subtly by color */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#939aa6]">2. 코드 퀄리티 & 텐션 (Chord Quality)</span>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              {Object.entries(CATEGORY_META).map(([k, v]) => (
                <span key={k} className={v.color}>
                  ● {v.label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {QUALITY_ORDER.map((q) => {
              const qInfo = CHORD_QUALITIES[q];
              const isSelected = quality === q;
              const catColor = CATEGORY_META[qInfo.category]?.color ?? 'text-[#c4cad4]';
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => selectChord(root, q)}
                  className={`p-2.5 rounded-xl border bg-[#17181b] text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#e8a317]'
                      : 'border-[#363942] hover:border-[#555a66]'
                  }`}
                >
                  <div className="font-mono text-sm font-bold text-[#f5f7fa]">
                    {NOTE_NAMES_FLAT[root]}
                    <span className={catColor}>{qInfo.symbol}</span>
                  </div>
                  <div className="text-[10px] text-[#838a97] truncate mt-0.5">{qInfo.koreanName}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Chord Usage Tip */}
        <div className="flex items-start gap-2.5 rounded-xl bg-[#e8a317]/10 border border-[#e8a317]/30 px-4 py-3 text-xs text-[#f5f7fa]">
          <Lightbulb className="w-4 h-4 text-[#e8a317] shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            실전 팁: {info.usageTip}
          </span>
        </div>
      </section>

      {/* Live Synchronized Piano / Guitar Voicing & Tab Viewer */}
      <InstrumentViewer
        root={root}
        quality={quality}
        voicingStyle={voicingStyle}
        onVoicingStyleChange={(s) => selectChord(root, quality, s)}
        instrumentMode={instrumentMode}
        onInstrumentModeChange={onInstrumentModeChange}
        synthVoice={synthVoice}
        onSynthVoiceChange={onSynthVoiceChange}
        romanLabel={activeRoman}
        contextBadge={activeCadenceId ? '케이던스 재생 중' : '코드 사전'}
      />

      {/* Part 2: 6 Essential Neo-Soul & Lo-Fi Cadences */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8a317]">
              Foundations · Part 02
            </span>
            <h2 className="text-xl font-bold text-[#f5f7fa]">
              네오소울 · 로우파이 6대 필수 케이던스 익히기
            </h2>
          </div>
          <p className="text-xs text-[#939aa6]">
            재생을 누르면 각 코드가 바뀔 때마다 위 건반 보이싱과 기타 타브가 실시간으로 따라 움직입니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ESSENTIAL_CADENCES.map((cad) => {
            const isPlayingThis = activeCadenceId === cad.id;
            return (
              <div
                key={cad.id}
                className={`rounded-2xl border bg-[#212327] p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                  isPlayingThis
                    ? 'border-[#e8a317]'
                    : 'border-[#363942] hover:border-[#454954]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#e8a317]/15 text-[#e8a317] text-[10px] font-semibold">
                      {cad.tag}
                    </span>
                    <span className="font-mono text-[11px] text-[#e8a317]">{cad.romanPattern}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#f5f7fa]">{cad.title}</h3>
                  <p className="text-xs text-[#c4cad4] leading-relaxed">{cad.description}</p>
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#e8a317]/10 border border-[#e8a317]/30 px-3.5 py-2.5 text-xs text-[#f5f7fa]">
                    <Lightbulb className="w-4 h-4 text-[#e8a317] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      화성 포인트: {cad.whyItWorks}
                    </span>
                  </div>
                </div>

                {/* Chord Pills */}
                <div className="grid grid-cols-4 gap-1.5">
                  {cad.slots.map((s, idx) => {
                    const isLive = isPlayingThis && playingSlotIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          stopCadence();
                          setRoot(s.root);
                          setQuality(s.quality);
                          setVoicingStyle(s.voicingStyle);
                          setActiveRoman(s.roman);
                          const notes = getPianoVoicing(s.root, s.quality, s.voicingStyle).map((n) => n.midi);
                          void audioEngine.playChordNotes(notes, { voice: synthVoice, duration: 1.8 });
                        }}
                        className={`py-1.5 px-1 rounded-lg border text-center font-mono transition-colors cursor-pointer bg-[#17181b] text-[#f5f7fa] ${
                          isLive
                            ? 'border-[#e8a317]'
                            : 'border-[#363942] hover:border-[#e8a317]/60'
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">
                          {formatChordName(s.root, s.quality)}
                        </div>
                        <div
                          className={`text-[9px] ${
                            isLive ? 'text-[#e8a317]' : 'text-[#838a97]'
                          }`}
                        >
                          {s.roman}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Action Row */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handlePlayCadence(cad)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                      isPlayingThis
                        ? 'bg-[#2b2d33] hover:bg-[#363942] text-[#f5f7fa] border-[#4b505c]'
                        : 'bg-[#e8a317]/12 hover:bg-[#e8a317]/22 text-[#e8a317] border-[#e8a317]/65'
                    }`}
                  >
                    {isPlayingThis ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" /> STOP
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" /> PLAY
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopCadence();
                      onSendToLab(cad.slots, cad.keyRoot, cad.bpm);
                    }}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#2b2d33] hover:bg-[#34373f] border border-[#3e424c] text-xs text-[#f5f7fa] cursor-pointer transition-colors"
                    title="실전 코드진행 탭으로 불러오기"
                  >
                    코드진행으로 <ArrowRight className="w-3.5 h-3.5 text-[#e8a317]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
