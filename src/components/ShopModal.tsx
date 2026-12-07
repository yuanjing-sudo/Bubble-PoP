import React, { useState } from 'react';
import { X, ShoppingBag, Sparkles, Check, Lock } from 'lucide-react';
import { PlayerStats } from '../types';
import { SHOP_ITEMS } from '../utils/storage';
import { audioManager } from '../utils/audio';

interface ShopModalProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  stats,
  onUpdateStats,
  onClose
}) => {
  const [tab, setTab] = useState<'skins' | 'themes' | 'effects' | 'powerups'>('skins');

  const handleBuySkinThemeEffect = (item: typeof SHOP_ITEMS[0]) => {
    audioManager.playButton();
    const isUnlocked = item.type === 'skin' 
      ? stats.unlockedSkins.includes(item.id)
      : item.type === 'theme'
      ? stats.unlockedThemes.includes(item.id)
      : stats.unlockedEffects.includes(item.id);

    if (isUnlocked) {
      // Equip
      const updated = { ...stats };
      if (item.type === 'skin') updated.currentSkin = item.id;
      if (item.type === 'theme') updated.currentTheme = item.id;
      if (item.type === 'effect') updated.currentEffect = item.id;
      onUpdateStats(updated);
    } else {
      // Purchase
      if (stats.coins >= item.price) {
        const updated = {
          ...stats,
          coins: stats.coins - item.price
        };
        if (item.type === 'skin') {
          updated.unlockedSkins = [...stats.unlockedSkins, item.id];
          updated.currentSkin = item.id;
        } else if (item.type === 'theme') {
          updated.unlockedThemes = [...stats.unlockedThemes, item.id];
          updated.currentTheme = item.id;
        } else if (item.type === 'effect') {
          updated.unlockedEffects = [...stats.unlockedEffects, item.id];
          updated.currentEffect = item.id;
        }
        audioManager.playWaveComplete();
        onUpdateStats(updated);
      } else {
        alert("Not enough coins! Play more games to earn coins.");
      }
    }
  };

  const handleBuyPowerUp = (type: 'vacuum' | 'megaPop' | 'slowMotion' | 'colorBlast', price: number) => {
    audioManager.playButton();
    if (stats.coins >= price) {
      const updated = {
        ...stats,
        coins: stats.coins - price,
        powerUps: {
          ...stats.powerUps,
          [type]: stats.powerUps[type] + 3
        }
      };
      audioManager.playSpecialPop();
      onUpdateStats(updated);
    } else {
      alert("Not enough coins!");
    }
  };

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
      <div className="bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 border border-white/20 rounded-3xl p-6 max-w-xl w-full shadow-2xl flex flex-col h-[85vh] relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-2.5 rounded-2xl text-white shadow-lg">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-wider">BUBBLE SHOP</h2>
              <span className="text-xs text-yellow-300 font-bold flex items-center gap-1">
                🪙 {stats.coins} Coins Available
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 p-2.5 rounded-xl text-white transition border border-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-2 my-4 bg-white/5 p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => setTab('skins')}
            className={`py-2 rounded-xl text-xs font-bold transition ${tab === 'skins' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg' : 'text-white/70 hover:text-white'}`}
          >
            Skins
          </button>
          <button
            onClick={() => setTab('themes')}
            className={`py-2 rounded-xl text-xs font-bold transition ${tab === 'themes' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg' : 'text-white/70 hover:text-white'}`}
          >
            Themes
          </button>
          <button
            onClick={() => setTab('effects')}
            className={`py-2 rounded-xl text-xs font-bold transition ${tab === 'effects' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg' : 'text-white/70 hover:text-white'}`}
          >
            Effects
          </button>
          <button
            onClick={() => setTab('powerups')}
            className={`py-2 rounded-xl text-xs font-bold transition ${tab === 'powerups' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg' : 'text-white/70 hover:text-white'}`}
          >
            Power-Ups
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
          {tab !== 'powerups' ? (
            SHOP_ITEMS.filter(item => {
              if (tab === 'skins') return item.type === 'skin';
              if (tab === 'themes') return item.type === 'theme';
              if (tab === 'effects') return item.type === 'effect';
              return false;
            }).map(item => {
              const isUnlocked = item.type === 'skin' 
                ? stats.unlockedSkins.includes(item.id)
                : item.type === 'theme'
                ? stats.unlockedThemes.includes(item.id)
                : stats.unlockedEffects.includes(item.id);

              const isEquipped = item.type === 'skin' 
                ? stats.currentSkin === item.id
                : item.type === 'theme'
                ? stats.currentTheme === item.id
                : stats.currentEffect === item.id;

              return (
                <div
                  key={item.id}
                  className={`bg-white/10 backdrop-blur-md border rounded-2xl p-4 flex items-center justify-between transition ${isEquipped ? 'border-pink-500 bg-pink-500/10' : 'border-white/20 hover:border-white/40'}`}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-2xl shadow-lg border border-white/30 flex items-center justify-center"
                      style={{ background: `linear-gradient(135deg, ${item.previewColor1}, ${item.previewColor2})` }}
                    >
                      <Sparkles className="w-5 h-5 text-white/80" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">{item.name}</h4>
                      <p className="text-xs text-white/60">{item.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleBuySkinThemeEffect(item)}
                    disabled={isEquipped}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 flex items-center gap-1.5 ${isEquipped ? 'bg-pink-500 text-white cursor-default' : isUnlocked ? 'bg-cyan-500 hover:bg-cyan-600 text-white' : 'bg-yellow-500 hover:bg-yellow-600 text-slate-950'}`}
                  >
                    {isEquipped ? (
                      <>
                        <Check className="w-4 h-4" /> Equipped
                      </>
                    ) : isUnlocked ? (
                      'Equip'
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" /> 🪙 {item.price}
                      </>
                    )}
                  </button>
                </div>
              );
            })
          ) : (
            // Power-ups shop bundles
            [
              { id: 'vacuum', name: 'Bubble Vacuum Pack (+3)', desc: 'Pulls nearby bubbles together for easy chains.', price: 100, icon: '🧲' },
              { id: 'megaPop', name: 'Mega Pop Pack (+3)', desc: 'Pops a large area of bubbles instantly.', price: 150, icon: '⚡' },
              { id: 'slowMotion', name: 'Slow Motion Pack (+3)', desc: 'Slows down bubble movement temporarily.', price: 120, icon: '✨' },
              { id: 'colorBlast', name: 'Color Blast Pack (+3)', desc: 'Removes every bubble of a random color.', price: 200, icon: '💥' }
            ].map(pu => (
              <div key={pu.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/30 flex items-center justify-center text-2xl shadow-lg">
                    {pu.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{pu.name}</h4>
                    <p className="text-xs text-white/60">{pu.desc}</p>
                    <span className="text-xs text-cyan-300 font-bold mt-1 block">
                      Owned: {stats.powerUps[pu.id as keyof typeof stats.powerUps]}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleBuyPowerUp(pu.id as any, pu.price)}
                  className="bg-yellow-500 hover:bg-yellow-600 text-slate-950 px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-lg transition active:scale-95 flex items-center gap-1.5"
                >
                  🪙 {pu.price}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
