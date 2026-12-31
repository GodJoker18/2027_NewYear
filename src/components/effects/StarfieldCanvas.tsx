import React, { useEffect, useRef } from 'react';
import { AnimationIntensity } from '../../types/story';

interface StarfieldCanvasProps {
  intensity: AnimationIntensity;
  floatingHearts: boolean;
  warmth?: number; // 0 (deep midnight) to 1 (warm horizon glow)
}

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  hue: 'white' | 'gold' | 'blush';
}

interface Dust {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
  phase: number;
}

interface FloatingHeart {
  x: number;
  y: number;
  vy: number;
  size: number;
  alpha: number;
  driftPhase: number;
  color: string;
}

export const StarfieldCanvas: React.FC<StarfieldCanvasProps> = ({
  intensity,
  floatingHearts,
  warmth = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const multiplier = intensity === 'gentle' ? 0.55 : intensity === 'magical' ? 1.25 : 0.9;
    const starCount = Math.min(180, Math.round(((width * height) / 9000) * multiplier));
    const dustCount = Math.min(60, Math.round(28 * multiplier));
    const heartCount = floatingHearts ? Math.round(11 * multiplier) : 0;

    const stars: Star[] = Array.from({ length: starCount }, () => {
      const pick = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.65 + 0.35,
        baseAlpha: Math.random() * 0.65 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.006,
        hue: pick < 0.68 ? 'white' : pick < 0.9 ? 'gold' : 'blush',
      };
    });

    const dusts: Dust[] = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(Math.random() * 0.35 + 0.12),
      vx: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 2.1 + 0.8,
      alpha: Math.random() * 0.48 + 0.14,
      phase: Math.random() * Math.PI * 2,
    }));

    const hearts: FloatingHeart[] = Array.from({ length: heartCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(Math.random() * 0.32 + 0.15),
      size: Math.random() * 8 + 6,
      alpha: Math.random() * 0.22 + 0.08,
      driftPhase: Math.random() * Math.PI * 2,
      color: Math.random() < 0.5 ? '#f4a7b9' : '#ffd275',
    }));

    const drawHeart = (x: number, y: number, s: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s / 14, s / 14);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-7, -3, -10, -10, -4, -12);
      ctx.bezierCurveTo(-1, -13, 0, -9, 0, -8);
      ctx.bezierCurveTo(0, -9, 1, -13, 4, -12);
      ctx.bezierCurveTo(10, -10, 7, -3, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let t = 0;
    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, width, height);

      // Optional warm ambient horizon bloom
      if (warmth > 0) {
        const g = ctx.createRadialGradient(
          width * 0.5,
          height * 0.88,
          10,
          width * 0.5,
          height * 0.88,
          Math.max(width, height) * 0.65
        );
        g.addColorStop(0, `rgba(255, 190, 92, ${0.22 * warmth})`);
        g.addColorStop(0.45, `rgba(232, 127, 152, ${0.09 * warmth})`);
        g.addColorStop(1, 'rgba(3, 6, 17, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Twinkling stars
      for (const s of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle;
        ctx.fillStyle =
          s.hue === 'gold'
            ? `rgba(255, 224, 150, ${alpha})`
            : s.hue === 'blush'
              ? `rgba(248, 188, 206, ${alpha})`
              : `rgba(240, 244, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.35 && alpha > 0.55) {
          ctx.strokeStyle = `rgba(255, 244, 214, ${alpha * 0.35})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(s.x - s.r * 2.4, s.y);
          ctx.lineTo(s.x + s.r * 2.4, s.y);
          ctx.moveTo(s.x, s.y - s.r * 2.4);
          ctx.lineTo(s.x, s.y + s.r * 2.4);
          ctx.stroke();
        }
      }

      // Floating golden dust
      for (const d of dusts) {
        d.y += d.vy;
        d.x += d.vx + Math.sin(t * 0.012 + d.phase) * 0.12;
        if (d.y < -12) {
          d.y = height + 12;
          d.x = Math.random() * width;
        }
        if (d.x < -12) d.x = width + 12;
        if (d.x > width + 12) d.x = -12;

        const pulse = 0.6 + 0.4 * Math.sin(t * 0.025 + d.phase);
        const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 2.6);
        grad.addColorStop(0, `rgba(255, 218, 128, ${d.alpha * pulse})`);
        grad.addColorStop(1, 'rgba(255, 190, 92, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle floating hearts
      for (const h of hearts) {
        h.y += h.vy;
        h.x += Math.sin(t * 0.014 + h.driftPhase) * 0.28;
        if (h.y < -24) {
          h.y = height + 24;
          h.x = Math.random() * width;
        }
        drawHeart(h.x, h.y, h.size, h.color, h.alpha);
      }

      rafId = requestAnimationFrame(render);
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', onResize);
    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [intensity, floatingHearts, warmth]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
