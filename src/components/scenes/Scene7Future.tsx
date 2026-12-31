import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Moon } from 'lucide-react';
import { StoryContent } from '../../types/story';

interface SceneProps {
  story: StoryContent;
  onNext: () => void;
}

export const Scene7Future: React.FC<SceneProps> = ({ story, onNext }) => {
  return (
    <div className="relative flex min-h-full w-full flex-col items-center justify-between px-5 pb-20 pt-14 text-center sm:px-6 sm:pb-12 sm:pt-14">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="relative z-10 max-w-xl"
      >
        <div className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.3em] text-gold-300/85 sm:mb-2">
          <Moon className="h-3.5 w-3.5 text-gold-300" />
          <span>Our Future Together</span>
        </div>
        <h2 className="text-glow-soft font-display text-3xl font-semibold leading-snug text-gold-100 sm:text-5xl">
          {story.futureHeadline}
        </h2>
      </motion.div>

      {/* Three editable future plans */}
      <div className="relative z-10 my-4 flex w-full max-w-xl flex-col gap-3 sm:my-6 sm:gap-3.5">
        {story.futurePlans.map((plan, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: idx % 2 === 0 ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + idx * 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left sm:gap-4 sm:px-6 sm:py-4.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-300/35 bg-gold-300/10 sm:h-9 sm:w-9">
              <Heart className="h-3.5 w-3.5 fill-blush-300/80 text-blush-200 sm:h-4 sm:w-4" />
            </div>
            <p className="font-display text-lg leading-snug text-champagne sm:text-2xl">{plan}</p>
          </motion.div>
        ))}
      </div>

      {/* Horizon illustration: two people walking hand in hand towards a glowing horizon */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 1.1 }}
        className="relative z-10 flex w-full max-w-2xl flex-col items-center"
      >
        <div className="relative h-28 w-full sm:h-44">
          {/* Glowing horizon sun/moon */}
          <div className="pointer-events-none absolute bottom-6 left-1/2 h-32 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_bottom,rgba(255,204,112,0.52)_0%,rgba(244,167,185,0.22)_42%,transparent_74%)] blur-md" />
          <svg
            viewBox="0 0 600 180"
            className="h-full w-full"
            preserveAspectRatio="xMidYMax meet"
          >
            {/* Horizon glow arc */}
            <path d="M180 148 A120 120 0 0 1 420 148 Z" fill="url(#horizonGlow)" opacity="0.65" />
            <defs>
              <radialGradient id="horizonGlow" cx="50%" cy="100%" r="100%">
                <stop offset="0%" stopColor="#fff3cb" />
                <stop offset="45%" stopColor="#f5b841" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#f4a7b9" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Distant hill line */}
            <path
              d="M0 154 Q150 132 300 146 T600 148 L600 180 L0 180 Z"
              fill="#05091a"
            />
            <path
              d="M0 154 Q150 132 300 146 T600 148"
              stroke="rgba(255,214,132,0.35)"
              strokeWidth="1.2"
              fill="none"
            />

            {/* Couple silhouette walking hand-in-hand */}
            <g transform="translate(278, 86)" fill="#040712">
              {/* Person 1 (left) */}
              <circle cx="11" cy="11" r="6.8" />
              <path d="M6 19 C3 28 3 40 5 52 L3 68 L9 68 L11 52 L14 68 L19 68 L17 48 C18 36 18 27 16 19 Z" />
              {/* Person 2 (right) */}
              <circle cx="33" cy="13.5" r="6.2" />
              <path d="M28 21 C25 30 23 44 22 57 L26 57 L26 68 L31 68 L32 56 L36 68 L41 68 L40 55 C44 45 41 29 38 21 Z" />
              {/* Held hands */}
              <path d="M16 32 Q22 39 28 33" stroke="#040712" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              {/* Soft rim light behind hands */}
              <circle cx="22" cy="36" r="4" fill="#ffe29a" opacity="0.22" />
            </g>
          </svg>
        </div>

        <motion.button
          type="button"
          onClick={onNext}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.45, duration: 0.7 }}
          className="btn-golden mt-2 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide"
        >
          <span>See Your Final Surprise</span>
          <ArrowRight className="h-4 w-4" />
        </motion.button>
      </motion.div>
    </div>
  );
};
