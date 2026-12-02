import { createDefaultWeeklySchedule, ensureValidWeeklySchedule } from '../data/defaultSchedule';
import {
  AchievementState,
  AppSettings,
  CustomReminder,
  FocusTimerState,
  GamingTimerState,
  MusicPlayerState,
  PersistedAppState,
} from '../types/routine';
import { BUILTIN_TRACKS } from './audioSynth';
import { DAY_ORDER, getLocalDateKey } from './time';

const LS_KEY = 'sithu_routine_state_v1';
const IDB_NAME = 'sithu_routine_db';
const IDB_VERSION = 2;
const IDB_STORE = 'app_state';
const IDB_AUDIO_STORE = 'audio_blobs';
const IDB_KEY = 'current';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'si',
  darkMode: true,
  notificationsEnabled: true,
  soundEnabled: true,
  reminderLeadMinutes: 0,
  gamingTargetMinutes: 240,
};

export function createDefaultReminders(): CustomReminder[] {
  return [
    {
      id: 'rem-study',
      titleSi: 'පාඩම් කිරීමේ වේලාව',
      titleEn: 'Study & Homework Reminder',
      time: '15:30',
      category: 'study',
      enabled: true,
      days: [...DAY_ORDER],
    },
    {
      id: 'rem-exercise',
      titleSi: 'ව්‍යායාම සහ එළිමහන් ක්‍රීඩා',
      titleEn: 'Exercise & Outdoor Play Reminder',
      time: '17:00',
      category: 'exercise',
      enabled: true,
      days: [...DAY_ORDER],
    },
    {
      id: 'rem-gaming',
      titleSi: 'Gaming සැසිය ආරම්භ කරන්න 🎮',
      titleEn: 'Gaming Session Reminder 🎮',
      time: '20:00',
      category: 'gaming',
      enabled: true,
      days: [...DAY_ORDER],
    },
    {
      id: 'rem-sleep',
      titleSi: 'නින්දට යාමේ වේලාව',
      titleEn: 'Sleep Time Reminder',
      time: '00:00',
      category: 'sleep',
      enabled: true,
      days: [...DAY_ORDER],
    },
  ];
}

export function createInitialAchievements(): AchievementState {
  return {
    xp: 0,
    unlockedIds: [],
    unlockedAt: {},
    awardedTaskKeys: [],
    studyTasksCompletedTotal: 0,
    exerciseTasksCompletedTotal: 0,
    customizedSchedule: false,
  };
}

export function createInitialFocusState(): FocusTimerState {
  const defaultFocusMs = 25 * 60 * 1000;
  return {
    mode: 'focus25',
    customMinutes: 30,
    durations: {
      focus25: 25,
      break5: 5,
      deep50: 50,
      break10: 10,
    },
    totalMs: defaultFocusMs,
    remainingMs: defaultFocusMs,
    isRunning: false,
    lastUpdatedAt: null,
    sessions: [],
  };
}

export function createInitialMusicState(): MusicPlayerState {
  return {
    tracks: [...BUILTIN_TRACKS],
    currentTrackId: BUILTIN_TRACKS[0].id,
    volume: 0.75,
    shuffle: false,
    repeat: 'all',
  };
}

export function createInitialGamingTimer(dateKey: string = getLocalDateKey()): GamingTimerState {
  return {
    date: dateKey,
    accumulatedMs: 0,
    isRunning: false,
    lastStartedAt: null,
    sessions: [],
    targetNotified: false,
  };
}

export function createDefaultState(): PersistedAppState {
  const today = getLocalDateKey();
  return {
    version: 2,
    weeklySchedule: createDefaultWeeklySchedule(),
    dailyHistory: {},
    gamingTimer: createInitialGamingTimer(today),
    settings: { ...DEFAULT_SETTINGS },
    firedReminders: {},
    reminders: createDefaultReminders(),
    achievements: createInitialAchievements(),
    focus: createInitialFocusState(),
    music: createInitialMusicState(),
  };
}

export function normalizeState(parsed: Partial<PersistedAppState> | null): PersistedAppState {
  const fallback = createDefaultState();
  if (!parsed || typeof parsed !== 'object') {
    return fallback;
  }

  const today = getLocalDateKey();
  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(parsed.settings ?? {}),
  };

  const weeklySchedule = ensureValidWeeklySchedule(parsed.weeklySchedule);
  const dailyHistory =
    parsed.dailyHistory && typeof parsed.dailyHistory === 'object' ? { ...parsed.dailyHistory } : {};
  let gamingTimer = parsed.gamingTimer ?? createInitialGamingTimer(today);

  if (gamingTimer.date !== today) {
    let finalMs = gamingTimer.accumulatedMs || 0;
    const sessions = Array.isArray(gamingTimer.sessions) ? [...gamingTimer.sessions] : [];
    if (gamingTimer.isRunning && gamingTimer.lastStartedAt) {
      const endOfPrevDay = Date.now();
      const delta = Math.max(0, endOfPrevDay - gamingTimer.lastStartedAt);
      finalMs += delta;
      sessions.push({
        id: `sess-${gamingTimer.lastStartedAt}`,
        startedAt: gamingTimer.lastStartedAt,
        endedAt: endOfPrevDay,
        durationMs: delta,
      });
    }
    const existingRecord = dailyHistory[gamingTimer.date];
    dailyHistory[gamingTimer.date] = {
      date: gamingTimer.date,
      completedTaskIds: existingRecord?.completedTaskIds ?? [],
      totalTasksCount: existingRecord?.totalTasksCount ?? 12,
      gamingMs: Math.max(existingRecord?.gamingMs ?? 0, finalMs),
      gamingSessions: sessions,
    };
    gamingTimer = createInitialGamingTimer(today);
  }

  const firedReminders =
    parsed.firedReminders && typeof parsed.firedReminders === 'object' ? parsed.firedReminders : {};

  const reminders = Array.isArray(parsed.reminders) ? parsed.reminders : createDefaultReminders();

  const achievements: AchievementState = {
    ...createInitialAchievements(),
    ...(parsed.achievements ?? {}),
  };

  const defaultFocus = createInitialFocusState();
  const focus: FocusTimerState = {
    ...defaultFocus,
    ...(parsed.focus ?? {}),
    durations: {
      ...defaultFocus.durations,
      ...(parsed.focus?.durations ?? {}),
    },
    sessions: Array.isArray(parsed.focus?.sessions) ? parsed.focus!.sessions : [],
  };

  // Ensure built-in tracks are always available alongside user uploaded tracks
  const parsedTracks = Array.isArray(parsed.music?.tracks) ? parsed.music!.tracks : [];
  const customTracks = parsedTracks.filter((t) => !t.isBuiltin);
  const tracks = [...BUILTIN_TRACKS, ...customTracks];
  const currentTrackId =
    parsed.music?.currentTrackId && tracks.some((t) => t.id === parsed.music!.currentTrackId)
      ? parsed.music.currentTrackId
      : tracks[0].id;

  const music: MusicPlayerState = {
    tracks,
    currentTrackId,
    volume: typeof parsed.music?.volume === 'number' ? parsed.music.volume : 0.75,
    shuffle: Boolean(parsed.music?.shuffle),
    repeat: parsed.music?.repeat ?? 'all',
  };

  return {
    version: 2,
    weeklySchedule,
    dailyHistory,
    gamingTimer,
    settings,
    firedReminders,
    reminders,
    achievements,
    focus,
    music,
  };
}

export function loadStateSync(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return normalizeState(parsed);
  } catch {
    return createDefaultState();
  }
}

function openIDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
        if (!db.objectStoreNames.contains(IDB_AUDIO_STORE)) {
          db.createObjectStore(IDB_AUDIO_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadStateFromIDB(): Promise<PersistedAppState | null> {
  const db = await openIDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve(normalizeState(req.result as Partial<PersistedAppState>));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function persistState(state: PersistedAppState): Promise<void> {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors on localStorage
  }

  const db = await openIDB();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(state, IDB_KEY);
  } catch {
    // Ignore IDB write error
  }
}

export async function saveAudioBlob(trackId: string, blob: Blob): Promise<void> {
  const db = await openIDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_AUDIO_STORE, 'readwrite');
      tx.objectStore(IDB_AUDIO_STORE).put(blob, trackId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadAudioBlob(trackId: string): Promise<Blob | null> {
  const db = await openIDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_AUDIO_STORE, 'readonly');
      const req = tx.objectStore(IDB_AUDIO_STORE).get(trackId);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteAudioBlob(trackId: string): Promise<void> {
  const db = await openIDB();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_AUDIO_STORE, 'readwrite');
    tx.objectStore(IDB_AUDIO_STORE).delete(trackId);
  } catch {
    // ignore
  }
}
