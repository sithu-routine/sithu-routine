import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Copy,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { DayKey, Language, RoutineTask, WeeklySchedule } from '../types/routine';
import {
  DAY_ORDER,
  formatTaskTimeRange,
  isTaskCurrentlyActive,
} from '../utils/time';
import { TaskModal } from './TaskModal';

interface DailyRoutineViewProps {
  now: Date;
  lang: Language;
  t: Translations;
  todayDayKey: DayKey;
  weeklySchedule: WeeklySchedule;
  completedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
  onSaveTask: (day: DayKey, task: RoutineTask) => void;
  onDeleteTask: (day: DayKey, taskId: string) => void;
  onToggleTaskReminder: (day: DayKey, taskId: string) => void;
  onCopyDayToAll: (sourceDay: DayKey) => void;
}

type FilterMode = 'all' | 'pending' | 'completed';

export const DailyRoutineView: React.FC<DailyRoutineViewProps> = ({
  now,
  lang,
  t,
  todayDayKey,
  weeklySchedule,
  completedTaskIds,
  onToggleTask,
  onSaveTask,
  onDeleteTask,
  onToggleTaskReminder,
  onCopyDayToAll,
}) => {
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayDayKey);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<RoutineTask | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedBanner, setCopiedBanner] = useState(false);

  const isViewingToday = selectedDay === todayDayKey;
  const tasks = weeklySchedule[selectedDay] ?? [];

  const filteredTasks = tasks.filter((task) => {
    if (!isViewingToday) return true;
    const done = completedTaskIds.includes(task.id);
    if (filter === 'pending') return !done;
    if (filter === 'completed') return done;
    return true;
  });

  const completedTodayCount = isViewingToday
    ? tasks.filter((task) => completedTaskIds.includes(task.id)).length
    : 0;

  const handleOpenAdd = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task: RoutineTask) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCopyAll = () => {
    onCopyDayToAll(selectedDay);
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            {t.routine.title}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {t.days[selectedDay].full}
            {isViewingToday && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-mono-tabular text-[#FF1744] font-semibold">
                  {completedTodayCount}/{tasks.length} {t.routine.completedCount}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyAll}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121215] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-500 transition whitespace-nowrap"
          >
            <Copy className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
            <span>{t.routine.copyToAllDays}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#FF1744] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] active:scale-[0.98] transition whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>{t.routine.addActivity}</span>
          </button>
        </div>
      </div>

      {copiedBanner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-300"
        >
          {t.routine.copySuccess}
        </div>
      )}

      {/* Weekly Schedule Selector (Mon - Sun) */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-3">
        <div className="flex items-center justify-between px-1 pb-2.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t.routine.weeklySchedule}
          </span>
          {!isViewingToday && (
            <button
              type="button"
              onClick={() => setSelectedDay(todayDayKey)}
              className="text-xs font-semibold text-[#FF1744] hover:underline"
            >
              {t.routine.todayTag} ({t.days[todayDayKey].short})
            </button>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {DAY_ORDER.map((day) => {
            const active = selectedDay === day;
            const isToday = day === todayDayKey;
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setSelectedDay(day);
                  setConfirmDeleteId(null);
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center rounded-xl px-1 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  active
                    ? 'bg-[#FF1744] text-white shadow-neon-sm'
                    : 'bg-zinc-100 dark:bg-[#18181c] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{t.days[day].short}</span>
                {isToday && (
                  <span
                    className={`mt-0.5 text-[10px] leading-none ${
                      active ? 'text-white/90' : 'text-[#FF1744]'
                    }`}
                  >
                    {t.routine.todayTag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar (when viewing Today) */}
      {isViewingToday && (
        <div className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-1">
          {(['all', 'pending', 'completed'] as FilterMode[]).map((mode) => {
            const active = filter === mode;
            const label =
              mode === 'all'
                ? t.routine.filterAll
                : mode === 'pending'
                  ? t.routine.filterPending
                  : t.routine.filterCompleted;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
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
      )}

      {/* Timeline List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {t.routine.emptyState}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isCompleted = isViewingToday && completedTaskIds.includes(task.id);
            const isActiveNow =
              isViewingToday && isTaskCurrentlyActive(now, task.startTime, task.endTime);
            const isGaming = task.category === 'gaming';
            const title = lang === 'si' ? task.titleSi : task.titleEn;
            const description = lang === 'si' ? task.descriptionSi : task.descriptionEn;
            const confirmingDelete = confirmDeleteId === task.id;

            return (
              <article
                key={task.id}
                className={`group rounded-2xl border p-4 sm:p-5 transition-colors ${
                  isActiveNow
                    ? 'border-[#FF1744] bg-[#FF1744]/[0.06] dark:bg-[#FF1744]/[0.08]'
                    : isGaming
                      ? 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#141418]'
                      : 'border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Completion Checkbox (enabled for Today) */}
                  {isViewingToday ? (
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={title}
                      className="min-h-[44px] min-w-[44px] -ml-2 -mt-1 flex items-center justify-center shrink-0"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-lg border transition ${
                          isCompleted
                            ? 'border-[#FF1744] bg-[#FF1744] text-white shadow-neon-sm'
                            : 'border-zinc-400 dark:border-zinc-600 bg-zinc-50 dark:bg-[#18181c] hover:border-[#FF1744]'
                        }`}
                      >
                        {isCompleted && <Check className="h-4 w-4 stroke-[2.5]" />}
                      </span>
                    </button>
                  ) : (
                    <div className="min-h-[44px] min-w-[16px] flex items-center justify-center shrink-0">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          isGaming ? 'bg-[#FF1744]' : 'bg-zinc-400 dark:bg-zinc-600'
                        }`}
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#FF1744]">
                        {formatTaskTimeRange(task.startTime, task.endTime)}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {t.categories[task.category]}
                      </span>
                      {isActiveNow && (
                        <>
                          <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-[#FF1744]">
                            {t.dashboard.activeNow}
                          </span>
                        </>
                      )}
                    </div>

                    <h3
                      className={`mt-1 font-display text-base sm:text-lg font-bold transition-colors ${
                        isCompleted
                          ? 'line-through text-zinc-400 dark:text-zinc-500'
                          : 'text-zinc-900 dark:text-white'
                      }`}
                    >
                      {title}
                    </h3>

                    {description && (
                      <p className="mt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {description}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1 shrink-0 -mr-1">
                    <button
                      type="button"
                      onClick={() => onToggleTaskReminder(selectedDay, task.id)}
                      title={
                        task.reminderEnabled ? t.routine.reminderOn : t.routine.reminderOff
                      }
                      aria-label={
                        task.reminderEnabled ? t.routine.reminderOn : t.routine.reminderOff
                      }
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition ${
                        task.reminderEnabled
                          ? 'text-[#FF1744] bg-[#FF1744]/10 hover:bg-[#FF1744]/20'
                          : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {task.reminderEnabled ? (
                        <Bell className="h-4 w-4" />
                      ) : (
                        <BellOff className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(task)}
                      aria-label={t.routine.editActivity}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {!confirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(task.id)}
                        aria-label={t.routine.confirmDelete}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-red-500/10 hover:text-[#FF1744] transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTask(selectedDay, task.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[36px] rounded-lg bg-[#FF1744] px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          {t.routine.confirmDelete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] rounded-lg bg-zinc-200 dark:bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          {t.routine.cancel}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={(task) => onSaveTask(selectedDay, task)}
        editingTask={editingTask}
        lang={lang}
        t={t}
      />
    </div>
  );
};
