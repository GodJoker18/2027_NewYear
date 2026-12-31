import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { StoryContent } from '../../types/story';
import { PaperLantern } from '../common/PaperLantern';
import { audioEngine } from '../../lib/audio';

interface SceneProps {
  story: StoryContent;
  onNext: () => void;
}

export const Scene2Letter: React.FC<SceneProps> = ({ story, onNext }) => {
  const [opened, setOpened] = useState(false);

  const handleOpenEnvelope = () => {
    if (opened) return;
    setOpened(true);
    audioEngine.playLanternChime();
  };

  const paragraphs = story.loveLetter
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-5 py-8">
      {/* Subtle floating lantern in top corner for atmosphere */}
      <div className="pointer-events-none fixed left-5 top-6 opacity-55 sm:left-12 sm:top-10">
        <PaperLantern size="sm" delay={0.6} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="mb-6 text-center font-display text-2xl italic text-gold-100/95 sm:text-3xl"
      >
        {story.letterIntro}
      </motion.p>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="envelope"
            type="button"
            onClick={handleOpenEnvelope}
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            exit={{ opacity: 0, scale: 0.92, y: -24, transition: { duration: 0.45 } }}
            transition={{
              opacity: { duration: 0.8 },
              scale: { duration: 0.7 },
              y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="group relative flex flex-col items-center focus:outline-none"
            aria-label="Open love letter envelope"
          >
            {/* Soft aura behind envelope */}
            <div className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(255,204,112,0.28)_0%,transparent_70%)] blur-xl" />

            {/* Illustrated luxury midnight-gold envelope */}
            <div className="relative h-52 w-80 overflow-hidden rounded-2xl border border-gold-200/35 bg-gradient-to-br from-[#fff9ee] via-[#f7ebd4] to-[#ead5b2] shadow-[0_24px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(245,184,65,0.22)] sm:h-60 sm:w-96">
              {/* Inner letter peeking */}
              <div className="absolute inset-x-4 top-3 h-16 rounded-t-lg border border-gold-400/20 bg-white/80" />

              {/* Left & Right envelope flaps */}
              <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                <polygon points="0,0 200,145 0,260" fill="#efe0c6" stroke="#d5b887" strokeWidth="1" />
                <polygon points="400,0 200,145 400,260" fill="#ead8b9" stroke="#d5b887" strokeWidth="1" />
                <polygon points="0,260 200,130 400,260" fill="#e5d0ac" stroke="#cfb07c" strokeWidth="1" />
                {/* Top flap */}
                <polygon points="0,0 200,148 400,0" fill="#f9eedb" stroke="#d8bc8c" strokeWidth="1.2" />
              </svg>

              {/* Wax Heart Seal */}
              <motion.div
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-1/2 top-[53%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-rose-300/40 bg-gradient-to-br from-rose-500 via-rose-600 to-rose-800 shadow-[0_6px_22px_rgba(190,18,60,0.55)]"
              >
                <Heart className="h-6 w-6 fill-gold-100 text-gold-100" />
              </motion.div>

              <span className="absolute bottom-3 left-0 right-0 text-center font-script text-xl text-[#6e4a24]/85">
                For {story.herName}
              </span>
            </div>

            <span className="mt-6 text-xs font-medium uppercase tracking-[0.26em] text-gold-200/85 transition-colors group-hover:text-gold-100">
              Tap the seal to open
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="letter"
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel no-scrollbar relative flex max-h-[68vh] w-full max-w-xl flex-col overflow-y-auto rounded-3xl px-7 py-8 shadow-[0_24px_70px_rgba(0,0,0,0.65),0_0_40px_rgba(245,184,65,0.12)] sm:px-10 sm:py-10"
          >
            {/* Delicate corner shimmer */}
            <div className="pointer-events-none absolute right-5 top-5 text-gold-300/40">
              <Heart className="h-5 w-5 fill-blush-300/35 text-blush-300/60" />
            </div>

            <div className="space-y-4 font-display text-[19px] leading-relaxed text-champagne/95 sm:text-[21px]">
              {paragraphs.map((para, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + idx * 0.28, duration: 0.75 }}
                  className="whitespace-pre-line"
                >
                  {para}
                </motion.p>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 + paragraphs.length * 0.28, duration: 0.8 }}
              className="mt-7 text-right font-script text-3xl text-gold-300"
            >
              — {story.myName}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {opened && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.7 }}
          className="mt-7"
        >
          <button
            type="button"
            onClick={onNext}
            className="btn-golden inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
};
