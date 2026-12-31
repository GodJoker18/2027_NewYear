import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Images, Sparkles, X } from 'lucide-react';
import { StoryContent, StoryPhoto } from '../../types/story';
import { PaperLantern } from '../common/PaperLantern';
import { audioEngine } from '../../lib/audio';

interface SceneProps {
  story: StoryContent;
  onNext: () => void;
}

export const Scene6Gallery: React.FC<SceneProps> = ({ story, onNext }) => {
  const [openedIdx, setOpenedIdx] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [activePhoto, setActivePhoto] = useState<StoryPhoto | null>(null);
  const [showWall, setShowWall] = useState(false);

  // Pick up to 3 featured photos (explicitly marked `featured` first, then fall back to first 3 uploaded).
  const lanternPhotos = useMemo(() => {
    const featured = story.photos.filter((p) => p.featured);
    const others = story.photos.filter((p) => !p.featured);
    return [...featured, ...others].slice(0, 3);
  }, [story.photos]);

  const handleOpenLantern = (idx: number) => {
    const photo = lanternPhotos[idx];
    if (!openedIdx[idx]) {
      setOpenedIdx((prev) => {
        const next = [...prev] as [boolean, boolean, boolean];
        next[idx] = true;
        return next;
      });
      audioEngine.playLanternChime();
    }
    if (photo) {
      setActivePhoto(photo);
    }
  };

  const allOpened = lanternPhotos.length === 0 || lanternPhotos.every((_, i) => openedIdx[i]);
  const hasPhotos = story.photos.length > 0;

  return (
    <div className="relative flex min-h-full w-full flex-col items-center justify-between px-5 pb-20 pt-14 sm:px-8 sm:pb-12 sm:pt-14">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold-300/80">
          {!hasPhotos
            ? 'Our little gallery'
            : showWall
              ? `${story.photos.length} treasured memories`
              : 'Tap each glowing lantern to reveal a memory'}
        </p>
        <h2 className="text-glow-gold mt-2 font-display text-3xl font-semibold text-gold-100 sm:text-5xl">
          Our Little World
        </h2>
      </motion.div>

      {/* Main Content */}
      <div className="no-scrollbar my-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center overflow-y-auto py-4">
        {!hasPhotos ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel flex max-w-md flex-col items-center rounded-3xl px-8 py-10 text-center"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold-200/30 bg-gold-300/10">
              <Images className="h-6 w-6 text-gold-300" />
            </div>
            <p className="font-display text-2xl text-gold-100">Our photographs belong here</p>
            <p className="mt-2 text-sm leading-relaxed text-champagne/70">
              No placeholder photos are shown. Upload up to 15+ real photographs of us in the creator dashboard, and each glowing lantern will reveal them here.
            </p>
          </motion.div>
        ) : !showWall ? (
          <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-6 sm:grid-cols-3 sm:gap-8">
            {lanternPhotos.map((photo, idx) => {
              const isOpen = openedIdx[idx];
              const caption = photo.caption?.trim() || story.lanternCaptions[idx] || '';
              return (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.16, duration: 0.7 }}
                  className="flex flex-col items-center justify-center"
                >
                  <AnimatePresence mode="wait">
                    {!isOpen ? (
                      <motion.div
                        key="lantern"
                        exit={{ opacity: 0, scale: 1.25, filter: 'blur(8px)', transition: { duration: 0.45 } }}
                        className="flex flex-col items-center"
                      >
                        <PaperLantern
                          size="lg"
                          delay={idx * 0.4}
                          label={`Memory ${idx + 1}`}
                          onClick={() => handleOpenLantern(idx)}
                        />
                      </motion.div>
                    ) : (
                      <motion.button
                        key="polaroid"
                        type="button"
                        onClick={() => setActivePhoto(photo)}
                        initial={{ opacity: 0, scale: 0.75, rotate: idx === 0 ? -4 : idx === 2 ? 4 : 0 }}
                        animate={{ opacity: 1, scale: 1, rotate: idx === 0 ? -2.5 : idx === 2 ? 2.5 : 0 }}
                        whileHover={{ scale: 1.04, rotate: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="polaroid-frame w-full max-w-[240px] rounded-xl p-2.5 pb-4 text-left focus:outline-none"
                      >
                        <div className="relative overflow-hidden rounded-lg bg-midnight-950/10">
                          <img
                            src={photo.url}
                            alt={caption || 'Memory photo'}
                            className="max-h-60 w-full object-contain"
                            decoding="async"
                          />
                        </div>
                        {caption && (
                          <p className="mt-2.5 text-center font-display text-sm italic leading-snug text-[#3d2b1f]">
                            {caption}
                          </p>
                        )}
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="no-scrollbar grid w-full max-h-[60vh] grid-cols-2 gap-4 overflow-y-auto px-2 py-3 sm:grid-cols-3 md:grid-cols-4"
          >
            {story.photos.map((photo, idx) => (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => setActivePhoto(photo)}
                initial={{ opacity: 0, y: 20, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  rotate: idx % 3 === 0 ? -1.8 : idx % 3 === 2 ? 1.8 : 0.6,
                }}
                whileHover={{ scale: 1.05, rotate: 0, zIndex: 10 }}
                transition={{ delay: Math.min(idx * 0.06, 0.6), duration: 0.55 }}
                className="polaroid-frame flex flex-col rounded-xl p-2 pb-3 text-left focus:outline-none"
              >
                <div className="overflow-hidden rounded-md bg-neutral-900/5">
                  <img
                    src={photo.url}
                    alt={photo.caption || `Memory ${idx + 1}`}
                    className="max-h-44 w-full object-contain"
                    decoding="async"
                  />
                </div>
                {photo.caption && (
                  <p className="mt-2 line-clamp-2 text-center font-display text-xs italic text-[#3d2b1f]">
                    {photo.caption}
                  </p>
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Bottom actions */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {hasPhotos && !showWall && (allOpened || story.photos.length > 3) && (
          <button
            type="button"
            onClick={() => {
              setShowWall(true);
              audioEngine.playLanternChime();
            }}
            className="btn-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.2em]"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            <span>Memory Wall ({story.photos.length})</span>
          </button>
        )}
        {hasPhotos && showWall && (
          <button
            type="button"
            onClick={() => setShowWall(false)}
            className="btn-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium uppercase tracking-[0.2em]"
          >
            <span>Back to Lanterns</span>
          </button>
        )}
        {(allOpened || showWall || !hasPhotos) && (
          <button
            type="button"
            onClick={onNext}
            className="btn-golden inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide"
          >
            <span>Our Future Together</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Photo Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-midnight-950/90 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="polaroid-frame relative max-h-[86vh] max-w-lg overflow-hidden rounded-2xl p-3.5 pb-5 sm:p-4 sm:pb-6"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close photo"
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-midnight-950/70 text-white backdrop-blur transition hover:bg-midnight-950"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || 'Memory'}
                className="max-h-[68vh] w-auto max-w-full rounded-xl object-contain"
              />
              {activePhoto.caption && (
                <p className="mt-3 text-center font-display text-lg italic text-[#3a281d]">
                  {activePhoto.caption}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
