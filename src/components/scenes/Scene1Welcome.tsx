import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { StoryContent } from '../../types/story';
import { PaperLantern } from '../common/PaperLantern';
import { audioEngine } from '../../lib/audio';

interface SceneProps {
  story: StoryContent;
  onNext: () => void;
  onStartAudio?: () => void;
}

export const Scene1Welcome: React.FC<SceneProps> = ({ story, onNext, onStartAudio }) => {
  const [launching, setLaunching] = useState(false);

  const handleOpen = () => {
    if (launching) return;
    setLaunching(true);
    onStartAudio?.();
    audioEngine.playLanternChime();
    window.setTimeout(() => {
      onNext();
    }, 950);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center">
      {/* Glowing floating lantern centerpiece */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.9 }}
        animate={
          launching
            ? { opacity: 0, y: -320, scale: 0.72, transition: { duration: 0.95, ease: [0.32, 0, 0.2, 1] } }
            : { opacity: 1, y: 0, scale: 1, transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] } }
        }
        className="mb-6 sm:mb-8"
      >
        <PaperLantern size="xl" onClick={handleOpen} label="" />
      </motion.div>

      {/* Staggered romantic text reveal */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={launching ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
        transition={{ delay: launching ? 0 : 0.65, duration: 1.0 }}
        className="max-w-md font-display text-lg italic tracking-wide text-champagne/80 sm:text-xl"
      >
        {story.welcomeIntro}
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={launching ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
        transition={{ delay: launching ? 0 : 1.45, duration: 1.1 }}
        className="text-glow-gold mt-5 font-display text-4xl font-semibold leading-tight tracking-tight text-gold-100 sm:text-6xl"
      >
        Happy New Year,{' '}
        <span className="block font-script text-5xl font-normal text-gold-300 sm:mt-1 sm:text-7xl">
          {story.herName} <span className="font-sans text-3xl sm:text-4xl">❤️</span>
        </span>
      </motion.h1>

      {story.nickname && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={launching ? { opacity: 0 } : { opacity: 1 }}
          transition={{ delay: launching ? 0 : 2.0, duration: 0.9 }}
          className="mt-2 text-xs uppercase tracking-[0.28em] text-blush-200/80"
        >
          My dearest {story.nickname}
        </motion.p>
      )}

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={launching ? { opacity: 0 } : { opacity: 1, y: 0 }}
        transition={{ delay: launching ? 0 : 2.25, duration: 1.0 }}
        className="mt-4 flex items-center gap-2 text-sm font-light tracking-[0.18em] uppercase text-gold-200/85 sm:text-base"
      >
        <Sparkles className="h-3.5 w-3.5 text-gold-300" />
        <span>{story.welcomeSubline}</span>
        <Sparkles className="h-3.5 w-3.5 text-gold-300" />
      </motion.p>

      {/* Glowing CTA button */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={launching ? { opacity: 0, scale: 0.9 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: launching ? 0 : 2.9, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10"
      >
        <button
          type="button"
          onClick={handleOpen}
          className="btn-golden group inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-semibold tracking-wide sm:px-10 sm:text-base"
        >
          <span>Open Your Surprise</span>
          <Heart className="h-4 w-4 fill-rose-600 text-rose-600 transition-transform duration-300 group-hover:scale-125" />
        </button>
      </motion.div>
    </div>
  );
};
