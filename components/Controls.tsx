import React from 'react';
import { WaveState, SimulationPreset, PropagationDirection } from '../types';
import { Check, Lock } from 'lucide-react';
import MathLabel from './MathLabel';

interface ControlsProps {
  presets: SimulationPreset[];
  activePresetName: string;
  onSelectPreset: (preset: SimulationPreset) => void;
  waveState: WaveState;
}

const Controls: React.FC<ControlsProps> = ({ presets, activePresetName, onSelectPreset, waveState }) => {
  return (
    <div className="bg-surface p-6 rounded-xl border border-zinc-800 flex flex-col gap-6">
      <div>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          Select Exercise
        </h3>
        <div className="space-y-2">
          {presets.map((preset) => {
            const isActive = activePresetName === preset.name;
            return (
              <button
                key={preset.name}
                onClick={() => onSelectPreset(preset)}
                className={`w-full text-left p-3 rounded-lg border transition-all duration-200 flex items-center justify-between group ${
                  isActive 
                    ? 'bg-primary/10 border-primary/50 ring-1 ring-primary/20' 
                    : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                <div>
                   <div className={`text-sm font-medium ${isActive ? 'text-blue-400' : 'text-zinc-300'}`}>
                     {preset.name}
                   </div>
                   <div className="text-zinc-500 mt-1 pl-1">
                     <MathLabel latex={preset.equation} className="text-xs" />
                   </div>
                </div>
                {isActive && <Check size={16} className="text-blue-500" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-zinc-800" />

      <div>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Lock size={14} /> Locked Parameters
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black/40 p-3 rounded border border-zinc-800/50">
            <span className="text-[10px] text-zinc-500 uppercase block mb-1">Amplitudes (E0)</span>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-zinc-400">Ex</span>
              <span className="font-mono text-sm text-red-400">{waveState.Ex.toFixed(3)}</span>
            </div>
            <div className="flex justify-between items-baseline mt-1">
              <span className="text-xs text-zinc-400">Ey</span>
              <span className="font-mono text-sm text-emerald-400">{waveState.Ey.toFixed(3)}</span>
            </div>
          </div>

          <div className="bg-black/40 p-3 rounded border border-zinc-800/50">
            <span className="text-[10px] text-zinc-500 uppercase block mb-1">Phases (φ)</span>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-zinc-400">φx</span>
              <span className="font-mono text-sm text-blue-400">{waveState.phiX}°</span>
            </div>
            <div className="flex justify-between items-baseline mt-1">
              <span className="text-xs text-zinc-400">φy</span>
              <span className="font-mono text-sm text-blue-400">{waveState.phiY}°</span>
            </div>
          </div>
          
          <div className="col-span-2 bg-black/40 p-3 rounded border border-zinc-800/50">
             <span className="text-[10px] text-zinc-500 uppercase block mb-1">Propagation</span>
             <div className="flex justify-between items-center">
               <span className="text-xs text-zinc-300">Direction</span>
               <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                 {waveState.direction === PropagationDirection.PLUS_Z ? '+z' : '-z'}
               </span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;