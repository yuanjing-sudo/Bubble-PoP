/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameMode, PlayerStats } from './types';
import { loadPlayerStats, savePlayerStats } from './utils/storage';
import { MainMenu } from './components/MainMenu';
import { GameCanvas } from './components/GameCanvas';
import { ShopModal } from './components/ShopModal';
import { DailyRewardModal } from './components/DailyRewardModal';
import { SettingsModal } from './components/SettingsModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { audioManager } from './utils/audio';

export default function App() {
  const [stats, setStats] = useState<PlayerStats>(loadPlayerStats());
  const [screen, setScreen] = useState<'menu' | 'playing' | 'shop' | 'daily' | 'settings' | 'levels'>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('endless');
  const [challengeLevelId, setChallengeLevelId] = useState<number>(1);
  const [gameSession, setGameSession] = useState(0);

  const handleUpdateStats = (newStats: PlayerStats) => {
    setStats(newStats);
    savePlayerStats(newStats);
  };

  const handleStartGame = (mode: GameMode, levelId = 1) => {
    setGameMode(mode);
    setChallengeLevelId(levelId);
    setGameSession(session => session + 1);
    setScreen('playing');
    audioManager.startMusic();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {screen === 'menu' && (
        <MainMenu
          stats={stats}
          onStartGame={(mode) => {
            if (mode === 'challenge') {
              setScreen('levels');
            } else {
              handleStartGame(mode);
            }
          }}
          onOpenShop={() => setScreen('shop')}
          onOpenDaily={() => setScreen('daily')}
          onOpenSettings={() => setScreen('settings')}
          onOpenLevels={() => setScreen('levels')}
        />
      )}

      {screen === 'playing' && (
        <GameCanvas
          gameMode={gameMode}
          challengeLevelId={challengeLevelId}
          stats={stats}
          onUpdateStats={handleUpdateStats}
          onReturnMenu={() => {
            audioManager.stopMusic();
            setScreen('menu');
          }}
          onRestart={() => handleStartGame(gameMode, challengeLevelId)}
          key={gameSession}
        />
      )}

      {screen === 'shop' && (
        <ShopModal
          stats={stats}
          onUpdateStats={handleUpdateStats}
          onClose={() => setScreen('menu')}
        />
      )}

      {screen === 'daily' && (
        <DailyRewardModal
          stats={stats}
          onUpdateStats={handleUpdateStats}
          onClose={() => setScreen('menu')}
        />
      )}

      {screen === 'settings' && (
        <SettingsModal
          onClose={() => setScreen('menu')}
          onResetData={() => {
            localStorage.clear();
            setStats(loadPlayerStats());
          }}
        />
      )}

      {screen === 'levels' && (
        <LevelSelectModal
          stats={stats}
          onSelectLevel={(levelId) => {
            handleStartGame('challenge', levelId);
          }}
          onClose={() => setScreen('menu')}
        />
      )}
    </div>
  );
}
