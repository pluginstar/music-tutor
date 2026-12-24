import React, { useMemo, useState } from 'react';
import { audioEngine } from '../audio/audioEngine';
import { getPianoVoicing, midiToNoteName } from '../data/chords';
import { ChordQuality, IntervalRole, SynthVoiceMode, VoicedNote, VoicingStyle } from '../types/music';

interface PianoKeyboardProps {
  root: number;
  quality: ChordQuality;
  voicingStyle: VoicingStyle;
  onVoicingStyleChange?: (style: VoicingStyle) => void;
  preferSharps?: boolean;
  synthVoice?: SynthVoiceMode;
  compact?: boolean;
}

const UNIFIED_KEY_COLOR = { fill: '#e8a317', text: '#101113' };

const ROLE_COLORS: Record<IntervalRole, { fill: string; text: string; label: string }> = {
  root: { fill: '#e8a317', text: '#101113', label: '루트(R)' },
  third: { fill: '#ff6b6b', text: '#101113', label: '3음(성격)' },
  fifth: { fill: '#c4cad4', text: '#101113', label: '5음' },
  seventh: { fill: '#2ee66b', text: '#101113', label: '7음(감성)' },
  tension: { fill: '#f5e642', text: '#101113', label: '텐션(9·11·13)' },
};

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

const MIN_MIDI = 41; // F2
const MAX_MIDI = 79; // G5

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  root,
  quality,
  voicingStyle,
  onVoicingStyleChange,
  preferSharps = false,
  synthVoice = 'ep',
  compact = false,
}) => {
  const [showIntervalColors, setShowIntervalColors] = useState(false);

  const getKeyStyle = (role: IntervalRole) =>
    showIntervalColors ? ROLE_COLORS[role] : UNIFIED_KEY_COLOR;

  const voicedNotes = useMemo(
    () => getPianoVoicing(root, quality, voicingStyle, preferSharps),
    [root, quality, voicingStyle, preferSharps]
  );

  const noteByMidi = useMemo(() => {
    const map = new Map<number, VoicedNote>();
    voicedNotes.forEach((n) => map.set(n.midi, n));
    return map;
  }, [voicedNotes]);

  const { whiteKeys, blackKeys, totalWidth } = useMemo(() => {
    const whiteW = 38;
    const blackW = 24;
    const whites: Array<{ midi: number; x: number; isC: boolean }> = [];
    const blacks: Array<{ midi: number; x: number }> = [];

    let whiteIdx = 0;
    for (let midi = MIN_MIDI; midi <= MAX_MIDI; midi++) {
      const pc = midi % 12;
      if (!BLACK_PCS.has(pc)) {
        whites.push({ midi, x: whiteIdx * whiteW, isC: pc === 0 });
        whiteIdx++;
      } else {
        // Place black key neatly straddling previous white key's right edge
        const x = whiteIdx * whiteW - blackW / 2;
        blacks.push({ midi, x });
      }
    }
    return {
      whiteKeys: whites,
      blackKeys: blacks,
      totalWidth: whiteIdx * whiteW,
    };
  }, []);

  const whiteH = compact ? 132 : 152;
  const blackH = compact ? 82 : 94;

  const voicingLabels: Array<{ id: VoicingStyle; label: string; desc: string }> = [
    { id: 'basic', label: 'Basic (기본)', desc: '루트부터 차례대로 쌓아 구조 이해' },
    { id: 'neosoul', label: 'Neo-Soul (스프레드)', desc: 'Rhodes 특유의 몽글한 오픈 클러스터' },
    { id: 'rootless', label: 'Rootless (세션)', desc: '루트를 비운 재즈·R&B 반주 보이싱' },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Voicing Style Bar & Role Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onVoicingStyleChange ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {voicingLabels.map((v) => (
              <button
                key={v.id}
                type="button"
                title={v.desc}
                onClick={() => onVoicingStyleChange(v.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                  voicingStyle === v.id
                    ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317]'
                    : 'bg-[#17181b] border-[#363942] text-[#939aa6] hover:text-[#f5f7fa] hover:border-[#4b505c]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-xs font-mono text-[#939aa6]">
            보이싱: <strong className="text-[#e8a317]">{voicingStyle.toUpperCase()}</strong>
          </span>
        )}

        <div className="flex flex-wrap items-center gap-3 ml-auto">
          {showIntervalColors && (
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#939aa6]">
              {(['root', 'third', 'fifth', 'seventh', 'tension'] as IntervalRole[]).map((role) => (
                <span key={role} className="inline-flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: ROLE_COLORS[role].fill }}
                  />
                  {ROLE_COLORS[role].label}
                </span>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowIntervalColors((prev) => !prev)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
              showIntervalColors
                ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317]'
                : 'bg-[#17181b] border-[#363942] text-[#939aa6] hover:text-[#f5f7fa] hover:border-[#4b505c]'
            }`}
          >
            구성음 보기
          </button>
        </div>
      </div>

      {/* Interactive SVG Piano Keyboard */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[620px] rounded-xl border border-[#363942] bg-[#101113] p-2.5">
          <svg
            viewBox={`0 0 ${totalWidth} ${whiteH}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="인터랙티브 피아노 건반 보이싱"
          >
            {/* White Keys */}
            {whiteKeys.map(({ midi, x, isC }) => {
              const active = noteByMidi.get(midi);
              const roleStyle = active ? getKeyStyle(active.role) : null;
              return (
                <g
                  key={midi}
                  className="cursor-pointer group"
                  onClick={() => void audioEngine.playSingleNote(midi, synthVoice)}
                >
                  <rect
                    x={x + 1}
                    y={1}
                    width={36}
                    height={whiteH - 2}
                    rx={4}
                    fill={active ? roleStyle!.fill : '#f4f6f9'}
                    stroke="#1c1d21"
                    strokeWidth={1.2}
                    className="transition-all duration-150 group-hover:brightness-95"
                  />
                  {/* Bottom subtle shading on inactive keys */}
                  {!active && (
                    <rect
                      x={x + 2}
                      y={whiteH - 12}
                      width={34}
                      height={10}
                      rx={3}
                      fill="#dce1e9"
                    />
                  )}
                  {/* Octave C markers */}
                  {isC && !active && (
                    <text
                      x={x + 19}
                      y={whiteH - 18}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontFamily="JetBrains Mono, monospace"
                      fill="#7c8390"
                    >
                      {midiToNoteName(midi, preferSharps)}
                    </text>
                  )}
                  {/* Active note label + interval role */}
                  {active && (
                    <>
                      <text
                        x={x + 19}
                        y={whiteH - 30}
                        textAnchor="middle"
                        fontSize={11}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                        fill={roleStyle!.text}
                      >
                        {active.intervalLabel}
                      </text>
                      <text
                        x={x + 19}
                        y={whiteH - 13}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                        fill={roleStyle!.text}
                        opacity={0.9}
                      >
                        {active.noteName}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Black Keys */}
            {blackKeys.map(({ midi, x }) => {
              const active = noteByMidi.get(midi);
              const roleStyle = active ? getKeyStyle(active.role) : null;
              return (
                <g
                  key={midi}
                  className="cursor-pointer group"
                  onClick={() => void audioEngine.playSingleNote(midi, synthVoice)}
                >
                  <rect
                    x={x}
                    y={1}
                    width={24}
                    height={blackH}
                    rx={3.5}
                    fill={active ? roleStyle!.fill : '#23252a'}
                    stroke="#101113"
                    strokeWidth={1.4}
                    className="transition-all duration-150 group-hover:brightness-110"
                  />
                  {!active && (
                    <rect
                      x={x + 3}
                      y={4}
                      width={18}
                      height={blackH - 14}
                      rx={2}
                      fill="#31343c"
                      opacity={0.75}
                    />
                  )}
                  {active && (
                    <>
                      <text
                        x={x + 12}
                        y={blackH - 22}
                        textAnchor="middle"
                        fontSize={9.5}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                        fill={roleStyle!.text}
                      >
                        {active.intervalLabel}
                      </text>
                      <text
                        x={x + 12}
                        y={blackH - 9}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                        fill={roleStyle!.text}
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

      {/* Voiced Notes Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[#939aa6] mr-1">구성음 (저음 → 고음):</span>
          {voicedNotes.map((n) => (
            <button
              key={n.midi}
              type="button"
              onClick={() => void audioEngine.playSingleNote(n.midi, synthVoice)}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#2b2d33] border border-[#363942] hover:border-[#e8a317] transition-colors cursor-pointer font-mono"
            >
              {showIntervalColors && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: ROLE_COLORS[n.role].fill }}
                />
              )}
              <span className="text-[#f5f7fa] font-semibold">{n.noteName}{n.octave}</span>
              <span className="text-[#939aa6] text-[10px]">{n.intervalLabel}</span>
            </button>
          ))}
        </div>
        <span className="text-[11px] text-[#939aa6]">건반을 클릭하면 개별 음을 들을 수 있습니다</span>
      </div>
    </div>
  );
};
