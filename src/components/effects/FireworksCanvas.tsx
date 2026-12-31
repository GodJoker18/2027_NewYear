import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { AnimationIntensity } from '../../types/story';

export interface FireworksHandle {
  launchFirework: (targetXRatio?: number, targetYRatio?: number, palette?: string[]) => void;
  burstConfetti: (originXRatio?: number, originYRatio?: number, count?: number) => void;
  burstSparkles: (originXRatio?: number, originYRatio?: number, count?: number) => void;
}

interface FireworksCanvasProps {
  enabled: boolean;
  auto?: boolean;
  intensity?: AnimationIntensity;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  kind: 'spark' | 'confetti' | 'glow';
  rot: number;
  vRot: number;
}

const DEFAULT_PALETTES = [
  ['#fff5dc', '#ffd275', '#f5b841', '#f4a7b9'],
  ['#ffe6a8', '#ffb3c6', '#f7e7ce', '#e87f98'],
  ['#fff0c2', '#ffd275', '#e29a21', '#ffe8ef'],
];

export const FireworksCanvas = forwardRef<FireworksHandle, FireworksCanvasProps>(
  ({ enabled, auto = false, intensity = 'balanced' }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const sizeRef = useRef({ w: 0, h: 0 });

    const spawnFirework = (targetXRatio?: number, targetYRatio?: number, palette?: string[]) => {
      if (!enabled) return;
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      const x = w * (targetXRatio ?? 0.16 + Math.random() * 0.68);
      const y = h * (targetYRatio ?? 0.15 + Math.random() * 0.34);
      const colors = palette ?? DEFAULT_PALETTES[Math.floor(Math.random() * DEFAULT_PALETTES.length)];
      const baseCount = intensity === 'gentle' ? 42 : intensity === 'magical' ? 88 : 64;

      for (let i = 0; i < baseCount; i++) {
        const angle = (Math.PI * 2 * i) / baseCount + (Math.random() - 0.5) * 0.14;
        const speed = 1.8 + Math.random() * 4.4;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 58 + Math.random() * 38,
          color: colors[i % colors.length],
          size: 1.6 + Math.random() * 2.1,
          gravity: 0.045,
          drag: 0.968,
          kind: 'spark',
          rot: 0,
          vRot: 0,
        });
      }

      // Soft central bloom flash
      particlesRef.current.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 24,
        color: colors[0],
        size: 56,
        gravity: 0,
        drag: 1,
        kind: 'glow',
        rot: 0,
        vRot: 0,
      });
    };

    const spawnConfetti = (originXRatio = 0.5, originYRatio = 0.58, count = 95) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      const ox = w * originXRatio;
      const oy = h * originYRatio;
      const colors = ['#ffd275', '#ffe6a8', '#f4a7b9', '#fbccd8', '#f7e7ce', '#f5b841', '#ffffff'];
      const actual = intensity === 'gentle' ? Math.round(count * 0.65) : count;

      for (let i = 0; i < actual; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
        const speed = 4.2 + Math.random() * 8.5;
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 20,
          y: oy + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 110 + Math.random() * 65,
          color: colors[i % colors.length],
          size: 5 + Math.random() * 5,
          gravity: 0.14,
          drag: 0.985,
          kind: 'confetti',
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
        });
      }
    };

    const spawnSparkles = (originXRatio = 0.5, originYRatio = 0.5, count = 48) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      const ox = w * originXRatio;
      const oy = h * originYRatio;
      const colors = ['#fff5dc', '#ffd275', '#f7e7ce', '#f4a7b9'];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.1 + Math.random() * 4.5;
        particlesRef.current.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 0,
          maxLife: 45 + Math.random() * 35,
          color: colors[i % colors.length],
          size: 1.5 + Math.random() * 2.6,
          gravity: 0.03,
          drag: 0.955,
          kind: 'spark',
          rot: 0,
          vRot: 0,
        });
      }
    };

    useImperativeHandle(ref, () => ({
      launchFirework: spawnFirework,
      burstConfetti: spawnConfetti,
      burstSparkles: spawnSparkles,
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        sizeRef.current.w = canvas.width = window.innerWidth;
        sizeRef.current.h = canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);

      let rafId = 0;
      let hadParticles = false;
      const loop = () => {
        const list = particlesRef.current;
        if (list.length === 0) {
          if (hadParticles) {
            ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
            hadParticles = false;
          }
          rafId = requestAnimationFrame(loop);
          return;
        }
        hadParticles = true;

        const { w, h } = sizeRef.current;
        ctx.clearRect(0, 0, w, h);

        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += 1;
          if (p.life >= p.maxLife) {
            list.splice(i, 1);
            continue;
          }
          const progress = p.life / p.maxLife;
          const alpha = 1 - progress;

          if (p.kind === 'glow') {
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1 + progress));
            grad.addColorStop(0, `rgba(255, 244, 210, ${alpha * 0.55})`);
            grad.addColorStop(1, 'rgba(255, 200, 90, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 + progress), 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;

          if (p.kind === 'spark') {
            const radius = p.size * (1 - progress * 0.4);
            ctx.globalAlpha = Math.max(0, alpha * 0.32);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius * 2.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'confetti') {
            p.rot += p.vRot;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = Math.max(0, alpha * 0.95);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 3.5, p.size, p.size * 0.55);
            ctx.restore();
          }
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    useEffect(() => {
      if (!enabled || !auto) return;
      const intervalMs = intensity === 'gentle' ? 2400 : intensity === 'magical' ? 1150 : 1650;
      // Launch an immediate celebratory salvo
      spawnFirework(0.28, 0.25);
      const t1 = window.setTimeout(() => spawnFirework(0.72, 0.22), 420);
      const id = window.setInterval(() => {
        spawnFirework();
      }, intervalMs);
      return () => {
        window.clearTimeout(t1);
        window.clearInterval(id);
      };
    }, [enabled, auto, intensity]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />
    );
  }
);

FireworksCanvas.displayName = 'FireworksCanvas';
