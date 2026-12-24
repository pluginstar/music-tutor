import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, Play, Square, Volume2 } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import {
  formatChordName,
  getNoteName,
  getPianoVoicing,
  shouldPreferSharps,
} from '../data/chords';
import { MAJOR_DIATONIC_DEGREES, THEORY_CHAPTERS, TheoryCompareSequence } from '../data/theory';
import {
  ChordQuality,
  ChordSlot,
  InstrumentViewMode,
  SynthVoiceMode,
  VoicingStyle,
} from '../types/music';
import { InstrumentViewer } from './InstrumentViewer';

interface TheorySectionProps {
  instrumentMode: InstrumentViewMode;
  onInstrumentModeChange: (mode: InstrumentViewMode) => void;
  synthVoice: SynthVoiceMode;
  onSynthVoiceChange: (voice: SynthVoiceMode) => void;
  onSendToLab: (slots: Array<Omit<ChordSlot, 'id'>>, keyRoot: number, bpm: number) => void;
}

const DIATONIC_KEYS = [0, 3, 5, 7, 8, 10, 2, 9]; // C, Eb, F, G, Ab, Bb, D, A

export const TheorySection: React.FC<TheorySectionProps> = ({
  instrumentMode,
  onInstrumentModeChange,
  synthVoice,
  onSynthVoiceChange,
  onSendToLab,
}) => {
  const [chapterId, setChapterId] = useState(THEORY_CHAPTERS[0].id);
  const [diatonicKey, setDiatonicKey] = useState(0); // C Major
  const [activeChord, setActiveChord] = useState<{
    root: number;
    quality: ChordQuality;
    voicingStyle: VoicingStyle;
    roman?: string;
    badge?: string;
  }>({
    root: 0,
    quality: 'maj9',
    voicingStyle: 'neosoul',
    roman: 'Imaj9',
    badge: '컬러톤 예제',
  });

  const [playingSide, setPlayingSide] = useState<'A' | 'B' | null>(null);
  const [playingChordIdx, setPlayingChordIdx] = useState<number>(-1);

  const chapter = THEORY_CHAPTERS.find((c) => c.id === chapterId) ?? THEORY_CHAPTERS[0];
  const preferSharps = shouldPreferSharps(diatonicKey);

  useEffect(() => {
    return () => {
      audioEngine.stopPreviewSequence();
    };
  }, []);

  const stopCompare = () => {
    audioEngine.stopPreviewSequence();
    setPlayingSide(null);
    setPlayingChordIdx(-1);
  };

  const handleSelectChapter = (id: string) => {
    stopCompare();
    setChapterId(id);
    const next = THEORY_CHAPTERS.find((c) => c.id === id);
    if (!next) return;
    if (next.type === 'color-ladder' && next.colorLadder?.[2]) {
      const c = next.colorLadder[2];
      setActiveChord({ root: c.root, quality: c.quality, voicingStyle: c.voicingStyle, badge: c.label });
    } else if (next.type === 'diatonic') {
      setActiveChord({ root: (diatonicKey + 5) % 12, quality: 'maj9', voicingStyle: 'neosoul', roman: 'IVmaj9', badge: `${getNoteName(diatonicKey)} Key` });
    } else if (next.compareB?.chords[0]) {
      const c = next.compareB.chords[0];
      setActiveChord({ root: c.root, quality: c.quality, voicingStyle: c.voicingStyle, roman: c.roman, badge: next.compareB.badge });
    }
  };

  const auditionChord = (
    root: number,
    quality: ChordQuality,
    voicingStyle: VoicingStyle,
    roman?: string,
    badge?: string
  ) => {
    stopCompare();
    setActiveChord({ root, quality, voicingStyle, roman, badge });
    const notes = getPianoVoicing(root, quality, voicingStyle).map((n) => n.midi);
    void audioEngine.playChordNotes(notes, { voice: synthVoice, duration: 1.9 });
  };

  const playSequence = (side: 'A' | 'B', seq: TheoryCompareSequence) => {
    if (playingSide === side) {
      stopCompare();
      return;
    }
    setPlayingSide(side);
    void audioEngine.playPreviewSequence(
      seq.chords,
      seq.bpm,
      (idx) => {
        setPlayingChordIdx(idx);
        const c = seq.chords[idx];
        if (c) {
          setActiveChord({
            root: c.root,
            quality: c.quality,
            voicingStyle: c.voicingStyle,
            roman: c.roman,
            badge: seq.badge,
          });
        }
      },
      () => {
        setPlayingSide(null);
        setPlayingChordIdx(-1);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Chapter Picker + Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-5 items-start">
        {/* Left Chapter Curriculum List */}
        <aside className="rounded-2xl border border-[#363942] bg-[#212327] p-3 space-y-1.5">
          <div className="px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#e8a317]">
              Harmony Curriculum
            </span>
            <span className="text-[11px] text-[#939aa6]">5 Chapters</span>
          </div>
          {THEORY_CHAPTERS.map((ch) => {
            const isSelected = ch.id === chapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapter(ch.id)}
                className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#2b2d33] border-[#e8a317]/60'
                    : 'bg-transparent border-transparent hover:bg-[#26282e]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded mt-0.5 ${
                      isSelected
                        ? 'bg-[#e8a317] text-[#17181b]'
                        : 'bg-[#2e3138] text-[#939aa6]'
                    }`}
                  >
                    {ch.stepNumber}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold leading-snug ${
                        isSelected ? 'text-[#f5f7fa]' : 'text-[#c4cad4]'
                      }`}
                    >
                      {ch.title}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Interactive Lesson Panel */}
        <div className="rounded-2xl border border-[#363942] bg-[#212327] p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#e8a317] mb-1.5">
              <span>CHAPTER {chapter.stepNumber}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#f5f7fa] tracking-tight">
              {chapter.title}
            </h2>
            <p className="text-sm text-[#c4cad4] leading-relaxed mt-2">{chapter.summary}</p>
          </div>

          {/* Key Takeaways */}
          <div className="rounded-xl bg-[#17181b] border border-[#2e3138] p-4 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[#e8a317] mb-1">
              핵심 포인트
            </div>
            {chapter.keyTakeaways.map((point, i) => (
              <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#e6ebf2]">
                <CheckCircle2 className="w-4 h-4 text-[#e8a317] shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>

          {/* Interactive Playground depending on Chapter Type */}
          {chapter.type === 'color-ladder' && chapter.colorLadder && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#f5f7fa]">
                  단계별 클릭해서 Rhodes EP 소리와 건반·기타 타브 변화를 비교해보세요
                </span>
                <span className="text-[11px] text-[#939aa6]">클릭 시 즉시 재생</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {chapter.colorLadder.map((item) => {
                  const isSelected =
                    activeChord.root === item.root &&
                    activeChord.quality === item.quality &&
                    activeChord.voicingStyle === item.voicingStyle;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() =>
                        auditionChord(item.root, item.quality, item.voicingStyle, undefined, item.label)
                      }
                      className={`p-3 rounded-xl border bg-[#17181b] text-left transition-colors cursor-pointer group ${
                        isSelected
                          ? 'border-[#e8a317]'
                          : 'border-[#363942] hover:border-[#5b606e]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono font-bold text-sm text-[#f5f7fa]">
                          {item.label}
                        </span>
                        <Volume2 className="w-3.5 h-3.5 text-[#e8a317] opacity-70 group-hover:opacity-100" />
                      </div>
                      <p className="text-[11px] text-[#939aa6] mt-1.5 leading-snug">
                        {item.caption}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {chapter.type === 'diatonic' && (
            <div className="space-y-4">
              {/* Key Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#f5f7fa]">
                  키(Key) 선택 — 로마 숫자는 그대로, 실제 코드만 자동 이조됩니다
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {DIATONIC_KEYS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setDiatonicKey(k);
                        auditionChord(k, 'maj9', 'neosoul', 'Imaj9', `${getNoteName(k, shouldPreferSharps(k))} Major`);
                      }}
                      className={`px-2.5 py-1 rounded-md font-mono text-xs font-semibold cursor-pointer border transition-colors ${
                        diatonicKey === k
                          ? 'bg-[#e8a317] text-[#17181b] border-[#e8a317]'
                          : 'bg-[#17181b] text-[#c4cad4] border-[#363942] hover:border-[#555a66]'
                      }`}
                    >
                      {getNoteName(k, shouldPreferSharps(k))}
                    </button>
                  ))}
                </div>
              </div>

              {/* 7 Diatonic Neo-Soul Chords */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {MAJOR_DIATONIC_DEGREES.map((deg) => {
                  const chordRoot = (diatonicKey + deg.semitones) % 12;
                  const chordName = formatChordName(chordRoot, deg.quality, preferSharps);
                  const isSelected =
                    activeChord.root === chordRoot && activeChord.quality === deg.quality;
                  const funcBadge =
                    deg.func === 'Tonic'
                      ? 'text-[#2ee66b] bg-[#2ee66b]/15'
                      : deg.func === 'Subdominant'
                        ? 'text-[#e8a317] bg-[#e8a317]/15'
                        : 'text-[#ff6b6b] bg-[#ff4747]/20';
                  return (
                    <button
                      key={deg.degree}
                      type="button"
                      onClick={() =>
                        auditionChord(
                          chordRoot,
                          deg.quality,
                          'neosoul',
                          deg.degree,
                          `${getNoteName(diatonicKey, preferSharps)} Major · ${deg.koreanFunc}`
                        )
                      }
                      className={`p-2.5 rounded-xl border bg-[#17181b] text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#e8a317]'
                          : 'border-[#363942] hover:border-[#555a66]'
                      }`}
                    >
                      <div className="font-mono text-[11px] text-[#939aa6]">{deg.degree}</div>
                      <div className="font-mono text-base font-bold text-[#f5f7fa] mt-0.5">
                        {chordName}
                      </div>
                      <span className={`inline-block text-[10px] px-1.5 py-0.5 rounded mt-1.5 font-medium ${funcBadge}`}>
                        {deg.koreanFunc}
                      </span>
                      <p className="text-[10px] text-[#838a97] mt-1.5 leading-snug">{deg.tip}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {chapter.type === 'ab-compare' && chapter.compareA && chapter.compareB && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  { side: 'A' as const, seq: chapter.compareA },
                  { side: 'B' as const, seq: chapter.compareB },
                ]
              ).map(({ side, seq }) => {
                const isThisPlaying = playingSide === side;
                return (
                  <div
                    key={side}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                      side === 'B'
                        ? 'bg-[#26282e] border-[#e8a317]/45'
                        : 'bg-[#17181b] border-[#363942]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-semibold ${
                            side === 'B'
                              ? 'bg-[#e8a317]/20 text-[#e8a317]'
                              : 'bg-[#2e3138] text-[#939aa6]'
                          }`}
                        >
                          {seq.badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => playSequence(side, seq)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            isThisPlaying
                              ? 'bg-[#ff4747] text-[#ffffff]'
                              : side === 'B'
                                ? 'bg-[#2ee66b] hover:bg-[#49f080] text-[#101113]'
                                : 'bg-[#2e3138] hover:bg-[#3a3e47] text-[#f5f7fa]'
                          }`}
                        >
                          {isThisPlaying ? (
                            <>
                              <Square className="w-3 h-3 fill-current" /> 정지
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current" /> EP로 비교 듣기
                            </>
                          )}
                        </button>
                      </div>
                      <h3 className="text-sm font-bold text-[#f5f7fa]">{seq.title}</h3>
                      <p className="text-xs text-[#939aa6] mt-1 leading-relaxed">{seq.description}</p>
                    </div>

                    {/* Clickable Chord Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {seq.chords.map((c, idx) => {
                        const isLive = isThisPlaying && playingChordIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              auditionChord(c.root, c.quality, c.voicingStyle, c.roman, seq.badge)
                            }
                            className={`px-2.5 py-1.5 rounded-lg border text-left font-mono transition-all cursor-pointer ${
                              isLive
                                ? 'bg-[#f5e642] text-[#101113] border-[#f5e642] scale-105 font-bold'
                                : 'bg-[#1c1d21] text-[#f5f7fa] border-[#363942] hover:border-[#e8a317]/60'
                            }`}
                          >
                            <div className="text-xs font-bold leading-none">
                              {formatChordName(c.root, c.quality)}
                            </div>
                            {c.roman && (
                              <div
                                className={`text-[10px] mt-0.5 ${
                                  isLive ? 'text-[#17181b]/80' : 'text-[#939aa6]'
                                }`}
                              >
                                {c.roman}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {side === 'B' && (
                      <button
                        type="button"
                        onClick={() => {
                          stopCompare();
                          onSendToLab(
                            seq.chords.map((c) => ({
                              root: c.root,
                              quality: c.quality,
                              voicingStyle: c.voicingStyle,
                              beats: c.beats === 2 ? 2 : 4,
                              roman: c.roman,
                            })),
                            0,
                            seq.bpm
                          );
                        }}
                        className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg bg-[#e8a317]/12 hover:bg-[#e8a317]/22 border border-[#e8a317]/35 text-xs font-medium text-[#e8a317] cursor-pointer transition-colors"
                      >
                        이 네오소울 진행을 실전 랩에서 직접 변형해보기
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Practice Tip Callout */}
          <div className="flex items-start gap-2.5 rounded-xl bg-[#e8a317]/10 border border-[#e8a317]/30 px-4 py-3 text-xs text-[#f5f7fa]">
            <Lightbulb className="w-4 h-4 text-[#e8a317] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{chapter.practiceTip}</span>
          </div>
        </div>
      </div>

      {/* Live Piano / Guitar Viewer Synced to Active Theory Chord */}
      <InstrumentViewer
        root={activeChord.root}
        quality={activeChord.quality}
        voicingStyle={activeChord.voicingStyle}
        onVoicingStyleChange={(style) =>
          auditionChord(activeChord.root, activeChord.quality, style, activeChord.roman, activeChord.badge)
        }
        instrumentMode={instrumentMode}
        onInstrumentModeChange={onInstrumentModeChange}
        synthVoice={synthVoice}
        onSynthVoiceChange={onSynthVoiceChange}
        preferSharps={chapter.type === 'diatonic' ? preferSharps : false}
        romanLabel={activeChord.roman}
        contextBadge={activeChord.badge}
      />
    </div>
  );
};
