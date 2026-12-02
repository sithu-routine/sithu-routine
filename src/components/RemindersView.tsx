import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Dumbbell,
  Gamepad2,
  Moon,
  Plus,
  Trash2,
} from 'lucide-react';
import { Translations } from '../data/translations';
import {
  CustomReminder,
  DayKey,
  Language,
  ReminderCategory,
} from '../types/routine';
import { BrowserNotificationPermission } from '../utils/notifications';
import { DAY_ORDER, formatTime12h } from '../utils/time';

interface RemindersViewProps {
  lang: Language;
  t: Translations;
  reminders: CustomReminder[];
  notificationPermission: BrowserNotificationPermission;
  onRequestPermission: () => void;
  onAddReminder: (reminder: CustomReminder) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

const REMINDER_CATEGORIES: ReminderCategory[] = [
  'study',
  'gaming',
  'exercise',
  'sleep',
  'custom',
];

function getCategoryIcon(category: ReminderCategory) {
  switch (category) {
    case 'study':
      return <BookOpen className="h-4 w-4 text-[#FF1744]" />;
    case 'gaming':
      return <Gamepad2 className="h-4 w-4 text-[#FF1744]" />;
    case 'exercise':
      return <Dumbbell className="h-4 w-4 text-[#FF1744]" />;
    case 'sleep':
      return <Moon className="h-4 w-4 text-[#FF1744]" />;
    default:
      return <Bell className="h-4 w-4 text-[#FF1744]" />;
  }
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  lang,
  t,
  reminders,
  notificationPermission,
  onRequestPermission,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('16:00');
  const [category, setCategory] = useState<ReminderCategory>('study');
  const [selectedDays, setSelectedDays] = useState<DayKey[]>([...DAY_ORDER]);

  const activeCount = reminders.filter((r) => r.enabled).length;

  const toggleDay = (day: DayKey) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !time) return;

    onAddReminder({
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titleSi: trimmed,
      titleEn: trimmed,
      time,
      category,
      enabled: true,
      days: selectedDays,
    });

    setTitle('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
            {t.reminders.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.reminders.subtitle}
            <span aria-hidden="true"> · </span>
            <span className="font-mono-tabular font-semibold text-[#FF1744]">
              {activeCount} {t.reminders.activeCount}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1744] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] active:scale-[0.98] transition whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{t.reminders.addReminder}</span>
        </button>
      </div>

      {/* Browser Notification Permission Prompt */}
      {notificationPermission !== 'granted' &&
        notificationPermission !== 'unsupported' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#FF1744]/40 bg-[#FF1744]/10 p-4">
            <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200">
              {t.reminders.permissionHint}
            </p>
            <button
              type="button"
              onClick={onRequestPermission}
              className="min-h-[40px] shrink-0 rounded-xl bg-[#FF1744] px-4 py-2 text-xs font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] transition whitespace-nowrap"
            >
              {t.reminders.enableBrowserNotif}
            </button>
          </div>
        )}

      {/* Add Custom Reminder Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
            {t.reminders.addReminder}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {t.reminders.titleLabel}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.reminders.titlePlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#080808] px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {t.reminders.timeLabel}
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#080808] px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              {t.reminders.categoryLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {REMINDER_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                      active
                        ? 'border-[#FF1744] bg-[#FF1744]/15 text-[#FF1744]'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {t.reminderCategories[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              {t.reminders.daysLabel}
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_ORDER.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold transition ${
                      active
                        ? 'bg-[#FF1744] text-white shadow-neon-sm'
                        : 'bg-zinc-100 dark:bg-[#18181c] text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {t.days[day].short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[42px] rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              {t.routine.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#FF1744] px-5 py-2 text-xs font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] transition"
            >
              {t.reminders.createBtn}
            </button>
          </div>
        </form>
      )}

      {/* Reminders List */}
      {reminders.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {t.reminders.noReminders}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reminders.map((rem) => {
            const titleText = lang === 'si' ? rem.titleSi : rem.titleEn;
            const daysSummary =
              rem.days.length === 7
                ? lang === 'si'
                  ? 'දිනපතා'
                  : 'Every day'
                : rem.days.map((d) => t.days[d].short).join(' · ');

            return (
              <article
                key={rem.id}
                className={`rounded-2xl border p-4 sm:p-5 transition ${
                  rem.enabled
                    ? 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215]'
                    : 'border-zinc-200/60 dark:border-zinc-800/50 bg-zinc-50 dark:bg-[#0e0e11] opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF1744]/10">
                      {getCategoryIcon(rem.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono-tabular font-bold text-[#FF1744]">
                          {formatTime12h(rem.time)}
                        </span>
                        <span className="text-zinc-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {t.reminderCategories[rem.category]}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-zinc-900 dark:text-white truncate">
                        {titleText}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {daysSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={rem.enabled}
                      onClick={() => onToggleReminder(rem.id)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        rem.enabled ? 'bg-[#FF1744]' : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                          rem.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rem.id)}
                      aria-label={t.routine.confirmDelete}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-zinc-400 hover:bg-red-500/10 hover:text-[#FF1744] transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
