export type Language = 'si' | 'en';

export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export type TaskCategory =
  | 'morning'
  | 'school'
  | 'study'
  | 'health'
  | 'rest'
  | 'gaming'
  | 'sleep';

export type TabId =
  | 'home'
  | 'routine'
  | 'calendar'
  | 'focus'
  | 'gaming'
  | 'music'
  | 'reminders'
  | 'progress'
  | 'achievements'
  | 'settings';

export interface RoutineTask {
  id: string;
  startTime: string; // "HH:mm" 24-hour, or "24:00" for end-of-day midnight sleep
  endTime?: string;  // "HH:mm" 24-hour, or "24:00" for 12:00 AM end
  titleSi: string;
  titleEn: string;
  descriptionSi: string;
  descriptionEn: string;
  category: TaskCategory;
  reminderEnabled: boolean;
}

export type WeeklySchedule = Record<DayKey, RoutineTask[]>;

export interface GamingSession {
  id: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
}

export interface DailyProgressRecord {
  date: string; // YYYY-MM-DD
  completedTaskIds: string[];
  totalTasksCount: number;
  gamingMs: number;
  gamingSessions: GamingSession[];
}

export interface GamingTimerState {
  date: string;
  accumulatedMs: number;
  isRunning: boolean;
  lastStartedAt: number | null;
  sessions: GamingSession[];
  targetNotified: boolean;
}

export type ReminderCategory = 'custom' | 'study' | 'gaming' | 'exercise' | 'sleep';

export interface CustomReminder {
  id: string;
  titleSi: string;
  titleEn: string;
  time: string; // "HH:mm"
  category: ReminderCategory;
  enabled: boolean;
  days: DayKey[];
}

export interface AchievementState {
  xp: number;
  unlockedIds: string[];
  unlockedAt: Record<string, number>;
  awardedTaskKeys: string[]; // "YYYY-MM-DD:taskId" or "YYYY-MM-DD:perfect"
  studyTasksCompletedTotal: number;
  exerciseTasksCompletedTotal: number;
  customizedSchedule: boolean;
}

export type FocusModeType = 'focus25' | 'break5' | 'deep50' | 'break10' | 'custom';

export interface FocusSession {
  id: string;
  mode: FocusModeType;
  durationMinutes: number;
  completedAt: number;
  date: string;
}

export interface FocusTimerState {
  mode: FocusModeType;
  customMinutes: number;
  durations: {
    focus25: number;
    break5: number;
    deep50: number;
    break10: number;
  };
  totalMs: number;
  remainingMs: number;
  isRunning: boolean;
  lastUpdatedAt: number | null;
  sessions: FocusSession[];
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  isBuiltin: boolean;
  builtinPreset?: 'cyber-pulse' | 'night-drift' | 'boss-arena';
}

export interface MusicPlayerState {
  tracks: MusicTrack[];
  currentTrackId: string | null;
  volume: number; // 0 to 1
  shuffle: boolean;
  repeat: RepeatMode;
}

export interface AppSettings {
  language: Language;
  darkMode: boolean;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  reminderLeadMinutes: number; // 0, 5, 10, 15
  gamingTargetMinutes: number; // default 240 (4 hours)
}

export interface AppNotificationToast {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'reminder' | 'gaming' | 'achievement' | 'focus' | 'info';
}

export interface PersistedAppState {
  version: number;
  weeklySchedule: WeeklySchedule;
  dailyHistory: Record<string, DailyProgressRecord>;
  gamingTimer: GamingTimerState;
  settings: AppSettings;
  firedReminders: Record<string, string[]>; // date -> key[]
  reminders: CustomReminder[];
  achievements: AchievementState;
  focus: FocusTimerState;
  music: MusicPlayerState;
}
