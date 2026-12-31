import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  muted: boolean;
  onToggle: () => void;
}

export const MusicToggle: React.FC<MusicToggleProps> = ({ muted, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'Unmute music and sounds' : 'Mute music and sounds'}
      className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-full border border-gold-200/25 bg-midnight-900/60 px-3.5 py-2 text-xs font-medium tracking-wider text-gold-100 backdrop-blur-md transition-all hover:border-gold-300/50 hover:bg-midnight-800/80 active:scale-95"
    >
      {muted ? <VolumeX className="h-3.5 w-3.5 text-blush-200/80" /> : <Volume2 className="h-3.5 w-3.5 text-gold-300" />}
      <span className="hidden sm:inline">{muted ? 'Sound Off' : 'Sound On'}</span>
    </button>
  );
};
