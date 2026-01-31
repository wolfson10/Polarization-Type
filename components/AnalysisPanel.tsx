import React, { useMemo } from 'react';
import { WaveState, PolarizationType, Handedness, PropagationDirection } from '../types';
import { analyzePolarization } from '../utils/physicsUtils';
import { Info } from 'lucide-react';
import MathLabel from './MathLabel';

interface AnalysisPanelProps {
  waveState: WaveState;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ waveState }) => {
  const result = useMemo(() => analyzePolarization(waveState), [waveState]);

  // Construct dynamic LaTeX string for the current state
  const latexEquation = useMemo(() => {
    const sign = waveState.direction === PropagationDirection.PLUS_Z ? '-' : '+';
    // Colors match Tailwind: red-400 (#f87171), emerald-400 (#34d399)
    return `\\vec{E} = \\left[ \\textcolor{#f87171}{${waveState.Ex.toFixed(1)} e^{j${waveState.phiX}^\\circ}} \\hat{x} + \\textcolor{#34d399}{${waveState.Ey.toFixed(1)} e^{j${waveState.phiY}^\\circ}} \\hat{y} \\right] e^{${sign}j\\beta z}`;
  }, [waveState]);

  return (
    <div className="bg-surface p-6 rounded-xl border border-zinc-800 h-full flex flex-col">
      <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Info size={16} /> Real-time Analysis
      </h3>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
          <span className="text-xs text-zinc-500 block mb-1">Polarization Type</span>
          <div className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            {result.type}
            <div className={`w-2 h-2 rounded-full ${
              result.type === PolarizationType.LINEAR ? 'bg-orange-500' :
              result.type === PolarizationType.CIRCULAR ? 'bg-emerald-500' : 'bg-purple-500'
            }`} />
          </div>
        </div>

        {result.type !== PolarizationType.LINEAR && (
          <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
            <span className="text-xs text-zinc-500 block mb-1">Handedness (IEEE)</span>
            <div className="text-lg font-medium text-zinc-200">
              {result.handedness}
            </div>
            <p className="text-[10px] text-zinc-500 mt-2 leading-relaxed">
              Determined by curl of right hand fingers from x to y along propagation direction.
            </p>
          </div>
        )}

        {result.type === PolarizationType.LINEAR && (
          <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
            <span className="text-xs text-zinc-500 block mb-1">Tilt Angle (α)</span>
            <div className="text-lg font-medium text-zinc-200">
              {result.tiltAngle.toFixed(1)}°
            </div>
             <p className="text-[10px] text-zinc-500 mt-2 leading-relaxed">
              Angle with respect to the positive x-axis.
            </p>
          </div>
        )}

        {result.type === PolarizationType.ELLIPTICAL && (
          <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
             <span className="text-xs text-zinc-500 block mb-1">Tilt Angle (Ψ)</span>
             <div className="text-lg font-medium text-zinc-200">
               {result.tiltAngle.toFixed(1)}°
             </div>
          </div>
        )}
      </div>
      
      <div className="mt-auto pt-6">
        <p className="text-xs text-zinc-500 font-mono mb-2">Current Wave Equation (Phasor):</p>
        <div className="bg-black/40 rounded-lg p-3 border border-zinc-800 overflow-x-auto">
          <MathLabel latex={latexEquation} className="text-sm" />
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;