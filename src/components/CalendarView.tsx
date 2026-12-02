import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { Translations } from '../data/translations';
import {
  DailyProgressRecord,
  Language,
  WeeklySchedule,
} from '../types/routine';
import {
  formatTaskTimeRange,
  getDayKey,
  getLocalDateKey,
  parseTimeToMinutes,
} from '../utils/time';

interface CalendarViewProps {
  now: Date;
  lang: Language;
  t: Translations;
  weeklySchedule: WeeklySchedule;
  dailyHistory: Record<string, DailyProgressRecord>;
}

type CalendarMode = 'daily' | 'weekly' | 'monthly';

export const CalendarView: React.FC<CalendarViewProps> = ({
  now,
  lang,
  t,
  weeklySchedule,
  dailyHistory,
}) => {
  const [viewMode, setViewMode] = useState<CalendarMode>('monthly');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date(now));
  const [cursorMonth, setCursorMonth] = useState<Date>(
    () => new Date(now.getFullYear(), now.getMonth(), 1)
  );

  const todayKey = getLocalDateKey(now);
  const selectedKey = getLocalDateKey(selectedDate);
  const selectedDayKey = getDayKey(selectedDate);
  const selectedTasks = weeklySchedule[selectedDayKey] ?? [];
  const selectedRecord = dailyHistory[selectedKey];
  const completedIds = selectedRecord?.completedTaskIds ?? [];

  const isSelectedToday = selectedKey === todayKey;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const upcomingTasks = useMemo(() => {
    if (isSelectedToday) {
      return selectedTasks.filter(
        (task) =>
          parseTimeToMinutes(task.startTime) >= nowMinutes &&
          !completedIds.includes(task.id)
      );
    }
    return selectedTasks;
  }, [isSelectedToday, selectedTasks, nowMinutes, completedIds]);

  const selectDateAndSyncMonth = (date: Date) => {
    setSelectedDate(date);
    setCursorMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  // Monthly grid computation (Monday-first week)
  const monthDays = useMemo(() => {
    const year = cursorMonth.getFullYear();
    const month = cursorMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const jsWeekday = firstDay.getDay(); // 0 Sun ... 6 Sat
    const mondayOffset = (jsWeekday + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);

    const cells: { date: Date; inMonth: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      cells.push({
        date: d,
        inMonth: d.getMonth() === month,
      });
    }
    return cells;
  }, [cursorMonth]);

  // Weekly dates (Monday - Sunday containing selectedDate)
  const weekDates = useMemo(() => {
    const jsWeekday = selectedDate.getDay();
    const mondayOffset = (jsWeekday + 6) % 7;
    const monday = new Date(selectedDate);
    monday.setDate(selectedDate.getDate() - mondayOffset);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  const monthHeaderLabel = cursorMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const selectedDateFormatted = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleShiftPeriod = (direction: -1 | 1) => {
    if (viewMode === 'monthly') {
      setCursorMonth(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1)
      );
    } else if (viewMode === 'weekly') {
      const next = new Date(selectedDate);
      next.setDate(next.getDate() + direction * 7);
      selectDateAndSyncMonth(next);
    } else {
      const next = new Date(selectedDate);
      next.setDate(next.getDate() + direction);
      selectDateAndSyncMonth(next);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & View Mode Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            {t.calendar.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.calendar.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-1">
            {(['daily', 'weekly', 'monthly'] as CalendarMode[]).map((mode) => {
              const active = viewMode === mode;
              const label =
                mode === 'daily'
                  ? t.calendar.viewDaily
                  : mode === 'weekly'
                    ? t.calendar.viewWeekly
                    : t.calendar.viewMonthly;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    active
                      ? 'bg-[#FF1744] text-white shadow-neon-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => selectDateAndSyncMonth(new Date(now))}
            className="min-h-[42px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121215] px-3.5 py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition whitespace-nowrap"
          >
            {t.calendar.todayBtn}
          </button>
        </div>
      </div>

      {/* Period Navigator */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <CalendarIcon className="h-5 w-5 text-[#FF1744]" />
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
              {viewMode === 'monthly' ? monthHeaderLabel : selectedDateFormatted}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleShiftPeriod(-1)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-700 dark:text-zinc-300 hover:border-[#FF1744] transition"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleShiftPeriod(1)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-700 dark:text-zinc-300 hover:border-[#FF1744] transition"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Monthly View */}
        {viewMode === 'monthly' && (
          <div>
            <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
              {(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const).map(
                (day) => (
                  <div
                    key={day}
                    className="py-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400"
                  >
                    {t.days[day].short}
                  </div>
                )
              )}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {monthDays.map(({ date, inMonth }) => {
                const key = getLocalDateKey(date);
                const dayKey = getDayKey(date);
                const isSelected = key === selectedKey;
                const isToday = key === todayKey;
                const count = (weeklySchedule[dayKey] ?? []).length;
                const doneCount = dailyHistory[key]?.completedTaskIds.length ?? 0;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => selectDateAndSyncMonth(date)}
                    className={`min-h-[52px] sm:min-h-[60px] flex flex-col items-center justify-between rounded-xl p-1.5 text-xs transition border ${
                      isSelected
                        ? 'border-[#FF1744] bg-[#FF1744] text-white shadow-neon-sm'
                        : isToday
                          ? 'border-[#FF1744]/60 bg-[#FF1744]/10 text-zinc-900 dark:text-white'
                          : inMonth
                            ? 'border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#18181c] text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-600'
                            : 'border-transparent bg-transparent text-zinc-400 dark:text-zinc-600'
                    }`}
                  >
                    <span className="font-mono-tabular font-semibold">
                      {date.getDate()}
                    </span>
                    <span
                      className={`font-mono-tabular text-[10px] ${
                        isSelected
                          ? 'text-white/90'
                          : doneCount > 0
                            ? 'text-emerald-500 font-semibold'
                            : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {doneCount > 0 ? `${doneCount}/${count}` : `${count}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Weekly View */}
        {viewMode === 'weekly' && (
          <div className="grid grid-cols-7 gap-2">
            {weekDates.map((date) => {
              const key = getLocalDateKey(date);
              const dayKey = getDayKey(date);
              const isSelected = key === selectedKey;
              const isToday = key === todayKey;
              const tasks = weeklySchedule[dayKey] ?? [];
              const done = dailyHistory[key]?.completedTaskIds.length ?? 0;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectDateAndSyncMonth(date)}
                  className={`min-h-[84px] flex flex-col items-center justify-between rounded-2xl p-2.5 border transition ${
                    isSelected
                      ? 'border-[#FF1744] bg-[#FF1744] text-white shadow-neon-sm'
                      : isToday
                        ? 'border-[#FF1744]/60 bg-[#FF1744]/10 text-zinc-900 dark:text-white'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-800 dark:text-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <span className="text-[11px] font-semibold">
                    {t.days[dayKey].short}
                  </span>
                  <span className="font-mono-tabular text-lg font-bold">
                    {date.getDate()}
                  </span>
                  <span
                    className={`font-mono-tabular text-[10px] ${
                      isSelected ? 'text-white/90' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {done}/{tasks.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Daily View Quick Picker */}
        {viewMode === 'daily' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] p-4">
            <div>
              <p className="font-display text-base font-bold text-zinc-900 dark:text-white">
                {t.days[selectedDayKey].full} · {selectedDateFormatted}
              </p>
              <p className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {completedIds.length}/{selectedTasks.length} {t.calendar.completedOnDate}
              </p>
            </div>
            <input
              type="date"
              value={selectedKey}
              onChange={(e) => {
                if (!e.target.value) return;
                const [y, m, d] = e.target.value.split('-').map(Number);
                selectDateAndSyncMonth(new Date(y, m - 1, d));
              }}
              className="min-h-[42px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#080808] px-3 py-1.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
            />
          </div>
        )}
      </section>

      {/* Selected Date Activities + Upcoming Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
                {t.calendar.selectedDateActivities}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.days[selectedDayKey].full} · {selectedDateFormatted}
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#FF1744]">
              {selectedTasks.length} {t.calendar.activitiesCount}
            </span>
          </div>

          {selectedTasks.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 py-6 text-center">
              {t.calendar.noActivities}
            </p>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 max-h-[440px] overflow-y-auto pr-1">
              {selectedTasks.map((task) => {
                const done = completedIds.includes(task.id);
                const title = lang === 'si' ? task.titleSi : task.titleEn;
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-mono-tabular font-semibold text-[#FF1744]">
                          {formatTaskTimeRange(task.startTime, task.endTime)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t.categories[task.category]}</span>
                      </div>
                      <p
                        className={`mt-0.5 font-medium text-sm truncate ${
                          done
                            ? 'line-through text-zinc-400 dark:text-zinc-500'
                            : 'text-zinc-900 dark:text-white'
                        }`}
                      >
                        {title}
                      </p>
                    </div>
                    {done && (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#FF1744]/15 text-[#FF1744] shrink-0">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
              {t.calendar.upcomingActivities}
            </h2>
            <Clock className="h-4 w-4 text-[#FF1744]" />
          </div>

          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 py-6 text-center">
              {t.calendar.noActivities}
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingTasks.slice(0, 6).map((task) => (
                <div
                  key={task.id}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] p-3.5"
                >
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono-tabular font-semibold text-[#FF1744]">
                      {formatTaskTimeRange(task.startTime, task.endTime)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.categories[task.category]}</span>
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-zinc-900 dark:text-white">
                    {lang === 'si' ? task.titleSi : task.titleEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
