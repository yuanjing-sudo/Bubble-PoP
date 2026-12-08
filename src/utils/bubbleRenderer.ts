import { Bubble, BubbleColor, SpecialBubbleType } from '../types';

export const COLOR_MAP: Record<BubbleColor, { base: string; highlight: string; shadow: string }> = {
  red: { base: '#ef4444', highlight: '#fca5a5', shadow: '#991b1b' },
  blue: { base: '#3b82f6', highlight: '#93c5fd', shadow: '#1e40af' },
  green: { base: '#22c55e', highlight: '#86efac', shadow: '#166534' },
  yellow: { base: '#eab308', highlight: '#fde047', shadow: '#854d0e' },
  purple: { base: '#a855f7', highlight: '#d8b4fe', shadow: '#6b21a8' },
  orange: { base: '#f97316', highlight: '#fdba74', shadow: '#c2410c' },
  pink: { base: '#ec4899', highlight: '#f472b6', shadow: '#9d174d' },
  cyan: { base: '#06b6d4', highlight: '#67e8f9', shadow: '#155e75' }
};

export interface GlitterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export function drawAdvancedBubble(
  ctx: CanvasRenderingContext2D,
  b: Bubble,
  glitterDust: GlitterParticle[],
  skin = 'skin_classic'
) {
  ctx.save();
  ctx.translate(b.x, b.y);

  // Jelly squash and stretch physics
  const wobbleX = Math.sin(b.wobbleOffset * 2) * 0.08;
  const wobbleY = Math.cos(b.wobbleOffset * 2) * 0.08;
  ctx.scale(b.scale + wobbleX, b.scale - wobbleY);

  const colors = COLOR_MAP[b.color] || COLOR_MAP.blue;

  // Equipped shop skin changes the actual bubble material, not just its shop preview.
  if (skin === 'skin_neon') {
    ctx.shadowBlur = 24;
    ctx.shadowColor = colors.highlight;
  } else if (skin === 'skin_galaxy') {
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#a78bfa';
  } else if (skin === 'skin_crystal') {
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#67e8f9';
  } else if (skin === 'skin_candy') {
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#fb7185';
  }

  // Special aura / glow
  if (b.special === 'sparkling') {
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#fde047';
  } else if (b.special === 'glitter') {
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#ec4899';
  } else if (b.special !== 'normal') {
    ctx.shadowBlur = 15;
    ctx.shadowColor = colors.highlight;
  }

  // Base glossy bubble gradient
  const grad = ctx.createRadialGradient(-b.radius * 0.3, -b.radius * 0.3, b.radius * 0.05, 0, 0, b.radius);
  
  if (b.special === 'sparkling') {
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, colors.base);
    grad.addColorStop(1, '#854d0e');
  } else if (b.special === 'glitter') {
    grad.addColorStop(0, '#f472b6');
    grad.addColorStop(0.5, colors.base);
    grad.addColorStop(1, '#831843');
  } else if (b.special === 'rainbow') {
    grad.addColorStop(0, '#f43f5e');
    grad.addColorStop(0.3, '#eab308');
    grad.addColorStop(0.6, '#06b6d4');
    grad.addColorStop(1, '#a855f7');
  } else if (skin === 'skin_neon') {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, colors.base);
    grad.addColorStop(1, '#111827');
  } else if (skin === 'skin_galaxy') {
    grad.addColorStop(0, '#e9d5ff');
    grad.addColorStop(0.35, '#7c3aed');
    grad.addColorStop(0.72, colors.base);
    grad.addColorStop(1, '#1e1b4b');
  } else if (skin === 'skin_crystal') {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, '#a5f3fc');
    grad.addColorStop(0.65, colors.highlight);
    grad.addColorStop(1, '#164e63');
  } else if (skin === 'skin_candy') {
    grad.addColorStop(0, '#fff1f2');
    grad.addColorStop(0.35, '#fb7185');
    grad.addColorStop(0.65, '#f97316');
    grad.addColorStop(1, '#9f1239');
  } else {
    grad.addColorStop(0, colors.highlight);
    grad.addColorStop(0.7, colors.base);
    grad.addColorStop(1, colors.shadow);
  }

  ctx.beginPath();
  ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.stroke();

  // Draw glitter dust inside glitter bubbles
  if (b.special === 'glitter') {
    ctx.save();
    ctx.clip();
    glitterDust.forEach(g => {
      ctx.fillStyle = g.color;
      ctx.globalAlpha = g.alpha;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Sparkling rotating starbursts on sparkling bubbles
  if (b.special === 'sparkling') {
    ctx.save();
    ctx.rotate(b.wobbleOffset);
    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(-2, -b.radius * 0.6, 4, b.radius * 0.4);
    }
    ctx.restore();
  }

  // Glossy reflection highlight
  ctx.beginPath();
  ctx.ellipse(-b.radius * 0.35, -b.radius * 0.35, b.radius * 0.28, b.radius * 0.14, Math.PI / 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();

  // Secondary soft reflection at bottom
  ctx.beginPath();
  ctx.ellipse(b.radius * 0.3, b.radius * 0.4, b.radius * 0.18, b.radius * 0.08, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fill();

  // Special icons / labels
  if (b.special === 'bomb') {
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💣', 0, 0);
  } else if (b.special === 'lightning') {
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡', 0, 0);
  } else if (b.special === 'rainbow') {
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌈', 0, 0);
  } else if (b.special === 'sparkling') {
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✨', 0, 0);
  } else if (b.special === 'glitter') {
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌟', 0, 0);
  } else if (b.special === 'multiplier') {
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2x', 0, 0);
  } else if (b.special === 'frozen') {
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❄️', 0, 0);
  } else if (b.hp > 1) {
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.hp.toString(), 0, 0);
  }

  ctx.restore();
}
