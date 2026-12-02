import React, { useState } from 'react';
import { Gamepad2, Pause, Play, Plus, RotateCcw, AlertCircle } from 'lucide-react';
import { Translations } from '../data/translations';
import { GamingSession } from '../types/routine';
import { formatDurationHMS, formatTime12h } from '../utils/time';
import { CircularProgress } from './CircularProgress';

interface GamingTimerViewProps {
  t: Translations;
  elapsedMs: number;
  targetMs: number;
  isRunning: boolean;
  sessions: GamingSession[];
  onStartOrResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onAddQuickMinutes: (minutes: number) => void;
}

export const GamingTimerView: React.FC<GamingTimerViewProps> = ({
  t,
  elapsedMs,
  targetMs,
  isRunning,
  sessions,
  onStartOrResume,
  onPause,
  onReset,
  onAddQuickMinutes,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const targetHours = Math.round((targetMs / 3600000) * 10) / 10;
  const pct = targetMs > 0 ? Math.min(100, (elapsedMs / targetMs) * 100) : 0;
  const targetReached = elapsedMs >= targetMs;
  const hasStartedBefore = elapsedMs > 0;

  const formatSessionTime = (ts: number) => {
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return formatTime12h(`${hh}:${mm}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            {t.gaming.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.gaming.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <Gamepad2 className="h-4 w-4 text-[#FF1744]" />
          <span>
            {t.gaming.targetHours}:{' '}
            <span className="font-mono-tabular font-semibold text-zinc-900 dark:text-white">
              {targetHours}h
            </span>
          </span>
        </div>
      </div>

      {targetReached && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-[#FF1744]/50 bg-[#FF1744]/10 p-4 text-sm font-medium text-[#FF1744]"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{t.gaming.targetReached}</span>
        </div>
      )}

      {/* Main Timer Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6 sm:p-8 flex flex-col items-center justify-center text-center">
          <p className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 mb-5">
            {isRunning ? (
              <span className="text-[#FF1744]">{t.gaming.running}</span>
            ) : (
              <span>{t.gaming.paused}</span>
            )}
          </p>

          <CircularProgress
            percentage={pct}
            size={236}
            strokeWidth={14}
            centerLabel={
              <div className="space-y-1">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {t.gaming.remainingTime}
                </div>
                <div className="font-mono-tabular text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {formatDurationHMS(remainingMs)}
                </div>
                <div className="font-mono-tabular text-xs font-semibold text-[#FF1744]">
                  {Math.round(pct)}%
                </div>
              </div>
            }
          />

          {/* Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 w-full">
            {isRunning ? (
              <button
                type="button"
                onClick={onPause}
                className="min-h-[48px] min-w-[140px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF1744] bg-[#FF1744]/15 px-6 py-3 text-sm font-semibold text-[#FF1744] hover:bg-[#FF1744]/25 active:scale-[0.98] transition"
              >
                <Pause className="h-4 w-4" />
                <span>{t.gaming.pause}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartOrResume}
                className="min-h-[48px] min-w-[140px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1744] px-6 py-3 text-sm font-semibold text-white shadow-neon hover:bg-[#ff2e56] active:scale-[0.98] transition"
              >
                <Play className="h-4 w-4" />
                <span>{hasStartedBefore ? t.gaming.resume : t.gaming.start}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onAddQuickMinutes(15)}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#18181c] px-4 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-500 active:scale-[0.98] transition"
            >
              <Plus className="h-4 w-4 text-[#FF1744]" />
              <span>{t.gaming.add15Min}</span>
            </button>

            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                disabled={elapsedMs === 0 && !isRunning}
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#18181c] px-4 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#FF1744]/50 hover:text-[#FF1744] disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.gaming.reset}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmingReset(false);
                  }}
                  className="min-h-[48px] rounded-xl bg-[#FF1744] px-4 py-2 text-xs font-semibold text-white shadow-neon-sm"
                >
                  {t.gaming.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300"
                >
                  {t.routine.cancel}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Metrics & Session Log */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t.gaming.totalGamingTime}
              </p>
              <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                {formatDurationHMS(elapsedMs)}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t.gaming.remainingTime}
              </p>
              <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-bold text-[#FF1744]">
                {formatDurationHMS(remainingMs)}
              </p>
            </div>
          </div>

          <section className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white mb-4">
              {t.gaming.sessionsTitle}
            </h2>

            {sessions.length === 0 ? (
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c]/60 px-4 py-8 text-center text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                {t.gaming.noSessions}
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 max-h-64 overflow-y-auto">
                {[...sessions].reverse().map((sess, index) => (
                  <div
                    key={sess.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-zinc-900 dark:text-white">
                        {t.gaming.sessionLabel} #{sessions.length - index}
                      </p>
                      <p className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
                        {formatSessionTime(sess.startedAt)} - {formatSessionTime(sess.endedAt)}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#FF1744] shrink-0">
                      {formatDurationHMS(sess.durationMs)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
