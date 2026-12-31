import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { StoryContent } from '../types/story';
import { StarfieldCanvas } from './effects/StarfieldCanvas';
import { FireworksCanvas, FireworksHandle } from './effects/FireworksCanvas';
import { MusicToggle } from './common/MusicToggle';
import { audioEngine } from '../lib/audio';
import { Scene1Welcome } from './scenes/Scene1Welcome';
import { Scene2Letter } from './scenes/Scene2Letter';
import { Scene3Wishes } from './scenes/Scene3Wishes';
import { Scene4Promises } from './scenes/Scene4Promises';
import { Scene5Toast } from './scenes/Scene5Toast';
import { Scene6Gallery } from './scenes/Scene6Gallery';
import { Scene7Future } from './scenes/Scene7Future';
import { Scene8Final } from './scenes/Scene8Final';

interface StoryExperienceProps {
  story: StoryContent;
}

const TOTAL_SCENES = 8;

export const StoryExperience: React.FC<StoryExperienceProps> = ({ story }) => {
  const [scene, setScene] = useState(1);
  const [muted, setMuted] = useState(!story.settings.musicEnabled);
  const [audioStarted, setAudioStarted] = useState(false);
  const fireworksRef = useRef<FireworksHandle | null>(null);

  // Sync audio preferences from story settings and session toggle
  useEffect(() => {
    audioEngine.setPreferences({
      muted,
      sfxEnabled: story.settings.sfxEnabled,
      musicUrl: story.settings.musicUrl,
    });
  }, [muted, story.settings.sfxEnabled, story.settings.musicUrl]);

  // Remember recipient's music preference during the session
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('ny2027-muted');
      if (saved === 'true') setMuted(true);
      if (saved === 'false') setMuted(false);
    } catch {
      // ignore
    }
  }, []);

  // Silently preload all uploaded photos in the background so Scene 6 & Scene 8 open instantly
  useEffect(() => {
    if (!story.photos.length) return;
    const preloaded: HTMLImageElement[] = [];
    const timer = window.setTimeout(() => {
      story.photos.forEach((photo) => {
        if (!photo.url) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = photo.url;
        preloaded.push(img);
      });
    }, 600);
    return () => {
      window.clearTimeout(timer);
      preloaded.length = 0;
    };
  }, [story.photos]);

  // Stop background music on unmount (e.g. if creator switches back to editor)
  useEffect(() => {
    return () => {
      audioEngine.stopBgm();
    };
  }, []);

  const handleStartAudio = () => {
    setAudioStarted(true);
    if (!muted && story.settings.musicEnabled) {
      audioEngine.playBgm();
    }
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem('ny2027-muted', String(next));
      } catch {
        // ignore
      }
      audioEngine.setPreferences({ muted: next });
      if (!next && audioStarted) {
        audioEngine.playBgm();
      }
      return next;
    });
  };

  const goNext = () => {
    setScene((prev) => Math.min(TOTAL_SCENES, prev + 1));
  };

  const handleReplay = () => {
    audioEngine.playLanternChime();
    setScene(1);
  };

  // Warmth rises slightly on the horizon and final scenes
  const warmth = scene === 7 ? 0.85 : scene === 8 ? 0.55 : scene === 1 ? 0.25 : 0.12;

  return (
    <div className="bg-midnight-sky relative h-[100dvh] w-screen overflow-hidden select-none">
      {/* Ambient twinkling starfield, golden dust & subtle floating hearts */}
      <StarfieldCanvas
        intensity={story.settings.animationIntensity}
        floatingHearts={story.settings.floatingHeartsEnabled}
        warmth={warmth}
      />

      {/* Interactive Fireworks / Confetti / Sparkles layer */}
      <FireworksCanvas
        ref={fireworksRef}
        enabled={story.settings.fireworksEnabled}
        auto={scene === 8}
        intensity={story.settings.animationIntensity}
      />

      {/* Unobtrusive floating sound toggle (the only UI control) */}
      <MusicToggle muted={muted} onToggle={handleToggleMute} />

      {/* Active Full-Screen Scene */}
      <main className="no-scrollbar relative z-30 h-full w-full overflow-x-hidden overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.015 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full will-change-transform"
          >
            {scene === 1 && (
              <Scene1Welcome story={story} onNext={goNext} onStartAudio={handleStartAudio} />
            )}
            {scene === 2 && <Scene2Letter story={story} onNext={goNext} />}
            {scene === 3 && (
              <Scene3Wishes story={story} onNext={goNext} fireworksRef={fireworksRef} />
            )}
            {scene === 4 && (
              <Scene4Promises story={story} onNext={goNext} fireworksRef={fireworksRef} />
            )}
            {scene === 5 && (
              <Scene5Toast story={story} onNext={goNext} fireworksRef={fireworksRef} />
            )}
            {scene === 6 && <Scene6Gallery story={story} onNext={goNext} />}
            {scene === 7 && <Scene7Future story={story} onNext={goNext} />}
            {scene === 8 && <Scene8Final story={story} onReplay={handleReplay} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Subtle clickable story progress dots */}
      <div
        aria-label="Story progress"
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2"
      >
        {Array.from({ length: TOTAL_SCENES }, (_, i) => {
          const step = i + 1;
          const active = step === scene;
          const completed = step < scene;
          return (
            <button
              key={step}
              type="button"
              onClick={() => setScene(step)}
              aria-label={`Go to scene ${step}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                active
                  ? 'w-6 bg-gold-300 shadow-[0_0_10px_rgba(255,210,117,0.8)]'
                  : completed
                    ? 'w-1.5 bg-gold-300/60 hover:bg-gold-200'
                    : 'w-1.5 bg-white/25 hover:bg-white/45'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
