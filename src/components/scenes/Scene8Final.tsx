import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';
import { StoryContent } from '../../types/story';
import { PaperLantern } from '../common/PaperLantern';

interface SceneProps {
  story: StoryContent;
  onReplay: () => void;
}

export const Scene8Final: React.FC<SceneProps> = ({ story, onReplay }) => {
  const risingLanterns = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        delay: i * 1.15,
        duration: 14 + (i % 4) * 3.5,
        size: (i % 3 === 0 ? 'sm' : 'md') as 'sm' | 'md',
        opacity: 0.35 + (i % 3) * 0.16,
      })),
    []
  );

  // Float up to 6 uploaded photos delicately around the screen edges (desktop & larger phones)
  const ambientPhotos = useMemo(() => {
    if (!story.photos.length) return [];
    const positions = [
      { top: '12%', left: '4%', rotate: -7 },
      { top: '16%', right: '4%', rotate: 6 },
      { top: '44%', left: '3%', rotate: 5 },
      { top: '46%', right: '3%', rotate: -6 },
      { bottom: '12%', left: '7%', rotate: -4 },
      { bottom: '14%', right: '7%', rotate: 7 },
    ];
    return story.photos.slice(0, 6).map((photo, i) => ({
      photo,
      pos: positions[i],
    }));
  }, [story.photos]);

  const sublineParagraphs = story.finalSubline
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 py-10 text-center">
      {/* Rising golden lanterns background */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {risingLanterns.map((l) => (
          <motion.div
            key={l.id}
            style={{ left: l.left, opacity: l.opacity }}
            initial={{ y: '112vh' }}
            animate={{ y: '-25vh', x: [0, 18, -12, 0] }}
            transition={{
              y: { duration: l.duration, repeat: Infinity, delay: l.delay, ease: 'linear' },
              x: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="absolute bottom-0 scale-75 sm:scale-90"
          >
            <PaperLantern size={l.size} glowing={false} />
          </motion.div>
        ))}
      </div>

      {/* Floating uploaded photos around edges (only real uploaded photos) */}
      {ambientPhotos.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-10 hidden sm:block">
          {ambientPhotos.map(({ photo, pos }, idx) => (
            <motion.div
              key={photo.id}
              style={{ ...pos }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{
                opacity: 0.68,
                scale: 1,
                y: [0, -10, 0],
                rotate: [pos.rotate, pos.rotate + (idx % 2 === 0 ? 3 : -3), pos.rotate],
              }}
              transition={{
                opacity: { delay: 0.9 + idx * 0.25, duration: 1.2 },
                scale: { delay: 0.9 + idx * 0.25, duration: 1.0 },
                y: { duration: 6 + idx, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 7 + idx, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="polaroid-frame absolute w-28 rounded-lg p-1.5 pb-3 md:w-32 lg:w-36"
            >
              <img
                src={photo.url}
                alt={photo.caption || 'Our memory'}
                className="max-h-36 w-full rounded object-contain"
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Emotional Final Centerpiece */}
      <div className="relative z-30 flex max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold-300/40 bg-gold-300/15 shadow-[0_0_32px_rgba(255,210,117,0.45)]"
        >
          <Heart className="h-5 w-5 fill-blush-300 text-blush-200" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.35, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-glow-gold font-display text-5xl font-bold leading-tight tracking-tight text-gold-100 sm:text-7xl"
        >
          {story.finalHeadline}
        </motion.h1>

        <div className="mt-6 space-y-2.5">
          {sublineParagraphs.map((line, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.15 + i * 0.55, duration: 0.95 }}
              className="whitespace-pre-line font-display text-xl italic text-champagne/92 sm:text-2xl"
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.35, duration: 1.0 }}
          className="mt-7 space-y-1.5"
        >
          <p className="text-sm font-medium uppercase tracking-[0.26em] text-gold-200/90 sm:text-base">
            {story.finalClosing}
          </p>
          <p className="text-sm text-blush-200/85 sm:text-base">
            {story.finalSignatureLine}
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 3.0, duration: 1.0 }}
          className="text-glow-blush mt-6 font-script text-4xl text-gold-200 sm:text-5xl"
        >
          {story.myName} <span className="font-sans text-2xl text-rose-400">❤️</span> {story.herName}
        </motion.p>

        {story.anniversaryDate && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.35, duration: 0.9 }}
            className="mt-2 text-xs uppercase tracking-[0.24em] text-champagne/60"
          >
            Together since {story.anniversaryDate}
          </motion.p>
        )}

        <motion.button
          type="button"
          onClick={onReplay}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.6, duration: 0.8 }}
          className="btn-glass mt-10 inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-medium tracking-wide"
        >
          <RotateCcw className="h-4 w-4 text-gold-300" />
          <span>Replay Our Little Story</span>
        </motion.button>
      </div>
    </div>
  );
};
