import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Drum,
  Guitar,
  LayoutGrid,
  Minus,
  Piano,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { chordDrillEngine } from '../audio/chordDrillEngine';
import { midiToNoteName } from '../data/chords';
import {
  ALL_KEY_PROGRESSIONS,
  AllKeyProgressionId,
  AutoAdvancePattern,
  buildAllKeyProgression,
  CIRCLE_OF_FOURTHS_KEYS,
  getNextKeyRoot,
  ChordDrillVoicingStyle,
  VOICING_STYLE_META,
} from '../data/chordDrill';
import { GuitarFretboard } from './GuitarFretboard';

interface ChordDrillToolProps {
  onBackHome: () => void;
}

const STORAGE_KEY = 'music-tutor:all-key-progs-v2';
const LEGACY_STORAGE_KEY = 'music-tutor:251-practiced-v1';
const BLACK_PCS = new Set([1, 3, 6, 8, 10]);
const PIANO_MIN = 40; // E2
const PIANO_MAX = 81; // A5

const AUTO_ADVANCE_OPTIONS: Array<{ id: AutoAdvancePattern; label: string }> = [
  { id: 'off', label: '현재 키 반복' },
  { id: 'fourths', label: '자동 전조: 4도권' },
  { id: 'chromatic_down', label: '반음 하행' },
  { id: 'whole_down', label: '온음 하행' },
  { id: 'random', label: '랜덤 키' },
];

function loadPracticedKeys(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? new Set(parsed.filter((x) => typeof x === 'string'))
        : new Set();
    }
    // Migrate v1 major/minor keys seamlessly
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        const migrated = parsed
          .filter((x): x is string => typeof x === 'string')
          .map((k) =>
            k.startsWith('major:')
              ? k.replace('major:', 'major_251:')
              : k.startsWith('minor:')
                ? k.replace('minor:', 'minor_251:')
                : k
          );
        return new Set(migrated);
      }
    }
    return new Set();
  } catch {
    return new Set();
  }
}

export const ChordDrillTool: React.FC<ChordDrillToolProps> = ({ onBackHome }) => {
  const [progressionId, setProgressionId] = useState<AllKeyProgressionId>('major_251');
  const [keyRoot, setKeyRoot] = useState<number>(0); // C
  const [voicingStyle, setVoicingStyle] = useState<ChordDrillVoicingStyle>('smoothA');
  const [selectedChordIdx, setSelectedChordIdx] = useState<number>(0);
  const [instrumentView, setInstrumentView] = useState<'piano' | 'guitar'>('piano');

  // Transport & Shed options
  const [bpm, setBpm] = useState<number>(86);
  const [autoAdvance, setAutoAdvance] = useState<AutoAdvancePattern>('fourths');
  const [shedMode, setShedMode] = useState<boolean>(false);
  const [drumsEnabled, setDrumsEnabled] = useState<boolean>(true);

  // Live playback visual state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [barIndex, setBarIndex] = useState<number>(-1);
  const [beatInBar, setBeatInBar] = useState<number>(-1);
  const [liveChordIdx, setLiveChordIdx] = useState<number>(-1);

  // Practiced checklist per progression × 12 keys
  const [practicedKeys, setPracticedKeys] = useState<Set<string>>(loadPracticedKeys);

  // Live MIDI & click highlight
  const [userPressedMidis, setUserPressedMidis] = useState<Set<number>>(new Set());
  const [midiDeviceName, setMidiDeviceName] = useState<string | null>(null);
  const flashTimersRef = useRef<Map<number, number>>(new Map());

  const activeMeta = useMemo(
    () => ALL_KEY_PROGRESSIONS.find((p) => p.id === progressionId) ?? ALL_KEY_PROGRESSIONS[0],
    [progressionId]
  );

  const progression = useMemo(
    () => buildAllKeyProgression(progressionId, keyRoot, voicingStyle),
    [progressionId, keyRoot, voicingStyle]
  );

  // Keep selectedChordIdx safe when switching between 3-, 4-, and 6-chord progressions
  useEffect(() => {
    setSelectedChordIdx((prev) => (prev >= progression.chords.length ? 0 : prev));
  }, [progression.chords.length]);

  const upcomingKeyRoot = useMemo(() => {
    if (autoAdvance === 'off' || autoAdvance === 'random') return null;
    return getNextKeyRoot(keyRoot, autoAdvance);
  }, [keyRoot, autoAdvance]);

  const upcomingKeyLabel = useMemo(() => {
    if (upcomingKeyRoot === null) return autoAdvance === 'random' ? '랜덤 키' : null;
    const found = CIRCLE_OF_FOURTHS_KEYS.find((k) => k.pitchClass === upcomingKeyRoot);
    if (!found) return null;
    return activeMeta.isMinorKey ? `${found.minorLabel} Minor` : `${found.majorLabel} Major`;
  }, [upcomingKeyRoot, autoAdvance, activeMeta.isMinorKey]);

  const keyRootRef = useRef(keyRoot);
  const autoAdvanceRef = useRef(autoAdvance);
  const progIdRef = useRef(progressionId);
  const voicingRef = useRef(voicingStyle);

  useEffect(() => {
    keyRootRef.current = keyRoot;
    autoAdvanceRef.current = autoAdvance;
    progIdRef.current = progressionId;
    voicingRef.current = voicingStyle;
  }, [keyRoot, autoAdvance, progressionId, voicingStyle]);

  useEffect(() => {
    chordDrillEngine.setProgression(progression);
  }, [progression]);

  const handleCycleEnd = useCallback(() => {
    const pattern = autoAdvanceRef.current;
    if (pattern === 'off') return;
    const nextRoot = getNextKeyRoot(keyRootRef.current, pattern);
    const nextProg = buildAllKeyProgression(progIdRef.current, nextRoot, voicingRef.current);
    chordDrillEngine.setProgression(nextProg);
    keyRootRef.current = nextRoot;
    setKeyRoot(nextRoot);
  }, []);

  useEffect(() => {
    chordDrillEngine.setOptions({
      bpm,
      playChords: !shedMode,
      playDrums: drumsEnabled,
      onCycleEnd: handleCycleEnd,
    });
  }, [bpm, shedMode, drumsEnabled, handleCycleEnd]);

  useEffect(() => {
    const unsub = chordDrillEngine.subscribe((st) => {
      setIsPlaying(st.isPlaying);
      setBarIndex(st.barIndex);
      setBeatInBar(st.beatInBar);
      setLiveChordIdx(st.chordIndex);
    });
    return () => {
      unsub();
      chordDrillEngine.stop();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(practicedKeys)));
    } catch {
      // ignore storage errors
    }
  }, [practicedKeys]);

  const currentPracticeId = `${progressionId}:${keyRoot}`;
  const isCurrentPracticed = practicedKeys.has(currentPracticeId);

  const togglePracticed = () => {
    setPracticedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(currentPracticeId)) next.delete(currentPracticeId);
      else next.add(currentPracticeId);
      return next;
    });
  };

  const activeProgDoneCount = useMemo(
    () => Array.from(practicedKeys).filter((k) => k.startsWith(`${progressionId}:`)).length,
    [practicedKeys, progressionId]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      chordDrillEngine.stop();
    } else {
      void chordDrillEngine.start(progression);
    }
  }, [isPlaying, progression]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay]);

  const flashUserMidi = useCallback((midi: number) => {
    setUserPressedMidis((prev) => new Set(prev).add(midi));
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
    }, 300);
    flashTimersRef.current.set(midi, id);
  }, []);

  // Optional Web MIDI keyboard live matching
  useEffect(() => {
    if (typeof navigator.requestMIDIAccess !== 'function') return;
    let cancelled = false;
    let accessRef: MIDIAccess | null = null;

    const bind = (access: MIDIAccess) => {
      let first: string | null = null;
      access.inputs.forEach((input) => {
        if (!first && input.name) first = input.name;
        input.onmidimessage = (e) => {
          const data = e.data;
          if (!data || data.length < 3) return;
          const [status, note, vel] = data;
          const cmd = status & 0xf0;
          if (cmd === 0x90 && vel > 0) {
            setUserPressedMidis((prev) => new Set(prev).add(note));
            void chordDrillEngine.playSingleNote(note);
          } else if (cmd === 0x80 || (cmd === 0x90 && vel === 0)) {
            setUserPressedMidis((prev) => {
              if (!prev.has(note)) return prev;
              const next = new Set(prev);
              next.delete(note);
              return next;
            });
          }
        };
      });
      if (!cancelled) setMidiDeviceName(first);
    };

    navigator
      .requestMIDIAccess()
      .then((acc) => {
        if (cancelled) return;
        accessRef = acc;
        bind(acc);
        acc.onstatechange = () => bind(acc);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (accessRef) {
        accessRef.onstatechange = null;
        accessRef.inputs.forEach((inp) => {
          inp.onmidimessage = null;
        });
      }
    };
  }, []);

  const safeSelectedIdx = Math.min(selectedChordIdx, progression.chords.length - 1);
  const displayedChordIdx =
    isPlaying && liveChordIdx >= 0 && liveChordIdx < progression.chords.length
      ? liveChordIdx
      : safeSelectedIdx;
  const activeChord = progression.chords[displayedChordIdx];

  const isMidiChordMatched = useMemo(() => {
    if (userPressedMidis.size < 3) return false;
    const pressedPcs = new Set(Array.from(userPressedMidis).map((m) => m % 12));
    const rhPcs = activeChord.notes.filter((n) => n.hand === 'rh').map((n) => n.midi % 12);
    return rhPcs.every((pc) => pressedPcs.has(pc));
  }, [userPressedMidis, activeChord]);

  const activeNoteByMidi = useMemo(() => {
    const map = new Map<number, (typeof activeChord.notes)[number]>();
    activeChord.notes.forEach((n) => map.set(n.midi, n));
    return map;
  }, [activeChord]);

  const commonWithNextSet = useMemo(() => {
    const nextLink = progression.links[displayedChordIdx];
    return nextLink ? new Set(nextLink.commonMidis) : new Set<number>();
  }, [displayedChordIdx, progression.links]);

  const { whiteKeys, blackKeys, totalWidth } = useMemo(() => {
    const whiteW = 35;
    const blackW = 22;
    const whites: Array<{ midi: number; x: number; isC: boolean }> = [];
    const blacks: Array<{ midi: number; x: number }> = [];
    let wIdx = 0;
    for (let midi = PIANO_MIN; midi <= PIANO_MAX; midi++) {
      const pc = midi % 12;
      if (!BLACK_PCS.has(pc)) {
        whites.push({ midi, x: wIdx * whiteW, isC: pc === 0 });
        wIdx++;
      } else {
        blacks.push({ midi, x: wIdx * whiteW - blackW / 2 });
      }
    }
    return { whiteKeys: whites, blackKeys: blacks, totalWidth: wIdx * whiteW };
  }, []);

  const whiteH = 148;
  const blackH = 90;

  const stepCircleKey = (delta: 1 | -1) => {
    const curIdx = CIRCLE_OF_FOURTHS_KEYS.findIndex((k) => k.pitchClass === keyRoot);
    const nextIdx = (curIdx + delta + 12) % 12;
    setKeyRoot(CIRCLE_OF_FOURTHS_KEYS[nextIdx].pitchClass);
  };

  const chordGridClass =
    progression.chords.length === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="min-h-screen flex flex-col bg-[#2d3036] text-[#f4f6f9]">
      {/* Ableton-Style Header & Shed Transport */}
      <header className="sticky top-0 z-30 border-b border-[#4b515e] bg-[#343840]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-[#444955]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  chordDrillEngine.stop();
                  onBackHome();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#424752] hover:bg-[#4e5461] border border-[#565c6b] text-xs font-medium text-[#e2e7f0] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#f0a922]" />
                <LayoutGrid className="w-3.5 h-3.5 text-[#cfd5df] hidden sm:inline" />
                <span>도구 선택</span>
              </button>
              <div className="flex items-baseline gap-2">
                <h1 className="font-[var(--font-display)] text-[20px] font-bold tracking-[-0.02em] text-[#f4f6f9] leading-none">
                  ChordDrill
                </h1>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#f0a922]">
                  ALL 12 KEYS · 6 PROGRESSIONS
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2a2d34] border border-[#4a505c] font-mono text-[11px] text-[#cfd5df]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3be374]" />
                {activeMeta.shortLabel} 완료: <strong className="text-[#3be374]">{activeProgDoneCount}/12</strong>
              </span>
              <span className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-lg bg-[#2a2d34] border border-[#4a505c] font-mono text-[11px] text-[#aeb6c4]">
                전체 누적 {practicedKeys.size}/72
              </span>
            </div>
          </div>

          {/* Second Row: Transport & Shed Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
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
                    <Play className="w-3.5 h-3.5 fill-current" /> 루프 재생
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#2a2d34] border border-[#4a505c]">
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3].map((b) => (
                    <span
                      key={b}
                      className={`w-2 h-2 rounded-full transition-all ${
                        isPlaying && beatInBar === b ? 'bg-[#f0a922] scale-110' : 'bg-[#454b58]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10.5px] text-[#aeb6c4] pl-1 border-l border-[#464b56]">
                  {isPlaying && barIndex >= 0 ? `Bar ${barIndex + 1}/4` : '4 Bars'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-[#2a2d34] border border-[#4a505c] rounded-lg px-2 py-1">
                <span className="text-[10px] font-mono uppercase text-[#9ca4b3]">BPM</span>
                <button
                  type="button"
                  onClick={() => setBpm((p) => Math.max(56, p - 4))}
                  className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono font-bold text-[#f4f6f9] w-7 text-center">{bpm}</span>
                <button
                  type="button"
                  onClick={() => setBpm((p) => Math.min(150, p + 4))}
                  className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <select
                aria-label="자동 전조 모드"
                value={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.value as AutoAdvancePattern)}
                className="bg-[#2a2d34] border border-[#4a505c] rounded-lg px-2.5 py-1.5 text-xs text-[#f0a922] font-semibold outline-none cursor-pointer"
              >
                {AUTO_ADVANCE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShedMode((p) => !p)}
                title="코드 소리를 끄고 베이스+드럼 반주에 맞춰 직접 코드를 연주하는 실전 연습 모드"
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                  shedMode
                    ? 'bg-[#4cc9f0]/20 border-[#4cc9f0] text-[#7ddbf7]'
                    : 'bg-[#2a2d34] border-[#4a505c] text-[#c5ccd8] hover:text-[#ffffff]'
                }`}
              >
                {shedMode ? '반주만 (직접 연주 모드)' : 'EP 코드 가이드 ON'}
              </button>

              <button
                type="button"
                onClick={() => setDrumsEnabled((p) => !p)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                  drumsEnabled
                    ? 'bg-[#f0a922]/18 border-[#f0a922]/70 text-[#f0a922]'
                    : 'bg-[#2a2d34] border-[#4a505c] text-[#838a97] line-through'
                }`}
              >
                <Drum className="w-3.5 h-3.5" /> DRUMS
              </button>

              {midiDeviceName && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#3be374]/15 border border-[#3be374]/60 text-[11px] font-mono text-[#3be374]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3be374]" />
                  MIDI 연결됨
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* 1. 6 Essential All-Key Progression Selector */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#f0a922] font-semibold">
                Essential Progressions · 6 Core Formulas
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#f4f6f9]">
                전 키 연습할 핵심 코드진행 선택
              </h2>
            </div>
            <span className="text-xs text-[#c5ccd8]">{activeMeta.description}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {ALL_KEY_PROGRESSIONS.map((item) => {
              const isSelected = item.id === progressionId;
              const doneCount = Array.from(practicedKeys).filter((k) =>
                k.startsWith(`${item.id}:`)
              ).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setProgressionId(item.id);
                    setSelectedChordIdx(0);
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    isSelected
                      ? item.isMinorKey
                        ? 'bg-[#282b33] border-[#4cc9f0]'
                        : 'bg-[#282b33] border-[#f0a922]'
                      : 'bg-[#31353d] border-[#4a505c] hover:border-[#6a7284]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        className={`text-[9.5px] font-semibold ${
                          item.isMinorKey ? 'text-[#4cc9f0]' : 'text-[#f0a922]'
                        }`}
                      >
                        {item.genreTag}
                      </span>
                      <span className="font-mono text-[9.5px] text-[#9ca4b3]">{doneCount}/12</span>
                    </div>
                    <div className="text-xs font-bold text-[#f4f6f9] leading-snug">
                      {item.label}
                    </div>
                  </div>
                  <div className="font-mono text-[10px] text-[#aeb6c4] truncate">
                    {item.romanSummary}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. 12-Key Circle of Fourths Matrix & Practice Checklist */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#f0a922] font-semibold">
                Circle of Fourths · 12-Key Shed Matrix
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#f4f6f9]">
                현재 연습 키:{' '}
                <span className={activeMeta.isMinorKey ? 'text-[#4cc9f0]' : 'text-[#f0a922]'}>
                  {progression.keyLabel}
                </span>
                <span className="ml-2 text-xs font-normal text-[#c5ccd8]">
                  ({activeMeta.label})
                </span>
                {isPlaying && barIndex === 3 && upcomingKeyLabel && (
                  <span className="ml-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f0a922] text-[#14161a] font-mono text-xs font-bold animate-pulse">
                    NEXT → {upcomingKeyLabel}
                  </span>
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => stepCircleKey(-1)}
                className="px-2.5 py-1.5 rounded-lg bg-[#2a2d34] hover:bg-[#353942] border border-[#4a505c] text-[#dce2ec] cursor-pointer"
              >
                ← 이전 키
              </button>
              <button
                type="button"
                onClick={() => stepCircleKey(1)}
                className="px-2.5 py-1.5 rounded-lg bg-[#2a2d34] hover:bg-[#353942] border border-[#4a505c] text-[#dce2ec] cursor-pointer"
              >
                다음 키 →
              </button>
              <button
                type="button"
                onClick={() => setKeyRoot(getNextKeyRoot(keyRoot, 'random'))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2a2d34] hover:bg-[#353942] border border-[#4a505c] text-[#dce2ec] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#f0a922]" /> 랜덤
              </button>
              <button
                type="button"
                onClick={togglePracticed}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold border cursor-pointer transition-colors ${
                  isCurrentPracticed
                    ? 'bg-[#3be374]/20 border-[#3be374] text-[#3be374]'
                    : 'bg-[#2a2d34] hover:bg-[#353942] border-[#505664] text-[#e2e7f0]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {isCurrentPracticed ? '연습 완료됨' : '이 키 완료 체크'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
            {CIRCLE_OF_FOURTHS_KEYS.map((k) => {
              const isSelected = k.pitchClass === keyRoot;
              const isDone = practicedKeys.has(`${progressionId}:${k.pitchClass}`);
              const label = activeMeta.isMinorKey ? k.minorLabel : k.majorLabel;
              return (
                <button
                  key={k.pitchClass}
                  type="button"
                  onClick={() => setKeyRoot(k.pitchClass)}
                  className={`relative rounded-xl border py-2 px-1 text-center transition-all cursor-pointer ${
                    isSelected
                      ? activeMeta.isMinorKey
                        ? 'bg-[#4cc9f0] border-[#4cc9f0] text-[#14161a]'
                        : 'bg-[#f0a922] border-[#f0a922] text-[#14161a]'
                      : 'bg-[#2a2d34] border-[#4a505c] hover:border-[#697080] text-[#e2e7f0]'
                  }`}
                >
                  {isDone && (
                    <span
                      className={`absolute top-1 right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#14161a] text-[#3be374]'
                          : 'bg-[#3be374]/20 text-[#3be374]'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <div className="font-mono text-sm font-bold leading-tight">{label}</div>
                  <div
                    className={`font-mono text-[9.5px] mt-0.5 ${
                      isSelected ? 'text-[#14161a]/75 font-semibold' : 'text-[#9ca4b3]'
                    }`}
                  >
                    {k.sharpsOrFlats === '0' ? '원키' : k.sharpsOrFlats}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Progression Chord Cards + Voice-Leading Links + Piano/Guitar Keyboard */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono uppercase text-[#aeb6c4] mr-1">
                보이싱 스타일:
              </span>
              {VOICING_STYLE_META.map((vs) => (
                <button
                  key={vs.id}
                  type="button"
                  title={vs.shortDesc}
                  onClick={() => setVoicingStyle(vs.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    voicingStyle === vs.id
                      ? 'bg-[#f0a922]/20 border-[#f0a922] text-[#f0a922] font-semibold'
                      : 'bg-[#2a2d34] border-[#4a505c] text-[#c5ccd8] hover:text-[#ffffff]'
                  }`}
                >
                  {vs.label}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-lg bg-[#2a2d34] border border-[#4a505c] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setInstrumentView('piano')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  instrumentView === 'piano'
                    ? 'bg-[#4b515e] text-[#ffffff] font-semibold'
                    : 'text-[#b8c0ce] hover:text-[#ffffff]'
                }`}
              >
                <Piano className="w-3.5 h-3.5" /> 피아노 건반
              </button>
              <button
                type="button"
                onClick={() => setInstrumentView('guitar')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  instrumentView === 'guitar'
                    ? 'bg-[#4b515e] text-[#ffffff] font-semibold'
                    : 'text-[#b8c0ce] hover:text-[#ffffff]'
                }`}
              >
                <Guitar className="w-3.5 h-3.5" /> 기타 타브
              </button>
            </div>
          </div>

          {/* Dynamic 3 / 4 / 6 Chord Cards */}
          <div className={`grid ${chordGridClass} gap-3`}>
            {progression.chords.map((ch) => {
              const isSelected = displayedChordIdx === ch.index;
              const lhNote = ch.notes.find((n) => n.hand === 'lh');
              const rhNotes = ch.notes.filter((n) => n.hand === 'rh');

              return (
                <div
                  key={`${ch.index}-${ch.chordSymbol}`}
                  onClick={() => {
                    setSelectedChordIdx(ch.index);
                    void chordDrillEngine.previewChord(ch, false);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setSelectedChordIdx(ch.index);
                      void chordDrillEngine.previewChord(ch, false);
                    }
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#282b33] border-[#f0a922] shadow-sm'
                      : 'bg-[#31353d] border-[#4b515e] hover:border-[#6a7284]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-[#434854] font-mono text-[11px] font-bold text-[#f0a922]">
                          {ch.roman}
                        </span>
                        <span className="font-mono text-[10px] text-[#aeb6c4]">
                          {ch.beats}박
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedChordIdx(ch.index);
                          void chordDrillEngine.previewChord(ch, true);
                        }}
                        title="아르페지오로 펼쳐 듣기"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#3c414d] hover:bg-[#494f5d] border border-[#545b6b] text-[10px] text-[#e2e7f0] cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3 text-[#f0a922]" /> 펼침
                      </button>
                    </div>

                    <div className="font-mono text-xl sm:text-2xl font-bold text-[#f4f6f9]">
                      {ch.chordSymbol}
                    </div>
                    <p className="text-[11px] text-[#c5ccd8] leading-relaxed">{ch.roleTip}</p>
                  </div>

                  <div className="pt-2 border-t border-[#434854] flex flex-wrap items-center gap-1 font-mono text-[10.5px]">
                    {lhNote && (
                      <span className="px-1.5 py-0.5 rounded bg-[#f0a922]/20 border border-[#f0a922]/50 text-[#f0a922] font-bold">
                        LH {lhNote.noteName}
                      </span>
                    )}
                    {rhNotes.map((n) => (
                      <span
                        key={n.midi}
                        className="px-1.5 py-0.5 rounded bg-[#4cc9f0]/15 border border-[#4cc9f0]/45 text-[#8ce0fa]"
                      >
                        {n.noteName}
                        <span className="text-[9px] opacity-75 ml-0.5">({n.interval})</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Voice-Leading Transition Strips */}
          <div
            className={`grid grid-cols-1 ${
              progression.links.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
            } gap-2.5 text-xs`}
          >
            {progression.links.map((link, idx) => (
              <div
                key={idx}
                className={`rounded-xl border px-3 py-2 flex items-start gap-2 transition-colors ${
                  displayedChordIdx === idx
                    ? 'bg-[#282b33] border-[#f0a922]/75'
                    : 'bg-[#2a2d34] border-[#4a505c]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#f0a922] shrink-0 mt-0.5" />
                <div className="space-y-0.5 min-w-0">
                  <div className="font-mono text-[10.5px] font-bold text-[#f0a922] flex items-center gap-1">
                    <span>{link.fromRoman}</span>
                    <ArrowRight className="w-3 h-3" />
                    <span>{link.toRoman}</span>
                  </div>
                  <p className="text-[11.5px] text-[#dce2ec] leading-snug">{link.summary}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Active Chord Interactive Piano or Guitar View */}
          {instrumentView === 'piano' ? (
            <div className="space-y-2.5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#cfd5df]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#f0a922]" /> 왼손 베이스 (LH)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#4cc9f0]" /> 오른손 보이싱 (RH)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full border-2 border-[#3be374]" /> 다음 코드 공통음(손 고정!)
                  </span>
                  {isMidiChordMatched && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#3be374]/20 border border-[#3be374] text-[#3be374] font-bold">
                      <Check className="w-3 h-3" /> 정확히 짚었습니다!
                    </span>
                  )}
                </div>
                <span className="font-mono text-[#aeb6c4]">
                  현재 표시: <strong className="text-[#f0a922]">{activeChord.chordSymbol}</strong> ({activeChord.roman})
                </span>
              </div>

              <div className="w-full overflow-x-auto pb-1">
                <div className="min-w-[660px] rounded-xl border border-[#4e5461] bg-[#1e2026] p-2.5 shadow-inner">
                  <svg
                    viewBox={`0 0 ${totalWidth} ${whiteH}`}
                    className="w-full h-auto select-none"
                    role="img"
                    aria-label="전 12키 코드진행 피아노 건반"
                  >
                    {whiteKeys.map(({ midi, x, isC }) => {
                      const active = activeNoteByMidi.get(midi);
                      const isUser = userPressedMidis.has(midi);
                      const isCommon = commonWithNextSet.has(midi);
                      const fill = isUser
                        ? '#3be374'
                        : active
                          ? active.hand === 'lh'
                            ? '#f0a922'
                            : '#4cc9f0'
                          : '#f1f3f6';

                      return (
                        <g
                          key={midi}
                          className="cursor-pointer group"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            void chordDrillEngine.playSingleNote(midi);
                            flashUserMidi(midi);
                          }}
                        >
                          <rect
                            x={x + 1}
                            y={1}
                            width={33}
                            height={whiteH - 2}
                            rx={4}
                            fill={fill}
                            stroke={isCommon && active ? '#3be374' : '#24272e'}
                            strokeWidth={isCommon && active ? 2.4 : 1.2}
                            className="transition-colors duration-75 group-hover:brightness-95"
                          />
                          {!active && !isUser && (
                            <rect
                              x={x + 2}
                              y={whiteH - 11}
                              width={31}
                              height={9}
                              rx={3}
                              fill="#d6dbe3"
                            />
                          )}
                          {isC && !active && (
                            <text
                              x={x + 17.5}
                              y={whiteH - 16}
                              textAnchor="middle"
                              fontSize={9}
                              fontFamily="JetBrains Mono, monospace"
                              fill="#7b8394"
                            >
                              {midiToNoteName(midi, progression.preferSharps)}
                            </text>
                          )}
                          {active && (
                            <>
                              {isCommon && (
                                <circle
                                  cx={x + 17.5}
                                  cy={whiteH - 46}
                                  r={3.5}
                                  fill="#14161a"
                                  stroke="#3be374"
                                  strokeWidth={2}
                                />
                              )}
                              <text
                                x={x + 17.5}
                                y={whiteH - 28}
                                textAnchor="middle"
                                fontSize={10.5}
                                fontWeight={800}
                                fontFamily="JetBrains Mono, monospace"
                                fill="#14161a"
                              >
                                {active.interval}
                              </text>
                              <text
                                x={x + 17.5}
                                y={whiteH - 12}
                                textAnchor="middle"
                                fontSize={8.5}
                                fontWeight={600}
                                fontFamily="JetBrains Mono, monospace"
                                fill="#14161a"
                                opacity={0.86}
                              >
                                {active.noteName}
                              </text>
                            </>
                          )}
                        </g>
                      );
                    })}

                    {blackKeys.map(({ midi, x }) => {
                      const active = activeNoteByMidi.get(midi);
                      const isUser = userPressedMidis.has(midi);
                      const isCommon = commonWithNextSet.has(midi);
                      const fill = isUser
                        ? '#3be374'
                        : active
                          ? active.hand === 'lh'
                            ? '#f0a922'
                            : '#4cc9f0'
                          : '#2b2e36';

                      return (
                        <g
                          key={midi}
                          className="cursor-pointer group"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            void chordDrillEngine.playSingleNote(midi);
                            flashUserMidi(midi);
                          }}
                        >
                          <rect
                            x={x}
                            y={1}
                            width={22}
                            height={blackH}
                            rx={3.5}
                            fill={fill}
                            stroke={isCommon && active ? '#3be374' : '#14161a'}
                            strokeWidth={isCommon && active ? 2.4 : 1.3}
                            className="transition-colors duration-75 group-hover:brightness-110"
                          />
                          {!active && !isUser && (
                            <rect
                              x={x + 3}
                              y={4}
                              width={16}
                              height={blackH - 14}
                              rx={2}
                              fill="#373b46"
                              opacity={0.8}
                            />
                          )}
                          {active && (
                            <>
                              <text
                                x={x + 11}
                                y={blackH - 20}
                                textAnchor="middle"
                                fontSize={8.5}
                                fontWeight={800}
                                fontFamily="JetBrains Mono, monospace"
                                fill="#14161a"
                              >
                                {active.interval}
                              </text>
                              <text
                                x={x + 11}
                                y={blackH - 8}
                                textAnchor="middle"
                                fontSize={7.5}
                                fontWeight={700}
                                fontFamily="JetBrains Mono, monospace"
                                fill="#14161a"
                              >
                                {active.noteName}
                              </text>
                            </>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-2">
              <GuitarFretboard
                root={activeChord.rootPc}
                quality={activeChord.guitarQuality}
                preferSharps={progression.preferSharps}
                synthVoice="guitar"
              />
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[#444955] py-3.5 text-center text-[11px] text-[#aeb6c4]">
        ChordDrill · 전 12키 6대 핵심 코드진행 보이스리딩 드릴 · Space 키로 루프 재생/정지
      </footer>
    </div>
  );
};
