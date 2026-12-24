import React from 'react';
import { Guitar, Piano, Sparkles, Volume2 } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import {
  CHORD_QUALITIES,
  getChordCategoryColor,
  getGuitarVoicings,
  getNoteName,
  getPianoVoicing,
  getRecommendedGuitarVoicingIndex,
} from '../data/chords';
import {
  ChordQuality,
  InstrumentViewMode,
  SynthVoiceMode,
  VoicingStyle,
} from '../types/music';
import { GuitarFretboard } from './GuitarFretboard';
import { PianoKeyboard } from './PianoKeyboard';

interface InstrumentViewerProps {
  root: number;
  quality: ChordQuality;
  voicingStyle: VoicingStyle;
  onVoicingStyleChange?: (style: VoicingStyle) => void;
  instrumentMode: InstrumentViewMode;
  onInstrumentModeChange: (mode: InstrumentViewMode) => void;
  synthVoice: SynthVoiceMode;
  onSynthVoiceChange: (voice: SynthVoiceMode) => void;
  preferSharps?: boolean;
  romanLabel?: string;
  contextBadge?: string;
}

export const InstrumentViewer: React.FC<InstrumentViewerProps> = ({
  root,
  quality,
  voicingStyle,
  onVoicingStyleChange,
  instrumentMode,
  onInstrumentModeChange,
  synthVoice,
  onSynthVoiceChange,
  preferSharps = false,
  romanLabel,
  contextBadge,
}) => {
  const info = CHORD_QUALITIES[quality];
  const rootName = getNoteName(root, preferSharps);
  const categoryColor = getChordCategoryColor(quality);

  const playCurrentChord = (arpeggio = false) => {
    let midis: number[];
    if (synthVoice === 'guitar') {
      const voicings = getGuitarVoicings(root, quality, preferSharps);
      const rec = voicings[getRecommendedGuitarVoicingIndex(voicings)];
      midis = rec.strings.map((s) => s.midi).filter((m): m is number => m !== null);
    } else {
      midis = getPianoVoicing(root, quality, voicingStyle, preferSharps).map((n) => n.midi);
    }

    void audioEngine.playChordNotes(midis, {
      voice: synthVoice,
      strumMs: arpeggio ? 115 : 22,
      duration: arpeggio ? 2.2 : 1.9,
    });
  };

  return (
    <section className="rounded-2xl border border-[#363942] bg-[#212327]/95 p-4 sm:p-5">
      {/* Top Header: Chord Name + Play Controls + Piano/Guitar Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-4 border-b border-[#2e3138]">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-[#f5f7fa]">
              {rootName}
              <span className={categoryColor}>{info.symbol}</span>
            </h3>
            {romanLabel && (
              <span className="px-2 py-0.5 rounded-md bg-[#e8a317]/15 border border-[#e8a317]/45 text-[#e8a317] font-mono text-xs font-semibold">
                {romanLabel}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-md bg-[#2b2d33] border border-[#363942] text-[#c4cad4] text-xs">
              {info.koreanName}
            </span>
            {contextBadge && (
              <span className="text-[#e8a317] text-xs font-medium">
                {contextBadge}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#939aa6]">
            <span className="font-mono text-[#c4cad4]">구성 공식: {info.formula}</span>
            <span className="hidden sm:inline text-[#454954]">•</span>
            <span>{info.mood}</span>
          </div>
        </div>

        {/* Action & Mode Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Play Chord / Arpeggio */}
          <button
            type="button"
            onClick={() => playCurrentChord(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e8a317]/12 hover:bg-[#e8a317]/22 border border-[#e8a317]/65 text-[#e8a317] font-semibold text-xs transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            {synthVoice === 'ep' ? 'EP 코드 듣기' : '기타 코드 듣기'}
          </button>
          <button
            type="button"
            onClick={() => playCurrentChord(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2b2d33] hover:bg-[#34373f] border border-[#3f434e] text-[#c4cad4] text-xs font-medium transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#e8a317]" />
            아르페지오
          </button>

          {/* Synth Tone Selector */}
          <div className="flex items-center rounded-lg bg-[#17181b] border border-[#363942] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onSynthVoiceChange('ep')}
              className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                synthVoice === 'ep'
                  ? 'bg-[#2b2d33] text-[#f5f7fa] font-semibold'
                  : 'text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              Rhodes EP
            </button>
            <button
              type="button"
              onClick={() => onSynthVoiceChange('guitar')}
              className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                synthVoice === 'guitar'
                  ? 'bg-[#2b2d33] text-[#f5f7fa] font-semibold'
                  : 'text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              Clean Guitar
            </button>
          </div>

          {/* Piano / Guitar / Split View Mode */}
          <div className="flex items-center rounded-lg bg-[#17181b] border border-[#363942] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onInstrumentModeChange('piano')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                instrumentMode === 'piano'
                  ? 'bg-[#2b2d33] text-[#f5f7fa] font-semibold'
                  : 'text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              <Piano className="w-3.5 h-3.5" />
              피아노
            </button>
            <button
              type="button"
              onClick={() => onInstrumentModeChange('guitar')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                instrumentMode === 'guitar'
                  ? 'bg-[#2b2d33] text-[#f5f7fa] font-semibold'
                  : 'text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              <Guitar className="w-3.5 h-3.5" />
              기타 타브
            </button>
            <button
              type="button"
              onClick={() => onInstrumentModeChange('split')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                instrumentMode === 'split'
                  ? 'bg-[#2b2d33] text-[#f5f7fa] font-semibold'
                  : 'text-[#939aa6] hover:text-[#f5f7fa]'
              }`}
            >
              함께 보기
            </button>
          </div>
        </div>
      </div>

      {/* Body: Piano and/or Guitar View */}
      <div className={instrumentMode === 'split' ? 'space-y-6' : ''}>
        {(instrumentMode === 'piano' || instrumentMode === 'split') && (
          <div>
            {instrumentMode === 'split' && (
              <div className="text-xs font-mono uppercase tracking-wider text-[#e8a317] mb-2 flex items-center gap-1.5">
                <Piano className="w-3.5 h-3.5" /> Piano Voicing (건반 보이싱)
              </div>
            )}
            <PianoKeyboard
              root={root}
              quality={quality}
              voicingStyle={voicingStyle}
              onVoicingStyleChange={onVoicingStyleChange}
              preferSharps={preferSharps}
              synthVoice={synthVoice}
              compact={instrumentMode === 'split'}
            />
          </div>
        )}

        {(instrumentMode === 'guitar' || instrumentMode === 'split') && (
          <div className={instrumentMode === 'split' ? 'pt-5 border-t border-[#2e3138]' : ''}>
            {instrumentMode === 'split' && (
              <div className="text-xs font-mono uppercase tracking-wider text-[#e8a317] mb-2 flex items-center gap-1.5">
                <Guitar className="w-3.5 h-3.5" /> Guitar Fretboard & TAB (기타 타브)
              </div>
            )}
            <GuitarFretboard
              root={root}
              quality={quality}
              preferSharps={preferSharps}
              synthVoice={synthVoice}
            />
          </div>
        )}
      </div>
    </section>
  );
};
