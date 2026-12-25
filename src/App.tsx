import { useState } from 'react';
import { audioEngine } from './audio/audioEngine';
import { auditionSynth } from './audio/auditionSynth';
import { BeatMakerTool } from './components/BeatMakerTool';
import { SoundCheckTool } from './components/SoundCheckTool';
import { StudioHome } from './components/StudioHome';
import { StudioToolId } from './types/music';

export function App() {
  const [activeTool, setActiveTool] = useState<StudioToolId>('home');

  const handleNavigate = (nextTool: StudioToolId) => {
    audioEngine.stop();
    audioEngine.stopPreviewSequence();
    auditionSynth.stop();
    setActiveTool(nextTool);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (activeTool === 'beatmaker') {
    return <BeatMakerTool onBackHome={() => handleNavigate('home')} />;
  }

  if (activeTool === 'soundcheck') {
    return <SoundCheckTool onBackHome={() => handleNavigate('home')} />;
  }

  return <StudioHome onSelectTool={(tool) => handleNavigate(tool)} />;
}

export default App;
