import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { StoryContent } from '../../types/story';
import { FireworksHandle } from '../effects/FireworksCanvas';
import { audioEngine } from '../../lib/audio';

interface SceneProps {
  story: StoryContent;
  onNext: () => void;
  fireworksRef: React.RefObject<FireworksHandle | null>;
}

export const Scene4Promises: React.FC<SceneProps> = ({ story, onNext, fireworksRef }) => {
  const [popped, setPopped] = useState(false);

  const handlePop = () => {
    if (popped) return;
    setPopped(true);
    audioEngine.playPopper();
    fireworksRef.current?.burstConfetti(0.5, 0.56, 110);
    window.setTimeout(() => {
      fireworksRef.current?.burstConfetti(0.32, 0.42, 45);
      fireworksRef.current?.burstConfetti(0.68, 0.42, 45);
    }, 280);
  };

  return (
    <div className="relative flex min-h-full w-full flex-col items-center justify-center px-5 pb-20 pt-14 text-center sm:py-10">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-[11px] uppercase tracking-[0.3em] text-blush-200/80">
          {popped ? 'Sealed with all my heart' : 'Tap the party popper'}
        </p>
        <h2 className="text-glow-soft mt-2 font-display text-3xl font-semibold text-gold-100 sm:text-5xl">
          {story.promisesTitle}
        </h2>
      </motion.div>

      {!popped ? (
        <motion.button
          type="button"
          onClick={handlePop}
          aria-label="Pull the party popper"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1, rotate: [-3, 3, -3] }}
          transition={{
            opacity: { duration: 0.7 },
            scale: { duration: 0.7 },
            rotate: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
          }}
          whileHover={{ scale: 1.09 }}
          whileTap={{ scale: 0.9, rotate: -14 }}
          className="group relative my-12 flex flex-col items-center focus:outline-none"
        >
          <div className="pointer-events-none absolute -inset-12 rounded-full bg-[radial-gradient(circle,rgba(244,167,185,0.28)_0%,rgba(255,210,117,0.16)_45%,transparent_72%)] blur-xl" />

          {/* Illustrated Party Popper SVG */}
          <svg width="160" height="160" viewBox="0 0 160 160" fill="none" className="relative z-10 drop-shadow-[0_14px_32px_rgba(245,184,65,0.35)]">
            <defs>
              <linearGradient id="cone-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffe5a3" />
                <stop offset="55%" stopColor="#f5b841" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            {/* Cone */}
            <path d="M36 126 L74 48 L116 90 Z" fill="url(#cone-grad)" stroke="#fff4d6" strokeWidth="1.5" />
            {/* Stripes */}
            <path d="M52 104 L88 68" stroke="#f4a7b9" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
            <path d="M62 114 L98 78" stroke="#0b1433" strokeWidth="5" strokeLinecap="round" opacity="0.45" />
            {/* Opening rim */}
            <ellipse cx="95" cy="69" rx="30" ry="12" transform="rotate(45 95 69)" fill="#6b2c0d" />
            <ellipse cx="95" cy="69" rx="22" ry="7" transform="rotate(45 95 69)" fill="#ffe9b3" opacity="0.8" />
            {/* Floating sparkles around opening */}
            <circle cx="118" cy="40" r="4" fill="#ffd275" />
            <circle cx="132" cy="58" r="3" fill="#f4a7b9" />
            <circle cx="104" cy="28" r="3.2" fill="#fff5dc" />
            <path d="M126 30 L132 24" stroke="#f4a7b9" strokeWidth="3" strokeLinecap="round" />
            <path d="M112 48 L128 45" stroke="#ffd275" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-200/35 bg-white/5 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.25em] text-gold-100 backdrop-blur-md transition-all group-hover:border-gold-300/70 group-hover:bg-gold-300/15">
            Tap to Celebrate 🎉
          </span>
        </motion.button>
      ) : (
        <div className="my-6 flex w-full max-w-xl flex-col gap-3 sm:my-8 sm:gap-4">
          {story.promises.map((promise, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 42, scale: 0.88, rotate: idx % 2 === 0 ? -2.5 : 2.5 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: idx === 1 ? 0 : idx === 0 ? -1 : 1 }}
              transition={{ delay: 0.18 + idx * 0.42, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel relative overflow-hidden rounded-2xl px-5 py-4 text-left shadow-[0_14px_40px_rgba(0,0,0,0.5),0_0_24px_rgba(244,167,185,0.14)] sm:px-6 sm:py-5"
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blush-300/35 bg-blush-300/15 sm:h-9 sm:w-9">
                  <Heart className="h-3.5 w-3.5 fill-blush-300 text-blush-300 sm:h-4 sm:w-4" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-blush-200/80">
                    Promise {idx + 1}
                  </span>
                  <p className="mt-0.5 font-display text-lg leading-snug text-champagne sm:mt-1 sm:text-2xl">
                    {promise}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.55, duration: 0.7 }}
            className="mt-4 flex justify-center"
          >
            <button
              type="button"
              onClick={onNext}
              className="btn-golden inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide"
            >
              <span>Let&apos;s Toast to 2027</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};
