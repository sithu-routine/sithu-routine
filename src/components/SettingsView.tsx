import React, { useState } from 'react';
import {
  Bell,
  CalendarCog,
  Gamepad2,
  Globe,
  Moon,
  RotateCcw,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { AppSettings, Language, TabId } from '../types/routine';
import { BrowserNotificationPermission } from '../utils/notifications';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  t: Translations;
  settings: AppSettings;
  notificationPermission: BrowserNotificationPermission;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRequestNotificationPermission: () => void;
  onSendTestNotification: () => void;
  onResetDailyProgress: () => void;
  onRestoreDefaultSchedule: () => void;
  onNavigate: (tab: TabId) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  settings,
  notificationPermission,
  onUpdateSettings,
  onRequestNotificationPermission,
  onSendTestNotification,
  onResetDailyProgress,
  onRestoreDefaultSchedule,
  onNavigate,
}) => {
  const [confirmResetDaily, setConfirmResetDaily] = useState(false);
  const [confirmRestoreDefault, setConfirmRestoreDefault] = useState(false);

  const getPermissionLabel = () => {
    if (notificationPermission === 'granted') return t.settings.permissionGranted;
    if (notificationPermission === 'denied') return t.settings.permissionDenied;
    if (notificationPermission === 'unsupported') return t.settings.permissionUnsupported;
    return t.settings.permissionDefault;
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          {t.settings.title}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Language Selector */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Globe className="h-5 w-5 text-[#FF1744] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
                {t.settings.languageSection}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.settings.languageDesc}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-[#080808] p-1 shrink-0 self-start sm:self-center">
            {(['si', 'en'] as Language[]).map((langCode) => {
              const active = settings.language === langCode;
              return (
                <button
                  key={langCode}
                  type="button"
                  onClick={() => onUpdateSettings({ language: langCode })}
                  className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                    active
                      ? 'bg-[#FF1744] text-white shadow-neon-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {langCode === 'si' ? 'සිංහල' : 'English'}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark Mode & Gaming Target */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Moon className="h-5 w-5 text-[#FF1744] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
                {t.settings.darkModeLabel}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.settings.darkModeDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.darkMode}
            onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              settings.darkMode ? 'bg-[#FF1744]' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings.darkMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </section>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Gamepad2 className="h-5 w-5 text-[#FF1744] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
                {t.settings.gamingTargetLabel}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.settings.gamingSection}
              </p>
            </div>
          </div>

          <select
            value={settings.gamingTargetMinutes}
            onChange={(e) =>
              onUpdateSettings({ gamingTargetMinutes: Number(e.target.value) })
            }
            className="min-h-[42px] font-mono-tabular rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#080808] px-3 py-2 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
          >
            {[1, 2, 3, 4, 5, 6].map((hours) => (
              <option key={hours} value={hours * 60}>
                {hours} {t.settings.hoursUnit}
              </option>
            ))}
          </select>
        </section>
      </div>

      {/* Notifications */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-[#FF1744]" />
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
            {t.settings.notificationsSection}
          </h2>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-white">
                {t.settings.enableReminders}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.settings.enableRemindersDesc}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notificationsEnabled}
              onClick={() =>
                onUpdateSettings({
                  notificationsEnabled: !settings.notificationsEnabled,
                })
              }
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                settings.notificationsEnabled
                  ? 'bg-[#FF1744]'
                  : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div className="flex items-start gap-2.5">
              <Volume2 className="h-4 w-4 text-zinc-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-white">
                  {t.settings.soundAlerts}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {t.settings.soundAlertsDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                settings.soundEnabled
                  ? 'bg-[#FF1744]'
                  : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5">
            <p className="text-sm font-medium text-zinc-900 dark:text-white">
              {t.settings.leadTimeLabel}
            </p>
            <select
              value={settings.reminderLeadMinutes}
              onChange={(e) =>
                onUpdateSettings({ reminderLeadMinutes: Number(e.target.value) })
              }
              className="min-h-[42px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#080808] px-3 py-2 text-xs sm:text-sm font-medium text-zinc-900 dark:text-white focus:outline-none focus:border-[#FF1744]"
            >
              <option value={0}>{t.settings.leadTimeAtStart}</option>
              <option value={5}>5 {t.settings.leadTimeMinutes}</option>
              <option value={10}>10 {t.settings.leadTimeMinutes}</option>
              <option value={15}>15 {t.settings.leadTimeMinutes}</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-white">
                {t.settings.browserPermission}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {getPermissionLabel()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {notificationPermission !== 'granted' &&
                notificationPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={onRequestNotificationPermission}
                    className="min-h-[42px] rounded-xl border border-[#FF1744] bg-[#FF1744]/10 px-4 py-2 text-xs font-semibold text-[#FF1744] hover:bg-[#FF1744]/20 transition"
                  >
                    {t.settings.grantPermission}
                  </button>
                )}
              <button
                type="button"
                onClick={onSendTestNotification}
                className="min-h-[42px] rounded-xl bg-zinc-900 dark:bg-[#18181c] border border-zinc-700 px-4 py-2 text-xs font-semibold text-white hover:border-[#FF1744] transition"
              >
                {t.settings.testNotification}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Schedule & Data Management */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <CalendarCog className="h-5 w-5 text-[#FF1744]" />
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
            {t.settings.scheduleDataSection}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#FF1744] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] transition"
          >
            <CalendarCog className="h-4 w-4" />
            <span>{t.settings.editPersonalSchedule}</span>
          </button>

          {!confirmResetDaily ? (
            <button
              type="button"
              onClick={() => setConfirmResetDaily(true)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#18181c] px-4 py-2 text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.settings.resetDailyProgress}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-[#FF1744]/50 bg-[#FF1744]/10 px-3 py-1.5">
              <span className="text-xs font-medium text-[#FF1744]">
                {t.settings.resetDailyConfirm}
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDailyProgress();
                  setConfirmResetDaily(false);
                }}
                className="min-h-[34px] rounded-lg bg-[#FF1744] px-3 py-1 text-xs font-semibold text-white"
              >
                {t.gaming.confirmReset}
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetDaily(false)}
                className="min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300"
              >
                {t.routine.cancel}
              </button>
            </div>
          )}

          {!confirmRestoreDefault ? (
            <button
              type="button"
              onClick={() => setConfirmRestoreDefault(true)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#18181c] px-4 py-2 text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition"
            >
              <span>{t.settings.restoreDefaultSchedule}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-[#FF1744]/50 bg-[#FF1744]/10 px-3 py-1.5">
              <span className="text-xs font-medium text-[#FF1744]">
                {t.settings.restoreDefaultConfirm}
              </span>
              <button
                type="button"
                onClick={() => {
                  onRestoreDefaultSchedule();
                  setConfirmRestoreDefault(false);
                }}
                className="min-h-[34px] rounded-lg bg-[#FF1744] px-3 py-1 text-xs font-semibold text-white"
              >
                {t.gaming.confirmReset}
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestoreDefault(false)}
                className="min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300"
              >
                {t.routine.cancel}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* PWA App Installation */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Smartphone className="h-5 w-5 text-[#FF1744] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-white">
              {t.settings.installAppTitle}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t.settings.installAppDesc}
            </p>
          </div>
        </div>
        <PWAInstallButton t={t} variant="settings" />
      </section>
    </div>
  );
};
