import { DayKey } from '../types/routine';

export const DAY_ORDER: DayKey[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayKey(date: Date = new Date()): DayKey {
  const jsDay = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const map: DayKey[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  return map[jsDay];
}

export function parseTimeToMinutes(time24: string): number {
  if (!time24) return 0;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatTime12h(time24: string): string {
  if (!time24) return '';
  if (time24 === '24:00') return '12:00 AM';
  const [hStr, mStr] = time24.split(':');
  let h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  if (h === 24) h = 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatTaskTimeRange(startTime: string, endTime?: string): string {
  const start = formatTime12h(startTime);
  if (!endTime) return start;
  return `${start} - ${formatTime12h(endTime)}`;
}

export function formatLiveClock12h(date: Date): string {
  let h = date.getHours();
  const m = date.getMinutes();
  const s = date.getSeconds();
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${period}`;
}

export function formatEnglishDate(date: Date, lang: 'si' | 'en'): string {
  if (lang === 'en') {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  const sinhalaDays = ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'];
  const dayName = sinhalaDays[date.getDay()];
  const enDatePart = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  return `${dayName} · ${enDatePart}`;
}

export function formatDurationHMS(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatHoursMinutesShort(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function getMinutesUntilTask(now: Date, startTime: string): number {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const taskMinutes = parseTimeToMinutes(startTime);
  return taskMinutes - nowMinutes;
}

export function isTaskCurrentlyActive(now: Date, startTime: string, endTime?: string): boolean {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMin = parseTimeToMinutes(startTime);
  if (!endTime) {
    return nowMinutes >= startMin && nowMinutes < startMin + 15;
  }
  const endMin = parseTimeToMinutes(endTime);
  return nowMinutes >= startMin && nowMinutes < endMin;
}

export function getLastNDaysKeys(count: number, fromDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(fromDate);
    d.setDate(d.getDate() - i);
    keys.push(getLocalDateKey(d));
  }
  return keys;
}

export function timeInputToStored(val: string, isEndOrSleep: boolean = false): string {
  if (val === '00:00' && isEndOrSleep) {
    return '24:00';
  }
  return val;
}

export function storedToTimeInput(val?: string): string {
  if (!val) return '';
  if (val === '24:00') return '00:00';
  return val;
}
