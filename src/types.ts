export type GameMode = 'endless' | 'time_attack' | 'challenge' | 'zen';

export type BubbleColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange' | 'pink' | 'cyan';

export type SpecialBubbleType = 
  | 'normal' 
  | 'rainbow' 
  | 'bomb' 
  | 'lightning' 
  | 'multiplier' 
  | 'giant' 
  | 'mystery' 
  | 'frozen' 
  | 'split'
  | 'sparkling'
  | 'glitter';

export interface Bubble {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  color: BubbleColor;
  special: SpecialBubbleType;
  hp: number; // For giant (2+) or frozen (2)
  maxHp: number;
  alpha: number;
  scale: number;
  wobbleSpeed: number;
  wobbleOffset: number;
  frozenTimer?: number;
  popping?: boolean;
  popProgress?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  shape?: 'circle' | 'star' | 'fragment';
  rotation?: number;
  vRot?: number;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  alpha: number;
  scale: number;
  life: number;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

export interface PlayerStats {
  coins: number;
  totalBubblesPopped: number;
  highestScore: number;
  bestCombo: number;
  level: number;
  xp: number;
  unlockedSkins: string[];
  currentSkin: string;
  unlockedThemes: string[];
  currentTheme: string;
  unlockedEffects: string[];
  currentEffect: string;
  powerUps: {
    vacuum: number;
    megaPop: number;
    slowMotion: number;
    colorBlast: number;
  };
  lastDailyClaim: string;
  dailyStreak: number;
  challengeProgress: {
    [levelId: number]: {
      completed: boolean;
      stars: number;
      bestScore: number;
    };
  };
}

export interface ChallengeLevel {
  id: number;
  title: string;
  objectiveType: 'pop_count' | 'chains_count' | 'special_count' | 'score_target' | 'time_survival';
  targetValue: number;
  timeLimit?: number; // in seconds
  description: string;
}

export interface ShopItem {
  id: string;
  name: string;
  type: 'skin' | 'theme' | 'effect';
  price: number;
  previewColor1: string;
  previewColor2: string;
  description: string;
}
