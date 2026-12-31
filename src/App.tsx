import React, { useEffect, useState } from 'react';
import { DEFAULT_STORY } from './data/defaultStory';
import { useAppRoute } from './lib/router';
import { loadStoryById } from './lib/storage';
import { StoryContent } from './types/story';
import { StoryExperience } from './components/StoryExperience';
import { CreatorDashboard } from './components/CreatorDashboard';
import { PaperLantern } from './components/common/PaperLantern';

export default function App() {
  const route = useAppRoute();
  const [story, setStory] = useState<StoryContent>(DEFAULT_STORY);
  const [loading, setLoading] = useState(true);

  const shareId = route.view === 'experience' ? route.shareId : null;

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadStoryById(shareId)
      .then(({ story: loaded }) => {
        if (!active) return;
        setStory(loaded);
        document.title = loaded.herName
          ? `Happy New Year 2027, ${loaded.herName}`
          : 'You Are My 2027';
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [shareId]);

  if (loading) {
    return (
      <div className="bg-midnight-sky flex h-[100dvh] w-screen flex-col items-center justify-center gap-5 text-center">
        <PaperLantern size="md" />
        <p className="font-display text-xl italic tracking-wide text-gold-100/80">
          Lighting your lantern...
        </p>
      </div>
    );
  }

  if (route.view === 'creator') {
    return <CreatorDashboard story={story} onChange={setStory} />;
  }

  return <StoryExperience story={story} />;
}
