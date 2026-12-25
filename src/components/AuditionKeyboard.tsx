import React, { useMemo } from 'react';
import { ActiveVisualNote, GM_DRUM_MAP } from '../audio/auditionSynth';
import { getNoteName, midiToNoteName } from '../data/chords';
import { AuditionCategory, AuditionHand } from '../types/music';

interface AuditionKeyboardProps {
  category: AuditionCategory;
  /** Notes currently sounding (from live playback or selected practice step) */
  activeNotes: ActiveVisualNote[];
  /** All unique notes used in the phrase (resting hand-position guide) */
  phraseNotes: Array<{ midi: number; hand: AuditionHand }>;
  /** Notes pressed live by the user (mouse click, computer keyboard, or Web MIDI) */
  userPressedMidis: Set<number>;
  onKeyPress: (midi: number) => void;
  minMidi: number;
  maxMidi: number;
}

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

/** Ableton Live uses C3 = MIDI 60 for Drum Rack (so Kick MIDI 36 = C1) */
function formatDrumMidiName(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const abletonOctave = Math.floor(midi / 12) - 2;
  return `${getNoteName(pc, true)}${abletonOctave}`;
}

function getHandColor(hand: AuditionHand, midi: number): string {
  if (hand === 'drum') {
    return GM_DRUM_MAP[midi]?.color ?? '#f0a922';
  }
  return hand === 'rh' ? '#4cc9f0' : '#f0a922';
}

export const AuditionKeyboard: React.FC<AuditionKeyboardProps> = ({
  category,
  activeNotes,
  phraseNotes,
  userPressedMidis,
  onKeyPress,
  minMidi,
  maxMidi,
}) => {
  const isDrum = category === 'drum';

  const activeMap = useMemo(() => {
    const map = new Map<number, AuditionHand>();
    activeNotes.forEach((n) => map.set(n.midi, n.hand));
    return map;
  }, [activeNotes]);

  const phraseMap = useMemo(() => {
    const map = new Map<number, AuditionHand>();
    phraseNotes.forEach((n) => {
      if (!map.has(n.midi)) map.set(n.midi, n.hand);
    });
    return map;
  }, [phraseNotes]);

  const { whiteKeys, blackKeys, totalWidth, whiteW, blackW, whiteH, blackH } = useMemo(() => {
    const wWidth = isDrum ? 66 : 36;
    const bWidth = isDrum ? 44 : 23;
    const wHeight = isDrum ? 156 : 148;
    const bHeight = isDrum ? 96 : 90;

    const whites: Array<{ midi: number; x: number; isC: boolean }> = [];
    const blacks: Array<{ midi: number; x: number }> = [];

    let whiteIdx = 0;
    for (let midi = minMidi; midi <= maxMidi; midi++) {
      const pc = ((midi % 12) + 12) % 12;
      if (!BLACK_PCS.has(pc)) {
        whites.push({ midi, x: whiteIdx * wWidth, isC: pc === 0 });
        whiteIdx++;
      } else {
        const x = whiteIdx * wWidth - bWidth / 2;
        blacks.push({ midi, x });
      }
    }

    return {
      whiteKeys: whites,
      blackKeys: blacks,
      totalWidth: Math.max(whiteIdx * wWidth, 240),
      whiteW: wWidth,
      blackW: bWidth,
      whiteH: wHeight,
      blackH: bHeight,
    };
  }, [isDrum, minMidi, maxMidi]);

  return (
    <div className="space-y-2.5">
      {/* Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#cfd5df]">
        <div className="flex flex-wrap items-center gap-3">
          {isDrum ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#f0a922]" /> Kick (C1)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#ff6b6b]" /> Snare (D1)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#f472b6]" /> Clap (D#1)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#3be374]" /> CHH (F#1)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#22d3ee]" /> OHH (A#1)
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#f0a922]" />
                {category === 'bass' ? '베이스 라인 (LH)' : '왼손 (LH)'}
              </span>
              {category !== 'bass' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#4cc9f0]" /> 오른손 (RH)
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-[#9ca4b3]">
                <span className="w-2 h-2 rounded-full border border-[#f0a922] bg-[#f0a922]/30" />
                프레이즈 사용 건반
              </span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5 text-[#9ca4b3]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#3be374]" /> 내 입력 (클릭 / MIDI)
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#9ca4b3]">
          {isDrum
            ? 'Ableton Drum Rack · GM 표준 (C1 = MIDI 36)'
            : '건반 클릭 또는 MIDI 건반 연결 시 실시간 표시'}
        </span>
      </div>

      {/* Recessed Ableton Rack Keyboard Viewport */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[640px] rounded-xl border border-[#4e5461] bg-[#1e2026] p-2.5 shadow-inner">
          <svg
            viewBox={`0 0 ${totalWidth} ${whiteH}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="프리셋 사운드 체크 건반 가이드"
          >
            {/* White Keys */}
            {whiteKeys.map(({ midi, x, isC }) => {
              const isUserPressed = userPressedMidis.has(midi);
              const activeHand = activeMap.get(midi);
              const guideHand = phraseMap.get(midi);
              const drumInfo = isDrum ? GM_DRUM_MAP[midi] : undefined;

              const activeFill = isUserPressed
                ? '#3be374'
                : activeHand
                  ? getHandColor(activeHand, midi)
                  : null;
              const guideColor = guideHand ? getHandColor(guideHand, midi) : null;

              const noteLabel = isDrum ? formatDrumMidiName(midi) : midiToNoteName(midi, false);

              return (
                <g
                  key={midi}
                  className="cursor-pointer group"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onKeyPress(midi);
                  }}
                >
                  <rect
                    x={x + 1}
                    y={1}
                    width={whiteW - 2}
                    height={whiteH - 2}
                    rx={4}
                    fill={activeFill ?? '#f1f3f6'}
                    stroke="#24272e"
                    strokeWidth={1.3}
                    className="transition-colors duration-75 group-hover:brightness-95"
                  />
                  {/* Bottom subtle bevel */}
                  {!activeFill && (
                    <rect
                      x={x + 2}
                      y={whiteH - 11}
                      width={whiteW - 4}
                      height={9}
                      rx={3}
                      fill="#d6dbe3"
                    />
                  )}

                  {/* Resting phrase guide tint & dot */}
                  {!activeFill && guideColor && (
                    <>
                      <rect
                        x={x + 3}
                        y={whiteH - 36}
                        width={whiteW - 6}
                        height={24}
                        rx={3}
                        fill={guideColor}
                        opacity={0.22}
                      />
                      <circle cx={x + whiteW / 2} cy={whiteH - 44} r={3.5} fill={guideColor} />
                    </>
                  )}

                  {/* Drum Labels or Note Labels */}
                  {isDrum ? (
                    <>
                      {drumInfo && (
                        <text
                          x={x + whiteW / 2}
                          y={whiteH - 27}
                          textAnchor="middle"
                          fontSize={11.5}
                          fontWeight={700}
                          fontFamily="JetBrains Mono, monospace"
                          fill={activeFill ? '#121417' : guideColor ? '#1b1d22' : '#585f6d'}
                        >
                          {drumInfo.shortName}
                        </text>
                      )}
                      <text
                        x={x + whiteW / 2}
                        y={whiteH - 11}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                        fill={activeFill ? '#121417' : '#737b8a'}
                      >
                        {noteLabel}
                      </text>
                    </>
                  ) : (
                    <>
                      {(activeFill || guideColor || isC) && (
                        <text
                          x={x + whiteW / 2}
                          y={whiteH - 17}
                          textAnchor="middle"
                          fontSize={activeFill ? 10.5 : 9.5}
                          fontWeight={activeFill ? 700 : 600}
                          fontFamily="JetBrains Mono, monospace"
                          fill={activeFill ? '#121417' : guideColor ? '#262a33' : '#7b8394'}
                        >
                          {noteLabel}
                        </text>
                      )}
                    </>
                  )}
                </g>
              );
            })}

            {/* Black Keys */}
            {blackKeys.map(({ midi, x }) => {
              const isUserPressed = userPressedMidis.has(midi);
              const activeHand = activeMap.get(midi);
              const guideHand = phraseMap.get(midi);
              const drumInfo = isDrum ? GM_DRUM_MAP[midi] : undefined;

              const activeFill = isUserPressed
                ? '#3be374'
                : activeHand
                  ? getHandColor(activeHand, midi)
                  : null;
              const guideColor = guideHand ? getHandColor(guideHand, midi) : null;
              const noteLabel = isDrum ? formatDrumMidiName(midi) : midiToNoteName(midi, true);

              return (
                <g
                  key={midi}
                  className="cursor-pointer group"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onKeyPress(midi);
                  }}
                >
                  <rect
                    x={x}
                    y={1}
                    width={blackW}
                    height={blackH}
                    rx={3.5}
                    fill={activeFill ?? '#2b2e36'}
                    stroke="#14161a"
                    strokeWidth={1.4}
                    className="transition-colors duration-75 group-hover:brightness-110"
                  />
                  {!activeFill && (
                    <rect
                      x={x + 3}
                      y={4}
                      width={blackW - 6}
                      height={blackH - 14}
                      rx={2}
                      fill="#383c47"
                      opacity={0.85}
                    />
                  )}
                  {!activeFill && guideColor && (
                    <circle
                      cx={x + blackW / 2}
                      cy={blackH - (isDrum ? 32 : 22)}
                      r={3.5}
                      fill={guideColor}
                    />
                  )}

                  {isDrum ? (
                    <>
                      {drumInfo && (
                        <text
                          x={x + blackW / 2}
                          y={blackH - 18}
                          textAnchor="middle"
                          fontSize={9.5}
                          fontWeight={700}
                          fontFamily="JetBrains Mono, monospace"
                          fill={activeFill ? '#121417' : guideColor ? '#f4f6f9' : '#9ca4b3'}
                        >
                          {drumInfo.shortName}
                        </text>
                      )}
                      <text
                        x={x + blackW / 2}
                        y={blackH - 6}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                        fill={activeFill ? '#121417' : '#8c94a3'}
                      >
                        {noteLabel}
                      </text>
                    </>
                  ) : (
                    (activeFill || guideColor) && (
                      <text
                        x={x + blackW / 2}
                        y={blackH - 8}
                        textAnchor="middle"
                        fontSize={8}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                        fill={activeFill ? '#121417' : '#e2e6ee'}
                      >
                        {noteLabel}
                      </text>
                    )
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
