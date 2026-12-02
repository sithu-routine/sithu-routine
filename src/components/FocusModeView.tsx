import React, { useState } from 'react';
import {
  Brain,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { FocusModeType, FocusTimerState } from '../types/routine';
import { formatDurationHMS, formatTime12h } from '../utils/time';
import { CircularProgress } from './CircularProgress';

interface FocusModeViewProps {
  t: Translations;
  focus: FocusTimerState;
  onSelectMode: (mode: FocusModeType) => void;
  onStartOrResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onUpdateCustomMinutes: (minutes: number) => void;
  onUpdatePresetDurations: (durations: FocusTimerState['durations']) => void;
}

const MODE_ORDER: FocusModeType[] = [
  'focus25',
  'break5',
  'deep50',
  'break10',
  'custom',
];

export const FocusModeView: React.FC<FocusModeViewProps> = ({
  t,
  focus,
  onSelectMode,
  onStartOrResume,
  onPause,
  onReset,
  onUpdateCustomMinutes,
  onUpdatePresetDurations,
}) => {
  const [customInput, setCustomInput] = useState<number>(focus.customMinutes);
  const [showPresetEditor, setShowPresetEditor] = useState(false);
  const [presetDraft, setPresetDraft] = useState(focus.durations);

  const pct =
    focus.totalMs > 0
      ? Math.min(100, ((focus.totalMs - focus.remainingMs) / focus.totalMs) * 100)
      : 0;
  const hasStarted = focus.remainingMs < focus.totalMs;

  const formatSessionClock = (ts: number) => {
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return formatTime12h(`${hh}:${mm}`);
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const clamped = Math.max(1, Math.min(180, Math.round(customInput || 25)));
    setCustomInput(clamped);
    onUpdateCustomMinutes(clamped);
  };

  const handleSavePresets = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePresetDurations({
      focus25: Math.max(1, Math.min(180, presetDraft.focus25)),
      break5: Math.max(1, Math.min(60, presetDraft.break5)),
      deep50: Math.max(1, Math.min(180, presetDraft.deep50)),
      break10: Math.max(1, Math.min(60, presetDraft.break10)),
    });
    setShowPresetEditor(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            {t.focus.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.focus.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPresetDraft(focus.durations);
            setShowPresetEditor((prev) => !prev);
          }}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121215] px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition whitespace-nowrap self-start sm:self-auto"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#FF1744]" />
          <span>{t.focus.editPresets}</span>
        </button>
      </div>

      {/* Mode Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {MODE_ORDER.map((mode) => {
          const active = focus.mode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onSelectMode(mode)}
              className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold transition whitespace-nowrap truncate ${
                active
                  ? 'border-[#FF1744] bg-[#FF1744] text-white shadow-neon-sm'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600'
              }`}
            >
              {t.focus.modes[mode]}
            </button>
          );
        })}
      </div>

      {/* Optional Preset Duration Editor */}
      {showPresetEditor && (
        <form
          onSubmit={handleSavePresets}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-5 space-y-4"
        >
          <h2 className="font-display text-sm font-bold text-zinc-900 dark:text-white">
            {t.focus.customSettings}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['focus25', 'break5', 'deep50', 'break10'] as const).map((key) => (
              <div key={key}>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                  {t.focus.modes[key]}
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={presetDraft[key]}
                  onChange={(e) =>
                    setPresetDraft((prev) => ({
                      ...prev,
                      [key]: Number(e.target.value),
                    }))
                  }
                  className="w-full min-h-[40px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#080808] px-3 py-1.5 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPresetEditor(false)}
              className="min-h-[38px] rounded-xl border border-zinc-300 dark:border-zinc-700 px-3.5 py-1.5 text-xs font-medium"
            >
              {t.routine.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[38px] rounded-xl bg-[#FF1744] px-4 py-1.5 text-xs font-semibold text-white shadow-neon-sm"
            >
              {t.focus.applyCustom}
            </button>
          </div>
        </form>
      )}

      {/* Main Focus Timer + Session History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6 sm:p-8 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FF1744] mb-5">
            <Brain className="h-4 w-4" />
            <span>{t.focus.modes[focus.mode]}</span>
          </div>

          <CircularProgress
            percentage={pct}
            size={232}
            strokeWidth={14}
            centerLabel={
              <div className="space-y-1">
                <div className="font-mono-tabular text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {formatDurationHMS(focus.remainingMs)}
                </div>
                <div className="font-mono-tabular text-xs font-semibold text-[#FF1744]">
                  {Math.round(pct)}%
                </div>
              </div>
            }
          />

          {/* Custom minutes input when Custom mode selected */}
          {focus.mode === 'custom' && (
            <form
              onSubmit={handleApplyCustom}
              className="mt-5 flex items-center justify-center gap-2"
            >
              <input
                type="number"
                min={1}
                max={180}
                value={customInput}
                onChange={(e) => setCustomInput(Number(e.target.value))}
                aria-label={t.focus.customMinutesLabel}
                className="w-24 min-h-[42px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#080808] px-3 py-1.5 text-center text-sm font-semibold text-zinc-900 dark:text-white"
              />
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.focus.minutesUnit}
              </span>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl border border-[#FF1744] bg-[#FF1744]/10 px-4 py-1.5 text-xs font-semibold text-[#FF1744] hover:bg-[#FF1744]/20"
              >
                {t.focus.applyCustom}
              </button>
            </form>
          )}

          {/* Start / Pause / Resume / Reset Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 w-full">
            {focus.isRunning ? (
              <button
                type="button"
                onClick={onPause}
                className="min-h-[48px] min-w-[140px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF1744] bg-[#FF1744]/15 px-6 py-3 text-sm font-semibold text-[#FF1744] hover:bg-[#FF1744]/25 active:scale-[0.98] transition"
              >
                <Pause className="h-4 w-4" />
                <span>{t.focus.pause}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartOrResume}
                className="min-h-[48px] min-w-[140px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1744] px-6 py-3 text-sm font-semibold text-white shadow-neon hover:bg-[#ff2e56] active:scale-[0.98] transition"
              >
                <Play className="h-4 w-4" />
                <span>{hasStarted ? t.focus.resume : t.focus.start}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#18181c] px-5 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#FF1744]/60 hover:text-[#FF1744] transition"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.focus.reset}</span>
            </button>
          </div>
        </section>

        {/* Focus Session History */}
        <section className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
              {t.focus.historyTitle}
            </h2>
            <span className="font-mono-tabular text-xs font-semibold text-[#FF1744]">
              {focus.sessions.length}
            </span>
          </div>

          {focus.sessions.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c]/60 px-4 py-10 text-center text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {t.focus.noHistory}
            </div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 max-h-[340px] overflow-y-auto">
              {[...focus.sessions].reverse().map((sess) => (
                <div
                  key={sess.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-zinc-900 dark:text-white truncate">
                      {t.focus.modes[sess.mode]}
                    </p>
                    <p className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
                      {sess.date} · {formatSessionClock(sess.completedAt)}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#FF1744] shrink-0">
                    {sess.durationMinutes} {t.focus.minutesUnit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
