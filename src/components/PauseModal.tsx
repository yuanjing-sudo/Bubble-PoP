import React from 'react';
import { Play, RotateCcw, Home } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onMenu
}) => {
  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
      <div className="bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 border border-white/20 rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-300 mb-6 tracking-wider">
          GAME PAUSED
        </h2>

        <div className="flex flex-col gap-3.5 w-full">
          <button
            onClick={onResume}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center gap-3 transition active:scale-95 border border-white/30 text-lg"
          >
            <Play className="w-5 h-5 fill-current" /> Resume
          </button>

          <button
            onClick={onRestart}
            className="bg-white/15 hover:bg-white/25 text-white font-bold py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center gap-3 transition active:scale-95 border border-white/30 backdrop-blur-md text-lg"
          >
            <RotateCcw className="w-5 h-5" /> Restart
          </button>

          <button
            onClick={onMenu}
            className="bg-white/10 hover:bg-white/20 text-white/80 hover:text-white font-bold py-3 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-3 transition active:scale-95 border border-white/20 backdrop-blur-md"
          >
            <Home className="w-5 h-5" /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
