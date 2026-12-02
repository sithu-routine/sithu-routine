import React, { useRef } from 'react';
import {
  Disc3,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { MusicTrack, RepeatMode } from '../types/routine';

interface MusicPlayerViewProps {
  t: Translations;
  tracks: MusicTrack[];
  currentTrack: MusicTrack | null;
  isPlaying: boolean;
  currentTimeSec: number;
  durationSec: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  onTogglePlay: () => void;
  onSelectTrack: (trackId: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (timeSec: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onUploadFiles: (files: FileList) => void;
  onDeleteTrack: (trackId: string) => void;
}

function formatTrackTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MusicPlayerView: React.FC<MusicPlayerViewProps> = ({
  t,
  tracks,
  currentTrack,
  isPlaying,
  currentTimeSec,
  durationSec,
  volume,
  shuffle,
  repeat,
  onTogglePlay,
  onSelectTrack,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onCycleRepeat,
  onUploadFiles,
  onDeleteTrack,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const effectiveDuration = durationSec || currentTrack?.durationSec || 0;
  const progressPct =
    effectiveDuration > 0
      ? Math.min(100, (currentTimeSec / effectiveDuration) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header + Upload Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            {t.music.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.music.subtitle}
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onUploadFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#FF1744] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] active:scale-[0.98] transition whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            <span>{t.music.uploadFiles}</span>
          </button>
        </div>
      </div>

      {/* Main Deck + Playlist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Player Deck */}
        <section className="lg:col-span-6 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#FF1744]/40 bg-[#080808] text-[#FF1744] ${
                isPlaying ? 'shadow-neon' : ''
              }`}
            >
              <Disc3
                className={`h-10 w-10 ${isPlaying ? 'animate-spin' : ''}`}
                style={{ animationDuration: '4s' }}
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#FF1744]">
                {t.music.nowPlaying}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-zinc-900 dark:text-white truncate">
                {currentTrack?.title ?? '—'}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                {currentTrack?.artist ?? ''}
              </p>
            </div>
          </div>

          {/* Scrubber */}
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={effectiveDuration || 1}
              step={0.1}
              value={Math.min(currentTimeSec, effectiveDuration || 1)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Track seek"
              className="w-full h-2 accent-[#FF1744] cursor-pointer rounded-lg bg-zinc-200 dark:bg-zinc-800"
              style={{
                background: `linear-gradient(to right, #FF1744 ${progressPct}%, rgba(161,161,170,0.25) ${progressPct}%)`,
              }}
            />
            <div className="flex items-center justify-between font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
              <span>{formatTrackTime(currentTimeSec)}</span>
              <span>{formatTrackTime(effectiveDuration)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label={t.music.shuffle}
              title={t.music.shuffle}
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition ${
                shuffle
                  ? 'bg-[#FF1744]/15 text-[#FF1744]'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Shuffle className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous track"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition"
              >
                <SkipBack className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="min-h-[56px] min-w-[56px] flex items-center justify-center rounded-2xl bg-[#FF1744] text-white shadow-neon hover:bg-[#ff2e56] active:scale-[0.96] transition"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" />
                ) : (
                  <Play className="h-6 w-6 ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                aria-label="Next track"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition"
              >
                <SkipForward className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onCycleRepeat}
              aria-label="Repeat mode"
              title={
                repeat === 'off'
                  ? t.music.repeatOff
                  : repeat === 'all'
                    ? t.music.repeatAll
                    : t.music.repeatOne
              }
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition ${
                repeat !== 'off'
                  ? 'bg-[#FF1744]/15 text-[#FF1744]'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {repeat === 'one' ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => onVolumeChange(volume > 0 ? 0 : 0.75)}
              aria-label={t.music.volume}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-zinc-600 dark:text-zinc-400 hover:text-[#FF1744]"
            >
              {volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label={t.music.volume}
              className="flex-1 h-1.5 accent-[#FF1744] cursor-pointer"
            />
            <span className="font-mono-tabular text-xs font-medium text-zinc-500 dark:text-zinc-400 w-9 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </section>

        {/* Playlist */}
        <section className="lg:col-span-6 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
              {t.music.playlist}
            </h2>
            <span className="font-mono-tabular text-xs font-semibold text-[#FF1744]">
              {tracks.length}
            </span>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 max-h-[360px] overflow-y-auto">
            {tracks.map((track) => {
              const active = currentTrack?.id === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 px-2 rounded-xl transition ${
                    active ? 'bg-[#FF1744]/10' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className="flex flex-1 items-center gap-3 text-left min-w-0 min-h-[44px]"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-[#FF1744] text-white shadow-neon-sm'
                          : 'bg-zinc-100 dark:bg-[#18181c] text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      <Music className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold truncate ${
                          active
                            ? 'text-[#FF1744]'
                            : 'text-zinc-900 dark:text-white'
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {track.isBuiltin ? t.music.builtinLabel : t.music.uploadedLabel}
                        {track.durationSec > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono-tabular">
                              {formatTrackTime(track.durationSec)}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </button>

                  {!track.isBuiltin && (
                    <button
                      type="button"
                      onClick={() => onDeleteTrack(track.id)}
                      aria-label={t.music.removeTrack}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-zinc-400 hover:bg-red-500/10 hover:text-[#FF1744] transition shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
