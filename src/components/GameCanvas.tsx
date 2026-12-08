import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Bubble, BubbleColor, SpecialBubbleType, Particle, FloatingText, Shockwave, GameMode, PlayerStats } from '../types';
import { audioManager } from '../utils/audio';
import { HUD } from './HUD';
import { GameOverModal } from './GameOverModal';
import { PauseModal } from './PauseModal';
import { CHALLENGE_LEVELS } from '../utils/levelsData';
import { drawAdvancedBubble, COLOR_MAP, GlitterParticle } from '../utils/bubbleRenderer';

interface GameCanvasProps {
  gameMode: GameMode;
  challengeLevelId?: number;
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onReturnMenu: () => void;
  onRestart: () => void;
}

const BUBBLE_COLORS: BubbleColor[] = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'];

export const GameCanvas: React.FC<GameCanvasProps> = ({
  gameMode,
  challengeLevelId = 1,
  stats,
  onUpdateStats,
  onReturnMenu,
  onRestart
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Game state
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [combo, setCombo] = useState(1);
  const [coins, setCoins] = useState(0);
  const [timeLeft, setTimeLeft] = useState(gameMode === 'time_attack' ? 60 : gameMode === 'challenge' ? (CHALLENGE_LEVELS.find(l => l.id === challengeLevelId)?.timeLimit || 60) : 0);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [challengeSuccess, setChallengeSuccess] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bubblesPoppedCount, setBubblesPoppedCount] = useState(0);
  const [bestComboCount, setBestComboCount] = useState(1);
  const [slowMotionActive, setSlowMotionActive] = useState(false);
  const [challengeCurrentVal, setChallengeCurrentVal] = useState(0);

  // References for mutable loop data
  const bubblesRef = useRef<Bubble[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const glitterDustRef = useRef<Map<string, GlitterParticle[]>>(new Map());
  const screenShakeRef = useRef<{ intensity: number; duration: number }>({ intensity: 0, duration: 0 });
  const slowMotionTimerRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const gameOverRef = useRef(false);
  const triggerGameOverRef = useRef<(success?: boolean) => void>(() => {});

  const challengeObj = gameMode === 'challenge' ? CHALLENGE_LEVELS.find(l => l.id === challengeLevelId) : null;

  // Initialize game timer
  useEffect(() => {
    if (gameMode === 'time_attack' || gameMode === 'challenge') {
      const timer = setInterval(() => {
        if (!paused && !gameOver) {
          setTimeLeft(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              triggerGameOverRef.current(false);
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameMode, paused, gameOver]);

  const handleTriggerGameOver = useCallback((success = false) => {
    if (gameOverRef.current) return;
    gameOverRef.current = true;
    setGameOver(true);
    audioManager.stopMusic();
    if (gameMode === 'challenge' && success) {
      audioManager.playWaveComplete();
      setChallengeSuccess(true);
    } else {
      audioManager.playGameOver();
    }

    const earnedCoins = Math.floor(score / 20) + (gameMode === 'challenge' && success ? 50 : 10);
    setCoins(earnedCoins);

    const isNew = score > stats.highestScore;
    setIsNewBest(isNew);

    const updatedStats = {
      ...stats,
      challengeProgress: { ...stats.challengeProgress },
      coins: stats.coins + earnedCoins,
      totalBubblesPopped: stats.totalBubblesPopped + bubblesPoppedCount,
      highestScore: Math.max(stats.highestScore, score),
      bestCombo: Math.max(stats.bestCombo, bestComboCount),
    };

    if (gameMode === 'challenge' && success) {
      const currentProg = updatedStats.challengeProgress[challengeLevelId] || { completed: false, stars: 0, bestScore: 0 };
      const starsEarned = score >= 3000 ? 3 : score >= 1500 ? 2 : 1;
      updatedStats.challengeProgress[challengeLevelId] = {
        completed: true,
        stars: Math.max(currentProg.stars, starsEarned),
        bestScore: Math.max(currentProg.bestScore, score)
      };
    }

    onUpdateStats(updatedStats);
  }, [score, stats, bubblesPoppedCount, bestComboCount, gameMode, challengeLevelId]);

  triggerGameOverRef.current = handleTriggerGameOver;

  // Check challenge objective
  useEffect(() => {
    if (gameMode === 'challenge' && challengeObj) {
      let current = challengeCurrentVal;
      if (challengeObj.objectiveType === 'pop_count') current = bubblesPoppedCount;
      if (challengeObj.objectiveType === 'score_target') current = score;
      if (challengeObj.objectiveType === 'chains_count') current = challengeCurrentVal;
      if (challengeObj.objectiveType === 'special_count') current = challengeCurrentVal;

      if (!gameOverRef.current && current >= challengeObj.targetValue) {
        handleTriggerGameOver(true);
      }
    }
  }, [score, bubblesPoppedCount, challengeCurrentVal, gameMode, challengeObj, handleTriggerGameOver]);

  // Spawn bubbles function with sparkling & glitter types
  const spawnBubble = (canvas: HTMLCanvasElement, forcedSpecial?: SpecialBubbleType) => {
    const radius = 26 + Math.random() * 20;
    const x = radius + Math.random() * (canvas.width - radius * 2);
    const y = canvas.height + radius + Math.random() * 50;
    const vx = (Math.random() - 0.5) * 1.5;
    const vy = -(1.2 + Math.random() * 1.8);
    // Level 2 is a colour-matching tutorial: keep its palette readable and
    // disable special bubbles so the chain objective is fair and learnable.
    const isColorMatchLevel = gameMode === 'challenge' && challengeLevelId === 2;
    const colorPool = isColorMatchLevel ? BUBBLE_COLORS.slice(0, 4) : BUBBLE_COLORS;
    const color = colorPool[Math.floor(Math.random() * colorPool.length)];

    let special: SpecialBubbleType = 'normal';
    if (forcedSpecial) {
      special = forcedSpecial;
    } else if (!isColorMatchLevel) {
      // Keep most bubbles normal; introduce rarer powers as waves progress.
      const rand = Math.random();
      if (wave >= 2 && rand < 0.04) special = 'sparkling';
      else if (wave >= 2 && rand < 0.07) special = 'glitter';
      else if (wave >= 3 && rand < 0.10) special = 'bomb';
      else if (wave >= 4 && rand < 0.13) special = 'rainbow';
      else if (wave >= 5 && rand < 0.16) special = 'lightning';
      else if (rand < 0.20) special = 'multiplier';
      else if (rand < 0.23) special = 'giant';
      else if (rand < 0.26) special = 'frozen';
    }

    const hp = special === 'giant' ? 3 : special === 'frozen' ? 2 : 1;
    const id = Math.random().toString();

    // Initialize glitter particles inside bubble if glitter type
    if (special === 'glitter') {
      const dust: GlitterParticle[] = [];
      for (let i = 0; i < 12; i++) {
        dust.push({
          x: (Math.random() - 0.5) * radius * 1.2,
          y: (Math.random() - 0.5) * radius * 1.2,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.4 + Math.random() * 0.6,
          color: Math.random() > 0.5 ? '#fde047' : '#f472b6'
        });
      }
      glitterDustRef.current.set(id, dust);
    }

    bubblesRef.current.push({
      id,
      x,
      y,
      vx,
      vy,
      radius,
      maxRadius: radius,
      color,
      special,
      hp,
      maxHp: hp,
      alpha: 1,
      scale: 1,
      wobbleSpeed: 0.04 + Math.random() * 0.05,
      wobbleOffset: Math.random() * Math.PI * 2
    });
  };

  // Canvas setup & animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    if (bubblesRef.current.length === 0) {
      const startingCount = gameMode === 'challenge' && challengeLevelId === 2 ? 18 : 16;
      for (let i = 0; i < startingCount; i++) {
        spawnBubble(canvas);
        if (gameMode === 'challenge' && challengeLevelId === 2) {
          // Seed three visible, separated colour groups so players can learn
          // the chain mechanic immediately instead of waiting on RNG.
          const bubble = bubblesRef.current[bubblesRef.current.length - 1];
          const group = Math.floor(i / 6);
          bubble.color = BUBBLE_COLORS[group];
          bubble.x = canvas.width * (0.2 + group * 0.3) + (Math.random() - 0.5) * 80;
          bubble.y = canvas.height * 0.72 + (Math.random() - 0.5) * 60;
          bubble.vx *= 0.45;
          bubble.vy *= 0.45;
        }
      }
    }

    let animationFrameId: number;

    const render = () => {
      const themePalettes: Record<string, [string, string, string]> = {
        theme_space: ['#0f172a', '#1e1b4b', '#311042'],
        theme_ocean: ['#082f49', '#075985', '#0c4a6e'],
        theme_sunset: ['#7c2d12', '#9a3412', '#4c1d95'],
        theme_candyland: ['#831843', '#6b21a8', '#312e81']
      };
      const palette = themePalettes[stats.currentTheme] || themePalettes.theme_space;
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, palette[0]);
      gradient.addColorStop(0.5, palette[1]);
      gradient.addColorStop(1, palette[2]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      if (screenShakeRef.current.duration > 0) {
        const dx = (Math.random() - 0.5) * screenShakeRef.current.intensity;
        const dy = (Math.random() - 0.5) * screenShakeRef.current.intensity;
        ctx.translate(dx, dy);
        screenShakeRef.current.duration--;
      }

      if (!paused && !gameOver) {
        spawnTimerRef.current++;
        const spawnInterval = Math.max(20, 55 - wave * 3);
        if (spawnTimerRef.current >= spawnInterval) {
          spawnTimerRef.current = 0;
          if (bubblesRef.current.length < 45) {
            spawnBubble(canvas);
          }
        }

        if (slowMotionActive) {
          slowMotionTimerRef.current--;
          if (slowMotionTimerRef.current <= 0) {
            setSlowMotionActive(false);
          }
        }
      }

      const speedMultiplier = slowMotionActive ? 0.4 : 1;

      // Update & draw bubbles using advanced renderer
      bubblesRef.current.forEach((b) => {
        if (!paused && !gameOver) {
          b.x += b.vx * speedMultiplier;
          b.y += b.vy * speedMultiplier;
          b.wobbleOffset += b.wobbleSpeed;
          b.x += Math.sin(b.wobbleOffset) * 0.6;

          if (b.x - b.radius < 0) { b.x = b.radius; b.vx *= -1; }
          if (b.x + b.radius > canvas.width) { b.x = canvas.width - b.radius; b.vx *= -1; }

          if (b.y + b.radius < 0) {
            b.y = canvas.height + b.radius;
            b.x = b.radius + Math.random() * (canvas.width - b.radius * 2);
          }

          // Update glitter dust inside bubble
          const dust = glitterDustRef.current.get(b.id);
          if (dust) {
            dust.forEach(g => {
              g.x += g.vx;
              g.y += g.vy;
              if (Math.abs(g.x) > b.radius * 0.8) g.vx *= -1;
              if (Math.abs(g.y) > b.radius * 0.8) g.vy *= -1;
            });
          }
        }

        const dust = glitterDustRef.current.get(b.id) || [];
        drawAdvancedBubble(ctx, b, dust, stats.currentSkin);
      });

      // Update & draw Shockwaves
      // Iterate backwards when removing transient effects so no adjacent item is skipped.
      for (let idx = shockwavesRef.current.length - 1; idx >= 0; idx--) {
        const sw = shockwavesRef.current[idx];
        sw.radius += 4;
        sw.alpha -= 0.03;
        if (sw.alpha <= 0) {
          shockwavesRef.current.splice(idx, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = sw.alpha;
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw Particles
      for (let idx = particlesRef.current.length - 1; idx >= 0; idx--) {
        const p = particlesRef.current[idx];
        if (!paused && !gameOver) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.2;
          p.alpha -= 0.02;
          p.life++;
        }
        if (p.alpha <= 0 || p.life >= p.maxLife) {
          particlesRef.current.splice(idx, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw Floating Texts
      for (let idx = floatingTextsRef.current.length - 1; idx >= 0; idx--) {
        const ft = floatingTextsRef.current[idx];
        if (!paused && !gameOver) {
          ft.y -= 1.3;
          ft.alpha -= 0.02;
          ft.life++;
        }
        if (ft.alpha <= 0) {
          floatingTextsRef.current.splice(idx, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = ft.alpha;
        ctx.font = 'bold 20px sans-serif';
        ctx.fillStyle = ft.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [paused, gameOver, wave, slowMotionActive]);

  const createExplosion = (x: number, y: number, color: string, count = 20) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: stats.currentEffect === 'effect_lightning' ? (Math.random() > 0.5 ? '#38bdf8' : '#facc15') : stats.currentEffect === 'effect_firework' ? ['#f97316', '#ef4444', '#facc15', '#38bdf8'][Math.floor(Math.random() * 4)] : ['#eab308', '#ec4899', '#22c55e', '#38bdf8', color][Math.floor(Math.random() * 5)],
        size: (stats.currentEffect === 'effect_firework' ? 4.5 : 3) + Math.random() * (stats.currentEffect === 'effect_firework' ? 6 : 5),
        alpha: 1,
        life: 0,
        maxLife: 35 + Math.random() * 25
      });
    }
  };

  const popBubbleAt = (x: number, y: number) => {
    if (paused || gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const clickedIdx = bubblesRef.current.findIndex(b => {
      const dist = Math.hypot(b.x - x, b.y - y);
      return dist <= b.radius + 10;
    });

    if (clickedIdx === -1) return;

    const clickedBubble = bubblesRef.current[clickedIdx];
    if (clickedBubble.hp > 1) {
      clickedBubble.hp--;
      clickedBubble.scale = 1.25;
      setTimeout(() => { clickedBubble.scale = 1; }, 150);
      audioManager.playPop(0.8);
      createExplosion(clickedBubble.x, clickedBubble.y, COLOR_MAP[clickedBubble.color].base, 8);
      return;
    }

    audioManager.playPop(1 + Math.random() * 0.6);
    createExplosion(clickedBubble.x, clickedBubble.y, COLOR_MAP[clickedBubble.color].base);

    shockwavesRef.current.push({
      x: clickedBubble.x,
      y: clickedBubble.y,
      radius: clickedBubble.radius,
      maxRadius: clickedBubble.radius * 3,
      color: COLOR_MAP[clickedBubble.color].highlight,
      alpha: 0.85
    });

    bubblesRef.current.splice(clickedIdx, 1);
    glitterDustRef.current.delete(clickedBubble.id);

    let poppedThisAction = 1;
    let pointsEarned = 15 * combo * (clickedBubble.special === 'multiplier' ? 2 : 1);
    let chainCount = 1;

    if (clickedBubble.special === 'bomb') {
      audioManager.playBomb();
      screenShakeRef.current = { intensity: 9, duration: 18 };
      bubblesRef.current = bubblesRef.current.filter(b => {
        const d = Math.hypot(b.x - clickedBubble.x, b.y - clickedBubble.y);
        if (d < 130) {
          glitterDustRef.current.delete(b.id);
          createExplosion(b.x, b.y, COLOR_MAP[b.color].base, 12);
          pointsEarned += 30;
          poppedThisAction++;
          return false;
        }
        return true;
      });
      floatingTextsRef.current.push({
        id: Math.random().toString(),
        text: 'BOOM! 💣',
        x: clickedBubble.x,
        y: clickedBubble.y,
        color: '#f87171',
        alpha: 1,
        scale: 1,
        life: 0
      });
    } else if (clickedBubble.special === 'sparkling') {
      audioManager.playSpecialPop();
      pointsEarned += 50;
      floatingTextsRef.current.push({
        id: Math.random().toString(),
        text: 'SPARKLE BURST! ✨',
        x: clickedBubble.x,
        y: clickedBubble.y,
        color: '#fde047',
        alpha: 1,
        scale: 1,
        life: 0
      });
    } else if (clickedBubble.special === 'glitter') {
      audioManager.playSpecialPop();
      pointsEarned += 60;
      floatingTextsRef.current.push({
        id: Math.random().toString(),
        text: 'GLITTER SHOWERS! 🌟',
        x: clickedBubble.x,
        y: clickedBubble.y,
        color: '#ec4899',
        alpha: 1,
        scale: 1,
        life: 0
      });
    } else if (clickedBubble.special === 'lightning') {
      audioManager.playLightning();
      screenShakeRef.current = { intensity: 6, duration: 12 };
      bubblesRef.current = bubblesRef.current.filter(b => {
        if (b.color === clickedBubble.color || Math.hypot(b.x - clickedBubble.x, b.y - clickedBubble.y) < 110) {
          glitterDustRef.current.delete(b.id);
          createExplosion(b.x, b.y, COLOR_MAP[b.color].base, 10);
          pointsEarned += 25;
          poppedThisAction++;
          return false;
        }
        return true;
      });
      floatingTextsRef.current.push({
        id: Math.random().toString(),
        text: 'ZAP! ⚡',
        x: clickedBubble.x,
        y: clickedBubble.y,
        color: '#38bdf8',
        alpha: 1,
        scale: 1,
        life: 0
      });
    } else if (clickedBubble.special === 'rainbow') {
      audioManager.playSpecialPop();
      bubblesRef.current = bubblesRef.current.filter(b => {
        if (Math.hypot(b.x - clickedBubble.x, b.y - clickedBubble.y) < 140) {
          glitterDustRef.current.delete(b.id);
          createExplosion(b.x, b.y, COLOR_MAP[b.color].base, 12);
          pointsEarned += 40;
          poppedThisAction++;
          return false;
        }
        return true;
      });
      floatingTextsRef.current.push({
        id: Math.random().toString(),
        text: 'RAINBOW CASCADE! 🌈',
        x: clickedBubble.x,
        y: clickedBubble.y,
        color: '#ec4899',
        alpha: 1,
        scale: 1,
        life: 0
      });
    } else {
      const matchingBubbles = bubblesRef.current.filter(b => b.color === clickedBubble.color && Math.hypot(b.x - clickedBubble.x, b.y - clickedBubble.y) < 115);
      if (matchingBubbles.length >= 2) {
        chainCount += matchingBubbles.length;
        if (gameMode === 'challenge' && challengeObj?.objectiveType === 'chains_count') {
          setChallengeCurrentVal(value => value + 1);
        }
        bubblesRef.current = bubblesRef.current.filter(b => {
          if (b.color === clickedBubble.color && Math.hypot(b.x - clickedBubble.x, b.y - clickedBubble.y) < 100) {
            glitterDustRef.current.delete(b.id);
            createExplosion(b.x, b.y, COLOR_MAP[b.color].base, 10);
            pointsEarned += 20 * combo;
            poppedThisAction++;
            return false;
          }
          return true;
        });
        audioManager.playCombo(chainCount);
      }
    }

    setBubblesPoppedCount(prev => prev + poppedThisAction);
    if (gameMode === 'challenge' && challengeObj?.objectiveType === 'special_count' && clickedBubble.special !== 'normal') {
      setChallengeCurrentVal(value => value + 1);
    }

    if (chainCount >= 3) {
      setCombo(prev => {
        const next = prev + 1;
        setBestComboCount(c => Math.max(c, next));
        return next;
      });
    } else {
      setCombo(1);
    }

    setScore(s => {
      const nextScore = s + pointsEarned;
      if (gameMode === 'endless' && Math.floor(nextScore / 500) + 1 > wave) {
        setWave(w => {
          const newW = w + 1;
          audioManager.playWaveComplete();
          floatingTextsRef.current.push({
            id: Math.random().toString(),
            text: `WAVE ${newW}! 🚀`,
            x: canvas.width / 2,
            y: canvas.height / 2,
            color: '#facc15',
            alpha: 1,
            scale: 1,
            life: 0
          });
          return newW;
        });
      }
      return nextScore;
    });

    floatingTextsRef.current.push({
      id: Math.random().toString(),
      text: `+${pointsEarned}`,
      x: clickedBubble.x,
      y: clickedBubble.y,
      color: '#facc15',
      alpha: 1,
      scale: 1,
      life: 0
    });

    spawnBubble(canvas);
  };

  const handleUsePowerUp = (type: 'vacuum' | 'megaPop' | 'slowMotion' | 'colorBlast') => {
    if (paused || gameOver || stats.powerUps[type] <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    audioManager.playSpecialPop();
    const updatedStats = {
      ...stats,
      powerUps: {
        ...stats.powerUps,
        [type]: stats.powerUps[type] - 1
      }
    };
    onUpdateStats(updatedStats);

    if (type === 'vacuum') {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      bubblesRef.current.forEach(b => {
        b.x += (centerX - b.x) * 0.5;
        b.y += (centerY - b.y) * 0.5;
        b.vx = (centerX - b.x) * 0.025;
        b.vy = (centerY - b.y) * 0.025;
      });
      shockwavesRef.current.push({ x: centerX, y: centerY, radius: 12, maxRadius: Math.max(canvas.width, canvas.height) * 0.45, color: '#38bdf8', alpha: 0.9 });
      floatingTextsRef.current.push({
        id: Math.random().toString(),
        text: 'BUBBLE VACUUM! 🧲',
        x: centerX,
        y: centerY,
        color: '#38bdf8',
        alpha: 1,
        scale: 1,
        life: 0
      });
    } else if (type === 'megaPop') {
      const poppedCount = Math.floor(bubblesRef.current.length / 2);
      const poppedBubbles = bubblesRef.current.splice(0, poppedCount);
      poppedBubbles.forEach(b => {
        glitterDustRef.current.delete(b.id);
        createExplosion(b.x, b.y, COLOR_MAP[b.color].base, 10);
      });
      floatingTextsRef.current.push({
        id: Math.random().toString(), text: `MEGA POP! -${poppedCount}`,
        x: canvas.width / 2, y: canvas.height / 2, color: '#facc15', alpha: 1, scale: 1, life: 0
      });
      setBubblesPoppedCount(count => count + poppedCount);
      setScore(s => s + poppedCount * 35);
      screenShakeRef.current = { intensity: 10, duration: 20 };
      audioManager.playBomb();
    } else if (type === 'slowMotion') {
      setSlowMotionActive(true);
      slowMotionTimerRef.current = 300;
    } else if (type === 'colorBlast') {
      if (bubblesRef.current.length > 0) {
        const availableColors = [...new Set(bubblesRef.current.map(b => b.color))];
        const targetColor = availableColors[Math.floor(Math.random() * availableColors.length)];
        const removed = bubblesRef.current.filter(b => b.color === targetColor);
        removed.forEach(b => {
          glitterDustRef.current.delete(b.id);
          createExplosion(b.x, b.y, COLOR_MAP[b.color].base, 10);
        });
        floatingTextsRef.current.push({
          id: Math.random().toString(), text: `${targetColor.toUpperCase()} BLAST!`,
          x: canvas.width / 2, y: canvas.height / 2, color: COLOR_MAP[targetColor].highlight, alpha: 1, scale: 1, life: 0
        });
        bubblesRef.current = bubblesRef.current.filter(b => b.color !== targetColor);
        setBubblesPoppedCount(count => count + removed.length);
        setScore(s => s + 250);
        audioManager.playLightning();
      }
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    popBubbleAt(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <div className="absolute inset-0 overflow-hidden select-none bg-slate-950">
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="absolute inset-0 w-full h-full cursor-pointer touch-none"
      />

      <HUD
        score={score}
        wave={wave}
        combo={combo}
        coins={stats.coins}
        gameMode={gameMode}
        timeLeft={timeLeft}
        challengeObjective={challengeObj ? { title: challengeObj.title, current: challengeObj.objectiveType === 'pop_count' ? bubblesPoppedCount : challengeObj.objectiveType === 'score_target' ? score : challengeCurrentVal, target: challengeObj.targetValue } : undefined}
        stats={stats}
        onPause={() => setPaused(true)}
        onUsePowerUp={handleUsePowerUp}
        slowMotionActive={slowMotionActive}
      />

      {paused && (
        <PauseModal
          onResume={() => setPaused(false)}
          onRestart={onRestart}
          onMenu={onReturnMenu}
        />
      )}

      {gameOver && (
        <GameOverModal
          score={score}
          highScore={stats.highestScore}
          bubblesPopped={bubblesPoppedCount}
          coinsEarned={coins}
          bestCombo={bestComboCount}
          isNewBest={isNewBest}
          gameMode={gameMode}
          challengeSuccess={challengeSuccess}
          onRetry={onRestart}
          onMenu={onReturnMenu}
        />
      )}
    </div>
  );
};
