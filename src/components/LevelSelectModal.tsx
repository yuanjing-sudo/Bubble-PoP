import React from 'react';
import { X, Star, Play, Lock } from 'lucide-react';
import { CHALLENGE_LEVELS } from '../utils/levelsData';
import { PlayerStats } from '../types';
import { audioManager } from '../utils/audio';

interface LevelSelectModalProps {
  stats: PlayerStats;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  stats,
  onSelectLevel,
  onClose
}) => {
  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
      <div className="bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 border border-white/20 rounded-3xl p-6 max-w-2xl w-full shadow-2xl flex flex-col h-[85vh] relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-black text-white tracking-wider flex items-center gap-2">
              🎯 CHALLENGE LEVELS
            </h2>
            <p className="text-xs text-white/60">Complete 30 exciting missions with unique objectives.</p>
          </div>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 p-2.5 rounded-xl text-white transition border border-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Level grid */}
        <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-3 my-4">
          {CHALLENGE_LEVELS.map((level, idx) => {
            const isUnlocked = idx === 0 || (stats.challengeProgress[CHALLENGE_LEVELS[idx - 1].id]?.completed);
            const progress = stats.challengeProgress[level.id];
            const stars = progress?.stars || 0;

            return (
              <button
                key={level.id}
                onClick={() => {
                  if (isUnlocked) {
                    audioManager.playButton();
                    onSelectLevel(level.id);
                  } else {
                    alert("Complete previous level first!");
                  }
                }}
                disabled={!isUnlocked}
                className={`group relative bg-white/10 backdrop-blur-md border rounded-2xl p-4 flex flex-col items-center text-center transition ${isUnlocked ? 'hover:bg-white/20 border-white/20 hover:border-cyan-400/60 active:scale-95 cursor-pointer' : 'opacity-40 border-white/5 cursor-not-allowed'}`}
              >
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-black text-base shadow-lg mb-2">
                  {isUnlocked ? level.id : <Lock className="w-4 h-4" />}
                </div>

                <h4 className="font-bold text-white text-sm line-clamp-1 mb-1">{level.title}</h4>
                <p className="text-[11px] text-white/60 line-clamp-2 mb-3">{level.description}</p>

                {/* Stars */}
                <div className="flex gap-1 mt-auto">
                  {[1, 2, 3].map(s => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${s <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
