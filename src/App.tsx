import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Brain,
  CalendarDays,
  Gamepad2,
  Home,
  Music,
  Settings,
  Trophy,
  X,
} from 'lucide-react';
import {
  createDefaultWeeklySchedule,
  sortTasksByTime,
} from './data/defaultSchedule';
import { TRANSLATIONS } from './data/translations';
import {
  AppNotificationToast,
  AppSettings,
  CustomReminder,
  DayKey,
  FocusModeType,
  FocusTimerState,
  MusicTrack,
  PersistedAppState,
  RoutineTask,
  TabId,
} from './types/routine';
import {
  createInitialGamingTimer,
  deleteAudioBlob,
  loadAudioBlob,
  loadStateFromIDB,
  loadStateSync,
  normalizeState,
  persistState,
  saveAudioBlob,
} from './utils/storage';
import {
  DAY_ORDER,
  formatDurationHMS,
  formatTime12h,
  getDayKey,
  getLocalDateKey,
  parseTimeToMinutes,
} from './utils/time';
import {
  BrowserNotificationPermission,
  dispatchSystemNotification,
  getNotificationPermission,
  playAlertChime,
  requestNotificationPermission,
} from './utils/notifications';
import { generateBuiltinTrackBlobUrl } from './utils/audioSynth';
import { calculateStreak, evaluateAchievements } from './utils/achievements';
import { HomeDashboard } from './components/HomeDashboard';
import { DailyRoutineView } from './components/DailyRoutineView';
import { GamingTimerView } from './components/GamingTimerView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { CalendarView } from './components/CalendarView';
import { AchievementsView } from './components/AchievementsView';
import { RemindersView } from './components/RemindersView';
import { MusicPlayerView } from './components/MusicPlayerView';
import { FocusModeView } from './components/FocusModeView';
import { MiniPlayer } from './components/MiniPlayer';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [state, setState] = useState<PersistedAppState>(() => loadStateSync());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [now, setNow] = useState<Date>(() => new Date());
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationPermission>(() => getNotificationPermission());
  const [toasts, setToasts] = useState<AppNotificationToast[]>([]);

  // Music Player runtime state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackUrlsRef = useRef<Map<string, string>>(new Map());
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicTimeSec, setMusicTimeSec] = useState(0);
  const [musicDurationSec, setMusicDurationSec] = useState(0);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);

  const lang = state.settings.language;
  const t = TRANSLATIONS[lang];
  const todayKey = getLocalDateKey(now);
  const todayDayKey = getDayKey(now);

  // Hydrate from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    loadStateFromIDB().then((idbState) => {
      if (cancelled) return;
      if (idbState) {
        setState(idbState);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to localStorage & IndexedDB
  useEffect(() => {
    persistState(state);
  }, [state]);

  // Sync dark mode class and html lang
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.settings.language;
  }, [state.settings.darkMode, state.settings.language]);

  const pushToast = useCallback((toast: Omit<AppNotificationToast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 6500);
  }, []);

  // Live 1-second tick for clock, gaming rollover, and Focus Mode wall-clock countdown
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = new Date();
      setNow(current);

      const currentDateKey = getLocalDateKey(current);
      if (state.gamingTimer.date !== currentDateKey) {
        setState((prev) => normalizeState(prev));
      }

      // Tick Focus Timer if running
      setState((prev) => {
        if (!prev.focus.isRunning || !prev.focus.lastUpdatedAt) return prev;
        const nowMs = Date.now();
        const delta = Math.max(0, nowMs - prev.focus.lastUpdatedAt);
        const nextRemaining = Math.max(0, prev.focus.remainingMs - delta);

        if (nextRemaining === 0) {
          const isFocusWork =
            prev.focus.mode === 'focus25' ||
            prev.focus.mode === 'deep50' ||
            prev.focus.mode === 'custom';
          const sessionDurationMin = Math.max(
            1,
            Math.round(prev.focus.totalMs / 60000)
          );
          const newSession = {
            id: `focus-${nowMs}`,
            mode: prev.focus.mode,
            durationMinutes: sessionDurationMin,
            completedAt: nowMs,
            date: currentDateKey,
          };

          const updatedSessions = [...prev.focus.sessions, newSession];
          const gainedXp = isFocusWork ? 50 : 15;

          const todayTasksList = prev.weeklySchedule[getDayKey(current)] ?? [];
          const todayDoneIds =
            prev.dailyHistory[currentDateKey]?.completedTaskIds ?? [];
          const currentStreak = calculateStreak(
            prev.dailyHistory,
            prev.weeklySchedule,
            todayTasksList,
            todayDoneIds
          );

          const { nextAchievements, newlyUnlocked } = evaluateAchievements({
            achievements: {
              ...prev.achievements,
              xp: prev.achievements.xp + gainedXp,
            },
            todayTasks: todayTasksList,
            todayCompletedIds: todayDoneIds,
            streak: currentStreak,
            focusSessions: updatedSessions,
          });

          if (prev.settings.soundEnabled) {
            playAlertChime();
          }
          const tFocus = TRANSLATIONS[prev.settings.language];
          pushToast({
            title: tFocus.focus.completedToastTitle,
            body: tFocus.focus.completedToastBody,
            time: formatTime12h(
              `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`
            ),
            type: 'focus',
          });
          dispatchSystemNotification(
            tFocus.focus.completedToastTitle,
            tFocus.focus.completedToastBody
          );

          newlyUnlocked.forEach((badge) => {
            const bTitle =
              prev.settings.language === 'si' ? badge.titleSi : badge.titleEn;
            pushToast({
              title: tFocus.achievements.toastUnlocked,
              body: `${bTitle} (+${badge.xpReward} XP)`,
              time: '',
              type: 'achievement',
            });
          });

          return {
            ...prev,
            focus: {
              ...prev.focus,
              remainingMs: prev.focus.totalMs,
              isRunning: false,
              lastUpdatedAt: null,
              sessions: updatedSessions,
            },
            achievements: nextAchievements,
          };
        }

        return {
          ...prev,
          focus: {
            ...prev.focus,
            remainingMs: nextRemaining,
            lastUpdatedAt: nowMs,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.gamingTimer.date, pushToast]);

  const todayTasks = useMemo(
    () => state.weeklySchedule[todayDayKey] ?? [],
    [state.weeklySchedule, todayDayKey]
  );

  const todayRecord = state.dailyHistory[todayKey];
  const completedTaskIds = todayRecord?.completedTaskIds ?? [];

  const streak = useMemo(
    () =>
      calculateStreak(
        state.dailyHistory,
        state.weeklySchedule,
        todayTasks,
        completedTaskIds
      ),
    [state.dailyHistory, state.weeklySchedule, todayTasks, completedTaskIds]
  );

  const gamingElapsedMs = useMemo(() => {
    const base = state.gamingTimer.accumulatedMs;
    if (state.gamingTimer.isRunning && state.gamingTimer.lastStartedAt) {
      return base + Math.max(0, now.getTime() - state.gamingTimer.lastStartedAt);
    }
    return base;
  }, [state.gamingTimer, now]);

  const gamingTargetMs = state.settings.gamingTargetMinutes * 60 * 1000;

  // Check if gaming target reached
  useEffect(() => {
    if (
      state.gamingTimer.isRunning &&
      !state.gamingTimer.targetNotified &&
      gamingElapsedMs >= gamingTargetMs &&
      gamingTargetMs > 0
    ) {
      setState((prev) => ({
        ...prev,
        gamingTimer: {
          ...prev.gamingTimer,
          targetNotified: true,
        },
      }));
      if (state.settings.soundEnabled) {
        playAlertChime();
      }
      pushToast({
        title: t.notifications.gamingTargetTitle,
        body: t.notifications.gamingTargetBody,
        time: formatTime12h(
          `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        ),
        type: 'gaming',
      });
      dispatchSystemNotification(
        t.notifications.gamingTargetTitle,
        t.notifications.gamingTargetBody
      );
    }
  }, [
    gamingElapsedMs,
    gamingTargetMs,
    state.gamingTimer.isRunning,
    state.gamingTimer.targetNotified,
    state.settings.soundEnabled,
    t,
    now,
    pushToast,
  ]);

  // Check both routine task reminders and custom reminders every tick
  useEffect(() => {
    if (!state.settings.notificationsEnabled) return;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const lead = state.settings.reminderLeadMinutes;
    const alreadyFired = state.firedReminders[todayKey] ?? [];

    const dueTasks = todayTasks.filter((task) => {
      if (!task.reminderEnabled) return false;
      if (alreadyFired.includes(task.id)) return false;
      const startMin = parseTimeToMinutes(task.startTime);
      const triggerMin = Math.max(0, startMin - lead);
      return nowMinutes === triggerMin;
    });

    const dueCustomReminders = state.reminders.filter((rem) => {
      if (!rem.enabled) return false;
      if (!rem.days.includes(todayDayKey)) return false;
      const key = `custom:${rem.id}`;
      if (alreadyFired.includes(key)) return false;
      const startMin = parseTimeToMinutes(rem.time);
      const triggerMin = Math.max(0, startMin - lead);
      return nowMinutes === triggerMin;
    });

    if (dueTasks.length === 0 && dueCustomReminders.length === 0) return;

    const newFiredKeys = [
      ...dueTasks.map((task) => task.id),
      ...dueCustomReminders.map((rem) => `custom:${rem.id}`),
    ];

    setState((prev) => ({
      ...prev,
      firedReminders: {
        ...prev.firedReminders,
        [todayKey]: [...(prev.firedReminders[todayKey] ?? []), ...newFiredKeys],
      },
    }));

    if (state.settings.soundEnabled) {
      playAlertChime();
    }

    dueTasks.forEach((task) => {
      const taskTitle = lang === 'si' ? task.titleSi : task.titleEn;
      const timeFormatted = formatTime12h(task.startTime);
      const body = `${taskTitle} · ${timeFormatted}`;
      pushToast({
        title: t.notifications.taskReminderTitle,
        body,
        time: timeFormatted,
        type: 'reminder',
      });
      dispatchSystemNotification(t.notifications.taskReminderTitle, body);
    });

    dueCustomReminders.forEach((rem) => {
      const remTitle = lang === 'si' ? rem.titleSi : rem.titleEn;
      const timeFormatted = formatTime12h(rem.time);
      const body = `${remTitle} · ${timeFormatted}`;
      pushToast({
        title: t.notifications.customReminderTitle,
        body,
        time: timeFormatted,
        type: 'reminder',
      });
      dispatchSystemNotification(t.notifications.customReminderTitle, body);
    });
  }, [
    now,
    todayKey,
    todayDayKey,
    todayTasks,
    state.reminders,
    state.settings.notificationsEnabled,
    state.settings.reminderLeadMinutes,
    state.settings.soundEnabled,
    state.firedReminders,
    lang,
    t,
    pushToast,
  ]);

  // --- Music Player Audio Engine ---
  const currentTrack = useMemo(
    () =>
      state.music.tracks.find((tr) => tr.id === state.music.currentTrackId) ??
      state.music.tracks[0] ??
      null,
    [state.music.tracks, state.music.currentTrackId]
  );

  const resolveTrackUrl = useCallback(async (track: MusicTrack): Promise<string | null> => {
    const cached = trackUrlsRef.current.get(track.id);
    if (cached) return cached;

    if (track.isBuiltin && track.builtinPreset) {
      const url = generateBuiltinTrackBlobUrl(track.builtinPreset);
      trackUrlsRef.current.set(track.id, url);
      return url;
    }

    const blob = await loadAudioBlob(track.id);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    trackUrlsRef.current.set(track.id, url);
    return url;
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = state.music.volume;
    }
  }, [state.music.volume]);

  const playTrackById = useCallback(
    async (trackId: string, autoPlay: boolean) => {
      const track = state.music.tracks.find((tr) => tr.id === trackId);
      if (!track || !audioRef.current) return;
      const url = await resolveTrackUrl(track);
      if (!url || !audioRef.current) return;

      if (audioRef.current.src !== url) {
        audioRef.current.src = url;
        audioRef.current.load();
      }
      setMusicTimeSec(0);
      if (autoPlay) {
        setShowMiniPlayer(true);
        audioRef.current
          .play()
          .then(() => setIsMusicPlaying(true))
          .catch(() => setIsMusicPlaying(false));
      }
    },
    [state.music.tracks, resolveTrackUrl]
  );

  // Ensure initial track src is loaded when currentTrack changes
  useEffect(() => {
    if (!currentTrack || !audioRef.current) return;
    let cancelled = false;
    resolveTrackUrl(currentTrack).then((url) => {
      if (cancelled || !url || !audioRef.current) return;
      if (audioRef.current.src !== url) {
        const wasPlaying = isMusicPlaying;
        audioRef.current.src = url;
        audioRef.current.load();
        if (wasPlaying) {
          audioRef.current
            .play()
            .then(() => setIsMusicPlaying(true))
            .catch(() => setIsMusicPlaying(false));
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentTrack, resolveTrackUrl, isMusicPlaying]);

  const handleToggleMusicPlay = async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (!audio.src) {
      await playTrackById(currentTrack.id, true);
      return;
    }

    if (audio.paused) {
      setShowMiniPlayer(true);
      audio
        .play()
        .then(() => setIsMusicPlaying(true))
        .catch(() => setIsMusicPlaying(false));
    } else {
      audio.pause();
      setIsMusicPlaying(false);
    }
  };

  const handleNextTrack = useCallback(
    (fromAutoEnd: boolean = false) => {
      const tracks = state.music.tracks;
      if (tracks.length === 0) return;

      if (fromAutoEnd && state.music.repeat === 'one' && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
        return;
      }

      const currentIdx = tracks.findIndex((tr) => tr.id === currentTrack?.id);
      let nextIdx = 0;

      if (state.music.shuffle && tracks.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * tracks.length);
        } while (nextIdx === currentIdx);
      } else {
        nextIdx = currentIdx + 1;
        if (nextIdx >= tracks.length) {
          if (fromAutoEnd && state.music.repeat === 'off') {
            setIsMusicPlaying(false);
            return;
          }
          nextIdx = 0;
        }
      }

      const nextTrack = tracks[nextIdx];
      setState((prev) => ({
        ...prev,
        music: { ...prev.music, currentTrackId: nextTrack.id },
      }));
      playTrackById(nextTrack.id, true);
    },
    [state.music.tracks, state.music.shuffle, state.music.repeat, currentTrack, playTrackById]
  );

  const handlePrevTrack = () => {
    const tracks = state.music.tracks;
    if (tracks.length === 0) return;
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const currentIdx = tracks.findIndex((tr) => tr.id === currentTrack?.id);
    const prevIdx = currentIdx <= 0 ? tracks.length - 1 : currentIdx - 1;
    const prevTrack = tracks[prevIdx];
    setState((prev) => ({
      ...prev,
      music: { ...prev.music, currentTrackId: prevTrack.id },
    }));
    playTrackById(prevTrack.id, true);
  };

  const handleSelectTrack = (trackId: string) => {
    setState((prev) => ({
      ...prev,
      music: { ...prev.music, currentTrackId: trackId },
    }));
    playTrackById(trackId, true);
  };

  const handleUploadAudioFiles = async (files: FileList) => {
    const addedTracks: MusicTrack[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const id = `track-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await saveAudioBlob(id, file);
      const url = URL.createObjectURL(file);
      trackUrlsRef.current.set(id, url);

      const durationSec = await new Promise<number>((resolve) => {
        const probe = new Audio();
        probe.preload = 'metadata';
        probe.src = url;
        probe.onloadedmetadata = () =>
          resolve(Number.isFinite(probe.duration) ? Math.round(probe.duration) : 0);
        probe.onerror = () => resolve(0);
      });

      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      addedTracks.push({
        id,
        title: cleanName || 'Personal Track',
        artist: file.type || 'Audio File',
        durationSec,
        isBuiltin: false,
      });
    }

    if (addedTracks.length > 0) {
      setState((prev) => ({
        ...prev,
        music: {
          ...prev.music,
          tracks: [...prev.music.tracks, ...addedTracks],
          currentTrackId: addedTracks[0].id,
        },
      }));
      playTrackById(addedTracks[0].id, true);
    }
  };

  const handleDeleteTrack = async (trackId: string) => {
    await deleteAudioBlob(trackId);
    const cachedUrl = trackUrlsRef.current.get(trackId);
    if (cachedUrl) {
      URL.revokeObjectURL(cachedUrl);
      trackUrlsRef.current.delete(trackId);
    }

    setState((prev) => {
      const filtered = prev.music.tracks.filter((tr) => tr.id !== trackId);
      const nextCurrent =
        prev.music.currentTrackId === trackId
          ? filtered[0]?.id ?? null
          : prev.music.currentTrackId;
      return {
        ...prev,
        music: {
          ...prev.music,
          tracks: filtered,
          currentTrackId: nextCurrent,
        },
      };
    });
  };

  // --- Routine & Achievement Handlers ---
  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      const existing = prev.dailyHistory[todayKey];
      const currentIds = existing?.completedTaskIds ?? [];
      const isCompleting = !currentIds.includes(taskId);
      const nextIds = isCompleting
        ? [...currentIds, taskId]
        : currentIds.filter((id) => id !== taskId);
      const scheduledTasks = prev.weeklySchedule[todayDayKey] ?? [];
      const scheduledCount = scheduledTasks.length;

      let nextAchievements = { ...prev.achievements };
      if (isCompleting) {
        const awardKey = `${todayKey}:${taskId}`;
        if (!nextAchievements.awardedTaskKeys.includes(awardKey)) {
          const targetTask = scheduledTasks.find((tk) => tk.id === taskId);
          nextAchievements = {
            ...nextAchievements,
            xp: nextAchievements.xp + 25,
            awardedTaskKeys: [...nextAchievements.awardedTaskKeys, awardKey],
            studyTasksCompletedTotal:
              nextAchievements.studyTasksCompletedTotal +
              (targetTask?.category === 'study' ? 1 : 0),
            exerciseTasksCompletedTotal:
              nextAchievements.exerciseTasksCompletedTotal +
              (targetTask?.category === 'health' ? 1 : 0),
          };
        }

        const allDoneNow =
          scheduledCount > 0 &&
          scheduledTasks.every((tk) => nextIds.includes(tk.id));
        const perfectKey = `${todayKey}:perfect`;
        if (allDoneNow && !nextAchievements.awardedTaskKeys.includes(perfectKey)) {
          nextAchievements = {
            ...nextAchievements,
            xp: nextAchievements.xp + 100,
            awardedTaskKeys: [...nextAchievements.awardedTaskKeys, perfectKey],
          };
        }
      }

      const nextHistory = {
        ...prev.dailyHistory,
        [todayKey]: {
          date: todayKey,
          completedTaskIds: nextIds,
          totalTasksCount: scheduledCount,
          gamingMs: existing?.gamingMs ?? prev.gamingTimer.accumulatedMs,
          gamingSessions: existing?.gamingSessions ?? prev.gamingTimer.sessions,
        },
      };

      const nextStreak = calculateStreak(
        nextHistory,
        prev.weeklySchedule,
        scheduledTasks,
        nextIds
      );

      const { nextAchievements: evaluated, newlyUnlocked } = evaluateAchievements({
        achievements: nextAchievements,
        todayTasks: scheduledTasks,
        todayCompletedIds: nextIds,
        streak: nextStreak,
        focusSessions: prev.focus.sessions,
      });

      if (newlyUnlocked.length > 0) {
        if (prev.settings.soundEnabled) playAlertChime();
        newlyUnlocked.forEach((badge) => {
          const bTitle =
            prev.settings.language === 'si' ? badge.titleSi : badge.titleEn;
          pushToast({
            title: TRANSLATIONS[prev.settings.language].achievements.toastUnlocked,
            body: `${bTitle} (+${badge.xpReward} XP)`,
            time: '',
            type: 'achievement',
          });
        });
      }

      return {
        ...prev,
        dailyHistory: nextHistory,
        achievements: evaluated,
      };
    });
  };

  const handleSaveTask = (day: DayKey, task: RoutineTask) => {
    setState((prev) => {
      const dayList = prev.weeklySchedule[day] ?? [];
      const exists = dayList.some((item) => item.id === task.id);
      const updated = exists
        ? dayList.map((item) => (item.id === task.id ? task : item))
        : [...dayList, task];
      const sorted = sortTasksByTime(updated);

      const scheduledTasks =
        day === todayDayKey ? sorted : prev.weeklySchedule[todayDayKey] ?? [];
      const todayDoneIds = prev.dailyHistory[todayKey]?.completedTaskIds ?? [];
      const nextStreak = calculateStreak(
        prev.dailyHistory,
        { ...prev.weeklySchedule, [day]: sorted },
        scheduledTasks,
        todayDoneIds
      );

      const { nextAchievements, newlyUnlocked } = evaluateAchievements({
        achievements: { ...prev.achievements, customizedSchedule: true },
        todayTasks: scheduledTasks,
        todayCompletedIds: todayDoneIds,
        streak: nextStreak,
        focusSessions: prev.focus.sessions,
      });

      newlyUnlocked.forEach((badge) => {
        const bTitle =
          prev.settings.language === 'si' ? badge.titleSi : badge.titleEn;
        pushToast({
          title: TRANSLATIONS[prev.settings.language].achievements.toastUnlocked,
          body: `${bTitle} (+${badge.xpReward} XP)`,
          time: '',
          type: 'achievement',
        });
      });

      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [day]: sorted,
        },
        achievements: nextAchievements,
      };
    });
  };

  const handleDeleteTask = (day: DayKey, taskId: string) => {
    setState((prev) => {
      const filtered = (prev.weeklySchedule[day] ?? []).filter(
        (item) => item.id !== taskId
      );
      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [day]: filtered,
        },
      };
    });
  };

  const handleToggleTaskReminder = (day: DayKey, taskId: string) => {
    setState((prev) => {
      const updated = (prev.weeklySchedule[day] ?? []).map((item) =>
        item.id === taskId
          ? { ...item, reminderEnabled: !item.reminderEnabled }
          : item
      );
      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [day]: updated,
        },
      };
    });
  };

  const handleCopyDayToAll = (sourceDay: DayKey) => {
    setState((prev) => {
      const sourceTasks = prev.weeklySchedule[sourceDay] ?? [];
      const nextSchedule = { ...prev.weeklySchedule };
      for (const day of DAY_ORDER) {
        nextSchedule[day] = sourceTasks.map((task) => ({ ...task }));
      }
      return {
        ...prev,
        weeklySchedule: nextSchedule,
      };
    });
  };

  // --- Custom Reminders Handlers ---
  const handleAddReminder = (reminder: CustomReminder) => {
    setState((prev) => ({
      ...prev,
      reminders: [...prev.reminders, reminder],
    }));
  };

  const handleToggleReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  // --- Focus Mode Handlers ---
  const getModeDurationMs = (focus: FocusTimerState, mode: FocusModeType) => {
    if (mode === 'custom') return focus.customMinutes * 60 * 1000;
    return focus.durations[mode] * 60 * 1000;
  };

  const handleSelectFocusMode = (mode: FocusModeType) => {
    setState((prev) => {
      const ms = getModeDurationMs(prev.focus, mode);
      return {
        ...prev,
        focus: {
          ...prev.focus,
          mode,
          totalMs: ms,
          remainingMs: ms,
          isRunning: false,
          lastUpdatedAt: null,
        },
      };
    });
  };

  const handleStartFocus = () => {
    setState((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        isRunning: true,
        lastUpdatedAt: Date.now(),
      },
    }));
  };

  const handlePauseFocus = () => {
    setState((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        isRunning: false,
        lastUpdatedAt: null,
      },
    }));
  };

  const handleResetFocus = () => {
    setState((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        remainingMs: prev.focus.totalMs,
        isRunning: false,
        lastUpdatedAt: null,
      },
    }));
  };

  const handleUpdateCustomFocusMinutes = (minutes: number) => {
    const ms = minutes * 60 * 1000;
    setState((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        mode: 'custom',
        customMinutes: minutes,
        totalMs: ms,
        remainingMs: ms,
        isRunning: false,
        lastUpdatedAt: null,
      },
    }));
  };

  const handleUpdateFocusPresets = (durations: FocusTimerState['durations']) => {
    setState((prev) => {
      const nextFocus: FocusTimerState = {
        ...prev.focus,
        durations,
      };
      const ms = getModeDurationMs(nextFocus, nextFocus.mode);
      return {
        ...prev,
        focus: {
          ...nextFocus,
          totalMs: ms,
          remainingMs: ms,
          isRunning: false,
          lastUpdatedAt: null,
        },
      };
    });
  };

  // --- Gaming Timer Handlers ---
  const handleStartOrResumeGaming = () => {
    const timestamp = Date.now();
    setState((prev) => {
      if (prev.gamingTimer.isRunning) return prev;
      return {
        ...prev,
        gamingTimer: {
          ...prev.gamingTimer,
          date: todayKey,
          isRunning: true,
          lastStartedAt: timestamp,
        },
      };
    });
  };

  const handlePauseGaming = () => {
    const endTs = Date.now();
    setState((prev) => {
      if (!prev.gamingTimer.isRunning || !prev.gamingTimer.lastStartedAt) {
        return prev;
      }
      const delta = Math.max(0, endTs - prev.gamingTimer.lastStartedAt);
      const nextAccumulated = prev.gamingTimer.accumulatedMs + delta;
      const newSession = {
        id: `sess-${prev.gamingTimer.lastStartedAt}`,
        startedAt: prev.gamingTimer.lastStartedAt,
        endedAt: endTs,
        durationMs: delta,
      };
      const nextSessions = [...prev.gamingTimer.sessions, newSession];
      const existingRecord = prev.dailyHistory[todayKey];

      return {
        ...prev,
        gamingTimer: {
          ...prev.gamingTimer,
          accumulatedMs: nextAccumulated,
          isRunning: false,
          lastStartedAt: null,
          sessions: nextSessions,
        },
        dailyHistory: {
          ...prev.dailyHistory,
          [todayKey]: {
            date: todayKey,
            completedTaskIds: existingRecord?.completedTaskIds ?? [],
            totalTasksCount:
              existingRecord?.totalTasksCount ??
              (prev.weeklySchedule[todayDayKey] ?? []).length,
            gamingMs: nextAccumulated,
            gamingSessions: nextSessions,
          },
        },
      };
    });
  };

  const handleToggleGamingTimer = () => {
    if (state.gamingTimer.isRunning) {
      handlePauseGaming();
    } else {
      handleStartOrResumeGaming();
    }
  };

  const handleResetGaming = () => {
    setState((prev) => {
      const existingRecord = prev.dailyHistory[todayKey];
      return {
        ...prev,
        gamingTimer: createInitialGamingTimer(todayKey),
        dailyHistory: existingRecord
          ? {
              ...prev.dailyHistory,
              [todayKey]: {
                ...existingRecord,
                gamingMs: 0,
                gamingSessions: [],
              },
            }
          : prev.dailyHistory,
      };
    });
  };

  const handleAddQuickGamingMinutes = (minutes: number) => {
    const endTs = Date.now();
    const addedMs = minutes * 60 * 1000;
    const startTs = endTs - addedMs;

    setState((prev) => {
      const nextAccumulated = prev.gamingTimer.accumulatedMs + addedMs;
      const newSession = {
        id: `sess-quick-${endTs}`,
        startedAt: startTs,
        endedAt: endTs,
        durationMs: addedMs,
      };
      const nextSessions = [...prev.gamingTimer.sessions, newSession];
      const existingRecord = prev.dailyHistory[todayKey];

      return {
        ...prev,
        gamingTimer: {
          ...prev.gamingTimer,
          accumulatedMs: nextAccumulated,
          sessions: nextSessions,
        },
        dailyHistory: {
          ...prev.dailyHistory,
          [todayKey]: {
            date: todayKey,
            completedTaskIds: existingRecord?.completedTaskIds ?? [],
            totalTasksCount:
              existingRecord?.totalTasksCount ??
              (prev.weeklySchedule[todayDayKey] ?? []).length,
            gamingMs: nextAccumulated,
            gamingSessions: nextSessions,
          },
        },
      };
    });
  };

  // --- Settings Handlers ---
  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleRequestNotificationPermission = async () => {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
  };

  const handleSendTestNotification = async () => {
    if (notificationPermission === 'default') {
      const perm = await requestNotificationPermission();
      setNotificationPermission(perm);
    }
    if (state.settings.soundEnabled) {
      playAlertChime();
    }
    pushToast({
      title: t.notifications.testTitle,
      body: t.notifications.testBody,
      time: formatTime12h(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      ),
      type: 'info',
    });
    await dispatchSystemNotification(
      t.notifications.testTitle,
      t.notifications.testBody
    );
  };

  const handleResetDailyProgress = () => {
    setState((prev) => {
      const nextHistory = { ...prev.dailyHistory };
      delete nextHistory[todayKey];
      const nextFired = { ...prev.firedReminders };
      delete nextFired[todayKey];
      return {
        ...prev,
        dailyHistory: nextHistory,
        gamingTimer: createInitialGamingTimer(todayKey),
        firedReminders: nextFired,
      };
    });
  };

  const handleRestoreDefaultSchedule = () => {
    setState((prev) => ({
      ...prev,
      weeklySchedule: createDefaultWeeklySchedule(),
    }));
  };

  // Primary 5 bottom/top navigation tabs (preserved)
  const primaryNavItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'routine', label: t.nav.routine, icon: CalendarDays },
    { id: 'gaming', label: t.nav.gaming, icon: Gamepad2 },
    { id: 'progress', label: t.nav.progress, icon: BarChart3 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  // Quick Feature Switcher for the 5 new features
  const featureNavItems: { id: TabId; label: string; icon: typeof CalendarDays }[] = [
    { id: 'calendar', label: t.nav.calendar, icon: CalendarDays },
    { id: 'achievements', label: t.nav.achievements, icon: Trophy },
    { id: 'reminders', label: t.nav.reminders, icon: Bell },
    { id: 'music', label: t.nav.music, icon: Music },
    { id: 'focus', label: t.nav.focus, icon: Brain },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#080808] text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Persistent Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setMusicTimeSec(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setMusicDurationSec(audioRef.current.duration);
          }
        }}
        onEnded={() => handleNextTrack(true)}
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800/90 bg-white/90 dark:bg-[#080808]/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-13 lg:h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-lg lg:text-xl font-bold tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF1744] text-white shadow-neon-sm">
              <Gamepad2 className="h-4 w-4" />
            </span>
            <span>SITHU ROUTINE</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {primaryNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#FF1744] font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#FF1744] shadow-neon-sm" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton t={t} variant="header" />
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  language: lang === 'si' ? 'en' : 'si',
                })
              }
              className="min-h-[38px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-[#121215] px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#FF1744] transition whitespace-nowrap shrink-0"
            >
              {lang === 'si' ? 'EN' : 'සිං'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main
        className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 ${
          showMiniPlayer && activeTab !== 'music'
            ? 'pb-36 lg:pb-24'
            : 'pb-24 lg:pb-12'
        }`}
      >
        {/* Quick Feature Strip for the 5 new features */}
        <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1">
          {featureNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#FF1744] bg-[#FF1744] text-white shadow-neon-sm'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] text-zinc-700 dark:text-zinc-300 hover:border-[#FF1744]/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'home' && (
          <HomeDashboard
            now={now}
            lang={lang}
            t={t}
            todayTasks={todayTasks}
            completedTaskIds={completedTaskIds}
            onToggleTask={handleToggleTask}
            gamingElapsedMs={gamingElapsedMs}
            gamingTargetMs={gamingTargetMs}
            isGamingRunning={state.gamingTimer.isRunning}
            onToggleGamingTimer={handleToggleGamingTimer}
            onNavigate={setActiveTab}
            xp={state.achievements.xp}
            streak={streak}
            activeRemindersCount={state.reminders.filter((r) => r.enabled).length}
            focusMinutesLabel={formatDurationHMS(state.focus.remainingMs)}
            isMusicPlaying={isMusicPlaying}
            currentTrackTitle={currentTrack?.title ?? 'Music'}
          />
        )}

        {activeTab === 'routine' && (
          <DailyRoutineView
            now={now}
            lang={lang}
            t={t}
            todayDayKey={todayDayKey}
            weeklySchedule={state.weeklySchedule}
            completedTaskIds={completedTaskIds}
            onToggleTask={handleToggleTask}
            onSaveTask={handleSaveTask}
            onDeleteTask={handleDeleteTask}
            onToggleTaskReminder={handleToggleTaskReminder}
            onCopyDayToAll={handleCopyDayToAll}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            now={now}
            lang={lang}
            t={t}
            weeklySchedule={state.weeklySchedule}
            dailyHistory={state.dailyHistory}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsView
            lang={lang}
            t={t}
            achievements={state.achievements}
            streak={streak}
          />
        )}

        {activeTab === 'reminders' && (
          <RemindersView
            lang={lang}
            t={t}
            reminders={state.reminders}
            notificationPermission={notificationPermission}
            onRequestPermission={handleRequestNotificationPermission}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onDeleteReminder={handleDeleteReminder}
          />
        )}

        {activeTab === 'music' && (
          <MusicPlayerView
            t={t}
            tracks={state.music.tracks}
            currentTrack={currentTrack}
            isPlaying={isMusicPlaying}
            currentTimeSec={musicTimeSec}
            durationSec={musicDurationSec}
            volume={state.music.volume}
            shuffle={state.music.shuffle}
            repeat={state.music.repeat}
            onTogglePlay={handleToggleMusicPlay}
            onSelectTrack={handleSelectTrack}
            onNext={() => handleNextTrack(false)}
            onPrev={handlePrevTrack}
            onSeek={(sec) => {
              if (audioRef.current) {
                audioRef.current.currentTime = sec;
                setMusicTimeSec(sec);
              }
            }}
            onVolumeChange={(vol) =>
              setState((prev) => ({
                ...prev,
                music: { ...prev.music, volume: vol },
              }))
            }
            onToggleShuffle={() =>
              setState((prev) => ({
                ...prev,
                music: { ...prev.music, shuffle: !prev.music.shuffle },
              }))
            }
            onCycleRepeat={() =>
              setState((prev) => {
                const order = ['all', 'one', 'off'] as const;
                const next =
                  order[(order.indexOf(prev.music.repeat) + 1) % order.length];
                return {
                  ...prev,
                  music: { ...prev.music, repeat: next },
                };
              })
            }
            onUploadFiles={handleUploadAudioFiles}
            onDeleteTrack={handleDeleteTrack}
          />
        )}

        {activeTab === 'focus' && (
          <FocusModeView
            t={t}
            focus={state.focus}
            onSelectMode={handleSelectFocusMode}
            onStartOrResume={handleStartFocus}
            onPause={handlePauseFocus}
            onReset={handleResetFocus}
            onUpdateCustomMinutes={handleUpdateCustomFocusMinutes}
            onUpdatePresetDurations={handleUpdateFocusPresets}
          />
        )}

        {activeTab === 'gaming' && (
          <GamingTimerView
            t={t}
            elapsedMs={gamingElapsedMs}
            targetMs={gamingTargetMs}
            isRunning={state.gamingTimer.isRunning}
            sessions={state.gamingTimer.sessions}
            onStartOrResume={handleStartOrResumeGaming}
            onPause={handlePauseGaming}
            onReset={handleResetGaming}
            onAddQuickMinutes={handleAddQuickGamingMinutes}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            lang={lang}
            t={t}
            todayTasks={todayTasks}
            completedTaskIds={completedTaskIds}
            gamingElapsedMs={gamingElapsedMs}
            gamingTargetMs={gamingTargetMs}
            dailyHistory={state.dailyHistory}
            weeklySchedule={state.weeklySchedule}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            t={t}
            settings={state.settings}
            notificationPermission={notificationPermission}
            onUpdateSettings={handleUpdateSettings}
            onRequestNotificationPermission={handleRequestNotificationPermission}
            onSendTestNotification={handleSendTestNotification}
            onResetDailyProgress={handleResetDailyProgress}
            onRestoreDefaultSchedule={handleRestoreDefaultSchedule}
            onNavigate={setActiveTab}
          />
        )}
      </main>

      {/* Persistent Mini Player when active and not on full music view */}
      {showMiniPlayer && activeTab !== 'music' && (
        <MiniPlayer
          t={t}
          track={currentTrack}
          isPlaying={isMusicPlaying}
          onTogglePlay={handleToggleMusicPlay}
          onNext={() => handleNextTrack(false)}
          onPrev={handlePrevTrack}
          onOpenFullPlayer={() => setActiveTab('music')}
          onDismiss={() => {
            if (audioRef.current) {
              audioRef.current.pause();
            }
            setIsMusicPlaying(false);
            setShowMiniPlayer(false);
          }}
        />
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 dark:border-zinc-800/90 bg-white/95 dark:bg-[#0a0a0c]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  active
                    ? 'text-[#FF1744]'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* In-App Notification Toasts */}
      {toasts.length > 0 && (
        <div className="fixed top-16 lg:top-20 right-4 z-50 flex flex-col gap-2.5 w-[calc(100%-2rem)] max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-[#FF1744]/50 bg-zinc-950/95 p-4 text-white shadow-2xl backdrop-blur-md"
            >
              {toast.type === 'achievement' ? (
                <Trophy className="h-5 w-5 text-[#FF1744] shrink-0 mt-0.5" />
              ) : toast.type === 'focus' ? (
                <Brain className="h-5 w-5 text-[#FF1744] shrink-0 mt-0.5" />
              ) : (
                <Bell className="h-5 w-5 text-[#FF1744] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-white">
                  {toast.title}
                </p>
                <p className="text-xs text-zinc-300 mt-0.5">{toast.body}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                }
                className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <OfflineIndicator t={t} />
    </div>
  );
}
