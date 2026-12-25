import React, { useMemo } from 'react';
import { GUITAR_STRING_NAMES } from '../data/chords';
import {
  buildGuitarScaleNotes,
  getGuitarBoxRange,
  ScaleDefinition,
  ScaleNoteRole,
} from '../data/scales';

interface ScaleGuitarViewProps {
  keyRoot: number;
  scale: ScaleDefinition;
  boxIndex: 0 | 1 | 2 | 3 | 4 | 5;
  onBoxIndexChange: (box: 0 | 1 | 2 | 3 | 4 | 5) => void;
  labelMode: 'interval' | 'note';
  activeDemoMidi: number | null;
  userPressedMidis: Set<number>;
  onNoteClick: (midi: number) => void;
}

const ROLE_COLORS: Record<ScaleNoteRole, { fill: string; text: string }> = {
  root: { fill: '#f0a922', text: '#14161a' },
  guide: { fill: '#4cc9f0', text: '#14161a' },
  blue: { fill: '#a78bfa', text: '#14161a' },
  color: { fill: '#cbd5e1', text: '#14161a' },
};

const INLAY_FRETS = [3, 5, 7, 9, 12, 15];

export const ScaleGuitarView: React.FC<ScaleGuitarViewProps> = ({
  keyRoot,
  scale,
  boxIndex,
  onBoxIndexChange,
  labelMode,
  activeDemoMidi,
  userPressedMidis,
  onNoteClick,
}) => {
  const fretNotes = useMemo(
    () => buildGuitarScaleNotes(keyRoot, scale, boxIndex),
    [keyRoot, scale, boxIndex]
  );

  const boxRange = useMemo(() => getGuitarBoxRange(keyRoot, boxIndex), [keyRoot, boxIndex]);

  // SVG layout geometry (15 frets)
  const leftPad = 48;
  const nutX = 72;
  const fretW = 54;
  const numFrets = 15;
  const totalW = nutX + numFrets * fretW + 24;
  const topPad = 24;
  const stringGap = 27;
  const totalH = topPad + 5 * stringGap + 34;

  // Map stringIndex (0 = 6th low E at bottom, 5 = 1st high e at top)
  const getStringY = (stringIndex: number) => topPad + (5 - stringIndex) * stringGap;

  const getFretCenterX = (fret: number) =>
    fret === 0 ? nutX - 18 : nutX + (fret - 0.5) * fretW;

  const boxHighlightX =
    boxRange.minFret === 0 ? nutX - 32 : nutX + (boxRange.minFret - 1) * fretW;
  const boxHighlightW =
    (boxRange.maxFret - boxRange.minFret + 1) * fretW + (boxRange.minFret === 0 ? 32 : 0);

  return (
    <div className="space-y-3">
      {/* Box Position Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono uppercase text-[#aeb6c4] mr-1">
            포지션 (CAGED Box):
          </span>
          {([0, 1, 2, 3, 4, 5] as const).map((b) => {
            const info = getGuitarBoxRange(keyRoot, b);
            const active = boxIndex === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => onBoxIndexChange(b)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#f0a922]/20 border-[#f0a922] text-[#f0a922]'
                    : 'bg-[#2a2d34] border-[#4a505c] text-[#c5ccd8] hover:text-[#ffffff] hover:border-[#697080]'
                }`}
              >
                {b === 0 ? '전체 (0–15F)' : `Box ${b} (${info.minFret}–${info.maxFret}F)`}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-[#aeb6c4]">
          지판 점을 클릭하면 해당 프렛 기타 음이 재생됩니다
        </span>
      </div>

      {/* Horizontal Recessed Guitar Fretboard */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[780px] rounded-xl border border-[#4e5461] bg-[#1e2026] p-2.5 shadow-inner">
          <svg
            viewBox={`0 0 ${totalW} ${totalH}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="기타 스케일 지판"
          >
            {/* Wood fretboard surface */}
            <rect
              x={nutX}
              y={topPad - 10}
              width={numFrets * fretW}
              height={5 * stringGap + 20}
              rx={4}
              fill="#272a32"
              stroke="#3b404c"
              strokeWidth={1.2}
            />

            {/* Box Highlight Zone */}
            {boxIndex > 0 && (
              <rect
                x={boxHighlightX}
                y={topPad - 12}
                width={boxHighlightW}
                height={5 * stringGap + 24}
                rx={6}
                fill="#f0a922"
                opacity={0.11}
                stroke="#f0a922"
                strokeOpacity={0.45}
                strokeWidth={1.2}
              />
            )}

            {/* Nut */}
            <rect
              x={nutX - 4}
              y={topPad - 10}
              width={5}
              height={5 * stringGap + 20}
              rx={1.5}
              fill="#d9dee7"
            />

            {/* Vertical Fret Wires & Fret Numbers */}
            {Array.from({ length: numFrets }).map((_, idx) => {
              const fret = idx + 1;
              const x = nutX + fret * fretW;
              const centerX = nutX + (fret - 0.5) * fretW;
              const isInlay = INLAY_FRETS.includes(fret);
              return (
                <g key={fret}>
                  <line
                    x1={x}
                    y1={topPad - 10}
                    x2={x}
                    y2={topPad + 5 * stringGap + 10}
                    stroke="#484e5d"
                    strokeWidth={1.4}
                  />
                  {/* Fretboard Inlay Dots */}
                  {isInlay && fret !== 12 && (
                    <circle
                      cx={centerX}
                      cy={topPad + 2.5 * stringGap}
                      r={4.5}
                      fill="#3c414f"
                    />
                  )}
                  {fret === 12 && (
                    <>
                      <circle cx={centerX} cy={topPad + 1.5 * stringGap} r={4.5} fill="#4a5060" />
                      <circle cx={centerX} cy={topPad + 3.5 * stringGap} r={4.5} fill="#4a5060" />
                    </>
                  )}
                  {/* Fret Number */}
                  <text
                    x={centerX}
                    y={totalH - 6}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={isInlay ? 700 : 500}
                    fontFamily="JetBrains Mono, monospace"
                    fill={isInlay ? '#cfd5df' : '#7b8394'}
                  >
                    {fret}
                  </text>
                </g>
              );
            })}

            {/* 6 Horizontal Guitar Strings + Labels */}
            {[0, 1, 2, 3, 4, 5].map((stringIdx) => {
              const y = getStringY(stringIdx);
              const thickness = 2.6 - stringIdx * 0.34;
              return (
                <g key={stringIdx}>
                  <text
                    x={leftPad - 24}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                    fill="#9ca4b3"
                  >
                    {GUITAR_STRING_NAMES[stringIdx]}
                  </text>
                  <line
                    x1={nutX}
                    y1={y}
                    x2={nutX + numFrets * fretW}
                    y2={y}
                    stroke="#6b7385"
                    strokeWidth={thickness}
                  />
                </g>
              );
            })}

            {/* Scale Note Dots */}
            {fretNotes.map((n) => {
              const cx = getFretCenterX(n.fret);
              const cy = getStringY(n.stringIndex);
              const isUser = userPressedMidis.has(n.midi);
              const isDemo = activeDemoMidi === n.midi;
              const style = ROLE_COLORS[n.degree.role];
              const fill = isUser ? '#3be374' : style.fill;
              const opacity = isDemo || isUser ? 1 : n.inBox ? 0.96 : 0.24;

              return (
                <g
                  key={`${n.stringIndex}-${n.fret}`}
                  className="cursor-pointer group"
                  style={{ opacity }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onNoteClick(n.midi);
                  }}
                >
                  {(isDemo || isUser) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={14.5}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={2.2}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isDemo || isUser ? 11.5 : n.degree.role === 'root' ? 11 : 10}
                    fill={fill}
                    stroke="#15171c"
                    strokeWidth={1.5}
                    className="transition-all duration-75 group-hover:brightness-110"
                  />
                  <text
                    x={cx}
                    y={cy + 3.5}
                    textAnchor="middle"
                    fontSize={labelMode === 'interval' ? 9.5 : 9}
                    fontWeight={800}
                    fontFamily="JetBrains Mono, monospace"
                    fill={style.text}
                  >
                    {labelMode === 'interval' ? n.degree.label : n.noteName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
