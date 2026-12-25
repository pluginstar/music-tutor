import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Guitar,
  Keyboard,
  LayoutGrid,
  Minus,
  Piano,
  Play,
  Plus,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { JamSoloVoice, scaleJamEngine } from '../audio/scaleJamEngine';
import { getNoteName, midiToNoteName, shouldPreferSharps } from '../data/chords';
import {
  BACKING_GROOVES,
  BackingGrooveId,
  getScaleById,
  getScaleDegreeMap,
  getScaleLickBaseMidi,
  ScaleId,
  ScaleLick,
  ScaleNoteRole,
  SCALES,
} from '../data/scales';
import { ScaleGuitarView } from './ScaleGuitarView';

interface ScaleJamToolProps {
  onBackHome: () => void;
}

const KEY_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

const PIANO_MIN = 48; // C3
const PIANO_MAX = 84; // C6

const ROLE_STYLES: Record<ScaleNoteRole, { fill: string; text: string; label: string }> = {
  root: { fill: '#f0a922', text: '#14161a', label: '루트(1)' },
  guide: { fill: '#4cc9f0', text: '#14161a', label: '코드톤(3·5·7)' },
  blue: { fill: '#a78bfa', text: '#14161a', label: '포인트음(b5·6·7)' },
  color: { fill: '#cbd5e1', text: '#14161a', label: '연결음(2·4)' },
};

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

export const ScaleJamTool: React.FC<ScaleJamToolProps> = ({ onBackHome }) => {
  const [keyRoot, setKeyRoot] = useState<number>(9); // A (Am Pentatonic default — super friendly!)
  const [scaleId, setScaleId] = useState<ScaleId>('minor_pentatonic');
  const [groove, setGroove] = useState<BackingGrooveId>('lofi');
  const [bpm, setBpm] = useState<number>(84);
  const [soloVoice, setSoloVoice] = useState<JamSoloVoice>('ep');
  const [viewMode, setViewMode] = useState<'split' | 'piano' | 'guitar'>('split');
  const [labelMode, setLabelMode] = useState<'interval' | 'note'>('interval');
  const [boxIndex, setBoxIndex] = useState<0 | 1 | 2 | 3 | 4 | 5>(1);
  const [qwertyEnabled, setQwertyEnabled] = useState<boolean>(false);

  // Live backing & demo visual state
  const [isBackingPlaying, setIsBackingPlaying] = useState<boolean>(false);
  const [backingStep, setBackingStep] = useState<number>(-1);
  const [backingChordLabel, setBackingChordLabel] = useState<string>('');
  const [activeDemoMidi, setActiveDemoMidi] = useState<number | null>(null);
  const [activeLickId, setActiveLickId] = useState<string | null>(null);
  const [userPressedMidis, setUserPressedMidis] = useState<Set<number>>(new Set());
  const [midiDeviceName, setMidiDeviceName] = useState<string | null>(null);
  const flashTimersRef = useRef<Map<number, number>>(new Map());

  const scale = useMemo(() => getScaleById(scaleId), [scaleId]);
  const preferSharps = shouldPreferSharps(keyRoot);
  const keyName = getNoteName(keyRoot, preferSharps);
  const degreeMap = useMemo(() => getScaleDegreeMap(keyRoot, scale), [keyRoot, scale]);
  const lickBaseMidi = useMemo(() => getScaleLickBaseMidi(keyRoot), [keyRoot]);

  // Sync backing track params live
  useEffect(() => {
    scaleJamEngine.setParams({
      keyRoot,
      family: scale.family,
      groove,
      bpm,
    });
  }, [keyRoot, scale.family, groove, bpm]);

  useEffect(() => {
    const unsub = scaleJamEngine.subscribe((st) => {
      setIsBackingPlaying(st.isPlaying);
      setBackingStep(st.currentStep);
      setBackingChordLabel(st.activeChordLabel);
    });
    return () => {
      unsub();
      scaleJamEngine.stop();
    };
  }, []);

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
    }, 260);
    flashTimersRef.current.set(midi, id);
  }, []);

  const handleSoloNote = useCallback(
    (midi: number, overrideVoice?: JamSoloVoice) => {
      void scaleJamEngine.playSoloNote(midi, overrideVoice ?? soloVoice);
      flashUserMidi(midi);
    },
    [soloVoice, flashUserMidi]
  );

  // Optional Web MIDI keyboard live jam input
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
            void scaleJamEngine.playSoloNote(note, soloVoice, 0.8);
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
  }, [soloVoice]);

  const handleToggleBacking = useCallback(() => {
    if (isBackingPlaying) {
      scaleJamEngine.stop();
    } else {
      void scaleJamEngine.startBacking();
    }
  }, [isBackingPlaying]);

  // Spacebar play/stop + optional QWERTY keyboard jamming
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleBacking();
        return;
      }
      if (qwertyEnabled && !e.repeat && e.code in QWERTY_OFFSETS) {
        e.preventDefault();
        handleSoloNote(60 + QWERTY_OFFSETS[e.code]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleBacking, qwertyEnabled, handleSoloNote]);

  const handlePlayScaleRun = () => {
    setActiveLickId(null);
    const runMidis = [
      ...scale.degrees.map((d) => lickBaseMidi + d.semitone),
      lickBaseMidi + 12,
    ];
    void scaleJamEngine.playScaleRun(runMidis, soloVoice, (m) => setActiveDemoMidi(m));
  };

  const handlePlayLick = (lick: ScaleLick) => {
    setActiveLickId(lick.id);
    void scaleJamEngine.playLick(lick.steps, lickBaseMidi, bpm, soloVoice, (m) => {
      setActiveDemoMidi(m);
      if (m === null) setActiveLickId(null);
    });
  };

  // Piano SVG Geometry
  const { whiteKeys, blackKeys, totalWidth } = useMemo(() => {
    const whiteW = 34;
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

  const whiteH = 140;
  const blackH = 85;
  const activeBeat = backingStep >= 0 ? Math.floor((backingStep % 16) / 4) : -1;

  return (
    <div className="min-h-screen flex flex-col bg-[#2d3036] text-[#f4f6f9]">
      {/* Ableton-Style Header & Jam Transport */}
      <header className="sticky top-0 z-30 border-b border-[#4b515e] bg-[#343840]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-[#444955]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  scaleJamEngine.stop();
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
                  ScaleJam
                </h1>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#f0a922]">
                  SCALE & AD-LIB LAB
                </span>
              </div>
            </div>

            {/* View Mode & Label Mode Controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center rounded-lg bg-[#2a2d34] border border-[#4a505c] p-0.5">
                {(
                  [
                    { id: 'split', label: '피아노 + 기타' },
                    { id: 'piano', label: '피아노' },
                    { id: 'guitar', label: '기타' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewMode(m.id)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      viewMode === m.id
                        ? 'bg-[#4b515e] text-[#ffffff] font-semibold'
                        : 'text-[#b8c0ce] hover:text-[#ffffff]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-lg bg-[#2a2d34] border border-[#4a505c] p-0.5">
                <button
                  type="button"
                  onClick={() => setLabelMode('interval')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    labelMode === 'interval'
                      ? 'bg-[#4b515e] text-[#f0a922] font-semibold'
                      : 'text-[#b8c0ce] hover:text-[#ffffff]'
                  }`}
                >
                  음정 (1·b3·5)
                </button>
                <button
                  type="button"
                  onClick={() => setLabelMode('note')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    labelMode === 'note'
                      ? 'bg-[#4b515e] text-[#f0a922] font-semibold'
                      : 'text-[#b8c0ce] hover:text-[#ffffff]'
                  }`}
                >
                  음이름 (A·C·E)
                </button>
              </div>
            </div>
          </div>

          {/* Second Row: Backing Track Jam Transport */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleBacking}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-mono font-bold border transition-colors cursor-pointer ${
                  isBackingPlaying
                    ? 'bg-[#464c58] hover:bg-[#525866] text-[#f4f6f9] border-[#666e7e]'
                    : 'bg-[#f0a922] hover:bg-[#f7b83c] text-[#14161a] border-transparent'
                }`}
              >
                {isBackingPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" /> 반주 정지
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> 잼 반주 재생
                  </>
                )}
              </button>

              {/* Beat LEDs + Active Backing Chord */}
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#2a2d34] border border-[#4a505c]">
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3].map((b) => (
                    <span
                      key={b}
                      className={`w-2 h-2 rounded-full transition-all ${
                        activeBeat === b ? 'bg-[#f0a922] scale-110' : 'bg-[#454b58]'
                      }`}
                    />
                  ))}
                </div>
                {isBackingPlaying && backingChordLabel && (
                  <span className="font-mono text-[11px] font-bold text-[#f0a922] pl-1 border-l border-[#464b56]">
                    {keyName} · {backingChordLabel}
                  </span>
                )}
              </div>

              {/* Groove Selector */}
              <div className="flex items-center rounded-lg bg-[#2a2d34] border border-[#4a505c] p-0.5">
                {BACKING_GROOVES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGroove(g.id);
                      setBpm(g.defaultBpm);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] cursor-pointer transition-colors ${
                      groove === g.id
                        ? 'bg-[#4b515e] text-[#f0a922] font-semibold'
                        : 'text-[#b8c0ce] hover:text-[#ffffff]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              {/* BPM Stepper */}
              <div className="flex items-center gap-1.5 bg-[#2a2d34] border border-[#4a505c] rounded-lg px-2 py-1">
                <span className="text-[10px] font-mono uppercase text-[#9ca4b3]">BPM</span>
                <button
                  type="button"
                  onClick={() => setBpm((p) => Math.max(60, p - 4))}
                  className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono font-bold text-[#f4f6f9] w-7 text-center">{bpm}</span>
                <button
                  type="button"
                  onClick={() => setBpm((p) => Math.min(136, p + 4))}
                  className="p-0.5 rounded hover:bg-[#3f4450] text-[#d5dbe6] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right: Solo Voice + PC Keyboard + MIDI Status */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-lg bg-[#2a2d34] border border-[#4a505c] p-0.5">
                {(
                  [
                    { id: 'ep', label: 'EP' },
                    { id: 'piano', label: 'Piano' },
                    { id: 'guitar', label: 'Guitar' },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSoloVoice(v.id)}
                    className={`px-2 py-1 rounded-md text-[11px] cursor-pointer transition-colors ${
                      soloVoice === v.id
                        ? 'bg-[#4b515e] text-[#ffffff] font-semibold'
                        : 'text-[#b8c0ce] hover:text-[#ffffff]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setQwertyEnabled((p) => !p)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors ${
                  qwertyEnabled
                    ? 'bg-[#3be374]/18 border-[#3be374]/70 text-[#3be374]'
                    : 'bg-[#2a2d34] border-[#4a505c] text-[#b8c0ce] hover:text-[#f4f6f9]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                PC 건반 {qwertyEnabled ? 'ON' : 'OFF'}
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
        {/* 1. Key & Scale Rack */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#f4f6f9]">
                  {keyName} {scale.name}
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-[#2a2d34] border border-[#4c525f] text-xs text-[#f0a922] font-semibold">
                  {scale.koreanName}
                </span>
                <span className="font-mono text-xs text-[#c5ccd8]">{scale.formula}</span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#cfd5df] mt-1">{scale.mood}</p>
            </div>

            <button
              type="button"
              onClick={handlePlayScaleRun}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f0a922]/18 hover:bg-[#f0a922]/28 border border-[#f0a922]/70 text-xs font-semibold text-[#f0a922] cursor-pointer transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" /> 스케일 오르내리기
            </button>
          </div>

          {/* 12 Keys Row */}
          <div className="space-y-1.5">
            <div className="text-[10.5px] font-mono uppercase tracking-wider text-[#aeb6c4]">
              Key (루트 음 선택)
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {KEY_ORDER.map((pc) => {
                const isSelected = keyRoot === pc;
                const label = getNoteName(pc, shouldPreferSharps(pc));
                return (
                  <button
                    key={pc}
                    type="button"
                    onClick={() => setKeyRoot(pc)}
                    className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#f0a922] border-[#f0a922] text-[#14161a]'
                        : 'bg-[#2a2d34] border-[#4a505c] text-[#dce2ec] hover:border-[#6a7284]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 Scales Grid */}
          <div className="space-y-1.5">
            <div className="text-[10.5px] font-mono uppercase tracking-wider text-[#aeb6c4]">
              Scale & Mode (애드립 스케일)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SCALES.map((s) => {
                const isSelected = s.id === scale.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setScaleId(s.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#2a2d34] border-[#f0a922]'
                        : 'bg-[#31353d] border-[#4a505c] hover:border-[#697080]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#f4f6f9] truncate">
                        {s.koreanName}
                      </span>
                      <span className="font-mono text-[10px] text-[#f0a922]">
                        {s.degrees.length}음
                      </span>
                    </div>
                    <div className="font-mono text-[10.5px] text-[#aeb6c4] mt-0.5 truncate">
                      {s.formula}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ad-Lib Tip + Role Legend */}
          <div className="rounded-xl bg-[#2a2d34] border border-[#4a505c] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-[#dce2ec] leading-relaxed">
              <strong className="text-[#f0a922]">💡 애드립 팁:</strong> {scale.adlibTip}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#cfd5df] shrink-0">
              {(['root', 'guide', 'blue', 'color'] as ScaleNoteRole[]).map((role) => (
                <span key={role} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: ROLE_STYLES[role].fill }}
                  />
                  {ROLE_STYLES[role].label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Piano & Guitar Scale Visualizer */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-6">
          {/* Piano Scale Keyboard */}
          {(viewMode === 'split' || viewMode === 'piano') && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#f0a922]">
                  <Piano className="w-4 h-4" /> Piano Scale Map ({keyName} {scale.name})
                </div>
                <span className="text-[11px] text-[#aeb6c4]">
                  건반을 클릭해 스케일 음을 자유롭게 즉흥 연주해 보세요
                </span>
              </div>

              <div className="w-full overflow-x-auto pb-1">
                <div className="min-w-[660px] rounded-xl border border-[#4e5461] bg-[#1e2026] p-2.5 shadow-inner">
                  <svg
                    viewBox={`0 0 ${totalWidth} ${whiteH}`}
                    className="w-full h-auto select-none"
                    role="img"
                    aria-label="피아노 스케일 건반"
                  >
                    {/* White Keys */}
                    {whiteKeys.map(({ midi, x, isC }) => {
                      const deg = degreeMap.get(midi % 12);
                      const isDemo = activeDemoMidi === midi;
                      const isUser = userPressedMidis.has(midi);
                      const roleStyle = deg ? ROLE_STYLES[deg.role] : null;
                      const fill = isUser
                        ? '#3be374'
                        : isDemo
                          ? '#ffffff'
                          : roleStyle
                            ? roleStyle.fill
                            : '#eceff4';

                      return (
                        <g
                          key={midi}
                          className="cursor-pointer group"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSoloNote(midi);
                          }}
                        >
                          <rect
                            x={x + 1}
                            y={1}
                            width={32}
                            height={whiteH - 2}
                            rx={4}
                            fill={fill}
                            stroke={isDemo ? '#f0a922' : '#24272e'}
                            strokeWidth={isDemo ? 2.6 : 1.2}
                            opacity={deg || isUser || isDemo ? 1 : 0.72}
                            className="transition-colors duration-75 group-hover:brightness-95"
                          />
                          {!deg && !isUser && (
                            <rect
                              x={x + 2}
                              y={whiteH - 11}
                              width={30}
                              height={9}
                              rx={3}
                              fill="#d2d7e0"
                            />
                          )}
                          {isC && !deg && (
                            <text
                              x={x + 17}
                              y={whiteH - 16}
                              textAnchor="middle"
                              fontSize={9}
                              fontFamily="JetBrains Mono, monospace"
                              fill="#737b8c"
                            >
                              {midiToNoteName(midi, preferSharps)}
                            </text>
                          )}
                          {deg && (
                            <>
                              <text
                                x={x + 17}
                                y={whiteH - 28}
                                textAnchor="middle"
                                fontSize={10.5}
                                fontWeight={800}
                                fontFamily="JetBrains Mono, monospace"
                                fill="#14161a"
                              >
                                {labelMode === 'interval'
                                  ? deg.label
                                  : getNoteName(midi % 12, preferSharps)}
                              </text>
                              <text
                                x={x + 17}
                                y={whiteH - 12}
                                textAnchor="middle"
                                fontSize={8.5}
                                fontWeight={600}
                                fontFamily="JetBrains Mono, monospace"
                                fill="#14161a"
                                opacity={0.82}
                              >
                                {labelMode === 'interval'
                                  ? getNoteName(midi % 12, preferSharps)
                                  : deg.label}
                              </text>
                            </>
                          )}
                        </g>
                      );
                    })}

                    {/* Black Keys */}
                    {blackKeys.map(({ midi, x }) => {
                      const deg = degreeMap.get(midi % 12);
                      const isDemo = activeDemoMidi === midi;
                      const isUser = userPressedMidis.has(midi);
                      const roleStyle = deg ? ROLE_STYLES[deg.role] : null;
                      const fill = isUser
                        ? '#3be374'
                        : isDemo
                          ? '#ffffff'
                          : roleStyle
                            ? roleStyle.fill
                            : '#2b2e36';

                      return (
                        <g
                          key={midi}
                          className="cursor-pointer group"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSoloNote(midi);
                          }}
                        >
                          <rect
                            x={x}
                            y={1}
                            width={22}
                            height={blackH}
                            rx={3.5}
                            fill={fill}
                            stroke={isDemo ? '#f0a922' : '#14161a'}
                            strokeWidth={isDemo ? 2.4 : 1.3}
                            className="transition-colors duration-75 group-hover:brightness-110"
                          />
                          {!deg && !isUser && (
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
                          {deg && (
                            <text
                              x={x + 11}
                              y={blackH - 10}
                              textAnchor="middle"
                              fontSize={8.5}
                              fontWeight={800}
                              fontFamily="JetBrains Mono, monospace"
                              fill="#14161a"
                            >
                              {labelMode === 'interval'
                                ? deg.label
                                : getNoteName(midi % 12, preferSharps)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Guitar Scale Fretboard */}
          {(viewMode === 'split' || viewMode === 'guitar') && (
            <div className={viewMode === 'split' ? 'pt-5 border-t border-[#4b515e] space-y-2.5' : 'space-y-2.5'}>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#f0a922]">
                <Guitar className="w-4 h-4" /> Guitar Fretboard Scale ({keyName} {scale.name})
              </div>
              <ScaleGuitarView
                keyRoot={keyRoot}
                scale={scale}
                boxIndex={boxIndex}
                onBoxIndexChange={setBoxIndex}
                labelMode={labelMode}
                activeDemoMidi={activeDemoMidi}
                userPressedMidis={userPressedMidis}
                onNoteClick={(midi) => handleSoloNote(midi, 'guitar')}
              />
            </div>
          )}
        </section>

        {/* 3. Ad-Lib Lick Call & Response Cards */}
        <section className="rounded-2xl border border-[#4e5461] bg-[#3a3e47] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#f0a922]" />
              <h3 className="text-base font-bold text-[#f4f6f9]">
                따라 치는 실전 애드립 릭 ({keyName} {scale.koreanName})
              </h3>
            </div>
            <span className="text-xs text-[#c5ccd8]">
              잼 반주를 켠 상태에서 릭 데모를 듣고 건반/지판에서 바로 따라 쳐보세요!
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {scale.licks.map((lick) => {
              const isRunning = activeLickId === lick.id;
              return (
                <div
                  key={lick.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    isRunning
                      ? 'bg-[#2a2d34] border-[#f0a922]'
                      : 'bg-[#31353d] border-[#4b515e]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#434854] text-[10px] font-semibold text-[#f0a922]">
                        {lick.vibe}
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePlayLick(lick)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f0a922] hover:bg-[#f7b83c] text-[#14161a] text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" /> 릭 들어보기
                      </button>
                    </div>
                    <div className="text-sm font-bold text-[#f4f6f9]">{lick.title}</div>
                    <p className="text-xs text-[#c5ccd8] leading-relaxed">{lick.tip}</p>
                  </div>

                  {/* Sequence Note Chips */}
                  <div className="flex flex-wrap items-center gap-1 pt-2.5 border-t border-[#434854]">
                    {lick.steps.map((st, idx) => {
                      const midi = lickBaseMidi + st.semitoneOffset;
                      const deg = degreeMap.get(((midi % 12) + 12) % 12);
                      const isHit = activeDemoMidi === midi && isRunning;
                      return (
                        <button
                          key={`${st.step}-${idx}`}
                          type="button"
                          onClick={() => handleSoloNote(midi)}
                          className={`px-1.5 py-0.5 rounded font-mono text-[10px] border cursor-pointer transition-colors ${
                            isHit
                              ? 'bg-[#f0a922] border-[#f0a922] text-[#14161a] font-bold'
                              : 'bg-[#24272e] border-[#464c58] text-[#dce2ec] hover:border-[#f0a922]'
                          }`}
                        >
                          {labelMode === 'interval' && deg
                            ? deg.label
                            : midiToNoteName(midi, preferSharps)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#444955] py-3.5 text-center text-[11px] text-[#aeb6c4]">
        ScaleJam · 피아노 & 기타 스케일 · 애드립 연습 스튜디오 · Space 키로 잼 반주 재생/정지
      </footer>
    </div>
  );
};
