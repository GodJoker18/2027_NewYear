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

const ChampagneFlute: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg width="86" height="196" viewBox="0 0 86 196" fill="none" className="drop-shadow-[0_0_24px_rgba(255,214,128,0.28)]">
    <defs>
      <linearGradient id={`champ-${side}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fff3c9" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#f5c663" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#d99726" stopOpacity="0.72" />
      </linearGradient>
      <linearGradient id={`glass-${side}`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.5)" />
        <stop offset="30%" stopColor="rgba(255,255,255,0.12)" />
        <stop offset="80%" stopColor="rgba(255,255,255,0.08)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.38)" />
      </linearGradient>
    </defs>

    {/* Rim */}
    <ellipse cx="43" cy="14" rx="22" ry="4.5" stroke="rgba(255,244,218,0.72)" strokeWidth="1.5" fill="rgba(255,255,255,0.05)" />

    {/* Champagne liquid */}
    <path d="M22 44 Q43 49 64 44 L59 95 C56 109 49 114 43 114 C37 114 30 109 27 95 Z" fill={`url(#champ-${side})`} />
    <ellipse cx="43" cy="44" rx="21" ry="3.6" fill="#fff6d9" opacity="0.8" />

    {/* Rising bubbles */}
    <motion.circle cx="38" cy="88" r="1.6" fill="#fffdf2" animate={{ cy: [96, 46], opacity: [0, 0.9, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0 }} />
    <motion.circle cx="46" cy="78" r="1.3" fill="#fffdf2" animate={{ cy: [98, 48], opacity: [0, 0.85, 0] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.7 }} />
    <motion.circle cx="42" cy="92" r="1.1" fill="#fffdf2" animate={{ cy: [100, 47], opacity: [0, 0.8, 0] }} transition={{ duration: 1.9, repeat: Infinity, delay: 1.2 }} />

    {/* Glass bowl outline */}
    <path
      d="M21 14 L25 94 C27 112 36 118 43 118 C50 118 59 112 61 94 L65 14"
      stroke="rgba(255,244,218,0.68)"
      strokeWidth="1.6"
      fill={`url(#glass-${side})`}
    />

    {/* Stem */}
    <line x1="43" y1="118" x2="43" y2="178" stroke="rgba(255,244,218,0.68)" strokeWidth="3.2" strokeLinecap="round" />

    {/* Base */}
    <ellipse cx="43" cy="182" rx="24" ry="5.5" fill="rgba(255,244,218,0.18)" stroke="rgba(255,244,218,0.6)" strokeWidth="1.4" />

    {/* Highlight streak */}
    <path d="M29 24 L31 86" stroke="rgba(255,255,255,0.42)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Scene5Toast: React.FC<SceneProps> = ({ story, onNext, fireworksRef }) => {
  const [toasted, setToasted] = useState(false);

  const handleToast = () => {
    if (toasted) return;
    setToasted(true);
    audioEngine.playGlassClink();
    fireworksRef.current?.burstSparkles(0.5, 0.42, 65);
    window.setTimeout(() => {
      fireworksRef.current?.burstSparkles(0.5, 0.42, 32);
    }, 320);
  };

  return (
    <div
      onClick={!toasted ? handleToast : undefined}
      className={`relative flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center ${!toasted ? 'cursor-pointer' : ''}`}
    >
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold-300/80">
          {toasted ? 'Cheers to 2027' : 'Tap anywhere to clink glasses'}
        </p>
        <h2 className="text-glow-gold mt-2 font-display text-3xl font-semibold text-gold-100 sm:text-5xl">
          Our First Toast of 2027
        </h2>
      </motion.div>

      {/* Two Champagne Glasses */}
      <div className="relative my-8 flex h-56 w-full max-w-sm items-center justify-center sm:my-10">
        {toasted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.9, 0.35], scale: [0.4, 1.45, 1.1] }}
            transition={{ duration: 0.95 }}
            className="pointer-events-none absolute top-[22%] h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(255,244,200,0.85)_0%,rgba(255,204,102,0.35)_45%,transparent_72%)] blur-sm"
          />
        )}

        <motion.div
          animate={
            toasted
              ? { x: 24, rotate: 14, y: -4 }
              : { x: -24, rotate: -6, y: [0, -5, 0] }
          }
          transition={
            toasted
              ? { type: 'spring', stiffness: 260, damping: 14 }
              : { y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } }
          }
          className="origin-bottom"
        >
          <ChampagneFlute side="left" />
        </motion.div>

        <motion.div
          animate={
            toasted
              ? { x: -24, rotate: -14, y: -4 }
              : { x: 24, rotate: 6, y: [0, -5, 0] }
          }
          transition={
            toasted
              ? { type: 'spring', stiffness: 260, damping: 14 }
              : { y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 } }
          }
          className="origin-bottom"
        >
          <ChampagneFlute side="right" />
        </motion.div>
      </div>

      {!toasted ? (
        <motion.p
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="inline-flex items-center gap-2 rounded-full border border-gold-200/30 bg-white/[0.04] px-6 py-2.5 text-xs uppercase tracking-[0.26em] text-gold-200"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold-300" />
          Tap the screen to toast 🥂
        </motion.p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.8 }}
          className="flex max-w-lg flex-col items-center"
        >
          <p className="text-glow-soft font-display text-2xl font-medium italic text-gold-100 sm:text-3xl">
            “{story.toastHeadline}”
          </p>
          <p className="mt-3 text-sm leading-relaxed text-champagne/80 sm:text-base">
            {story.toastSubline}
          </p>
          <p className="mt-4 font-script text-3xl text-gold-300 sm:text-4xl">
            {story.herName} <span className="font-sans text-xl text-blush-300">&amp;</span> {story.myName}
          </p>

          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="btn-golden mt-8 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide"
          >
            <span>Open Our Little World</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};
