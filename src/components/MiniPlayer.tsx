import React from 'react';
import {
  Disc3,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { MusicTrack } from '../types/routine';

interface MiniPlayerProps {
  t: Translations;
  track: MusicTrack | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenFullPlayer: () => void;
  onDismiss: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  t,
  track,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  onOpenFullPlayer,
  onDismiss,
}) => {
  if (!track) return null;

  return (
    <div className="fixed bottom-[72px] lg:bottom-4 left-3 right-3 lg:left-auto lg:right-6 lg:w-[380px] z-35 rounded-2xl border border-[#FF1744]/40 bg-zinc-950/95 text-white px-3 py-2 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenFullPlayer}
          className="flex flex-1 items-center gap-2.5 text-left min-w-0 min-h-[40px]"
          aria-label={t.music.miniOpen}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF1744] text-white shadow-neon-sm">
            <Disc3
              className={`h-4 w-4 ${isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '4s' }}
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">
              {track.title}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {track.artist}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous"
            className="min-h-[38px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-300 hover:text-white"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#FF1744] text-white shadow-neon-sm hover:bg-[#ff2e56]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next"
            className="min-h-[38px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-300 hover:text-white"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenFullPlayer}
            aria-label={t.music.miniOpen}
            className="hidden sm:flex min-h-[38px] min-w-[34px] items-center justify-center rounded-lg text-zinc-400 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.settings.close}
            className="min-h-[38px] min-w-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
