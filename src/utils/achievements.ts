import {
  AchievementState,
  DailyProgressRecord,
  FocusSession,
  RoutineTask,
  WeeklySchedule,
} from '../types/routine';
import { getDayKey, getLastNDaysKeys, getLocalDateKey } from './time';

export interface BadgeDefinition {
  id: string;
  icon: 'trophy' | 'sunrise' | 'zap' | 'crown' | 'flame' | 'award' | 'book' | 'dumbbell' | 'brain' | 'wrench';
  xpReward: number;
  titleSi: string;
  titleEn: string;
  descSi: string;
  descEn: string;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_quest',
    icon: 'trophy',
    xpReward: 50,
    titleSi: 'පළමු ජයග්‍රහණය',
    titleEn: 'First Quest Cleared',
    descSi: 'ඔබේ පළමු දෛනික කාර්යය සම්පූර්ණ කරන්න.',
    descEn: 'Complete your very first daily routine task.',
  },
  {
    id: 'early_riser',
    icon: 'sunrise',
    xpReward: 50,
    titleSi: 'උදෑසන වීරයා',
    titleEn: 'Early Riser',
    descSi: 'උදෑසන අවදි වීම හෝ උදෑසන ආහාර කාර්යය අවසන් කරන්න.',
    descEn: 'Complete a morning routine task on schedule.',
  },
  {
    id: 'halfway_hero',
    icon: 'zap',
    xpReward: 75,
    titleSi: 'අර්ධ ඉලක්ක ජය',
    titleEn: 'Halfway Hero',
    descSi: 'දිනක් තුළ කාර්යයන්ගෙන් 50%ක් හෝ ඊට වැඩි ප්‍රමාණයක් අවසන් කරන්න.',
    descEn: 'Reach at least 50% completion in a single day.',
  },
  {
    id: 'perfect_day',
    icon: 'crown',
    xpReward: 150,
    titleSi: 'සම්පූර්ණ දින ජයග්‍රහණය',
    titleEn: '100% Daily Clear',
    descSi: 'දිනක සියලුම කාර්යයන් 100% ක්ම සම්පූර්ණ කරන්න.',
    descEn: 'Complete 100% of your scheduled tasks in one day.',
  },
  {
    id: 'streak_3',
    icon: 'flame',
    xpReward: 150,
    titleSi: 'දින 3 අඛණ්ඩ ජය',
    titleEn: '3-Day Streak',
    descSi: 'අඛණ්ඩව දින 3ක් කාර්යයන් සම්පූර්ණ කරන්න.',
    descEn: 'Maintain a daily completion streak for 3 days.',
  },
  {
    id: 'streak_7',
    icon: 'award',
    xpReward: 300,
    titleSi: 'සතියේ ශූරයා',
    titleEn: '7-Day Champion',
    descSi: 'අඛණ්ඩව දින 7ක් දෛනික කාලසටහන අනුගමනය කරන්න.',
    descEn: 'Keep your daily streak alive for 7 consecutive days.',
  },
  {
    id: 'study_scholar',
    icon: 'book',
    xpReward: 100,
    titleSi: 'අධ්‍යාපන ප්‍රවීණයා',
    titleEn: 'Study Master',
    descSi: 'අධ්‍යාපන / පාඩම් කාර්යයන් 5ක් සම්පූර්ණ කරන්න.',
    descEn: 'Complete 5 study or homework activities.',
  },
  {
    id: 'fitness_champ',
    icon: 'dumbbell',
    xpReward: 100,
    titleSi: 'ක්‍රීඩා සහ සුවතා ජය',
    titleEn: 'Active Player',
    descSi: 'ව්‍යායාම හෝ සෞඛ්‍ය කාර්යයන් 3ක් සම්පූර්ණ කරන්න.',
    descEn: 'Complete 3 exercise or health activities.',
  },
  {
    id: 'focus_master',
    icon: 'brain',
    xpReward: 75,
    titleSi: 'අවධාන ප්‍රවීණයා',
    titleEn: 'Focus Mode Initiated',
    descSi: 'Focus Mode සැසියක් සාර්ථකව අවසන් කරන්න.',
    descEn: 'Finish a complete Focus Mode timer session.',
  },
  {
    id: 'custom_architect',
    icon: 'wrench',
    xpReward: 50,
    titleSi: 'කාලසටහන් නිර්මාපකයා',
    titleEn: 'Schedule Architect',
    descSi: 'ඔබේ කාලසටහනට නව කාර්යයක් එක් කරන්න හෝ වෙනස් කරන්න.',
    descEn: 'Add or customize an activity in your schedule.',
  },
];

export interface LevelInfo {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  rankSi: string;
  rankEn: string;
}

const RANKS = [
  { si: 'ආධුනික ක්‍රීඩක', en: 'Rookie Challenger' },
  { si: 'දෛනික රණශූරයා', en: 'Daily Striker' },
  { si: 'කාලසටහන් විශාරද', en: 'Tactical Planner' },
  { si: 'අවධාන අධිපති', en: 'Focus Vanguard' },
  { si: 'ප්‍රධාන ක්‍රීඩක', en: 'Elite Commander' },
  { si: 'SITHU පුරාවෘත්තය', en: 'Grandmaster Legend' },
];

export function getLevelInfo(xp: number): LevelInfo {
  // Each level requires 150 * level XP incrementally (Lv1->2: 150, Lv2->3: 300, Lv3->4: 450...)
  let level = 1;
  let remaining = Math.max(0, xp);
  let needed = 150;

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = level * 150;
  }

  const progressPct = Math.min(100, Math.round((remaining / needed) * 100));
  const rank = RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 2))];

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: needed,
    progressPct,
    rankSi: rank.si,
    rankEn: rank.en,
  };
}

export function calculateStreak(
  dailyHistory: Record<string, DailyProgressRecord>,
  weeklySchedule: WeeklySchedule,
  todayTasks: RoutineTask[],
  todayCompletedIds: string[]
): number {
  const todayKey = getLocalDateKey();
  const keys = getLastNDaysKeys(30);
  let streak = 0;

  for (let i = keys.length - 1; i >= 0; i--) {
    const dateKey = keys[i];
    if (dateKey === todayKey) {
      if (todayCompletedIds.length > 0 && todayTasks.length > 0) {
        streak++;
      }
      continue;
    }

    const rec = dailyHistory[dateKey];
    const [y, m, d] = dateKey.split('-').map(Number);
    const dayKey = getDayKey(new Date(y, m - 1, d));
    const total = rec?.totalTasksCount || (weeklySchedule[dayKey] ?? []).length || 12;
    const done = rec ? rec.completedTaskIds.length : 0;

    if (done > 0 && total > 0) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function evaluateAchievements(params: {
  achievements: AchievementState;
  todayTasks: RoutineTask[];
  todayCompletedIds: string[];
  streak: number;
  focusSessions: FocusSession[];
}): { nextAchievements: AchievementState; newlyUnlocked: BadgeDefinition[] } {
  const { achievements, todayTasks, todayCompletedIds, streak, focusSessions } = params;
  const totalToday = todayTasks.length;
  const completedCount = todayTasks.filter((t) => todayCompletedIds.includes(t.id)).length;
  const pct = totalToday > 0 ? (completedCount / totalToday) * 100 : 0;

  const hasMorningDone = todayTasks.some(
    (t) => t.category === 'morning' && todayCompletedIds.includes(t.id)
  );
  const hasAnyCompletedEver =
    achievements.awardedTaskKeys.length > 0 || completedCount > 0;

  const checks: Record<string, boolean> = {
    first_quest: hasAnyCompletedEver,
    early_riser: hasMorningDone,
    halfway_hero: pct >= 50,
    perfect_day: totalToday > 0 && completedCount === totalToday,
    streak_3: streak >= 3,
    streak_7: streak >= 7,
    study_scholar: achievements.studyTasksCompletedTotal >= 5,
    fitness_champ: achievements.exerciseTasksCompletedTotal >= 3,
    focus_master: focusSessions.length >= 1,
    custom_architect: achievements.customizedSchedule,
  };

  let bonusXp = 0;
  const newlyUnlocked: BadgeDefinition[] = [];
  const nextUnlockedIds = [...achievements.unlockedIds];
  const nextUnlockedAt = { ...achievements.unlockedAt };
  const nowTs = Date.now();

  for (const badge of BADGE_DEFINITIONS) {
    if (checks[badge.id] && !nextUnlockedIds.includes(badge.id)) {
      nextUnlockedIds.push(badge.id);
      nextUnlockedAt[badge.id] = nowTs;
      bonusXp += badge.xpReward;
      newlyUnlocked.push(badge);
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextAchievements: achievements, newlyUnlocked: [] };
  }

  return {
    nextAchievements: {
      ...achievements,
      xp: achievements.xp + bonusXp,
      unlockedIds: nextUnlockedIds,
      unlockedAt: nextUnlockedAt,
    },
    newlyUnlocked,
  };
}
