import React from 'react';
import {
  Award,
  BookOpen,
  Brain,
  Crown,
  Dumbbell,
  Flame,
  Lock,
  Sunrise,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { AchievementState, Language } from '../types/routine';
import {
  BADGE_DEFINITIONS,
  BadgeDefinition,
  getLevelInfo,
} from '../utils/achievements';

interface AchievementsViewProps {
  lang: Language;
  t: Translations;
  achievements: AchievementState;
  streak: number;
}

function renderBadgeIcon(icon: BadgeDefinition['icon'], unlocked: boolean) {
  const cls = `h-6 w-6 ${unlocked ? 'text-white' : 'text-zinc-500 dark:text-zinc-500'}`;
  switch (icon) {
    case 'trophy':
      return <Trophy className={cls} />;
    case 'sunrise':
      return <Sunrise className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
    case 'dumbbell':
      return <Dumbbell className={cls} />;
    case 'brain':
      return <Brain className={cls} />;
    case 'wrench':
      return <Wrench className={cls} />;
  }
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  lang,
  t,
  achievements,
  streak,
}) => {
  const levelInfo = getLevelInfo(achievements.xp);
  const unlockedCount = achievements.unlockedIds.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          {t.achievements.title}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {t.achievements.subtitle}
        </p>
      </div>

      {/* Player Level & XP Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#FF1744]/12 blur-3xl"
        />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#FF1744] text-white shadow-neon">
              <span className="text-[10px] font-semibold uppercase tracking-wider opacity-90">
                LV
              </span>
              <span className="font-display text-2xl font-bold leading-none tabular-nums">
                {levelInfo.level}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-[#FF1744]">
                {lang === 'si' ? levelInfo.rankSi : levelInfo.rankEn}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mt-0.5 tabular-nums">
                {achievements.xp} {t.achievements.xpReward}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono-tabular">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} {t.achievements.nextLevel}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 shrink-0">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] px-4 py-3">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.achievements.streak}
              </p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-[#FF1744]" />
                <span>
                  {streak} {t.achievements.streakDays}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] px-4 py-3">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.achievements.badgesUnlocked}
              </p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-[#FF1744]" />
                <span>
                  {unlockedCount} / {BADGE_DEFINITIONS.length}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="relative mt-5">
          <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-[#FF1744] shadow-neon-sm transition-all duration-500"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Achievement Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {BADGE_DEFINITIONS.map((badge) => {
          const unlocked = achievements.unlockedIds.includes(badge.id);
          const title = lang === 'si' ? badge.titleSi : badge.titleEn;
          const desc = lang === 'si' ? badge.descSi : badge.descEn;

          return (
            <article
              key={badge.id}
              className={`rounded-2xl border p-5 transition ${
                unlocked
                  ? 'border-[#FF1744]/50 bg-white dark:bg-[#141418]'
                  : 'border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-[#101013] opacity-80'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                    unlocked
                      ? 'bg-[#FF1744] shadow-neon-sm'
                      : 'bg-zinc-200 dark:bg-zinc-800'
                  }`}
                >
                  {renderBadgeIcon(badge.icon, unlocked)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        unlocked ? 'text-[#FF1744]' : 'text-zinc-500 dark:text-zinc-500'
                      }`}
                    >
                      {unlocked ? t.achievements.unlockedBadge : t.achievements.lockedBadge}
                    </span>
                    <span className="font-mono-tabular font-semibold text-zinc-600 dark:text-zinc-400">
                      +{badge.xpReward} {t.achievements.xpReward}
                    </span>
                  </div>

                  <h3 className="mt-1 font-display text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <span className="truncate">{title}</span>
                    {!unlocked && <Lock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
