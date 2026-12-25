import React, { useMemo } from 'react';
import { GM_DRUM_MAP } from '../audio/auditionSynth';
import { getNoteName, midiToNoteName } from '../data/chords';
import { AuditionHand, AuditionPhrase } from '../types/music';

interface AuditionClipRollProps {
  phrase: AuditionPhrase;
  transpose: number;
  currentStep: number;
  isPlaying: boolean;
  onPreviewNote: (midi: number) => void;
}

function getBarColor(hand: AuditionHand, midi: number): string {
  if (hand === 'drum') return GM_DRUM_MAP[midi]?.color ?? '#f0a922';
  return hand === 'rh' ? '#4cc9f0' : '#f0a922';
}

function formatDrumRowLabel(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const abletonOctave = Math.floor(midi / 12) - 2;
  const note = `${getNoteName(pc, true)}${abletonOctave}`;
  const drum = GM_DRUM_MAP[midi];
  return drum ? `${drum.shortName} · ${note}` : note;
}

export const AuditionClipRoll: React.FC<AuditionClipRollProps> = ({
  phrase,
  transpose,
  currentStep,
  isPlaying,
  onPreviewNote,
}) => {
  const isDrum = phrase.category === 'drum';
  const shift = isDrum ? 0 : transpose;

  // Folded MIDI clip rows: unique pitches sorted high -> low (just like Ableton Live Fold mode)
  const rows = useMemo(() => {
    const pitchMap = new Map<number, AuditionHand>();
    phrase.events.forEach((ev) => {
      const pitch = ev.midi + shift;
      if (!pitchMap.has(pitch)) {
        pitchMap.set(pitch, ev.hand);
      }
    });
    return Array.from(pitchMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([midi, hand]) => ({ midi, hand }));
  }, [phrase, shift]);

  const totalSteps = phrase.totalSteps;
  const beatsCount = totalSteps / 4;

  return (
    <div className="rounded-xl border border-[#4e5461] bg-[#23262c] overflow-hidden">
      {/* Clip Header Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#2d313a] border-b border-[#444a56] text-[11px]">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#f0a922]" />
          <span className="font-mono font-semibold uppercase tracking-wider text-[#e2e7f0]">
            MIDI Clip · Fold View
          </span>
          <span className="text-[#9ca4b3] hidden sm:inline">
            ({totalSteps / 16} {totalSteps === 16 ? 'Bar' : 'Bars'} · 16th Grid)
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#9ca4b3]">
          노트 바를 클릭하면 개별 음을 들을 수 있습니다
        </span>
      </div>

      {/* Scrollable Piano Roll */}
      <div className="overflow-x-auto">
        <div className={totalSteps === 64 ? 'min-w-[960px]' : 'min-w-[600px]'}>
          {/* Beat Ruler */}
          <div className="grid grid-cols-[88px_1fr] border-b border-[#3a3f4a] bg-[#282b33]">
            <div className="px-2.5 py-1 text-[10px] font-mono text-[#8b93a3] border-r border-[#3a3f4a]">
              KEY
            </div>
            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${beatsCount}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: beatsCount }).map((_, beatIdx) => {
                const bar = Math.floor(beatIdx / 4) + 1;
                const beat = (beatIdx % 4) + 1;
                const isBeatActive =
                  isPlaying && currentStep >= beatIdx * 4 && currentStep < (beatIdx + 1) * 4;
                return (
                  <div
                    key={beatIdx}
                    className={`px-1.5 py-1 text-[10px] font-mono border-l first:border-l-0 border-[#3d424e] ${
                      isBeatActive
                        ? 'bg-[#f0a922]/20 text-[#f0a922] font-bold'
                        : beat === 1
                          ? 'text-[#dce2ec] font-semibold'
                          : 'text-[#8b93a3]'
                    }`}
                  >
                    {bar}.{beat}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Folded Pitch Rows */}
          <div className="relative divide-y divide-[#2e323b]">
            {rows.map(({ midi, hand }) => {
              const rowEvents = phrase.events.filter((e) => e.midi + shift === midi);
              const rowColor = getBarColor(hand, midi);
              const rowLabel = isDrum ? formatDrumRowLabel(midi) : midiToNoteName(midi, false);

              return (
                <div key={midi} className="grid grid-cols-[88px_1fr] h-7 items-center">
                  {/* Pitch Label */}
                  <button
                    type="button"
                    onClick={() => onPreviewNote(midi)}
                    className="h-full px-2.5 flex items-center justify-between bg-[#2b2f37] hover:bg-[#373c47] border-r border-[#3a3f4a] text-left cursor-pointer transition-colors"
                  >
                    <span className="font-mono text-[10.5px] font-semibold text-[#e2e7f0] truncate">
                      {rowLabel}
                    </span>
                    <span
                      className="w-1.5 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: rowColor }}
                    />
                  </button>

                  {/* Timeline Cells + MIDI Note Bars */}
                  <div className="relative h-full">
                    {/* Background 16th/Beat Grid */}
                    <div
                      className="absolute inset-0 grid pointer-events-none"
                      style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
                    >
                      {Array.from({ length: totalSteps }).map((_, stepIdx) => {
                        const isBar = stepIdx % 16 === 0 && stepIdx > 0;
                        const isBeat = stepIdx % 4 === 0;
                        const isOddBeatGroup = Math.floor(stepIdx / 4) % 2 === 1;
                        return (
                          <div
                            key={stepIdx}
                            className={`h-full border-l first:border-l-0 ${
                              isBar
                                ? 'border-[#5a6170]'
                                : isBeat
                                  ? 'border-[#3d424e]'
                                  : 'border-[#2c3038]'
                            } ${isOddBeatGroup ? 'bg-[#262a31]/65' : ''}`}
                          />
                        );
                      })}
                    </div>

                    {/* Playhead Highlight */}
                    {isPlaying && currentStep >= 0 && (
                      <div
                        className="absolute top-0 bottom-0 bg-[#f0a922]/15 border-l-2 border-[#f0a922] pointer-events-none transition-all duration-75"
                        style={{
                          left: `${(currentStep / totalSteps) * 100}%`,
                          width: `${(1 / totalSteps) * 100}%`,
                        }}
                      />
                    )}

                    {/* MIDI Note Bars */}
                    {rowEvents.map((ev, idx) => {
                      const leftPct = (ev.step / totalSteps) * 100;
                      const widthPct = Math.max(
                        (1 / totalSteps) * 100 * 0.88,
                        (ev.durationSteps / totalSteps) * 100 - 0.35
                      );
                      const isHit =
                        isPlaying &&
                        currentStep >= ev.step &&
                        currentStep < ev.step + ev.durationSteps;

                      return (
                        <button
                          key={`${ev.step}-${idx}`}
                          type="button"
                          onClick={() => onPreviewNote(ev.midi + shift)}
                          title={`${rowLabel} · Step ${ev.step + 1}`}
                          className={`absolute top-1 bottom-1 rounded-[3px] cursor-pointer transition-all border ${
                            isHit
                              ? 'brightness-125 border-white/80 z-10'
                              : 'opacity-85 hover:opacity-100 border-black/35'
                          }`}
                          style={{
                            left: `calc(${leftPct}% + 1px)`,
                            width: `calc(${widthPct}% - 2px)`,
                            backgroundColor: rowColor,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
