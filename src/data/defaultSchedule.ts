import { DayKey, RoutineTask, WeeklySchedule } from '../types/routine';
import { DAY_ORDER, parseTimeToMinutes } from '../utils/time';

export const DEFAULT_DAILY_TASKS: RoutineTask[] = [
  {
    id: 'task-wake',
    startTime: '06:30',
    titleSi: 'අවදි වීම / මුහුණ සේදීම',
    titleEn: 'Wake up / Wash face',
    descriptionSi: 'නියමිත වේලාවට අවදි වී ප්‍රබෝධමත්ව දවස ආරම්භ කරන්න.',
    descriptionEn: 'Start the day fresh and on time.',
    category: 'morning',
    reminderEnabled: true,
  },
  {
    id: 'task-breakfast',
    startTime: '06:30',
    endTime: '07:00',
    titleSi: 'උදෑසන ආහාරය / පාසලට සූදානම් වීම',
    titleEn: 'Breakfast / Get ready for school',
    descriptionSi: 'පෝෂ්‍යදායී උදෑසන ආහාරයක් ගෙන පාසල් බෑගය සූදානම් කරගන්න.',
    descriptionEn: 'Have a healthy breakfast and pack everything for school.',
    category: 'morning',
    reminderEnabled: true,
  },
  {
    id: 'task-school',
    startTime: '07:00',
    endTime: '13:30',
    titleSi: 'පාසල',
    titleEn: 'School',
    descriptionSi: 'පාසල් පන්ති සහ අධ්‍යාපන කටයුතුවලට හොඳින් අවධානය යොමු කරන්න.',
    descriptionEn: 'Stay focused in classes and complete school sessions.',
    category: 'school',
    reminderEnabled: false,
  },
  {
    id: 'task-travel',
    startTime: '13:30',
    endTime: '14:00',
    titleSi: 'නිවසට පැමිණීම',
    titleEn: 'Travel home',
    descriptionSi: 'පාසලෙන් පසු ආරක්ෂිතව නිවසට පැමිණෙන්න.',
    descriptionEn: 'Commute safely back home from school.',
    category: 'rest',
    reminderEnabled: false,
  },
  {
    id: 'task-lunch',
    startTime: '14:00',
    endTime: '14:30',
    titleSi: 'දිවා ආහාරය',
    titleEn: 'Lunch',
    descriptionSi: 'දිවා ආහාරය ගෙන ශරීරයට ශක්තිය ලබාගන්න.',
    descriptionEn: 'Enjoy lunch and recharge your energy.',
    category: 'health',
    reminderEnabled: true,
  },
  {
    id: 'task-rest',
    startTime: '14:30',
    endTime: '15:30',
    titleSi: 'විවේක ගැනීම',
    titleEn: 'Rest',
    descriptionSi: 'පාඩම් කිරීමට පෙර මනස සහ ශරීරය සැහැල්ලු කර විවේක ගන්න.',
    descriptionEn: 'Take a relaxing break before afternoon study.',
    category: 'rest',
    reminderEnabled: false,
  },
  {
    id: 'task-study-1',
    startTime: '15:30',
    endTime: '17:00',
    titleSi: 'පාඩම් කිරීම / ගෙදර වැඩ',
    titleEn: 'Study / Homework',
    descriptionSi: 'පාසල් ගෙදර වැඩ සහ දෛනික පාඩම් කටයුතු අවසන් කරන්න.',
    descriptionEn: 'Complete daily homework and study subjects thoroughly.',
    category: 'study',
    reminderEnabled: true,
  },
  {
    id: 'task-exercise',
    startTime: '17:00',
    endTime: '18:00',
    titleSi: 'ව්‍යායාම / එළිමහන් ක්‍රීඩා',
    titleEn: 'Exercise / Outdoor play',
    descriptionSi: 'ශාරීරික සුවතාවය සඳහා ව්‍යායාම හෝ එළිමහන් ක්‍රීඩාවල නිරත වන්න.',
    descriptionEn: 'Stay active with workouts or outdoor sports.',
    category: 'health',
    reminderEnabled: true,
  },
  {
    id: 'task-dinner',
    startTime: '18:00',
    endTime: '19:00',
    titleSi: 'ඇඟ සේදීම / රාත්‍රී ආහාරය',
    titleEn: 'Shower / Dinner',
    descriptionSi: 'ඇඟ සෝදා පිරිසිදු වී රාත්‍රී ආහාරය ගන්න.',
    descriptionEn: 'Take a refreshing shower and have dinner.',
    category: 'health',
    reminderEnabled: false,
  },
  {
    id: 'task-study-2',
    startTime: '19:00',
    endTime: '20:00',
    titleSi: 'පාඩම් කිරීම සහ ක්‍රීඩා කිරීමට සූදානම් වීම',
    titleEn: 'Study and prepare for gaming',
    descriptionSi: 'ඉතිරි පාඩම් වැඩ අවසන් කර රාත්‍රී Gaming සැසියට සූදානම් වන්න.',
    descriptionEn: 'Wrap up evening revision and prep your gaming setup.',
    category: 'study',
    reminderEnabled: true,
  },
  {
    id: 'task-gaming',
    startTime: '20:00',
    endTime: '24:00',
    titleSi: 'GAMING 🎮',
    titleEn: 'GAMING 🎮',
    descriptionSi: 'පැය 4ක සුපිරි Gaming කාලය! ටයිමරය ක්‍රියාත්මක කර ක්‍රීඩා කරන්න.',
    descriptionEn: '4-hour dedicated gaming session. Launch the timer and enjoy!',
    category: 'gaming',
    reminderEnabled: true,
  },
  {
    id: 'task-sleep',
    startTime: '24:00',
    titleSi: 'නින්දට යාම',
    titleEn: 'Sleep',
    descriptionSi: 'ක්‍රීඩා නවතා හෙට දවස වෙනුවෙන් හොඳ නින්දක් ලබාගන්න.',
    descriptionEn: 'Power down devices and get restful sleep for tomorrow.',
    category: 'sleep',
    reminderEnabled: true,
  },
];

export function sortTasksByTime(tasks: RoutineTask[]): RoutineTask[] {
  return [...tasks].sort((a, b) => {
    const aStart = parseTimeToMinutes(a.startTime);
    const bStart = parseTimeToMinutes(b.startTime);
    if (aStart !== bStart) return aStart - bStart;
    const aEnd = a.endTime ? parseTimeToMinutes(a.endTime) : aStart;
    const bEnd = b.endTime ? parseTimeToMinutes(b.endTime) : bStart;
    return aEnd - bEnd;
  });
}

export function cloneTasksForDay(): RoutineTask[] {
  return DEFAULT_DAILY_TASKS.map((task) => ({ ...task }));
}

export function createDefaultWeeklySchedule(): WeeklySchedule {
  const schedule = {} as WeeklySchedule;
  for (const day of DAY_ORDER) {
    schedule[day] = cloneTasksForDay();
  }
  return schedule;
}

export function ensureValidWeeklySchedule(raw?: Partial<WeeklySchedule>): WeeklySchedule {
  const base = createDefaultWeeklySchedule();
  if (!raw) return base;
  for (const day of DAY_ORDER) {
    if (Array.isArray(raw[day]) && raw[day]!.length > 0) {
      base[day] = sortTasksByTime(raw[day]!);
    }
  }
  return base;
}
