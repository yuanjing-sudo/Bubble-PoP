import React from 'react';
import { Trophy, RotateCcw, Home, Sparkles } from 'lucide-react';
import { GameMode } from '../types';

interface GameOverModalProps {
  score: number;
  highScore: number;
  bubblesPopped: number;
  coinsEarned: number;
  bestCombo: number;
  isNewBest: boolean;
  gameMode: GameMode;
  levelId?: number;
  challengeSuccess?: boolean;
  onRetry: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  highScore,
  bubblesPopped,
  coinsEarned,
  bestCombo,
  isNewBest,
  gameMode,
  challengeSuccess,
  onRetry,
  onMenu
}) => {
  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
      <div className="bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 border border-white/20 rounded-3xl p-8 max-w-md w-full shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-500/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-pink-500/30 rounded-full blur-3xl pointer-events-none" />

        {gameMode === 'challenge' ? (
          <div className="mb-4">
            <span className="text-5xl mb-2 block">{challengeSuccess ? '🏆' : '💥'}</span>
            <h2 className="text-3xl font-black text-white tracking-wider">
              {challengeSuccess ? 'LEVEL COMPLETE!' : 'LEVEL FAILED'}
            </h2>
          </div>
        ) : (
          <div className="mb-4">
            <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-400 tracking-wider">
              GAME OVER
            </h2>
            {isNewBest && (
              <div className="mt-2 inline-flex items-center gap-1.5 bg-yellow-400/20 border border-yellow-400/40 px-3 py-1 rounded-full text-yellow-300 text-xs font-bold animate-pulse">
                <Sparkles className="w-3.5 h-3.5" /> NEW PERSONAL BEST!
              </div>
            )}
          </div>
        )}

        {/* Score display */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 w-full mb-6 shadow-inner">
          <span className="text-xs uppercase tracking-widest text-white/60 font-bold block mb-1">Final Score</span>
          <span className="text-5xl font-black text-yellow-300 drop-shadow tracking-tight">{score}</span>
          <div className="mt-3 pt-3 border-t border-white/10 flex justify-between text-xs text-white/80">
            <span>High Score: <strong className="text-white">{highScore}</strong></span>
            <span>Best Combo: <strong className="text-cyan-300">{bestCombo}x</strong></span>
          </div>
        </div>

        {/* Stats breakdown */}
        <div className="grid grid-cols-2 gap-3 w-full mb-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-2xl mb-1">🫧</span>
            <span className="text-lg font-black text-white">{bubblesPopped}</span>
            <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider">Bubbles Popped</span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-2xl mb-1">🪙</span>
            <span className="text-lg font-black text-yellow-300">+{coinsEarned}</span>
            <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider">Coins Earned</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 w-full">
          <button
            onClick={onRetry}
            className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition active:scale-95 border border-white/30"
          >
            <RotateCcw className="w-5 h-5" /> Play Again
          </button>
          <button
            onClick={onMenu}
            className="bg-white/15 hover:bg-white/25 text-white font-bold py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition active:scale-95 border border-white/30 backdrop-blur-md"
          >
            <Home className="w-5 h-5" /> Menu
          </button>
        </div>
      </div>
    </div>
  );
};
