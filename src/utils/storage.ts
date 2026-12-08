import { PlayerStats, ShopItem } from '../types';

export type PowerUpType = keyof PlayerStats['powerUps'];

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

const createDefaultStats = (): PlayerStats => ({
  ...DEFAULT_STATS,
  unlockedSkins: [...DEFAULT_STATS.unlockedSkins],
  unlockedThemes: [...DEFAULT_STATS.unlockedThemes],
  unlockedEffects: [...DEFAULT_STATS.unlockedEffects],
  powerUps: { ...DEFAULT_STATS.powerUps },
  challengeProgress: {}
});


export const createFreshPlayerStats = (): PlayerStats => createDefaultStats();

export const purchaseCosmetic = (stats: PlayerStats, itemId: string): PlayerStats | null => {
  const item = SHOP_ITEMS.find(candidate => candidate.id === itemId);
  if (!item) return null;
  const key = item.type === 'skin' ? 'unlockedSkins' : item.type === 'theme' ? 'unlockedThemes' : 'unlockedEffects';
  const owned = stats[key];
  const equipped = item.type === 'skin' ? stats.currentSkin : item.type === 'theme' ? stats.currentTheme : stats.currentEffect;
  if (owned.includes(item.id)) {
    if (equipped === item.id) return null;
    return { ...stats, ...(item.type === 'skin' ? { currentSkin: item.id } : item.type === 'theme' ? { currentTheme: item.id } : { currentEffect: item.id }) };
  }
  if (stats.coins < item.price) return null;
  return {
    ...stats,
    coins: stats.coins - item.price,
    [key]: [...owned, item.id],
    ...(item.type === 'skin' ? { currentSkin: item.id } : item.type === 'theme' ? { currentTheme: item.id } : { currentEffect: item.id })
  };
};

export const purchasePowerUpPack = (stats: PlayerStats, type: PowerUpType, price: number, quantity = 3): PlayerStats | null => {
  const validTypes: PowerUpType[] = ['vacuum', 'megaPop', 'slowMotion', 'colorBlast'];
  if (!validTypes.includes(type) || !Number.isFinite(price) || price < 0 || !Number.isInteger(quantity) || quantity <= 0 || stats.coins < price) return null;
  return { ...stats, coins: stats.coins - price, powerUps: { ...stats.powerUps, [type]: stats.powerUps[type] + quantity } };
};

export const loadPlayerStats = (): PlayerStats => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return createDefaultStats();

    const parsed: Partial<PlayerStats> = JSON.parse(data);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createDefaultStats();
    }

    const finiteNumber = (value: unknown, fallback: number) =>
      typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback;
    const validStringArray = (value: unknown, fallback: string[]) =>
      Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [...fallback];

    return {
      ...createDefaultStats(),
      ...parsed,
      coins: finiteNumber(parsed.coins, DEFAULT_STATS.coins),
      totalBubblesPopped: finiteNumber(parsed.totalBubblesPopped, 0),
      highestScore: finiteNumber(parsed.highestScore, 0),
      bestCombo: finiteNumber(parsed.bestCombo, 0),
      level: Math.max(1, finiteNumber(parsed.level, 1)),
      xp: finiteNumber(parsed.xp, 0),
      unlockedSkins: [...new Set(validStringArray(parsed.unlockedSkins, DEFAULT_STATS.unlockedSkins).filter(id => SHOP_ITEMS.some(item => item.id === id && item.type === 'skin')))],
      unlockedThemes: [...new Set(validStringArray(parsed.unlockedThemes, DEFAULT_STATS.unlockedThemes).filter(id => SHOP_ITEMS.some(item => item.id === id && item.type === 'theme')))],
      unlockedEffects: [...new Set(validStringArray(parsed.unlockedEffects, DEFAULT_STATS.unlockedEffects).filter(id => SHOP_ITEMS.some(item => item.id === id && item.type === 'effect')))],
      powerUps: {
        vacuum: finiteNumber(parsed.powerUps?.vacuum, DEFAULT_STATS.powerUps.vacuum),
        megaPop: finiteNumber(parsed.powerUps?.megaPop, DEFAULT_STATS.powerUps.megaPop),
        slowMotion: finiteNumber(parsed.powerUps?.slowMotion, DEFAULT_STATS.powerUps.slowMotion),
        colorBlast: finiteNumber(parsed.powerUps?.colorBlast, DEFAULT_STATS.powerUps.colorBlast)
      },
      currentSkin: typeof parsed.currentSkin === 'string' && SHOP_ITEMS.some(item => item.id === parsed.currentSkin && item.type === 'skin') && validStringArray(parsed.unlockedSkins, DEFAULT_STATS.unlockedSkins).includes(parsed.currentSkin) ? parsed.currentSkin : DEFAULT_STATS.currentSkin,
      currentTheme: typeof parsed.currentTheme === 'string' && SHOP_ITEMS.some(item => item.id === parsed.currentTheme && item.type === 'theme') && validStringArray(parsed.unlockedThemes, DEFAULT_STATS.unlockedThemes).includes(parsed.currentTheme) ? parsed.currentTheme : DEFAULT_STATS.currentTheme,
      currentEffect: typeof parsed.currentEffect === 'string' && SHOP_ITEMS.some(item => item.id === parsed.currentEffect && item.type === 'effect') && validStringArray(parsed.unlockedEffects, DEFAULT_STATS.unlockedEffects).includes(parsed.currentEffect) ? parsed.currentEffect : DEFAULT_STATS.currentEffect,
      challengeProgress: parsed.challengeProgress && typeof parsed.challengeProgress === 'object' && !Array.isArray(parsed.challengeProgress) ? parsed.challengeProgress : {},
      lastDailyClaim: typeof parsed.lastDailyClaim === 'string' ? parsed.lastDailyClaim : '',
      dailyStreak: finiteNumber(parsed.dailyStreak, 0)
    };
  } catch (e) {
    console.error('Failed to load stats', e);
    return createDefaultStats();
  }
};

export const resetPlayerStats = (): PlayerStats => {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { console.error('Failed to reset stats', e); }
  return createDefaultStats();
};

export const savePlayerStats = (stats: PlayerStats) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats', e);
  }
};
