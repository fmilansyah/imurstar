import React from 'react';
import { GalaxyState } from '../types';

interface UIOverlayProps {
  currentState: GalaxyState;
  onManualTrigger: (state: GalaxyState) => void;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({ currentState, onManualTrigger }) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-40">
      <div className="absolute top-8 left-8 text-white max-w-md">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-yellow-500">
          I'm Ur Star
        </h1>
        <p className="mt-2 text-red-200 text-sm opacity-80">
          Gesture-Controlled Universe
        </p>
        <div className="mt-4 space-y-2 text-sm text-gray-300 bg-black/60 p-4 rounded backdrop-blur-sm border border-red-500/30">
          <p><span className="text-red-400 font-bold">✌️ Peace Sign:</span> "The moon is beautiful..."</p>
          <p><span className="text-orange-400 font-bold">👌 OK Sign:</span> Heart ❤ + Explosion</p>
          <p><span className="text-yellow-400 font-bold">✋ Open Hand:</span> Rotate Galaxy</p>
        </div>
      </div>

      {/* Fallback Buttons for non-camera users */}
      <div className="absolute bottom-8 left-8 pointer-events-auto flex gap-4">
        <button 
          onClick={() => onManualTrigger(GalaxyState.IDLE)}
          className={`px-4 py-2 rounded border transition-all ${currentState === GalaxyState.IDLE ? 'bg-white text-black' : 'bg-black/50 text-white border-white/30 hover:bg-white/10'}`}
        >
          Reset
        </button>
        <button 
          onClick={() => onManualTrigger(GalaxyState.PEACE)}
          className={`px-4 py-2 rounded border transition-all ${currentState === GalaxyState.PEACE ? 'bg-red-600 text-white border-red-600' : 'bg-black/50 text-white border-red-500/30 hover:bg-red-500/20'}`}
        >
          Peace ✌️
        </button>
        <button 
          onClick={() => onManualTrigger(GalaxyState.OK)}
          className={`px-4 py-2 rounded border transition-all ${currentState === GalaxyState.OK ? 'bg-orange-600 text-white border-orange-600' : 'bg-black/50 text-white border-orange-500/30 hover:bg-orange-500/20'}`}
        >
          Love ❤
        </button>
      </div>
    </div>
  );
};