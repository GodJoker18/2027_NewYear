import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { StoryContent } from '../../types/story';
import { FireworksHandle } from '../effects/FireworksCanvas';
import { audioEngine } from '../../lib/audio';

interface SceneProps {
  story: StoryContent;
  onNext: () => void;
  fireworksRef: React.RefObject<FireworksHandle | null>;
}

const ROCKET_POSITIONS = [0.24, 0.5, 0.76];
const ROCKET_PALETTES = [
  ['#fff5dc', '#ffd275', '#f5b841', '#f4a7b9'],
  ['#ffe6a8', '#ffb3c6', '#e87f98', '#ffffff'],
  ['#fff0c2', '#ffd275', '#fde2b8', '#f4a7b9'],
];

export const Scene3Wishes: React.FC<SceneProps> = ({ story, onNext, fireworksRef }) => {
  const [launched, setLaunched] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [revealed, setRevealed] = useState<[boolean, boolean, boolean]>([false, false, false]);

  const handleLaunch = (idx: number) => {
    if (launched[idx]) return;
    setLaunched((prev) => {
      const next = [...prev] as [boolean, boolean, boolean];
      next[idx] = true;
      return next;
    });
    audioEngine.playRocketLaunch();

    window.setTimeout(() => {
      fireworksRef.current?.launchFirework(ROCKET_POSITIONS[idx], 0.23 + (idx === 1 ? -0.04 : 0.03), ROCKET_PALETTES[idx]);
      audioEngine.playFireworkBurst();
      setRevealed((prev) => {
        const next = [...prev] as [boolean, boolean, boolean];
        next[idx] = true;
        return next;
      });
    }, 620);
  };

  const revealedCount = revealed.filter(Boolean).length;
  const allRevealed = revealedCount === 3;

  return (
    <div className="relative flex min-h-full w-full flex-col items-center justify-between px-5 pb-20 pt-14 sm:px-8 sm:pb-12 sm:pt-14">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold-300/80">Tap each rocket to launch</p>
        <h2 className="text-glow-gold mt-2 font-display text-3xl font-semibold text-gold-100 sm:text-5xl">
          {story.wishesTitle}
        </h2>
      </motion.div>

      {/* Revealed Wishes area */}
      <div className="my-auto flex w-full max-w-2xl flex-col gap-3.5 py-4">
        {story.wishes.map((wish, idx) => (
          <motion.div
            key={idx}
            initial={false}
            animate={
              revealed[idx]
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0.24, y: 8, scale: 0.98 }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={`relative rounded-2xl border px-5 py-4 text-center backdrop-blur-md transition-colors sm:px-7 sm:py-5 ${
              revealed[idx]
                ? 'border-gold-300/40 bg-midnight-800/70 shadow-[0_10px_35px_rgba(245,184,65,0.16)]'
                : 'border-white/10 bg-white/[0.03]'
            }`}
          >
            {revealed[idx] ? (
              <div className="flex flex-col items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-300">
                  <Sparkles className="h-3 w-3" /> Wish {idx + 1}
                </span>
                <p className="font-display text-xl italic leading-snug text-champagne sm:text-2xl">
                  “{wish}”
                </p>
              </div>
            ) : (
              <p className="text-xs uppercase tracking-[0.24em] text-champagne/40">
                Wish {idx + 1} — waiting in the night sky
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Rockets launchpad or Continue button */}
      <div className="relative flex w-full max-w-lg flex-col items-center">
        {!allRevealed ? (
          <div className="flex w-full items-end justify-around pb-2">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="relative flex flex-col items-center">
                <motion.button
                  type="button"
                  disabled={launched[idx]}
                  onClick={() => handleLaunch(idx)}
                  aria-label={`Launch wish rocket ${idx + 1}`}
                  animate={
                    launched[idx]
                      ? { y: -520, opacity: 0, scale: 0.7 }
                      : { y: [0, -7, 0] }
                  }
                  transition={
                    launched[idx]
                      ? { duration: 0.65, ease: [0.4, 0, 1, 1] }
                      : { duration: 2.4, repeat: Infinity, delay: idx * 0.35, ease: 'easeInOut' }
                  }
                  whileHover={!launched[idx] ? { scale: 1.1 } : undefined}
                  whileTap={!launched[idx] ? { scale: 0.94 } : undefined}
                  className={`group relative flex flex-col items-center focus:outline-none ${
                    launched[idx] ? 'pointer-events-none' : 'cursor-pointer'
                  }`}
                >
                  {/* Rocket SVG */}
                  <svg width="56" height="92" viewBox="0 0 56 92" fill="none" className="drop-shadow-[0_0_20px_rgba(255,204,102,0.5)]">
                    <defs>
                      <linearGradient id={`rk-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#ffe8b0" />
                        <stop offset="50%" stopColor="#f5b841" />
                        <stop offset="100%" stopColor="#c9791d" />
                      </linearGradient>
                    </defs>
                    {/* Cone */}
                    <path d="M28 6 L40 28 L16 28 Z" fill={idx === 1 ? '#f4a7b9' : '#ffd275'} />
                    {/* Body */}
                    <rect x="18" y="28" width="20" height="36" rx="4" fill={`url(#rk-${idx})`} />
                    {/* Decorative band */}
                    <rect x="18" y="42" width="20" height="6" fill="#0b1433" opacity="0.55" />
                    {/* Fins */}
                    <path d="M18 52 L8 68 L18 64 Z" fill="#e87f98" />
                    <path d="M38 52 L48 68 L38 64 Z" fill="#e87f98" />
                    {/* Stick */}
                    <rect x="26.5" y="64" width="3" height="22" rx="1.5" fill="#d9c3a3" />
                    {/* Spark at fuse */}
                    <circle cx="28" cy="86" r="4" fill="#fff3c4" opacity="0.9" />
                  </svg>
                  <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gold-200/85">
                    {idx + 1}
                  </span>
                </motion.button>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7 }}
          >
            <button
              type="button"
              onClick={onNext}
              className="btn-golden inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide"
            >
              <span>My Promises to You</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
