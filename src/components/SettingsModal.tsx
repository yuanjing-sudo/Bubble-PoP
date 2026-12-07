import React from 'react';
import { X, Volume2, VolumeX, Music, RotateCcw } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface SettingsModalProps {
  onClose: () => void;
  onResetData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  onResetData
}) => {
  const [sfx, setSfx] = React.useState(audioManager.sfxEnabled);
  const [music, setMusic] = React.useState(audioManager.musicEnabled);

  const toggleSfx = () => {
    const next = !sfx;
    setSfx(next);
    audioManager.sfxEnabled = next;
    audioManager.playButton();
  };

  const toggleMusic = () => {
    const next = !music;
    setMusic(next);
    audioManager.toggleMusic(next);
    audioManager.playButton();
  };

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
      <div className="bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 border border-white/20 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col relative">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <h2 className="text-2xl font-black text-white tracking-wider flex items-center gap-2">
            ⚙️ Settings
          </h2>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 p-2 rounded-xl text-white transition border border-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 mb-6">
          {/* SFX Toggle */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-white font-bold">
              {sfx ? <Volume2 className="w-6 h-6 text-cyan-400" /> : <VolumeX className="w-6 h-6 text-red-400" />}
              <span>Sound Effects</span>
            </div>
            <button
              onClick={toggleSfx}
              className={`w-14 h-8 rounded-full transition-colors relative p-1 ${sfx ? 'bg-gradient-to-r from-cyan-500 to-blue-600' : 'bg-white/20'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform ${sfx ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Music Toggle */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-white font-bold">
              <Music className={`w-6 h-6 ${music ? 'text-pink-400' : 'text-red-400'}`} />
              <span>Background Music</span>
            </div>
            <button
              onClick={toggleMusic}
              className={`w-14 h-8 rounded-full transition-colors relative p-1 ${music ? 'bg-gradient-to-r from-pink-500 to-purple-600' : 'bg-white/20'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform ${music ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* Danger zone / Reset data */}
        <div className="border-t border-white/10 pt-4 flex flex-col gap-2">
          <span className="text-xs text-white/50 font-semibold uppercase tracking-wider">Data Management</span>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to reset all game progress and coins?')) {
                onResetData();
                onClose();
              }
            }}
            className="bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold py-3 px-4 rounded-2xl border border-red-500/40 flex items-center justify-center gap-2 transition active:scale-95"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Progress
          </button>
        </div>
      </div>
    </div>
  );
};
