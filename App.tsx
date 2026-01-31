import React, { useState } from 'react';
import WaveCanvas from './components/WaveCanvas';
import Controls from './components/Controls';
import AnalysisPanel from './components/AnalysisPanel';
import GeminiTutor from './components/GeminiTutor';
import { WaveState, PropagationDirection, SimulationPreset } from './types';
import { Atom, BookOpen, Sparkles } from 'lucide-react';

// Specific presets from the prompt's question
const PRESETS: SimulationPreset[] = [
  {
    name: "Question A",
    description: "Linear Polarization",
    equation: "E = E_0 (\\hat{x} - \\hat{y}) e^{+j \\beta z}",
    state: {
      Ex: 1,
      Ey: 1, 
      phiX: 0,
      phiY: 180, // -y_hat
      direction: PropagationDirection.MINUS_Z, // +j beta z
      omega: 1
    }
  },
  {
    name: "Question B",
    description: "Linear Polarization",
    equation: "E = E_0 (\\hat{x} - \\sqrt{3} \\hat{y}) e^{-j \\beta z}",
    state: {
      Ex: 1,
      Ey: 1.732, // sqrt(3)
      phiX: 0,
      phiY: 180, // -sqrt(3)y_hat
      direction: PropagationDirection.PLUS_Z, // -j beta z
      omega: 1
    }
  },
  {
    name: "Question C",
    description: "Circular/Elliptical",
    equation: "E = E_0 (j \\hat{x} - \\hat{y}) e^{+j \\beta z}",
    state: {
      Ex: 1,
      Ey: 1,
      phiX: 90, // j x_hat
      phiY: 180, // - y_hat
      direction: PropagationDirection.MINUS_Z, // +j beta z
      omega: 1
    }
  }
];

const App: React.FC = () => {
  // Default to Question A
  const [currentPresetName, setCurrentPresetName] = useState<string>(PRESETS[0].name);
  const [waveState, setWaveState] = useState<WaveState>(PRESETS[0].state);

  const handlePresetSelect = (preset: SimulationPreset) => {
    setCurrentPresetName(preset.name);
    setWaveState(preset.state);
  };

  return (
    <div className="min-h-screen bg-background text-zinc-100 font-sans selection:bg-accent/30">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/10 rounded-lg">
              <Atom className="text-blue-500" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">Polaris</h1>
              <p className="text-xs text-zinc-500">Wave Polarization Lab</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <a 
              href="https://ai.google.dev" 
              target="_blank" 
              rel="noreferrer" 
              className="text-xs text-zinc-500 hover:text-accent transition-colors flex items-center gap-1"
            >
              Powered by Gemini <Sparkles size={10} />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Visualizer & Controls */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-surface rounded-2xl border border-zinc-800 p-1 shadow-2xl shadow-black/50">
            <div className="relative aspect-square md:aspect-video w-full bg-black rounded-xl overflow-hidden">
               <WaveCanvas waveState={waveState} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Controls 
              presets={PRESETS}
              activePresetName={currentPresetName}
              onSelectPreset={handlePresetSelect}
              waveState={waveState}
            />
            <AnalysisPanel waveState={waveState} />
          </div>
        </div>

        {/* Right Column: AI Tutor */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 rounded-xl border border-indigo-500/20 p-6">
             <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
               <BookOpen size={20} className="text-indigo-400"/>
               Exercise Mode
             </h2>
             <p className="text-sm text-zinc-400 leading-relaxed">
               Select a problem from the list to visualize the wave. The parameters are locked to the exercise specifications.
               <br/><br/>
               <span className="text-indigo-300">Observe the polarization type and handedness for each case.</span>
             </p>
          </div>
          
          <GeminiTutor />
        </div>
      </main>
    </div>
  );
};

export default App;