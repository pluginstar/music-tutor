import React, { useEffect, useMemo, useState } from 'react';
import { Lightbulb, Volume2 } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import {
  GUITAR_STRING_NAMES,
  getGuitarVoicings,
  getRecommendedGuitarVoicingIndex,
} from '../data/chords';
import { ChordQuality, IntervalRole, SynthVoiceMode } from '../types/music';

interface GuitarFretboardProps {
  root: number;
  quality: ChordQuality;
  preferSharps?: boolean;
  synthVoice?: SynthVoiceMode;
}

const ROLE_COLORS: Record<IntervalRole, { fill: string; text: string }> = {
  root: { fill: '#e8a317', text: '#101113' },
  third: { fill: '#ff6b6b', text: '#101113' },
  fifth: { fill: '#c4cad4', text: '#101113' },
  seventh: { fill: '#2ee66b', text: '#101113' },
  tension: { fill: '#f5e642', text: '#101113' },
};

export const GuitarFretboard: React.FC<GuitarFretboardProps> = ({
  root,
  quality,
  preferSharps = false,
  synthVoice = 'ep',
}) => {
  const voicings = useMemo(
    () => getGuitarVoicings(root, quality, preferSharps),
    [root, quality, preferSharps]
  );

  const recommendedIndex = useMemo(() => getRecommendedGuitarVoicingIndex(voicings), [voicings]);
  const [selectedIdx, setSelectedIdx] = useState(recommendedIndex);
  const [dotLabelMode, setDotLabelMode] = useState<'interval' | 'finger' | 'note'>('interval');

  useEffect(() => {
    setSelectedIdx(recommendedIndex);
  }, [recommendedIndex, root, quality]);

  const voicing = voicings[Math.min(selectedIdx, voicings.length - 1)] ?? voicings[0];

  const handleStrum = (voiceOverride?: SynthVoiceMode) => {
    const midis = voicing.strings.map((s) => s.midi).filter((m): m is number => m !== null);
    void audioEngine.playChordNotes(midis, {
      voice: voiceOverride ?? synthVoice,
      strumMs: voiceOverride === 'guitar' || synthVoice === 'guitar' ? 28 : 22,
      duration: 1.9,
    });
  };

  // Fretboard geometry
  const numFrets = 5;
  const padLeft = 44;
  const padTop = 34;
  const strGap = 32;
  const fretGap = 36;
  const boardW = strGap * 5;
  const boardH = fretGap * numFrets;
  const svgW = padLeft + boardW + 26;
  const svgH = padTop + boardH + 28;

  // TAB display top-to-bottom: 1st string (e) down to 6th string (E)
  const tabOrder = [5, 4, 3, 2, 1, 0];

  return (
    <div className="flex flex-col gap-3">
      {/* Position Switcher + Dot Mode */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {voicings.map((v, idx) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                idx === selectedIdx
                  ? 'bg-[#e8a317]/20 border-[#e8a317] text-[#e8a317]'
                  : 'bg-[#17181b] border-[#363942] text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-md bg-[#17181b] border border-[#363942] p-0.5 text-[11px]">
          {(
            [
              { id: 'interval', label: '음정' },
              { id: 'note', label: '음이름' },
              { id: 'finger', label: '운지' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDotLabelMode(m.id)}
              className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                dotLabelMode === m.id
                  ? 'bg-[#2b2d33] text-[#f5f7fa] font-medium'
                  : 'text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Guitar Body: Fretboard Diagram + 6-String TAB */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 items-stretch">
        {/* SVG Fretboard */}
        <div className="rounded-xl border border-[#363942] bg-[#101113] p-3 flex flex-col items-center justify-center">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full max-w-[228px] h-auto select-none"
            role="img"
            aria-label="기타 코드 프렛보드 다이어그램"
          >
            {/* Dark Ebony Fingerboard Backdrop */}
            <rect
              x={padLeft - 6}
              y={padTop}
              width={boardW + 12}
              height={boardH}
              rx={4}
              fill="#1c1e22"
            />

            {/* Nut or Base Fret Indicator */}
            {voicing.baseFret === 1 ? (
              <rect
                x={padLeft - 6}
                y={padTop - 4}
                width={boardW + 12}
                height={5}
                rx={1.5}
                fill="#f5f7fa"
              />
            ) : (
              <text
                x={padLeft - 14}
                y={padTop + fretGap * 0.62}
                textAnchor="end"
                fontSize={12}
                fontWeight={700}
                fontFamily="JetBrains Mono, monospace"
                fill="#f5e642"
              >
                {voicing.baseFret}fr
              </text>
            )}

            {/* Fret Wires */}
            {Array.from({ length: numFrets + 1 }).map((_, f) => (
              <line
                key={`fret-${f}`}
                x1={padLeft - 4}
                y1={padTop + f * fretGap}
                x2={padLeft + boardW + 4}
                y2={padTop + f * fretGap}
                stroke="#454954"
                strokeWidth={f === 0 ? 1.8 : 1.2}
              />
            ))}

            {/* 6 Strings (6th low E -> 1st high e) */}
            {voicing.strings.map((s, idx) => {
              const x = padLeft + idx * strGap;
              const strokeWidth = 2.4 - idx * 0.28;
              return (
                <g key={`str-${idx}`}>
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + boardH}
                    stroke={s.fret === null ? '#32353d' : '#a8b0bd'}
                    strokeWidth={strokeWidth}
                  />
                  {/* Top Mute (x) or Open (o) indicator */}
                  {s.fret === null && (
                    <text
                      x={x}
                      y={padTop - 12}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                      fill="#686f7c"
                    >
                      ×
                    </text>
                  )}
                  {s.fret === 0 && (
                    <circle
                      cx={x}
                      cy={padTop - 16}
                      r={5.5}
                      fill="none"
                      stroke={s.role ? ROLE_COLORS[s.role].fill : '#e8a317'}
                      strokeWidth={2}
                      className="cursor-pointer"
                      onClick={() => s.midi && void audioEngine.playSingleNote(s.midi, synthVoice)}
                    />
                  )}
                  {/* String name along bottom */}
                  <text
                    x={x}
                    y={padTop + boardH + 17}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontFamily="JetBrains Mono, monospace"
                    fill="#939aa6"
                  >
                    {GUITAR_STRING_NAMES[idx]}
                  </text>
                </g>
              );
            })}

            {/* Barre indicator bar if applicable */}
            {voicing.barre && (() => {
              const relFret = voicing.barre.fret - voicing.baseFret + 1;
              if (relFret < 1 || relFret > numFrets) return null;
              const y = padTop + (relFret - 0.5) * fretGap;
              const x1 = padLeft + voicing.barre.fromString * strGap;
              const x2 = padLeft + voicing.barre.toString * strGap;
              return (
                <rect
                  x={x1 - 9}
                  y={y - 8}
                  width={x2 - x1 + 18}
                  height={16}
                  rx={8}
                  fill="#e8a317"
                  opacity={0.22}
                />
              );
            })()}

            {/* Active Fretted Dots */}
            {voicing.strings.map((s, idx) => {
              if (s.fret === null || s.fret === 0 || !s.role) return null;
              const relFret = s.fret - voicing.baseFret + 1;
              if (relFret < 1 || relFret > numFrets) return null;
              const cx = padLeft + idx * strGap;
              const cy = padTop + (relFret - 0.5) * fretGap;
              const style = ROLE_COLORS[s.role];
              const label =
                dotLabelMode === 'interval'
                  ? s.intervalLabel
                  : dotLabelMode === 'note'
                    ? s.noteName
                    : s.finger
                      ? `${s.finger}`
                      : s.intervalLabel;
              return (
                <g
                  key={`dot-${idx}`}
                  className="cursor-pointer group"
                  onClick={() => s.midi && void audioEngine.playSingleNote(s.midi, synthVoice)}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={11.5}
                    fill={style.fill}
                    stroke="#101113"
                    strokeWidth={1.6}
                    className="transition-transform group-hover:scale-110"
                  />
                  <text
                    x={cx}
                    y={cy + 3.5}
                    textAnchor="middle"
                    fontSize={label && label.length > 2 ? 8.5 : 10}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                    fill={style.text}
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive 6-String Guitar TAB + Note Table */}
        <div className="rounded-xl border border-[#363942] bg-[#101113] p-3.5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#e8a317]">
                  Guitar TAB (6현 타브)
                </span>
                <span className="text-[11px] text-[#939aa6]">줄을 클릭해 개별 음 듣기</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStrum('ep')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2b2d33] border border-[#363942] hover:border-[#e8a317] text-xs text-[#f5f7fa] cursor-pointer transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#e8a317]" />
                  EP 듣기
                </button>
                <button
                  type="button"
                  onClick={() => handleStrum('guitar')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#e8a317]/15 border border-[#e8a317]/55 hover:bg-[#e8a317]/25 text-xs text-[#e8a317] cursor-pointer transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#e8a317]" />
                  기타 스트럼
                </button>
              </div>
            </div>

            {/* Crisp Interactive 6-String TAB Lines */}
            <div className="rounded-lg bg-[#1a1c20] border border-[#2e3138] px-3 py-2.5 font-mono text-sm space-y-1">
              {tabOrder.map((strIdx) => {
                const s = voicing.strings[strIdx];
                const isMuted = s.fret === null;
                const roleColor = s.role ? ROLE_COLORS[s.role].fill : '#686f7c';
                return (
                  <button
                    key={strIdx}
                    type="button"
                    disabled={isMuted}
                    onClick={() => s.midi && void audioEngine.playSingleNote(s.midi, 'guitar')}
                    className={`w-full flex items-center gap-2 px-1.5 py-0.5 rounded transition-colors text-left ${
                      isMuted
                        ? 'opacity-50 cursor-default'
                        : 'hover:bg-[#2b2d33] cursor-pointer'
                    }`}
                  >
                    <span className="w-5 text-xs text-[#939aa6]">{6 - strIdx}번</span>
                    <span className="w-4 font-bold text-[#c4cad4]">{GUITAR_STRING_NAMES[strIdx]}</span>
                    <span className="text-[#454954]">|</span>
                    <div className="flex-1 flex items-center relative">
                      <span className="w-full h-px bg-[#363942]" />
                      <span
                        className="absolute left-6 px-2 py-0.2 rounded text-xs font-bold bg-[#1a1c20]"
                        style={{ color: isMuted ? '#686f7c' : roleColor }}
                      >
                        {isMuted ? 'x' : s.fret}
                      </span>
                    </div>
                    <span className="text-[#454954]">|</span>
                    <span className="w-16 text-right text-xs">
                      {isMuted ? (
                        <span className="text-[#686f7c]">뮤트</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 justify-end">
                          <span className="text-[#f5f7fa] font-semibold">{s.noteName}</span>
                          <span
                            className="text-[10px] px-1 rounded font-bold"
                            style={{
                              backgroundColor: `${roleColor}24`,
                              color: roleColor,
                            }}
                          >
                            {s.intervalLabel}
                          </span>
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Practical Neo-Soul Guitar Tip */}
          <div className="flex items-start gap-2.5 rounded-xl bg-[#e8a317]/10 border border-[#e8a317]/30 px-3.5 py-2.5 text-xs text-[#f5f7fa]">
            <Lightbulb className="w-4 h-4 text-[#e8a317] shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              연주 팁: {voicing.tip}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
