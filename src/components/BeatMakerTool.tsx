import React, { useCallback, useEffect, useState } from 'react';
import { audioEngine } from '../audio/audioEngine';
import { BEAT_PRESETS } from '../data/beats';
import { PROGRESSION_PRESETS } from '../data/progressions';
import {
  AppTab,
  BeatPreset,
  ChordSlot,
  DrumPattern,
  DrumTrackId,
  EpFxSettings,
  GrooveSettings,
  InstrumentViewMode,
  MixerSettings,
  ProgressionPreset,
  SynthVoiceMode,
} from '../types/music';
import { BeatSequencer } from './BeatSequencer';
import { FoundationsSection } from './FoundationsSection';
import { HeaderTransport } from './HeaderTransport';
import { ProgressionLab } from './ProgressionLab';
import { TheorySection } from './TheorySection';

interface BeatMakerToolProps {
  onBackHome: () => void;
}

function cloneSlots(slots: Array<Omit<ChordSlot, 'id'>>): ChordSlot[] {
  return slots.map((s, idx) => ({
    ...s,
    id: `slot-${idx}-${s.root}-${s.quality}-${Math.random().toString(36).slice(2, 6)}`,
  }));
}

function cloneDrumPattern(pattern: DrumPattern): DrumPattern {
  return {
    kick: [...pattern.kick],
    snare: [...pattern.snare],
    rim: [...pattern.rim],
    chh: [...pattern.chh],
    ohh: [...pattern.ohh],
    shaker: [...pattern.shaker],
  };
}

const INITIAL_PROG = PROGRESSION_PRESETS[0]; // Midnight Rhodes (Eb Neo-Soul)
const INITIAL_BEAT = BEAT_PRESETS[1]; // J Dilla / Drunk Beat

export const BeatMakerTool: React.FC<BeatMakerToolProps> = ({ onBackHome }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('progression');
  const [instrumentMode, setInstrumentMode] = useState<InstrumentViewMode>('piano');
  const [synthVoice, setSynthVoice] = useState<SynthVoiceMode>('ep');

  // Shared Progression State
  const [activePresetId, setActivePresetId] = useState<string | null>(INITIAL_PROG.id);
  const [keyRoot, setKeyRoot] = useState<number>(INITIAL_PROG.keyRoot);
  const [slots, setSlots] = useState<ChordSlot[]>(() => cloneSlots(INITIAL_PROG.slots));

  // Shared Drum Sequencer State
  const [activeBeatId, setActiveBeatId] = useState<string>(INITIAL_BEAT.id);
  const [isCustomBeat, setIsCustomBeat] = useState<boolean>(false);
  const [drumPattern, setDrumPattern] = useState<DrumPattern>(() =>
    cloneDrumPattern(INITIAL_BEAT.pattern)
  );
  const [trackMutes, setTrackMutes] = useState<Record<DrumTrackId, boolean>>({
    kick: false,
    snare: false,
    rim: false,
    chh: false,
    ohh: false,
    shaker: false,
  });
  const [trackSolos, setTrackSolos] = useState<Record<DrumTrackId, boolean>>({
    kick: false,
    snare: false,
    rim: false,
    chh: false,
    ohh: false,
    shaker: false,
  });

  // Shared Groove, EP FX & Mixer State
  const [groove, setGroove] = useState<GrooveSettings>({
    bpm: INITIAL_PROG.bpm,
    swing: INITIAL_BEAT.swing,
    snareLaybackMs: INITIAL_BEAT.snareLaybackMs,
    hatDriftMs: INITIAL_BEAT.hatDriftMs,
  });

  const [epFx, setEpFx] = useState<EpFxSettings>({
    tine: 0.62,
    tremoloDepth: 0.3,
    tremoloRate: 3.4,
    wobble: 0.14,
    lpfCutoff: 3900,
    reverb: 0.34,
    strumMs: 22,
  });

  const [mixer, setMixer] = useState<MixerSettings>({
    epEnabled: true,
    epVolume: 0.86,
    drumsEnabled: true,
    drumsVolume: 0.84,
    vinylEnabled: true,
    vinylVolume: 0.26,
  });

  // Live Transport Visual Sync State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentDrumStep, setCurrentDrumStep] = useState(-1);
  const [playingChordIndex, setPlayingChordIndex] = useState(-1);

  // Sync React state -> Web Audio Engine
  useEffect(() => {
    audioEngine.setProgression(slots);
  }, [slots]);

  useEffect(() => {
    audioEngine.setDrumPattern(drumPattern);
  }, [drumPattern]);

  useEffect(() => {
    audioEngine.setTrackStates(trackMutes, trackSolos);
  }, [trackMutes, trackSolos]);

  useEffect(() => {
    audioEngine.setGroove(groove);
  }, [groove]);

  useEffect(() => {
    audioEngine.setEpFx(epFx);
  }, [epFx]);

  useEffect(() => {
    audioEngine.setMixer(mixer);
  }, [mixer]);

  useEffect(() => {
    audioEngine.setSynthVoice(synthVoice);
  }, [synthVoice]);

  useEffect(() => {
    const unsub = audioEngine.subscribe((s) => {
      setIsPlaying(s.isPlaying);
      setCurrentDrumStep(s.drumStep);
      setPlayingChordIndex(s.chordIndex);
    });
    return () => {
      unsub();
      audioEngine.stop();
      audioEngine.stopPreviewSequence();
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.stop();
      return;
    }
    const nextMixer: MixerSettings = { ...mixer, epEnabled: true, drumsEnabled: true };
    setMixer(nextMixer);
    audioEngine.setMixer(nextMixer);
    void audioEngine.start();
  }, [isPlaying, mixer]);

  const handleToggleBeatOnlyPlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.stop();
      return;
    }
    const nextMixer: MixerSettings = { ...mixer, epEnabled: false, drumsEnabled: true };
    setMixer(nextMixer);
    audioEngine.setMixer(nextMixer);
    void audioEngine.start();
  }, [isPlaying, mixer]);

  const handleToggleProgressionPlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.stop();
      return;
    }
    const nextMixer: MixerSettings = { ...mixer, epEnabled: true, drumsEnabled: false };
    setMixer(nextMixer);
    audioEngine.setMixer(nextMixer);
    void audioEngine.start();
  }, [isPlaying, mixer]);

  // Spacebar play/stop shortcut (ignores inputs/buttons/selects)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
        return;
      }
      e.preventDefault();
      handleTogglePlay();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay]);

  const handleGrooveChange = (patch: Partial<GrooveSettings>) => {
    setGroove((prev) => ({ ...prev, ...patch }));
  };

  const handleEpFxChange = (patch: Partial<EpFxSettings>) => {
    setEpFx((prev) => ({ ...prev, ...patch }));
  };

  const handleMixerChange = (patch: Partial<MixerSettings>) => {
    setMixer((prev) => ({ ...prev, ...patch }));
  };

  const handleLoadBeatPreset = (preset: BeatPreset, alsoLoadProgression = false) => {
    setActiveBeatId(preset.id);
    setIsCustomBeat(false);
    setDrumPattern(cloneDrumPattern(preset.pattern));
    setGroove({
      bpm: preset.bpm,
      swing: preset.swing,
      snareLaybackMs: preset.snareLaybackMs,
      hatDriftMs: preset.hatDriftMs,
    });
    if (alsoLoadProgression) {
      const matchedProg = PROGRESSION_PRESETS.find((p) => p.id === preset.recommendedProgressionId);
      if (matchedProg) {
        setActivePresetId(matchedProg.id);
        setKeyRoot(matchedProg.keyRoot);
        setSlots(cloneSlots(matchedProg.slots));
      }
      setMixer((prev) => ({ ...prev, epEnabled: true, drumsEnabled: true }));
      if (!isPlaying) {
        void audioEngine.start();
      }
    }
  };

  const handleLoadProgressionPreset = (preset: ProgressionPreset) => {
    setActivePresetId(preset.id);
    setKeyRoot(preset.keyRoot);
    setSlots(cloneSlots(preset.slots));
    setGroove((prev) => ({
      ...prev,
      bpm: preset.bpm,
      swing: preset.swing,
    }));
  };

  const handleLoadMatchedBeat = (preset: ProgressionPreset) => {
    const matchedBeat = BEAT_PRESETS.find((b) => b.id === preset.recommendedBeatId);
    if (!matchedBeat) return;
    setActiveBeatId(matchedBeat.id);
    setIsCustomBeat(false);
    setDrumPattern(cloneDrumPattern(matchedBeat.pattern));
    setGroove({
      bpm: preset.bpm,
      swing: matchedBeat.swing,
      snareLaybackMs: matchedBeat.snareLaybackMs,
      hatDriftMs: matchedBeat.hatDriftMs,
    });
  };

  const handleSendToLab = (
    nextSlots: Array<Omit<ChordSlot, 'id'>>,
    nextKeyRoot: number,
    nextBpm: number
  ) => {
    setActivePresetId(null);
    setKeyRoot(nextKeyRoot);
    setSlots(cloneSlots(nextSlots));
    setGroove((prev) => ({ ...prev, bpm: nextBpm }));
    setActiveTab('progression');
  };

  const handleBackHome = () => {
    audioEngine.stop();
    audioEngine.stopPreviewSequence();
    onBackHome();
  };

  const activeProgressionTitle =
    PROGRESSION_PRESETS.find((p) => p.id === activePresetId)?.title ?? '커스텀 코드진행';
  const activeBeatName = isCustomBeat
    ? `${BEAT_PRESETS.find((b) => b.id === activeBeatId)?.name ?? 'Custom'} (수정됨)`
    : (BEAT_PRESETS.find((b) => b.id === activeBeatId)?.name ?? 'Custom Beat');

  return (
    <div className="min-h-screen flex flex-col bg-[#17181b] text-[#f5f7fa]">
      <HeaderTransport
        onBackHome={handleBackHome}
        activeTab={activeTab}
        onTabChange={(tab) => {
          audioEngine.stopPreviewSequence();
          setActiveTab(tab);
        }}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        currentDrumStep={currentDrumStep}
        playingChordIndex={playingChordIndex}
        progressionTitle={activeProgressionTitle}
        slots={slots}
        keyRoot={keyRoot}
        beatName={activeBeatName}
        groove={groove}
        onGrooveChange={handleGrooveChange}
        mixer={mixer}
        onMixerChange={handleMixerChange}
        epFx={epFx}
        onEpFxChange={handleEpFxChange}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'theory' && (
          <TheorySection
            instrumentMode={instrumentMode}
            onInstrumentModeChange={setInstrumentMode}
            synthVoice={synthVoice}
            onSynthVoiceChange={setSynthVoice}
            onSendToLab={handleSendToLab}
          />
        )}

        {activeTab === 'foundations' && (
          <FoundationsSection
            instrumentMode={instrumentMode}
            onInstrumentModeChange={setInstrumentMode}
            synthVoice={synthVoice}
            onSynthVoiceChange={setSynthVoice}
            onSendToLab={handleSendToLab}
          />
        )}

        {activeTab === 'progression' && (
          <ProgressionLab
            slots={slots}
            keyRoot={keyRoot}
            activePresetId={activePresetId}
            activeBeatId={activeBeatId}
            isCustomBeat={isCustomBeat}
            isPlaying={isPlaying}
            playingChordIndex={playingChordIndex}
            instrumentMode={instrumentMode}
            onInstrumentModeChange={setInstrumentMode}
            synthVoice={synthVoice}
            onSynthVoiceChange={setSynthVoice}
            epFx={epFx}
            onEpFxChange={handleEpFxChange}
            onSlotsChange={(next) => {
              setActivePresetId(null);
              setSlots(next);
            }}
            onKeyRootChange={setKeyRoot}
            onLoadPreset={handleLoadProgressionPreset}
            onLoadMatchedBeat={handleLoadMatchedBeat}
            onTogglePlay={handleToggleProgressionPlay}
          />
        )}

        {activeTab === 'sequencer' && (
          <BeatSequencer
            pattern={drumPattern}
            activeBeatId={activeBeatId}
            trackMutes={trackMutes}
            trackSolos={trackSolos}
            groove={groove}
            mixer={mixer}
            isPlaying={isPlaying}
            currentStep={currentDrumStep}
            progression={slots}
            keyRoot={keyRoot}
            activeProgressionId={activePresetId}
            playingChordIndex={playingChordIndex}
            onPatternChange={(next) => {
              setIsCustomBeat(true);
              setDrumPattern(next);
            }}
            onSelectBeatPreset={handleLoadBeatPreset}
            onToggleMute={(track) =>
              setTrackMutes((prev) => ({ ...prev, [track]: !prev[track] }))
            }
            onToggleSolo={(track) =>
              setTrackSolos((prev) => ({ ...prev, [track]: !prev[track] }))
            }
            onGrooveChange={handleGrooveChange}
            onMixerChange={handleMixerChange}
            onLoadProgression={handleLoadProgressionPreset}
            onTogglePlay={handleToggleBeatOnlyPlay}
          />
        )}
      </main>

      <footer className="border-t border-[#2b2d33] py-4 text-center text-[11px] text-[#7c8390]">
        BeatMaker · Web Audio API 실시간 Rhodes Mk1 EP & Neo-Soul Drum Studio · Space 키로 루프 재생/정지
      </footer>
    </div>
  );
};
