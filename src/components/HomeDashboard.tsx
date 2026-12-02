import React from 'react';
import {
  ArrowRight,
  Bell,
  Brain,
  CalendarDays,
  Check,
  Clock,
  Flame,
  Gamepad2,
  Music,
  Pause,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { Language, RoutineTask, TabId } from '../types/routine';
import { getLevelInfo } from '../utils/achievements';
import {
  formatDurationHMS,
  formatEnglishDate,
  formatLiveClock12h,
  formatTaskTimeRange,
  getMinutesUntilTask,
  isTaskCurrentlyActive,
  parseTimeToMinutes,
} from '../utils/time';
import { CircularProgress } from './CircularProgress';

interface HomeDashboardProps {
  now: Date;
  lang: Language;
  t: Translations;
  todayTasks: RoutineTask[];
  completedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
  gamingElapsedMs: number;
  gamingTargetMs: number;
  isGamingRunning: boolean;
  onToggleGamingTimer: () => void;
  onNavigate: (tab: TabId) => void;
  xp: number;
  streak: number;
  activeRemindersCount: number;
  focusMinutesLabel: string;
  isMusicPlaying: boolean;
  currentTrackTitle: string;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  now,
  lang,
  t,
  todayTasks,
  completedTaskIds,
  onToggleTask,
  gamingElapsedMs,
  gamingTargetMs,
  isGamingRunning,
  onToggleGamingTimer,
  onNavigate,
  xp,
  streak,
  activeRemindersCount,
  focusMinutesLabel,
  isMusicPlaying,
  currentTrackTitle,
}) => {
  const levelInfo = getLevelInfo(xp);
  const totalCount = todayTasks.length;
  const completedCount = todayTasks.filter((task) => completedTaskIds.includes(task.id)).length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const gamingRemainingMs = Math.max(0, gamingTargetMs - gamingElapsedMs);
  const gamingPct = gamingTargetMs > 0 ? Math.min(100, (gamingElapsedMs / gamingTargetMs) * 100) : 0;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  // Active task right now, or next upcoming uncompleted task
  const activeTask = todayTasks.find((task) =>
    isTaskCurrentlyActive(now, task.startTime, task.endTime)
  );
  const nextUpcomingTask =
    todayTasks.find(
      (task) =>
        !completedTaskIds.includes(task.id) &&
        parseTimeToMinutes(task.startTime) > nowMinutes
    ) ?? todayTasks.find((task) => !completedTaskIds.includes(task.id));

  const spotlightTask = activeTask && !completedTaskIds.includes(activeTask.id)
    ? activeTask
    : nextUpcomingTask;

  const getMotivationalMessage = () => {
    if (isGamingRunning || activeTask?.category === 'gaming') {
      return t.dashboard.motivational.gamingTime;
    }
    if (completionPct === 100 && totalCount > 0) return t.dashboard.motivational.complete;
    if (completionPct >= 65) return t.dashboard.motivational.high;
    if (completionPct >= 25) return t.dashboard.motivational.mid;
    return t.dashboard.motivational.start;
  };

  const pendingTasks = todayTasks
    .filter((task) => !completedTaskIds.includes(task.id))
    .slice(0, 4);

  const formatMinutesCountdown = (mins: number) => {
    if (mins <= 0) return t.dashboard.activeNow;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${t.dashboard.upNextIn} ${m}m`;
    return `${t.dashboard.upNextIn} ${h}h ${m}m`;
  };

  return (
    <div className="space-y-6">
      {/* Hero Greeting + Live Clock */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#FF1744]/12 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {formatEnglishDate(now, lang)}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white text-balance">
              {t.greeting.welcome}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {getMotivationalMessage()}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-200 dark:border-zinc-800">
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {formatLiveClock12h(now)}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Sparkles className="h-3.5 w-3.5 text-[#FF1744]" />
                {completedCount}/{totalCount} {t.routine.completedCount}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('achievements')}
                className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-zinc-800 dark:text-zinc-200 hover:text-[#FF1744] transition"
              >
                <Trophy className="h-3.5 w-3.5 text-[#FF1744]" />
                <span>
                  {t.dashboard.levelLabel} {levelInfo.level} · {xp} XP
                </span>
              </button>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Flame className="h-3.5 w-3.5 text-[#FF1744]" />
                <span>
                  {streak}d {t.dashboard.streakLabel}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 New Features Quick Launcher */}
      <section aria-label={t.dashboard.quickModules}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="min-h-[76px] flex flex-col items-start justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 text-left hover:border-[#FF1744]/60 transition"
          >
            <CalendarDays className="h-5 w-5 text-[#FF1744]" />
            <div className="mt-2 min-w-0 w-full">
              <p className="font-display text-sm font-bold text-zinc-900 dark:text-white truncate">
                {t.nav.calendar}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {t.calendar.viewDaily} · {t.calendar.viewWeekly} · {t.calendar.viewMonthly}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="min-h-[76px] flex flex-col items-start justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 text-left hover:border-[#FF1744]/60 transition"
          >
            <Trophy className="h-5 w-5 text-[#FF1744]" />
            <div className="mt-2 min-w-0 w-full">
              <p className="font-display text-sm font-bold text-zinc-900 dark:text-white truncate">
                {t.nav.achievements}
              </p>
              <p className="font-mono-tabular text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                Lv.{levelInfo.level} · {xp} XP
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="min-h-[76px] flex flex-col items-start justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 text-left hover:border-[#FF1744]/60 transition"
          >
            <Bell className="h-5 w-5 text-[#FF1744]" />
            <div className="mt-2 min-w-0 w-full">
              <p className="font-display text-sm font-bold text-zinc-900 dark:text-white truncate">
                {t.nav.reminders}
              </p>
              <p className="font-mono-tabular text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {activeRemindersCount} {t.reminders.activeCount}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('music')}
            className="min-h-[76px] flex flex-col items-start justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 text-left hover:border-[#FF1744]/60 transition"
          >
            <Music className="h-5 w-5 text-[#FF1744]" />
            <div className="mt-2 min-w-0 w-full">
              <p className="font-display text-sm font-bold text-zinc-900 dark:text-white truncate">
                {t.nav.music}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {isMusicPlaying ? `▶ ${currentTrackTitle}` : currentTrackTitle}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('focus')}
            className="col-span-2 sm:col-span-1 min-h-[76px] flex flex-col items-start justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 text-left hover:border-[#FF1744]/60 transition"
          >
            <Brain className="h-5 w-5 text-[#FF1744]" />
            <div className="mt-2 min-w-0 w-full">
              <p className="font-display text-sm font-bold text-zinc-900 dark:text-white truncate">
                {t.nav.focus}
              </p>
              <p className="font-mono-tabular text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {focusMinutesLabel}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Main 12-Col Bento Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Dominant Focal Anchor: Daily Progress Ring + Bar */}
        <section className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                {t.dashboard.dailyProgress}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.dashboard.completedToday}
              </p>
            </div>
            <Trophy className="h-5 w-5 text-[#FF1744]" />
          </div>

          <div className="flex items-center justify-center py-2">
            <CircularProgress
              percentage={completionPct}
              size={168}
              strokeWidth={12}
              subLabel={`${completedCount} / ${totalCount}`}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>{t.dashboard.completedToday}</span>
              <span className="font-mono-tabular text-zinc-900 dark:text-white font-semibold">
                {completionPct}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-[#FF1744] shadow-neon-sm transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* Right Column: Next Activity + Gaming Tracker */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Next Upcoming Activity Card */}
          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
                {t.dashboard.nextActivity}
              </h2>
              <Clock className="h-4 w-4 text-[#FF1744]" />
            </div>

            {spotlightTask ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono-tabular font-semibold text-[#FF1744]">
                      {formatTaskTimeRange(spotlightTask.startTime, spotlightTask.endTime)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.categories[spotlightTask.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isTaskCurrentlyActive(now, spotlightTask.startTime, spotlightTask.endTime)
                        ? t.dashboard.activeNow
                        : formatMinutesCountdown(
                            getMinutesUntilTask(now, spotlightTask.startTime)
                          )}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white truncate">
                    {lang === 'si' ? spotlightTask.titleSi : spotlightTask.titleEn}
                  </h3>
                  {(lang === 'si'
                    ? spotlightTask.descriptionSi
                    : spotlightTask.descriptionEn) && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {lang === 'si'
                        ? spotlightTask.descriptionSi
                        : spotlightTask.descriptionEn}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleTask(spotlightTask.id)}
                  className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1744] px-5 py-2.5 text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] active:scale-[0.98] transition whitespace-nowrap"
                >
                  <Check className="h-4 w-4" />
                  <span>{t.dashboard.markComplete}</span>
                </button>
              </div>
            ) : (
              <div className="py-3 text-sm text-zinc-600 dark:text-zinc-400">
                {totalCount > 0 && completedCount === totalCount
                  ? t.dashboard.allDoneToday
                  : t.dashboard.noUpcoming}
              </div>
            )}
          </section>

          {/* Gaming Time Tracker Card */}
          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
                  {t.dashboard.gamingTime}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>
                    {t.dashboard.targetLabel}:{' '}
                    <span className="font-mono-tabular">
                      {Math.round((gamingTargetMs / 3600000) * 10) / 10}h
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.dashboard.remaining}:{' '}
                    <span className="font-mono-tabular text-zinc-800 dark:text-zinc-200">
                      {formatDurationHMS(gamingRemainingMs)}
                    </span>
                  </span>
                </div>
              </div>
              <Gamepad2 className="h-5 w-5 text-[#FF1744]" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono-tabular text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {formatDurationHMS(gamingElapsedMs)}
                </div>
                <div className="mt-2 h-2 w-full sm:w-56 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-[#FF1744] shadow-neon-sm transition-all duration-300"
                    style={{ width: `${gamingPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleGamingTimer}
                  className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition whitespace-nowrap active:scale-[0.98] ${
                    isGamingRunning
                      ? 'border border-[#FF1744]/60 bg-[#FF1744]/15 text-[#FF1744] hover:bg-[#FF1744]/25'
                      : 'bg-[#FF1744] text-white shadow-neon-sm hover:bg-[#ff2e56]'
                  }`}
                >
                  {isGamingRunning ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>{t.dashboard.pauseGaming}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>{t.dashboard.quickStartGaming}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('gaming')}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#18181c] px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-600 transition whitespace-nowrap"
                >
                  <span>{t.dashboard.openGamingTimer}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Pending Quests Quick List */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
            {t.dashboard.pendingQuests}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF1744] hover:underline whitespace-nowrap"
          >
            <span>{t.dashboard.viewAllRoutine}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {pendingTasks.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c]/60 px-4 py-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            {t.dashboard.allDoneToday}
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
            {pendingTasks.map((task) => {
              const title = lang === 'si' ? task.titleSi : task.titleEn;
              return (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="flex flex-1 items-center gap-3.5 text-left min-w-0 min-h-[44px]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-zinc-400 dark:border-zinc-600 bg-zinc-100 dark:bg-[#18181c] text-transparent hover:border-[#FF1744] transition" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                        {title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                        <span className="font-mono-tabular">
                          {formatTaskTimeRange(task.startTime, task.endTime)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{t.categories[task.category]}</span>
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
