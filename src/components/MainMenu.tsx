import React, { useState } from 'react';
import { Play, ShoppingBag, Gift, Settings, Trophy, Sparkles, Clock, Target, Compass } from 'lucide-react';
import { GameMode, PlayerStats } from '../types';
import { audioManager } from '../utils/audio';

interface MainMenuProps {
  stats: PlayerStats;
  onStartGame: (mode: GameMode, challengeLevelId?: number) => void;
  onOpenShop: () => void;
  onOpenDaily: () => void;
  onOpenSettings: () => void;
  onOpenLevels: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  stats,
  onStartGame,
  onOpenShop,
  onOpenDaily,
  onOpenSettings,
  onOpenLevels
}) => {
  const [modeSelectOpen, setModeSelectOpen] = useState(false);

  const handlePlayClick = () => {
    audioManager.playButton();
    setModeSelectOpen(true);
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-950 flex flex-col items-center justify-between p-6 select-none overflow-hidden z-10">
      {/* Background decorative glow spots */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-pink-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Top Bar Stats */}
      <div className="w-full max-w-md flex items-center justify-between z-10 pt-2">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-xl">
          <span className="text-yellow-400 text-lg">🪙</span>
          <span className="text-white font-black">{stats.coins}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { audioManager.playButton(); onOpenDaily(); }}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 p-2.5 rounded-2xl text-white shadow-xl transition active:scale-95"
            title="Daily Rewards"
          >
            <Gift className="w-5 h-5 text-yellow-300" />
          </button>
          <button
            onClick={() => { audioManager.playButton(); onOpenSettings(); }}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 p-2.5 rounded-2xl text-white shadow-xl transition active:scale-95"
            title="Settings"
          >
            <Settings className="w-5 h-5 text-cyan-300" />
          </button>
        </div>
      </div>

      {/* Center Title & Hero */}
      <div className="flex flex-col items-center text-center z-10 my-auto">
        <div className="relative mb-3">
          <span className="text-6xl sm:text-7xl mb-2 block animate-bounce">🫧</span>
          <div className="absolute inset-0 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 tracking-tight drop-shadow-lg mb-2">
          POP THE BUBBLES
        </h1>
        <p className="text-sm sm:text-base text-white/70 max-w-xs mb-8">
          The ultimate 2D arcade bubble popping experience with chain reactions & special effects!
        </p>

        {!modeSelectOpen ? (
          <div className="flex flex-col gap-4 w-full max-w-xs">
            <button
              onClick={handlePlayClick}
              className="group relative bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white font-black py-4 px-8 rounded-3xl shadow-2xl transition active:scale-95 border-2 border-white/40 flex items-center justify-center gap-3 text-xl tracking-wider"
            >
              <Play className="w-6 h-6 fill-current group-hover:scale-110 transition" /> PLAY NOW
            </button>

            <button
              onClick={() => { audioManager.playButton(); onOpenShop(); }}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold py-3.5 px-6 rounded-2xl shadow-xl transition active:scale-95 border border-white/30 flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-5 h-5 text-pink-300" /> Shop & Skins
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 w-full max-w-sm animate-fadeIn">
            <span className="text-xs uppercase font-extrabold tracking-widest text-cyan-300 mb-1">Select Game Mode</span>
            
            <button
              onClick={() => { audioManager.playButton(); onStartGame('endless'); }}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold p-3.5 rounded-2xl shadow-xl flex items-center gap-4 transition active:scale-95 border border-white/30 text-left"
            >
              <span className="text-2xl bg-white/20 p-2.5 rounded-xl">🫧</span>
              <div>
                <h4 className="font-black text-base">Endless Pop</h4>
                <p className="text-xs text-white/70">Continuous arcade waves & high scores</p>
              </div>
            </button>

            <button
              onClick={() => { audioManager.playButton(); onStartGame('time_attack'); }}
              className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold p-3.5 rounded-2xl shadow-xl flex items-center gap-4 transition active:scale-95 border border-white/30 text-left"
            >
              <span className="text-2xl bg-white/20 p-2.5 rounded-xl">⏱️</span>
              <div>
                <h4 className="font-black text-base">Time Attack (60s)</h4>
                <p className="text-xs text-white/70">Pop as many as possible before time expires</p>
              </div>
            </button>

            <button
              onClick={() => { audioManager.playButton(); onOpenLevels(); }}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold p-3.5 rounded-2xl shadow-xl flex items-center gap-4 transition active:scale-95 border border-white/30 text-left"
            >
              <span className="text-2xl bg-white/20 p-2.5 rounded-xl">🎯</span>
              <div>
                <h4 className="font-black text-base">Challenge Levels (30)</h4>
                <p className="text-xs text-white/70">Progressive missions with specific goals</p>
              </div>
            </button>

            <button
              onClick={() => { audioManager.playButton(); onStartGame('zen'); }}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold p-3.5 rounded-2xl shadow-xl flex items-center gap-4 transition active:scale-95 border border-white/30 text-left"
            >
              <span className="text-2xl bg-white/20 p-2.5 rounded-xl">🌿</span>
              <div>
                <h4 className="font-black text-base">Zen Pop</h4>
                <p className="text-xs text-white/70">Relaxing endless popping with no pressure</p>
              </div>
            </button>

            <button
              onClick={() => setModeSelectOpen(false)}
              className="mt-2 text-xs text-white/60 hover:text-white underline font-semibold"
            >
              Back to Main Menu
            </button>
          </div>
        )}
      </div>

      {/* Footer stats badge */}
      <div className="w-full max-w-md flex justify-between items-center bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-2xl text-xs text-white/80 shadow-xl z-10">
        <div>Highest Score: <strong className="text-yellow-300">{stats.highestScore}</strong></div>
        <div>Best Combo: <strong className="text-cyan-300">{stats.bestCombo}x</strong></div>
        <div>Popped: <strong className="text-pink-300">{stats.totalBubblesPopped}</strong></div>
      </div>
    </div>
  );
};
