import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Drum,
  Guitar,
  Keyboard,
  LayoutGrid,
  Minus,
  Music,
  Piano,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  Waves,
} from 'lucide-react';
import { ActiveVisualNote, auditionSynth } from '../audio/auditionSynth';
import { AUDITION_CATEGORIES, getPhrasesByCategory } from '../data/auditionPhrases';
import {
  AuditionCategory,
  AuditionHand,
  AuditionPhrase,
  AuditionPhraseMode,
} from '../types/music';
import { AuditionClipRoll } from './AuditionClipRoll';
import { AuditionKeyboard } from './AuditionKeyboard';

interface SoundCheckToolProps {
  onBackHome: () => void;
}

const CATEGORY_ICONS: Record<AuditionCategory, React.ComponentType<{ className?: string }>> = {
  piano: Piano,
  ep: Keyboard,
  pad: Waves,
  guitar: Guitar,
  bass: Music,
  drum: Drum,
};

// Computer QWERTY key -> semitone offset (C..C+12)
const QWERTY_OFFSETS: Record<string, number> = {
  KeyA: 0,
  KeyW: 1,
  KeyS: 2,
  KeyE: 3,
  KeyD: 4,
  KeyF: 5,
  KeyT: 6,
  KeyG: 7,
  KeyY: 8,
  KeyH: 9,
  KeyU: 10,
  KeyJ: 11,
  KeyK: 12,
  KeyO: 13,
  KeyL: 14,
  KeyP: 15,
};

const SPEED_OPTIONS = [0.6, 0.8, 1.0] as const;

export const SoundCheckTool: React.FC<SoundCheckToolProps> = ({ onBackHome }) => {
  const [category, setCategory] = useState<AuditionCategory>('piano');
  const [phraseMode, setPhraseMode] = useState<AuditionPhraseMode>('famous');
  const categoryPhrases = useMemo(
    () => getPhrasesByCategory(category, phraseMode),
    [category, phraseMode]
  );
  const [selectedPhraseId, setSelectedPhraseId] = useState<string>(categoryPhrases[0].id);

  const phrase: AuditionPhrase = useMemo(
    () => categoryPhrases.find((p) => p.id === selectedPhraseId) ?? categoryPhrases[0],
    [categoryPhrases, selectedPhraseId]
  );

  // Transport controls
  const [bpm, setBpm] = useState<number>(phrase.bpm);
  const [speed, setSpeed] = useState<number>(1.0);
  const [transpose, setTranspose] = useState<number>(0);
  const [loop, setLoop] = useState<boolean>(true);
  const [qwertyEnabled, setQwertyEnabled] = useState<boolean>(false);

  // Live synth playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [liveActiveNotes, setLiveActiveNotes] = useState<ActiveVisualNote[]>([]);

  // Step-by-step practice freeze state
  const [selectedStepIdx, setSelectedStepIdx] = useState<number | null>(null);

  // User pressed notes (mouse click / QWERTY / Web MIDI)
  const [userPressedMidis, setUserPressedMidis] = useState<Set<number>>(new Set());
  const [midiDeviceName, setMidiDeviceName] = useState<string | null>(null);
  const flashTimersRef = useRef<Map<number, number>>(new Map());

  // Subscribe to auditionSynth visual events
  useEffect(() => {
    const unsub = auditionSynth.subscribe((state) => {
      setIsPlaying(state.isPlaying);
      setCurrentStep(state.currentStep);
      setLiveActiveNotes(state.activeNotes);
    });
    return () => {
      unsub();
      auditionSynth.stop();
    };
  }, []);

  // Sync live parameters to synth engine
  useEffect(() => {
    auditionSynth.setTransportParams({ bpm, speed, transpose, loop });
  }, [bpm, speed, transpose, loop]);

  const flashUserMidi = useCallback((midi: number, durationMs = 260) => {
    setUserPressedMidis((prev) => {
      const next = new Set(prev);
      next.add(midi);
      return next;
    });
    const prevTimer = flashTimersRef.current.get(midi);
    if (prevTimer) window.clearTimeout(prevTimer);
    const id = window.setTimeout(() => {
      setUserPressedMidis((prev) => {
        if (!prev.has(midi)) return prev;
        const next = new Set(prev);
        next.delete(midi);
        return next;
      });
      flashTimersRef.current.delete(midi);
    }, durationMs);
    flashTimersRef.current.set(midi, id);
  }, []);

  const handleKeyPress = useCallback(
    (midi: number) => {
      void auditionSynth.playSingleNote(category, midi, category === 'pad' ? 1.8 : 0.95, 0.86);
      flashUserMidi(midi, category === 'pad' ? 500 : 260);
    },
    [category, flashUserMidi]
  );

  // Optional Web MIDI API input support (highlights physical MIDI keyboard presses live!)
  useEffect(() => {
    if (typeof navigator.requestMIDIAccess !== 'function') return;

    let cancelled = false;
    let accessRef: MIDIAccess | null = null;

    const bindInputs = (access: MIDIAccess) => {
      let firstName: string | null = null;
      access.inputs.forEach((input) => {
        if (!firstName && input.name) firstName = input.name;
        input.onmidimessage = (event) => {
          const data = event.data;
          if (!data || data.length < 3) return;
          const [status, note, velocity] = data;
          const cmd = status & 0xf0;
          if (cmd === 0x90 && velocity > 0) {
            setUserPressedMidis((prev) => new Set(prev).add(note));
            void auditionSynth.playSingleNote(
              category,
              note,
              category === 'pad' ? 1.8 : 1.0,
              Math.max(0.25, velocity / 127)
            );
          } else if (cmd === 0x80 || (cmd === 0x90 && velocity === 0)) {
            setUserPressedMidis((prev) => {
              if (!prev.has(note)) return prev;
              const next = new Set(prev);
              next.delete(note);
              return next;
            });
          }
        };
      });
      if (!cancelled) setMidiDeviceName(firstName);
    };

    navigator
      .requestMIDIAccess()
      .then((access) => {
        if (cancelled) return;
        accessRef = access;
        bindInputs(access);
        access.onstatechange = () => bindInputs(access);
      })
      .catch(() => {
        // User denied or no MIDI support — silent graceful fallback
      });

    return () => {
      cancelled = true;
      if (accessRef) {
        accessRef.onstatechange = null;
        accessRef.inputs.forEach((input) => {
          input.onmidimessage = null;
        });
      }
    };
  }, [category]);

  const handleSelectCategory = (nextCat: AuditionCategory) => {
    auditionSynth.stop();
    const nextList = getPhrasesByCategory(nextCat, phraseMode);
    setCategory(nextCat);
    setSelectedPhraseId(nextList[0].id);
    setBpm(nextList[0].bpm);
    setTranspose(0);
    setSelectedStepIdx(null);
  };

  const handleSelectPhraseMode = (nextMode: AuditionPhraseMode) => {
    if (nextMode === phraseMode) return;
    auditionSynth.stop();
    const nextList = getPhrasesByCategory(category, nextMode);
    setPhraseMode(nextMode);
    setSelectedPhraseId(nextList[0].id);
    setBpm(nextList[0].bpm);
    setTranspose(0);
    setSelectedStepIdx(null);
  };

  const handleSelectPhrase = (nextPhrase: AuditionPhrase, autoPlay = false) => {
    const wasPlaying = isPlaying;
    setSelectedPhraseId(nextPhrase.id);
    setBpm(nextPhrase.bpm);
    setSelectedStepIdx(null);
    if (autoPlay || wasPlaying) {
      void auditionSynth.start(nextPhrase, {
        bpm: nextPhrase.bpm,
        speed,
        transpose: nextPhrase.category === 'drum' ? 0 : transpose,
        loop,
      });
    } else {
      auditionSynth.stop();
    }
  };

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      auditionSynth.stop();
      return;
    }
    setSelectedStepIdx(null);
    void auditionSynth.start(phrase, {
      bpm,
      speed,
      transpose: phrase.category === 'drum' ? 0 : transpose,
      loop,
    });
  }, [isPlaying, phrase, bpm, speed, transpose, loop]);

  const handleSelectPracticeStep = (idx: number) => {
    if (isPlaying) auditionSynth.stop();
    const stepGroup = phrase.steps[idx];
    if (!stepGroup) return;
    setSelectedStepIdx(idx);
    void auditionSynth.playStepGroup(
      phrase.category,
      stepGroup.midis,
      phrase.category === 'drum' ? 0 : transpose
    );
  };

  // Spacebar play/stop + optional QWERTY piano keys
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
        return;
      }

      if (qwertyEnabled && !e.repeat && e.code in QWERTY_OFFSETS) {
        const baseMidi = category === 'drum' ? 36 : category === 'bass' ? 36 : 60;
        const midi = baseMidi + QWERTY_OFFSETS[e.code];
        e.preventDefault();
        handleKeyPress(midi);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, qwertyEnabled, category, handleKeyPress]);

  // Compute keyboard display range & guide notes
  const effectiveTranspose = category === 'drum' ? 0 : transpose;

  const phraseNotes = useMemo(() => {
    const map = new Map<number, AuditionHand>();
    phrase.events.forEach((ev) => {
      const pitch = ev.midi + effectiveTranspose;
      if (!map.has(pitch)) map.set(pitch, ev.hand);
    });
    return Array.from(map.entries()).map(([midi, hand]) => ({ midi, hand }));
  }, [phrase, effectiveTranspose]);

  const { minMidi, maxMidi } = useMemo(() => {
    if (category === 'drum') {
      return { minMidi: 36, maxMidi: 52 }; // C1 (Kick) .. E2 (Ride/Crash)
    }
    if (category === 'bass') {
      return { minMidi: 24, maxMidi: 55 }; // C1 .. G3
    }
    const allMidis = phraseNotes.map((n) => n.midi);
    const low = allMidis.length ? Math.min(...allMidis) : 48;
    const high = allMidis.length ? Math.max(...allMidis) : 72;
    const minVal = Math.min(41, Math.max(36, Math.floor((low - 2) / 12) * 12));
    const maxVal = Math.max(79, Math.min(84, Math.ceil((high + 1) / 12) * 12));
    return { minMidi: minVal, maxMidi: maxVal };
  }, [category, phraseNotes]);

  // Active notes to display on keyboard (live playback takes priority; else selected practice step)
  const displayedActiveNotes: ActiveVisualNote[] = useMemo(() => {
    if (isPlaying) return liveActiveNotes;
    if (selectedStepIdx !== null && phrase.steps[selectedStepIdx]) {
      return phrase.steps[selectedStepIdx].midis.map((m) => ({
        midi: m.midi + effectiveTranspose,
        hand: m.hand,
      }));
    }
    return [];
  }, [isPlaying, liveActiveNotes, selectedStepIdx, phrase, effectiveTranspose]);

  const activeCategoryMeta =
    AUDITION_CATEGORIES.find((c) => c.id === category) ?? AUDITION_CATEGORIES[0];

  const handleNavigateBack = () => {
    auditionSynth.stop();
    onBackHome();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#2d3036] text-[#f4f6f9]">
      {/* Ableton-Inspired Sticky Top Header & Transport */}
      <header className="sticky top-0 z-30 border-b border-[#4b515e] bg-[#343840]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Row: Back + Brand + 6 Instrument Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-[#444955]">
            <div className="flex items-center gap-3 py-3">
              <button
                type="button"
                onClick={handleNavigateBack}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#424752] hover:bg-[#4e5461] border border-[#565c6b] text-xs font-medium text-[#e2e7f0] transition-colors cursor-pointer"
                title="4개 도구 선택 화면으로 돌아가기"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#f0a922]" />
                <LayoutGrid className="w-3.5 h-3.5 text-[#cfd5df] hidden sm:inline" />
                <span>도구 선택</span>
              </button>

              <div className="flex items-baseline gap-2">
                <h1 className="font-[var(--font-display)] text-[20px] font-bold tracking-[-0.02em] text-[#f4f6f9] leading-none">
                  SoundCheck
                </h1>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#f0a922]">
                  PRESET AUDITION
                </span>
              </div>
            </div>

            {/* 6 Instrument Category Tabs */}
            <nav className="flex items-center gap-1 overflow-x-auto -mb-px" aria-label="악기 카테고리">
              {AUDITION_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const isActive = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`flex items-center gap-1.5 px-3 py-3 border-b-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#f0a922] text-[#ffffff]'
                        : 'border-transparent text-[#b8c0ce] hover:text-[#ffffff]'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${isActive ? 'text-[#f0a922]' : 'text-[#969fae]'}`}
                    />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Second Row: Ableton Transport Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Play / Stop */}
              <button
                type="button"
                onClick={handleTogglePlay}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-mono font-bold border transition-colors cursor-pointer ${
                  isPlaying
                    ? 'bg-[#464c58] hover:bg-[#525866] text-[#f4f6f9] border-[#666e7e]'
                    : 'bg-[#f0a922] hover:bg-[#f7b83c] text-[#14161a] border-transparent'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" /> STOP
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> PLAY
                  </>
                )}
              </button>

              {/* Loop Toggle */}
              <button
                type="button"
                onClick={() => setLoop((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                  loop
                    ? 'bg-[#f0a922]/18 border-[#f0a922]/70 text-[#f0a922]'
                    : 'bg-[#2a2d34] border-[#4a505c] text-[#9ca4b3] hover:text-[#f4f6f9]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                LOOP
              </button>

              {/* BPM Control */}
              <div className="flex items-center gap-1.5 bg-[#2a2d34] border border-[#4a505c] rounded-lg px-2 py-1">
                <span className="text-[10px] font-mono uppercase text-[#9ca4b3]">BPM</span>
                <button
                  type="button"
                  aria-label="BPM 감소"
                  onClick={() => setBpm((prev) => Math.max(50, prev - 4))}
                  className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono font-bold text-[#f4f6f9] w-7 text-center">{bpm}</span>
                <button
                  type="button"
                  aria-label="BPM 증가"
                  onClick={() => setBpm((prev) => Math.min(160, prev + 4))}
                  className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Practice Speed Control */}
              <div className="flex items-center gap-1 bg-[#2a2d34] border border-[#4a505c] rounded-lg p-0.5">
                <span className="text-[10px] font-mono uppercase text-[#9ca4b3] px-1.5 hidden sm:inline">
                  속도
                </span>
                {SPEED_OPTIONS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpeed(sp)}
                    className={`px-2 py-0.5 rounded-md font-mono text-[11px] cursor-pointer transition-colors ${
                      speed === sp
                        ? 'bg-[#4b515e] text-[#f0a922] font-bold'
                        : 'text-[#aeb6c4] hover:text-[#f4f6f9]'
                    }`}
                  >
                    {sp === 1 ? '1.0x' : `${sp}x`}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Key Transpose + QWERTY Toggle + MIDI Status */}
            <div className="flex flex-wrap items-center gap-2">
              {category !== 'drum' ? (
                <div className="flex items-center gap-1.5 bg-[#2a2d34] border border-[#4a505c] rounded-lg px-2 py-1">
                  <span className="text-[10px] font-mono uppercase text-[#9ca4b3]">키 이동</span>
                  <button
                    type="button"
                    aria-label="반음 내리기"
                    onClick={() => setTranspose((prev) => Math.max(-5, prev - 1))}
                    className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono font-semibold text-[#f0a922] min-w-[46px] text-center">
                    {transpose === 0 ? '기본키' : transpose > 0 ? `+${transpose}st` : `${transpose}st`}
                  </span>
                  <button
                    type="button"
                    aria-label="반음 올리기"
                    onClick={() => setTranspose((prev) => Math.min(6, prev + 1))}
                    className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  {transpose !== 0 && (
                    <button
                      type="button"
                      onClick={() => setTranspose(0)}
                      title="기본 흰건반 키로 복원"
                      className="p-0.5 rounded hover:bg-[#3f4450] text-[#aeb6c4] hover:text-[#f4f6f9] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ) : (
                <span className="px-2.5 py-1 rounded-lg bg-[#2a2d34] border border-[#4a505c] font-mono text-[11px] text-[#f0a922]">
                  GM Drum Map (C1~)
                </span>
              )}

              <button
                type="button"
                onClick={() => setQwertyEnabled((prev) => !prev)}
                title="PC 키보드 A~K 키로 건반을 바로 연주할 수 있습니다"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  qwertyEnabled
                    ? 'bg-[#3be374]/18 border-[#3be374]/70 text-[#3be374]'
                    : 'bg-[#2a2d34] border-[#4a505c] text-[#b8c0ce] hover:text-[#f4f6f9]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                PC 건반 {qwertyEnabled ? 'ON (A~K)' : 'OFF'}
              </button>

              {midiDeviceName && (
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#3be374]/15 border border-[#3be374]/60 text-[11px] font-mono text-[#3be374]"
                  title={`연결된 MIDI 기기: ${midiDeviceName}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3be374]" />
                  MIDI 연결됨
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* 1. Category Intro + 4 Curated Phrase Selector Cards */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#f0a922] font-semibold">
                  {activeCategoryMeta.label} · {activeCategoryMeta.koreanLabel}
                </span>
                <span className="text-[#697080]">•</span>
                <span className="text-[11px] font-mono text-[#c5ccd8]">
                  {activeCategoryMeta.keyRangeHint}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#f4f6f9] mt-0.5">
                {activeCategoryMeta.shortDesc}
              </h2>
            </div>

            {/* Famous Songs vs Basic Patterns Mode Toggle */}
            <div className="flex items-center gap-1 rounded-xl bg-[#2a2d34] border border-[#4c525f] p-1 text-xs">
              <button
                type="button"
                onClick={() => handleSelectPhraseMode('famous')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  phraseMode === 'famous'
                    ? 'bg-[#f0a922] text-[#14161a]'
                    : 'text-[#c5ccd8] hover:text-[#ffffff]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                유명곡 리프
              </button>
              <button
                type="button"
                onClick={() => handleSelectPhraseMode('basic')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  phraseMode === 'basic'
                    ? 'bg-[#4b515e] text-[#ffffff]'
                    : 'text-[#c5ccd8] hover:text-[#ffffff]'
                }`}
              >
                기본 패턴
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {categoryPhrases.map((item) => {
              const isSelected = item.id === phrase.id;
              const isThisPlaying = isSelected && isPlaying;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectPhrase(item, false)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSelectPhrase(item, false);
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#2a2d34] border-[#f0a922] shadow-sm'
                      : 'bg-[#31353d] border-[#4b515e] hover:border-[#6a7284] hover:bg-[#353942]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-[#434854] text-[10px] font-semibold text-[#f0a922]">
                          {item.difficulty}
                        </span>
                        {item.whiteKeysOnly && (
                          <span className="px-1.5 py-0.5 rounded bg-[#4cc9f0]/15 text-[10px] font-medium text-[#7ddbf7]">
                            흰건반
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isThisPlaying) {
                            auditionSynth.stop();
                          } else {
                            handleSelectPhrase(item, true);
                          }
                        }}
                        title={isThisPlaying ? '정지' : '바로 들어보기'}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                          isThisPlaying
                            ? 'bg-[#f0a922] border-[#f0a922] text-[#14161a]'
                            : 'bg-[#3d424d] hover:bg-[#f0a922] border-[#565d6c] text-[#e2e7f0] hover:text-[#14161a]'
                        }`}
                      >
                        {isThisPlaying ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        )}
                      </button>
                    </div>

                    <div className="text-sm font-bold text-[#f4f6f9] leading-snug">
                      {item.title}
                    </div>
                    {item.artist && (
                      <div className="text-[11px] text-[#aeb6c4] mt-0.5 truncate">
                        {item.artist}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#434854] font-mono text-[10.5px]">
                    <span className="text-[#c5ccd8] truncate">{item.englishTag}</span>
                    <span className="text-[#9ca4b3] shrink-0">{item.bpm} BPM</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Main Ableton Reference Rack: Phrase Info + Keyboard + Step Practice + MIDI Clip */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-5">
          {/* Phrase Details & Preset Checkpoints */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 pb-4 border-b border-[#4b515e]">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-[#f4f6f9]">{phrase.title}</h3>
                {phrase.artist && (
                  <span className="text-xs font-medium text-[#c5ccd8]">— {phrase.artist}</span>
                )}
                <span className="px-2 py-0.5 rounded-md bg-[#2a2d34] border border-[#4c525f] font-mono text-xs text-[#f0a922]">
                  {phrase.englishTag}
                </span>
                <span className="text-xs font-mono text-[#b8c0ce]">{phrase.defaultKeyLabel}</span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#d5dbe6] leading-relaxed">
                {phrase.description}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#f0a922] mr-1">
                  <Sparkles className="w-3.5 h-3.5" /> 프리셋 체크 포인트:
                </span>
                {phrase.checkpoints.map((cp) => (
                  <span
                    key={cp}
                    className="px-2 py-0.5 rounded-md bg-[#2b2e36] border border-[#4b515e] text-[11px] text-[#e2e7f0]"
                  >
                    {cp}
                  </span>
                ))}
              </div>
            </div>

            {/* Hand & Finger Quick Cheat Sheet */}
            <div className="rounded-xl bg-[#2a2d34] border border-[#4a505c] p-3.5 space-y-2 text-xs">
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#f0a922] font-semibold">
                한눈에 보는 건반 메모
              </div>
              {phrase.handGuide.left && (
                <div className="flex items-start gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-[#f0a922]/20 text-[#f0a922] font-mono text-[10px] font-bold shrink-0">
                    {category === 'drum' ? 'KEY 1' : 'LH'}
                  </span>
                  <span className="text-[#e2e7f0] font-mono text-[11.5px] leading-snug">
                    {phrase.handGuide.left}
                  </span>
                </div>
              )}
              {phrase.handGuide.right && (
                <div className="flex items-start gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-[#4cc9f0]/20 text-[#6fd6f5] font-mono text-[10px] font-bold shrink-0">
                    {category === 'drum' ? 'KEY 2' : 'RH'}
                  </span>
                  <span className="text-[#e2e7f0] font-mono text-[11.5px] leading-snug">
                    {phrase.handGuide.right}
                  </span>
                </div>
              )}
              <p className="text-[11.5px] text-[#b8c0ce] leading-relaxed pt-1 border-t border-[#3b404b]">
                💡 {phrase.handGuide.tip}
              </p>
            </div>
          </div>

          {/* Interactive Reference Keyboard */}
          <AuditionKeyboard
            category={category}
            activeNotes={displayedActiveNotes}
            phraseNotes={phraseNotes}
            userPressedMidis={userPressedMidis}
            onKeyPress={handleKeyPress}
            minMidi={minMidi}
            maxMidi={maxMidi}
          />

          {/* Step-by-Step Slow Practice Strip */}
          <div className="rounded-xl bg-[#2d3139] border border-[#4a505c] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#f0a922]" />
                <span className="text-xs font-bold text-[#f4f6f9]">
                  단계별 천천히 짚어보기 (클릭하면 건반에 고정 표시)
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx =
                      selectedStepIdx === null
                        ? 0
                        : (selectedStepIdx - 1 + phrase.steps.length) % phrase.steps.length;
                    handleSelectPracticeStep(nextIdx);
                  }}
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-[#3c414d] hover:bg-[#494f5d] border border-[#545b6b] text-[11px] text-[#e2e7f0] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> 이전
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx =
                      selectedStepIdx === null ? 0 : (selectedStepIdx + 1) % phrase.steps.length;
                    handleSelectPracticeStep(nextIdx);
                  }}
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-[#3c414d] hover:bg-[#494f5d] border border-[#545b6b] text-[11px] text-[#e2e7f0] cursor-pointer"
                >
                  다음 <ChevronRight className="w-3.5 h-3.5" />
                </button>
                {selectedStepIdx !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedStepIdx(null)}
                    className="px-2 py-1 rounded-md bg-[#24272e] hover:bg-[#343842] border border-[#4a505c] text-[11px] text-[#aeb6c4] cursor-pointer"
                  >
                    고정 해제
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {phrase.steps.map((st, idx) => {
                const isFrozen = !isPlaying && selectedStepIdx === idx;
                const isLiveGroup =
                  isPlaying &&
                  currentStep >= st.startStep &&
                  (idx === phrase.steps.length - 1 || currentStep < phrase.steps[idx + 1].startStep);

                return (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() => handleSelectPracticeStep(idx)}
                    className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                      isFrozen || isLiveGroup
                        ? 'bg-[#3e434f] border-[#f0a922] text-[#ffffff]'
                        : 'bg-[#24272e] border-[#434854] hover:border-[#62697a] text-[#dce2ec]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{st.label}</span>
                      {(isFrozen || isLiveGroup) && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f0a922] shrink-0" />
                      )}
                    </div>
                    <div className="font-mono text-[10.5px] text-[#aeb6c4] mt-0.5 truncate">
                      {st.sublabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ableton Live MIDI Clip View */}
          <AuditionClipRoll
            phrase={phrase}
            transpose={transpose}
            currentStep={currentStep}
            isPlaying={isPlaying}
            onPreviewNote={handleKeyPress}
          />
        </section>
      </main>

      <footer className="border-t border-[#444955] py-3.5 text-center text-[11px] text-[#aeb6c4]">
        SoundCheck · 프리셋 사운드 체크 건반 가이드 · Space 키로 루프 재생/정지 · MIDI 건반 연결 시 실시간 입력 표시
      </footer>
    </div>
  );
};
