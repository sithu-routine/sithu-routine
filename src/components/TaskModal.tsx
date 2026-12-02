import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Language, RoutineTask, TaskCategory } from '../types/routine';
import { Translations } from '../data/translations';
import { storedToTimeInput, timeInputToStored } from '../utils/time';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: RoutineTask) => void;
  editingTask: RoutineTask | null;
  lang: Language;
  t: Translations;
}

const CATEGORIES: TaskCategory[] = [
  'morning',
  'school',
  'study',
  'health',
  'rest',
  'gaming',
  'sleep',
];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTask,
  lang,
  t,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('');
  const [category, setCategory] = useState<TaskCategory>('study');
  const [reminderEnabled, setReminderEnabled] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(lang === 'si' ? editingTask.titleSi : editingTask.titleEn);
      setDescription(lang === 'si' ? editingTask.descriptionSi : editingTask.descriptionEn);
      setStartTime(storedToTimeInput(editingTask.startTime) || '08:00');
      setEndTime(storedToTimeInput(editingTask.endTime));
      setCategory(editingTask.category);
      setReminderEnabled(editingTask.reminderEnabled);
    } else {
      setTitle('');
      setDescription('');
      setStartTime('16:00');
      setEndTime('17:00');
      setCategory('study');
      setReminderEnabled(true);
    }
  }, [isOpen, editingTask, lang]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || !startTime) return;

    const isSleepStart = category === 'sleep' && startTime === '00:00';
    const normalizedStart = timeInputToStored(startTime, isSleepStart);
    const normalizedEnd = endTime ? timeInputToStored(endTime, true) : undefined;

    const nextTask: RoutineTask = editingTask
      ? {
          ...editingTask,
          startTime: normalizedStart,
          endTime: normalizedEnd,
          titleSi: lang === 'si' ? trimmedTitle : editingTask.titleSi || trimmedTitle,
          titleEn: lang === 'en' ? trimmedTitle : editingTask.titleEn || trimmedTitle,
          descriptionSi:
            lang === 'si' ? description.trim() : editingTask.descriptionSi || description.trim(),
          descriptionEn:
            lang === 'en' ? description.trim() : editingTask.descriptionEn || description.trim(),
          category,
          reminderEnabled,
        }
      : {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          startTime: normalizedStart,
          endTime: normalizedEnd,
          titleSi: trimmedTitle,
          titleEn: trimmedTitle,
          descriptionSi: description.trim(),
          descriptionEn: description.trim(),
          category,
          reminderEnabled,
        };

    onSave(nextTask);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800/80">
          <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
            {editingTask ? t.routine.editActivity : t.routine.addActivity}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            aria-label={t.routine.cancel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              {t.routine.form.titleLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.routine.form.titlePlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-zinc-300 dark:border-zinc-700/80 bg-zinc-50 dark:bg-[#080808] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF1744] focus:ring-1 focus:ring-[#FF1744]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              {t.routine.form.descLabel}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.routine.form.descPlaceholder}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700/80 bg-zinc-50 dark:bg-[#080808] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF1744] focus:ring-1 focus:ring-[#FF1744]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t.routine.form.startTimeLabel}
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full min-h-[44px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700/80 bg-zinc-50 dark:bg-[#080808] px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t.routine.form.endTimeLabel}{' '}
                <span className="text-xs text-zinc-400">({t.routine.form.optional})</span>
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full min-h-[44px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700/80 bg-zinc-50 dark:bg-[#080808] px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              {t.routine.form.categoryLabel}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[40px] rounded-xl px-2.5 py-2 text-xs font-medium transition whitespace-nowrap truncate border ${
                      active
                        ? 'border-[#FF1744] bg-[#FF1744]/15 text-[#FF1744]'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600'
                    }`}
                  >
                    {t.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] px-4 py-3 cursor-pointer min-h-[48px]">
            <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {t.routine.form.reminderLabel}
            </span>
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
              className="h-5 w-5 accent-[#FF1744] rounded"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-zinc-300 dark:border-zinc-700 px-5 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              {t.routine.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#FF1744] px-6 py-2 text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] active:scale-[0.98] transition"
            >
              {editingTask ? t.routine.form.save : t.routine.form.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
