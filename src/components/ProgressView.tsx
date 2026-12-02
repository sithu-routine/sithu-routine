import React from 'react';
import { CheckCircle2, Flame, Gamepad2, ListTodo } from 'lucide-react';
import { Translations } from '../data/translations';
import {
  DailyProgressRecord,
  Language,
  RoutineTask,
  TaskCategory,
  WeeklySchedule,
} from '../types/routine';
import {
  formatHoursMinutesShort,
  getDayKey,
  getLastNDaysKeys,
  getLocalDateKey,
} from '../utils/time';
import { CircularProgress } from './CircularProgress';

interface ProgressViewProps {
  lang: Language;
  t: Translations;
  todayTasks: RoutineTask[];
  completedTaskIds: string[];
  gamingElapsedMs: number;
  gamingTargetMs: number;
  dailyHistory: Record<string, DailyProgressRecord>;
  weeklySchedule: WeeklySchedule;
}

const CATEGORY_ORDER: TaskCategory[] = [
  'morning',
  'school',
  'study',
  'health',
  'rest',
  'gaming',
  'sleep',
];

export const ProgressView: React.FC<ProgressViewProps> = ({
  t,
  todayTasks,
  completedTaskIds,
  gamingElapsedMs,
  gamingTargetMs,
  dailyHistory,
  weeklySchedule,
}) => {
  const todayKey = getLocalDateKey();
  const totalToday = todayTasks.length;
  const completedToday = todayTasks.filter((task) =>
    completedTaskIds.includes(task.id)
  ).length;
  const pendingToday = Math.max(0, totalToday - completedToday);
  const dailyPct = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;
  const gamingPct =
    gamingTargetMs > 0 ? Math.min(100, Math.round((gamingElapsedMs / gamingTargetMs) * 100)) : 0;

  // Last 7 days calculation
  const last7Keys = getLastNDaysKeys(7);
  const weeklyData = last7Keys.map((dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayKey = getDayKey(dateObj);
    const scheduledCount = (weeklySchedule[dayKey] ?? []).length || 12;

    if (dateKey === todayKey) {
      return {
        dateKey,
        shortLabel: t.days[dayKey].short,
        pct: dailyPct,
        gamingMs: gamingElapsedMs,
        isToday: true,
      };
    }

    const record = dailyHistory[dateKey];
    const done = record ? record.completedTaskIds.length : 0;
    const total = record?.totalTasksCount || scheduledCount;
    const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

    return {
      dateKey,
      shortLabel: t.days[dayKey].short,
      pct,
      gamingMs: record?.gamingMs ?? 0,
      isToday: false,
    };
  });

  // Real consecutive streak counting backwards from today (if today has >=1 completed) or yesterday
  let streak = 0;
  for (let i = weeklyData.length - 1; i >= 0; i--) {
    const item = weeklyData[i];
    if (item.pct > 0) {
      streak++;
    } else if (!item.isToday) {
      break;
    }
  }

  // Category breakdown for today
  const categoryStats = CATEGORY_ORDER.map((cat) => {
    const catTasks = todayTasks.filter((task) => task.category === cat);
    if (catTasks.length === 0) return null;
    const doneCount = catTasks.filter((task) =>
      completedTaskIds.includes(task.id)
    ).length;
    const pct = Math.round((doneCount / catTasks.length) * 100);
    return {
      category: cat,
      doneCount,
      totalCount: catTasks.length,
      pct,
    };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          {t.progress.title}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {t.progress.subtitle}
        </p>
      </div>

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{t.progress.tasksCompleted}</span>
            <CheckCircle2 className="h-4 w-4 text-[#FF1744]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-zinc-900 dark:text-white">
            {completedToday} / {totalToday}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{t.progress.tasksPending}</span>
            <ListTodo className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-zinc-900 dark:text-white">
            {pendingToday}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{t.progress.hoursPlayed}</span>
            <Gamepad2 className="h-4 w-4 text-[#FF1744]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-zinc-900 dark:text-white">
            {formatHoursMinutesShort(gamingElapsedMs)}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{t.progress.streakLabel}</span>
            <Flame className="h-4 w-4 text-[#FF1744]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-zinc-900 dark:text-white">
            {streak} {t.progress.streakDays}
          </p>
        </div>
      </div>

      {/* Circular Progress Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6 flex flex-col items-center text-center">
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white mb-5">
            {t.progress.dailyCompletion}
          </h2>
          <CircularProgress
            percentage={dailyPct}
            size={180}
            strokeWidth={13}
            subLabel={`${completedToday}/${totalToday}`}
          />
        </section>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6 flex flex-col items-center text-center">
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white mb-5">
            {t.progress.gamingTargetProgress}
          </h2>
          <CircularProgress
            percentage={gamingPct}
            size={180}
            strokeWidth={13}
            subLabel={formatHoursMinutesShort(gamingElapsedMs)}
          />
        </section>
      </div>

      {/* Weekly Chart & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
              {t.progress.weeklyOverview}
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.progress.completionRate}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44">
            {weeklyData.map((day) => (
              <div
                key={day.dateKey}
                className="flex flex-col items-center justify-end h-full gap-2"
              >
                <span className="font-mono-tabular text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {day.pct}%
                </span>
                <div className="w-full max-w-[34px] flex-1 rounded-xl bg-zinc-100 dark:bg-[#18181c] p-1 flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-lg transition-all duration-500 ${
                      day.isToday
                        ? 'bg-[#FF1744] shadow-neon-sm'
                        : 'bg-[#FF1744]/65'
                    }`}
                    style={{ height: `${Math.max(day.pct > 0 ? 10 : 0, day.pct)}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-semibold ${
                    day.isToday
                      ? 'text-[#FF1744]'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {day.shortLabel}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white mb-5">
            {t.progress.categoryBreakdown}
          </h2>
          <div className="space-y-4">
            {categoryStats.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {t.categories[item.category]}
                  </span>
                  <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
                    {item.doneCount}/{item.totalCount} · {item.pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-[#FF1744] transition-all duration-500"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
