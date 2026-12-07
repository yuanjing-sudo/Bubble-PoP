import React from 'react';
import { Pause, Zap, Magnet, Sparkles, Clock, Target } from 'lucide-react';
import { GameMode, PlayerStats } from '../types';

interface HUDProps {
  score: number;
  wave: number;
  combo: number;
  coins: number;
  gameMode: GameMode;
  timeLeft: number;
  challengeObjective?: { title: string; current: number; target: number };
  stats: PlayerStats;
  onPause: () => void;
  onUsePowerUp: (type: 'vacuum' | 'megaPop' | 'slowMotion' | 'colorBlast') => void;
  slowMotionActive: boolean;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  wave,
  combo,
  coins,
  gameMode,
  timeLeft,
  challengeObjective,
  stats,
  onPause,
  onUsePowerUp,
  slowMotionActive
}) => {
  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex flex-col pointer-events-none select-none z-20">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onPause}
            className="pointer-events-auto bg-white/10 hover:bg-white/20 backdrop-blur-md p-2.5 rounded-2xl text-white shadow-lg transition active:scale-95 border border-white/20"
          >
            <Pause className="w-5 h-5" />
          </button>
          
          <div className="bg-white/10 hover:bg-white/15 backdrop-blur-md px-4 py-2 rounded-2xl text-white shadow-lg border border-white/20 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Score</span>
            <span className="text-xl font-black tracking-tight text-yellow-300 drop-shadow">{score}</span>
          </div>

          {gameMode === 'endless' && (
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl text-white shadow-lg border border-white/20 flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Wave</span>
              <span className="text-xl font-black tracking-tight text-cyan-300 drop-shadow">{wave}</span>
            </div>
          )}

          {gameMode === 'time_attack' && (
            <div className={`bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl text-white shadow-lg border border-white/20 flex items-center gap-2 ${timeLeft <= 10 ? 'animate-pulse bg-red-500/30 border-red-500/50' : ''}`}>
              <Clock className="w-5 h-5 text-red-400" />
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Time</span>
                <span className="text-xl font-black tracking-tight text-red-300 drop-shadow">{timeLeft}s</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl text-white shadow-lg border border-white/20 flex items-center gap-2">
            <span className="text-yellow-400 text-lg">🪙</span>
            <span className="text-lg font-black tracking-tight text-yellow-300">{coins}</span>
          </div>
        </div>
      </div>

      {/* Combo banner */}
      {combo > 1 && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce">
          <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-black px-6 py-1.5 rounded-full shadow-2xl border-2 border-white/40 tracking-wider text-lg uppercase">
            {combo >= 8 ? 'UNBELIEVABLE! 🔥' : combo >= 5 ? 'MEGA COMBO! ⚡' : combo >= 3 ? 'SUPER CHAIN! ✨' : 'GREAT! 👍'}
          </div>
          <span className="text-xs text-yellow-300 font-bold drop-shadow mt-0.5">{combo}x Multiplier</span>
        </div>
      )}

      {/* Challenge Objective Banner */}
      {gameMode === 'challenge' && challengeObjective && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-md px-5 py-2 rounded-2xl border border-white/20 text-white flex items-center gap-4 shadow-xl">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-medium text-cyan-200">{challengeObjective.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-28 bg-white/20 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full transition-all duration-300"
                style={{ width: `${Math.min(100, (challengeObjective.current / challengeObjective.target) * 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-yellow-300">{challengeObjective.current}/{challengeObjective.target}</span>
          </div>
          <div className="flex items-center gap-1.5 text-red-300 text-xs font-bold pl-2 border-l border-white/20">
            <Clock className="w-3.5 h-3.5" />
            <span>{timeLeft}s</span>
          </div>
        </div>
      )}

      {/* Power-ups bar at bottom */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 pointer-events-auto">
        <button
          onClick={() => onUsePowerUp('vacuum')}
          disabled={stats.powerUps.vacuum <= 0}
          className="group relative bg-white/15 hover:bg-white/25 backdrop-blur-md p-3.5 rounded-2xl text-white shadow-xl border border-white/30 transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex flex-col items-center"
          title="Bubble Vacuum: Pulls nearby bubbles together"
        >
          <Magnet className="w-6 h-6 text-cyan-300 group-hover:scale-110 transition" />
          <span className="absolute -top-2 -right-2 bg-cyan-500 text-white text-[11px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white/40">
            {stats.powerUps.vacuum}
          </span>
          <span className="text-[9px] font-semibold tracking-wider text-white/80 mt-1">Vacuum</span>
        </button>

        <button
          onClick={() => onUsePowerUp('megaPop')}
          disabled={stats.powerUps.megaPop <= 0}
          className="group relative bg-white/15 hover:bg-white/25 backdrop-blur-md p-3.5 rounded-2xl text-white shadow-xl border border-white/30 transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex flex-col items-center"
          title="Mega Pop: Pops a large area of bubbles"
        >
          <Zap className="w-6 h-6 text-yellow-300 group-hover:scale-110 transition" />
          <span className="absolute -top-2 -right-2 bg-yellow-500 text-white text-[11px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white/40">
            {stats.powerUps.megaPop}
          </span>
          <span className="text-[9px] font-semibold tracking-wider text-white/80 mt-1">Mega</span>
        </button>

        <button
          onClick={() => onUsePowerUp('slowMotion')}
          disabled={stats.powerUps.slowMotion <= 0 || slowMotionActive}
          className="group relative bg-white/15 hover:bg-white/25 backdrop-blur-md p-3.5 rounded-2xl text-white shadow-xl border border-white/30 transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex flex-col items-center"
          title="Slow Motion: Slows bubble movement temporarily"
        >
          <Sparkles className={`w-6 h-6 text-purple-300 group-hover:scale-110 transition ${slowMotionActive ? 'animate-spin text-pink-400' : ''}`} />
          <span className="absolute -top-2 -right-2 bg-purple-500 text-white text-[11px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white/40">
            {stats.powerUps.slowMotion}
          </span>
          <span className="text-[9px] font-semibold tracking-wider text-white/80 mt-1">SlowMo</span>
        </button>

        <button
          onClick={() => onUsePowerUp('colorBlast')}
          disabled={stats.powerUps.colorBlast <= 0}
          className="group relative bg-white/15 hover:bg-white/25 backdrop-blur-md p-3.5 rounded-2xl text-white shadow-xl border border-white/30 transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex flex-col items-center"
          title="Color Blast: Removes every bubble of a random color"
        >
          <span className="text-xl group-hover:scale-110 transition">💥</span>
          <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-[11px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white/40">
            {stats.powerUps.colorBlast}
          </span>
          <span className="text-[9px] font-semibold tracking-wider text-white/80 mt-1">Blast</span>
        </button>
      </div>
    </div>
  );
};
