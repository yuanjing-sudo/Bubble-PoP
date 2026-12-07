import React from 'react';
import { X, Gift, Sparkles } from 'lucide-react';
import { PlayerStats } from '../types';
import { audioManager } from '../utils/audio';

interface DailyRewardModalProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  stats,
  onUpdateStats,
  onClose
}) => {
  const today = new Date().toDateString();
  const canClaim = stats.lastDailyClaim !== today;

  const handleClaim = () => {
    audioManager.playWaveComplete();
    const streak = stats.lastDailyClaim 
      ? (new Date().getTime() - new Date(stats.lastDailyClaim).getTime() < 48 * 3600 * 1000 ? stats.dailyStreak + 1 : 1)
      : 1;

    const rewardCoins = 100 + streak * 25;

    const updated: PlayerStats = {
      ...stats,
      coins: stats.coins + rewardCoins,
      lastDailyClaim: today,
      dailyStreak: streak,
      powerUps: {
        ...stats.powerUps,
        vacuum: stats.powerUps.vacuum + 1,
        megaPop: stats.powerUps.megaPop + 1
      }
    };

    onUpdateStats(updated);
  };

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
      <div className="bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 border border-white/20 rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-yellow-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="bg-gradient-to-tr from-yellow-400 to-amber-500 p-4 rounded-3xl text-slate-950 shadow-xl mb-4 animate-bounce">
          <Gift className="w-10 h-10" />
        </div>

        <h2 className="text-2xl font-black text-white tracking-wider mb-1">DAILY REWARD</h2>
        <p className="text-xs text-white/70 mb-6">Come back every day for free coins and power-ups!</p>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 w-full mb-6 flex flex-col items-center">
          <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider mb-1">Current Streak</span>
          <span className="text-3xl font-black text-white flex items-center gap-2">
            🔥 {stats.dailyStreak} Days
          </span>
        </div>

        <button
          onClick={handleClaim}
          disabled={!canClaim}
          className="w-full bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-slate-950 font-black py-4 px-6 rounded-2xl shadow-xl transition active:scale-95 disabled:opacity-50 disabled:pointer-events-none mb-3 flex items-center justify-center gap-2 text-base"
        >
          <Sparkles className="w-5 h-5" /> {canClaim ? 'Claim Daily Reward (+150 Coins)' : 'Already Claimed Today!'}
        </button>

        <button
          onClick={onClose}
          className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-6 rounded-2xl transition border border-white/20"
        >
          Close
        </button>
      </div>
    </div>
  );
};
