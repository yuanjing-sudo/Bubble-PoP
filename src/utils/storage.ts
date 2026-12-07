import { PlayerStats, ShopItem } from '../types';

const STORAGE_KEY = 'pop_the_bubbles_save_v1';

export const SHOP_ITEMS: ShopItem[] = [
  // Skins
  { id: 'skin_classic', name: 'Classic Glossy', type: 'skin', price: 0, previewColor1: '#3b82f6', previewColor2: '#1d4ed8', description: 'The standard smooth glossy bubble look.' },
  { id: 'skin_neon', name: 'Neon Glow', type: 'skin', price: 200, previewColor1: '#ec4899', previewColor2: '#8b5cf6', description: 'Bright glowing neon edges and electric aura.' },
  { id: 'skin_galaxy', name: 'Galaxy Cosmic', type: 'skin', price: 500, previewColor1: '#6366f1', previewColor2: '#a855f7', description: 'Swirling star dust inside every bubble.' },
  { id: 'skin_crystal', name: 'Crystal Prism', type: 'skin', price: 800, previewColor1: '#06b6d4', previewColor2: '#3b82f6', description: 'Sharp crystalline reflections.' },
  { id: 'skin_candy', name: 'Candy Swirl', type: 'skin', price: 1000, previewColor1: '#f43f5e', previewColor2: '#fb923c', description: 'Sweet sugary candy striped bubbles.' },

  // Themes
  { id: 'theme_space', name: 'Deep Space', type: 'theme', price: 0, previewColor1: '#0f172a', previewColor2: '#1e1b4b', description: 'Starlit deep cosmic background.' },
  { id: 'theme_ocean', name: 'Coral Ocean', type: 'theme', price: 300, previewColor1: '#0284c7', previewColor2: '#0f172a', description: 'Deep tranquil blue ocean waters.' },
  { id: 'theme_sunset', name: 'Sunset Glow', type: 'theme', price: 600, previewColor1: '#7c2d12', previewColor2: '#4c1d95', description: 'Warm evening purple and orange gradients.' },
  { id: 'theme_candyland', name: 'Candyland', type: 'theme', price: 900, previewColor1: '#831843', previewColor2: '#312e81', description: 'Vibrant pink and purple sugary sky.' },

  // Effects
  { id: 'effect_confetti', name: 'Confetti Blast', type: 'effect', price: 0, previewColor1: '#eab308', previewColor2: '#ec4899', description: 'Colorful confetti particles on pop.' },
  { id: 'effect_lightning', name: 'Thunder Spark', type: 'effect', price: 400, previewColor1: '#38bdf8', previewColor2: '#facc15', description: 'Electric sparking particle bursts.' },
  { id: 'effect_firework', name: 'Firework Spark', type: 'effect', price: 750, previewColor1: '#f97316', previewColor2: '#ef4444', description: 'Spectacular explosive firework showers.' }
];

const DEFAULT_STATS: PlayerStats = {
  coins: 150,
  totalBubblesPopped: 0,
  highestScore: 0,
  bestCombo: 0,
  level: 1,
  xp: 0,
  unlockedSkins: ['skin_classic'],
  currentSkin: 'skin_classic',
  unlockedThemes: ['theme_space'],
  currentTheme: 'theme_space',
  unlockedEffects: ['effect_confetti'],
  currentEffect: 'effect_confetti',
  powerUps: {
    vacuum: 3,
    megaPop: 2,
    slowMotion: 2,
    colorBlast: 1
  },
  lastDailyClaim: '',
  dailyStreak: 0,
  challengeProgress: {}
};

export const loadPlayerStats = (): PlayerStats => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return { ...DEFAULT_STATS, ...parsed, powerUps: { ...DEFAULT_STATS.powerUps, ...(parsed.powerUps || {}) } };
    }
  } catch (e) {
    console.error('Failed to load stats', e);
  }
  return DEFAULT_STATS;
};

export const savePlayerStats = (stats: PlayerStats) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats', e);
  }
};
