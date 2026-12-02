import { DayKey, Language, ReminderCategory, TaskCategory } from '../types/routine';

export interface Translations {
  appName: string;
  nav: {
    home: string;
    routine: string;
    calendar: string;
    focus: string;
    gaming: string;
    music: string;
    reminders: string;
    progress: string;
    achievements: string;
    settings: string;
  };
  greeting: {
    welcome: string;
    subtitle: string;
  };
  days: Record<DayKey, { full: string; short: string }>;
  categories: Record<TaskCategory, string>;
  reminderCategories: Record<ReminderCategory, string>;
  dashboard: {
    completedToday: string;
    dailyProgress: string;
    gamingTime: string;
    targetLabel: string;
    remaining: string;
    nextActivity: string;
    upNextIn: string;
    activeNow: string;
    allDoneToday: string;
    noUpcoming: string;
    pendingQuests: string;
    viewAllRoutine: string;
    quickStartGaming: string;
    pauseGaming: string;
    openGamingTimer: string;
    markComplete: string;
    completed: string;
    levelLabel: string;
    streakLabel: string;
    quickModules: string;
    motivational: {
      start: string;
      mid: string;
      high: string;
      complete: string;
      gamingTime: string;
    };
  };
  routine: {
    title: string;
    weeklySchedule: string;
    todayTag: string;
    addActivity: string;
    editActivity: string;
    filterAll: string;
    filterPending: string;
    filterCompleted: string;
    completedCount: string;
    emptyState: string;
    reminderOn: string;
    reminderOff: string;
    copyToAllDays: string;
    copySuccess: string;
    deleteConfirm: string;
    confirmDelete: string;
    cancel: string;
    form: {
      titleLabel: string;
      titlePlaceholder: string;
      descLabel: string;
      descPlaceholder: string;
      startTimeLabel: string;
      endTimeLabel: string;
      optional: string;
      categoryLabel: string;
      reminderLabel: string;
      save: string;
      create: string;
    };
  };
  calendar: {
    title: string;
    subtitle: string;
    viewDaily: string;
    viewWeekly: string;
    viewMonthly: string;
    todayBtn: string;
    selectedDateActivities: string;
    upcomingActivities: string;
    noActivities: string;
    activitiesCount: string;
    completedOnDate: string;
  };
  achievements: {
    title: string;
    subtitle: string;
    level: string;
    totalXp: string;
    nextLevel: string;
    streak: string;
    streakDays: string;
    badgesUnlocked: string;
    unlockedBadge: string;
    lockedBadge: string;
    xpReward: string;
    toastUnlocked: string;
  };
  reminders: {
    title: string;
    subtitle: string;
    addReminder: string;
    titleLabel: string;
    titlePlaceholder: string;
    timeLabel: string;
    categoryLabel: string;
    daysLabel: string;
    createBtn: string;
    activeCount: string;
    permissionHint: string;
    enableBrowserNotif: string;
    noReminders: string;
  };
  music: {
    title: string;
    subtitle: string;
    uploadFiles: string;
    playlist: string;
    nowPlaying: string;
    volume: string;
    shuffle: string;
    repeatOff: string;
    repeatAll: string;
    repeatOne: string;
    builtinLabel: string;
    uploadedLabel: string;
    removeTrack: string;
    miniOpen: string;
  };
  focus: {
    title: string;
    subtitle: string;
    modes: {
      focus25: string;
      break5: string;
      deep50: string;
      break10: string;
      custom: string;
    };
    start: string;
    pause: string;
    resume: string;
    reset: string;
    customSettings: string;
    customMinutesLabel: string;
    minutesUnit: string;
    applyCustom: string;
    editPresets: string;
    historyTitle: string;
    noHistory: string;
    completedToastTitle: string;
    completedToastBody: string;
    xpEarned: string;
  };
  gaming: {
    title: string;
    subtitle: string;
    remainingTime: string;
    totalGamingTime: string;
    targetHours: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    confirmReset: string;
    add15Min: string;
    running: string;
    paused: string;
    targetReached: string;
    sessionsTitle: string;
    noSessions: string;
    sessionLabel: string;
    durationLabel: string;
  };
  progress: {
    title: string;
    subtitle: string;
    dailyCompletion: string;
    gamingTargetProgress: string;
    tasksCompleted: string;
    tasksPending: string;
    weeklyOverview: string;
    categoryBreakdown: string;
    streakLabel: string;
    streakDays: string;
    hoursPlayed: string;
    completionRate: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageSection: string;
    languageDesc: string;
    appearanceSection: string;
    darkModeLabel: string;
    darkModeDesc: string;
    notificationsSection: string;
    enableReminders: string;
    enableRemindersDesc: string;
    soundAlerts: string;
    soundAlertsDesc: string;
    leadTimeLabel: string;
    leadTimeAtStart: string;
    leadTimeMinutes: string;
    browserPermission: string;
    permissionGranted: string;
    permissionDenied: string;
    permissionDefault: string;
    permissionUnsupported: string;
    grantPermission: string;
    testNotification: string;
    gamingSection: string;
    gamingTargetLabel: string;
    hoursUnit: string;
    scheduleDataSection: string;
    editPersonalSchedule: string;
    resetDailyProgress: string;
    resetDailyConfirm: string;
    restoreDefaultSchedule: string;
    restoreDefaultConfirm: string;
    installSection: string;
    installAppTitle: string;
    installAppDesc: string;
    installedAlready: string;
    installButton: string;
    iosInstallButton: string;
    iosModalTitle: string;
    iosStep1: string;
    iosStep2: string;
    androidInstallButton: string;
    androidModalTitle: string;
    androidStep1: string;
    androidStep2: string;
    close: string;
  };
  notifications: {
    testTitle: string;
    testBody: string;
    taskReminderTitle: string;
    customReminderTitle: string;
    gamingTargetTitle: string;
    gamingTargetBody: string;
    offlineBanner: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  si: {
    appName: 'SITHU ROUTINE',
    nav: {
      home: 'මුල් පිටුව',
      routine: 'කාලසටහන',
      calendar: 'දින දර්ශනය',
      focus: 'Focus Mode',
      gaming: 'Gaming',
      music: 'සංගීතය',
      reminders: 'මතක් කිරීම්',
      progress: 'ප්‍රගතිය',
      achievements: 'ජයග්‍රහණ',
      settings: 'සැකසුම්',
    },
    greeting: {
      welcome: 'SITHU ROUTINE වෙත සාදරයෙන් පිළිගනිමු',
      subtitle: 'ඔබේ දෛනික ඉලක්ක ජයගෙන Gaming කාලය උපරිමයෙන් භුක්ති විඳින්න.',
    },
    days: {
      monday: { full: 'සඳුදා', short: 'සඳු' },
      tuesday: { full: 'අඟහරුවාදා', short: 'අඟ' },
      wednesday: { full: 'බදාදා', short: 'බදා' },
      thursday: { full: 'බ්‍රහස්පතින්දා', short: 'බ්‍රහ' },
      friday: { full: 'සිකුරාදා', short: 'සිකු' },
      saturday: { full: 'සෙනසුරාදා', short: 'සෙන' },
      sunday: { full: 'ඉරිදා', short: 'ඉරි' },
    },
    categories: {
      morning: 'උදෑසන',
      school: 'පාසල',
      study: 'අධ්‍යාපන',
      health: 'සෞඛ්‍ය',
      rest: 'විවේකය',
      gaming: 'Gaming',
      sleep: 'නින්ද',
    },
    reminderCategories: {
      custom: 'වෙනත් මතක් කිරීම',
      study: 'අධ්‍යාපන මතක් කිරීම',
      gaming: 'Gaming මතක් කිරීම',
      exercise: 'ව්‍යායාම මතක් කිරීම',
      sleep: 'නින්ද මතක් කිරීම',
    },
    dashboard: {
      completedToday: 'අද සම්පූර්ණ කළ කාර්යයන්',
      dailyProgress: 'දෛනික ප්‍රගතිය',
      gamingTime: 'Gaming කාලය',
      targetLabel: 'ඉලක්කය',
      remaining: 'ඉතිරි කාලය',
      nextActivity: 'මීළඟ කාර්යය',
      upNextIn: 'තව',
      activeNow: 'දැන් ක්‍රියාත්මකයි',
      allDoneToday: 'අද සියලුම කාර්යයන් අවසන්! සුපිරි!',
      noUpcoming: 'අද ඉදිරි කාර්යයන් නොමැත',
      pendingQuests: 'අද ඉතිරි කාර්යයන්',
      viewAllRoutine: 'සම්පූර්ණ කාලසටහන',
      quickStartGaming: 'ආරම්භ කරන්න',
      pauseGaming: 'විරාමය',
      openGamingTimer: 'ටයිමරය',
      markComplete: 'අවසන් කරන්න',
      completed: 'සම්පූර්ණයි',
      levelLabel: 'මට්ටම',
      streakLabel: 'දින පෙළ',
      quickModules: 'ප්‍රධාන අංග',
      motivational: {
        start: 'දවස ආරම්භයි! පළමු කාර්යයෙන් ජයග්‍රහණය පටන් ගන්න.',
        mid: 'හොඳ ප්‍රගතියක්! දිගටම ඔබේ ඉලක්ක වෙත යන්න.',
        high: 'සුපිරි මට්ටමක! අද දවසේ ඉලක්කය ඉතා ආසන්නයි.',
        complete: '100% සම්පූර්ණයි! අද දවසේ සියලුම කාර්යයන් ජයගත්තා.',
        gamingTime: 'Gaming කාලය ඇරඹුණා! පැය 4 ඉලක්කය සමඟ විනෝද වන්න.',
      },
    },
    routine: {
      title: 'දෛනික කාලසටහන',
      weeklySchedule: 'සතිපතා කාලසටහන',
      todayTag: 'අද',
      addActivity: 'නව කාර්යයක්',
      editActivity: 'කාර්යය සංස්කරණය',
      filterAll: 'සියල්ල',
      filterPending: 'ඉතිරි',
      filterCompleted: 'අවසන්',
      completedCount: 'සම්පූර්ණයි',
      emptyState: 'මෙම කොටසේ කාර්යයන් නොමැත.',
      reminderOn: 'මතක් කිරීම සක්‍රීයයි',
      reminderOff: 'මතක් කිරීම අක්‍රීයයි',
      copyToAllDays: 'සතියේ සියලු දිනවලට යොදන්න',
      copySuccess: 'සතියේ සියලු දිනවලට සාර්ථකව යොදන ලදී',
      deleteConfirm: 'මකන්නද?',
      confirmDelete: 'මකන්න',
      cancel: 'අවලංගු කරන්න',
      form: {
        titleLabel: 'කාර්යයේ නම',
        titlePlaceholder: 'උදා: ගණිතය පාඩම් කිරීම',
        descLabel: 'විස්තරය',
        descPlaceholder: 'කෙටි විස්තරයක් එක් කරන්න...',
        startTimeLabel: 'ආරම්භක වේලාව',
        endTimeLabel: 'අවසන් වේලාව',
        optional: 'අත්‍යවශ්‍ය නොවේ',
        categoryLabel: 'වර්ගය',
        reminderLabel: 'මෙම කාර්යය සඳහා මතක් කිරීමක් ලබා දෙන්න',
        save: 'සුරකින්න',
        create: 'එක් කරන්න',
      },
    },
    calendar: {
      title: 'දින දර්ශනය',
      subtitle: 'දෛනික, සතිපතා සහ මාසික කාලසටහන් සහ ඉදිරි කාර්යයන් බලන්න.',
      viewDaily: 'දෛනික',
      viewWeekly: 'සතිපතා',
      viewMonthly: 'මාසික',
      todayBtn: 'අද',
      selectedDateActivities: 'තෝරාගත් දිනයේ කාලසටහන',
      upcomingActivities: 'ඉදිරි කාර්යයන්',
      noActivities: 'මෙම දිනය සඳහා කාර්යයන් නොමැත.',
      activitiesCount: 'කාර්යයන්',
      completedOnDate: 'සම්පූර්ණයි',
    },
    achievements: {
      title: 'ජයග්‍රහණ සහ XP',
      subtitle: 'කාර්යයන් සම්පූර්ණ කර XP, මට්ටම් සහ ලාංඡන දිනාගන්න.',
      level: 'මට්ටම',
      totalXp: 'මුළු XP',
      nextLevel: 'මීළඟ මට්ටමට',
      streak: 'අඛණ්ඩ දින',
      streakDays: 'දින',
      badgesUnlocked: 'දිනාගත් ලාංඡන',
      unlockedBadge: 'අගුළු හරින ලදී',
      lockedBadge: 'අගුළු දමා ඇත',
      xpReward: 'XP',
      toastUnlocked: 'නව ජයග්‍රහණයක් විවෘත විය!',
    },
    reminders: {
      title: 'මතක් කිරීම්',
      subtitle: 'පාඩම්, Gaming, ව්‍යායාම, නින්ද සහ පුද්ගලික මතක් කිරීම් සකසන්න.',
      addReminder: 'නව මතක් කිරීමක්',
      titleLabel: 'මතක් කිරීමේ නම',
      titlePlaceholder: 'උදා: විද්‍යාව පාඩම් ආරම්භය',
      timeLabel: 'වේලාව',
      categoryLabel: 'වර්ගය',
      daysLabel: 'දින තෝරන්න',
      createBtn: 'මතක් කිරීම එක් කරන්න',
      activeCount: 'සක්‍රීය මතක් කිරීම්',
      permissionHint: 'උපාංග දැනුම්දීම් ලබා ගැනීමට Notification අවසරය සක්‍රීය කරන්න.',
      enableBrowserNotif: 'දැනුම්දීම් අවසර දෙන්න',
      noReminders: 'මතක් කිරීම් තවම එක් කර නොමැත.',
    },
    music: {
      title: 'Gaming සංගීත වාදකය',
      subtitle: 'ක්‍රීඩා කරන අතරතුර හෝ පාඩම් කරන විට පසුබිම් සංගීතයට සවන් දෙන්න.',
      uploadFiles: 'Audio ගොනු එක් කරන්න',
      playlist: 'ගීත ලැයිස්තුව',
      nowPlaying: 'දැන් වාදනය වේ',
      volume: 'ශබ්දය',
      shuffle: 'Shuffle',
      repeatOff: 'Repeat: Off',
      repeatAll: 'Repeat: All',
      repeatOne: 'Repeat: One',
      builtinLabel: 'Built-in Beat',
      uploadedLabel: 'පුද්ගලික ගොනුව',
      removeTrack: 'ඉවත් කරන්න',
      miniOpen: 'සංගීත වාදකය විවෘත කරන්න',
    },
    focus: {
      title: 'Focus Mode',
      subtitle: 'පාඩම් සහ වැඩ සඳහා 25m / 50m අවධාන ටයිමරය සහ විවේක චක්‍ර.',
      modes: {
        focus25: '25m අවධානය',
        break5: '5m කෙටි විවේකය',
        deep50: '50m ගැඹුරු අවධානය',
        break10: '10m දිගු විවේකය',
        custom: 'අභිරුචි කාලය',
      },
      start: 'ආරම්භ කරන්න',
      pause: 'විරාමය',
      resume: 'නැවත අරඹන්න',
      reset: 'නැවත සකසන්න',
      customSettings: 'අභිරුචි ටයිමර් සැකසුම්',
      customMinutesLabel: 'විනාඩි ගණන (1 - 180)',
      minutesUnit: 'විනාඩි',
      applyCustom: 'යොදන්න',
      editPresets: 'සැසි කාලයන් වෙනස් කරන්න',
      historyTitle: 'Focus සැසි ඉතිහාසය',
      noHistory: 'අද Focus සැසි තවම සම්පූර්ණ කර නොමැත.',
      completedToastTitle: 'Focus සැසිය සම්පූර්ණයි!',
      completedToastBody: 'සුපිරි අවධානයක්! ඔබට +50 XP හිමිවිය.',
      xpEarned: '+50 XP',
    },
    gaming: {
      title: 'Gaming ටයිමරය',
      subtitle: 'දෛනික Gaming ඉලක්කය පැය 4 කි. කාලය නිවැරදිව කළමනාකරණය කරන්න.',
      remainingTime: 'ඉතිරි Gaming කාලය',
      totalGamingTime: 'මුළු Gaming කාලය',
      targetHours: 'ඉලක්කය',
      start: 'ආරම්භ කරන්න',
      pause: 'විරාමය',
      resume: 'නැවත අරඹන්න',
      reset: 'නැවත සකසන්න',
      confirmReset: 'තහවුරු කරන්න',
      add15Min: '+15m එක් කරන්න',
      running: 'ක්‍රියාත්මක වෙමින් පවතී',
      paused: 'විරාම ගන්වා ඇත',
      targetReached: 'පැය 4 Gaming ඉලක්කය සම්පූර්ණයි! විවේක ගැනීමට කාලයයි.',
      sessionsTitle: 'අද Gaming සැසි',
      noSessions: 'අද Gaming සැසි තවම ආරම්භ කර නොමැත.',
      sessionLabel: 'සැසිය',
      durationLabel: 'කාලසීමාව',
    },
    progress: {
      title: 'ප්‍රගති වාර්තාව',
      subtitle: 'ඔබේ දෛනික කාර්යයන් සහ Gaming ඉලක්ක ප්‍රගතිය.',
      dailyCompletion: 'දෛනික කාර්යයන් සම්පූර්ණ කිරීම',
      gamingTargetProgress: 'Gaming ඉලක්ක ප්‍රගතිය',
      tasksCompleted: 'සම්පූර්ණ කළ',
      tasksPending: 'ඉතිරි කාර්යයන්',
      weeklyOverview: 'පසුගිය දින 7 ප්‍රගතිය',
      categoryBreakdown: 'වර්ග අනුව ප්‍රගතිය',
      streakLabel: 'අඛණ්ඩ දින',
      streakDays: 'දින',
      hoursPlayed: 'ක්‍රීඩා කළ පැය',
      completionRate: 'සම්පූර්ණ ප්‍රතිශතය',
    },
    settings: {
      title: 'සැකසුම්',
      subtitle: 'භාෂාව, දැනුම්දීම් සහ කාලසටහන් සැකසුම් වෙනස් කරන්න.',
      languageSection: 'භාෂාව / Language',
      languageDesc: 'යෙදුමේ භාෂාව තෝරන්න (වේලාවන් ඉංග්‍රීසි ආකෘතියෙන් පෙන්වයි).',
      appearanceSection: 'පෙනුම',
      darkModeLabel: 'Dark Mode (Gaming තේමාව)',
      darkModeDesc: 'ඇස් වලට පහසු කළු සහ නියොන් රතු තේමාව.',
      notificationsSection: 'මතක් කිරීම් සහ දැනුම්දීම්',
      enableReminders: 'කාලසටහන් මතක් කිරීම්',
      enableRemindersDesc: 'නියමිත වේලාවට කාර්යයන් සඳහා දැනුම්දීම් ලබා දෙන්න.',
      soundAlerts: 'ශබ්ද දැනුම්දීම්',
      soundAlertsDesc: 'මතක් කිරීමක් ලැබෙන විට කෙටි ශබ්දයක් වාදනය කරන්න.',
      leadTimeLabel: 'මතක් කිරීමේ වේලාව',
      leadTimeAtStart: 'නියමිත වේලාවටම',
      leadTimeMinutes: 'මිනිත්තු කලින්',
      browserPermission: 'උපාංග දැනුම්දීම් අවසරය',
      permissionGranted: 'අවසර ලබා දී ඇත',
      permissionDenied: 'අවහිර කර ඇත',
      permissionDefault: 'අවසර ඉල්ලා නැත',
      permissionUnsupported: 'මෙම බ්‍රව්සරය සහාය නොදක්වයි',
      grantPermission: 'අවසර දෙන්න',
      testNotification: 'පරීක්ෂණ දැනුම්දීමක් යවන්න',
      gamingSection: 'Gaming ඉලක්කය',
      gamingTargetLabel: 'දෛනික Gaming ඉලක්කය',
      hoursUnit: 'පැය',
      scheduleDataSection: 'කාලසටහන සහ දත්ත කළමනාකරණය',
      editPersonalSchedule: 'පුද්ගලික කාලසටහන සංස්කරණය කරන්න',
      resetDailyProgress: 'අද දවසේ ප්‍රගතිය යළි පිහිටුවන්න',
      resetDailyConfirm: 'අද සියලු ලකුණු මකන්නද?',
      restoreDefaultSchedule: 'මුල් කාලසටහන නැවත පිහිටුවන්න',
      restoreDefaultConfirm: 'මුල් කාර්යයන් 12 නැවත ගන්නද?',
      installSection: 'ජංගම දුරකථනයට ස්ථාපනය (PWA)',
      installAppTitle: 'SITHU ROUTINE ස්ථාපනය කරන්න',
      installAppDesc: 'අන්තර්ජාලය නොමැතිව වුවද භාවිතා කිරීමට Home Screen එකට එක් කරන්න.',
      installedAlready: 'යෙදුම දැනටමත් ස්ථාපනය කර ඇත.',
      installButton: 'App එක Install කරන්න',
      iosInstallButton: 'iPhone / iPad හි ස්ථාපනය කරන අයුරු',
      iosModalTitle: 'iPhone / iPad හි Home Screen වෙත එක් කරන්න',
      iosStep1: '1. Safari තීරයේ පහළ ඇති Share (බෙදාගැනීමේ) බොත්තම ඔබන්න.',
      iosStep2: '2. පහළට ගොස් "Add to Home Screen" තෝරන්න.',
      androidInstallButton: 'Android හි ස්ථාපනය කරන අයුරු',
      androidModalTitle: 'Android Chrome හි Install කරන්න',
      androidStep1: '1. Chrome බ්‍රව්සරයේ ඉහළ දකුණු කෙළවරේ ඇති මෙනු (⋮) බොත්තම ඔබන්න.',
      androidStep2: '2. "Add to Home screen" හෝ "Install app" තෝරන්න.',
      close: 'වසන්න',
    },
    notifications: {
      testTitle: 'SITHU ROUTINE මතක් කිරීම',
      testBody: 'දැනුම්දීම් නිවැරදිව ක්‍රියාත්මක වේ! ඔබේ කාලසටහන සූදානම්.',
      taskReminderTitle: 'මීළඟ කාර්යය සඳහා වේලාවයි',
      customReminderTitle: 'SITHU මතක් කිරීම',
      gamingTargetTitle: 'Gaming ඉලක්කය සම්පූර්ණයි!',
      gamingTargetBody: 'ඔබේ පැය 4 Gaming කාලය අවසන් වී ඇත.',
      offlineBanner: 'Offline ප්‍රකාරය — සුරැකි දත්ත භාවිතා වේ.',
    },
  },
  en: {
    appName: 'SITHU ROUTINE',
    nav: {
      home: 'Home',
      routine: 'Routine',
      calendar: 'Calendar',
      focus: 'Focus',
      gaming: 'Gaming',
      music: 'Music',
      reminders: 'Reminders',
      progress: 'Progress',
      achievements: 'Badges',
      settings: 'Settings',
    },
    greeting: {
      welcome: 'Welcome to SITHU ROUTINE',
      subtitle: 'Master your daily quests and manage your gaming hours with precision.',
    },
    days: {
      monday: { full: 'Monday', short: 'Mon' },
      tuesday: { full: 'Tuesday', short: 'Tue' },
      wednesday: { full: 'Wednesday', short: 'Wed' },
      thursday: { full: 'Thursday', short: 'Thu' },
      friday: { full: 'Friday', short: 'Fri' },
      saturday: { full: 'Saturday', short: 'Sat' },
      sunday: { full: 'Sunday', short: 'Sun' },
    },
    categories: {
      morning: 'Morning',
      school: 'School',
      study: 'Study',
      health: 'Health',
      rest: 'Rest',
      gaming: 'Gaming',
      sleep: 'Sleep',
    },
    reminderCategories: {
      custom: 'Custom Reminder',
      study: 'Study Reminder',
      gaming: 'Gaming Reminder',
      exercise: 'Exercise Reminder',
      sleep: 'Sleep Reminder',
    },
    dashboard: {
      completedToday: "Today's Completed Tasks",
      dailyProgress: 'Daily Progress',
      gamingTime: 'Gaming Time Tracker',
      targetLabel: 'Target',
      remaining: 'Remaining',
      nextActivity: 'Next Upcoming Activity',
      upNextIn: 'Starts in',
      activeNow: 'Active Right Now',
      allDoneToday: 'All quests cleared for today! GG!',
      noUpcoming: 'No upcoming tasks left today',
      pendingQuests: 'Remaining Today',
      viewAllRoutine: 'Full Schedule',
      quickStartGaming: 'Start Timer',
      pauseGaming: 'Pause',
      openGamingTimer: 'Open Timer',
      markComplete: 'Complete',
      completed: 'Done',
      levelLabel: 'Level',
      streakLabel: 'Streak',
      quickModules: 'Command Modules',
      motivational: {
        start: 'New day unlocked! Clear your first morning quest to build momentum.',
        mid: 'Solid streak! Keep locking in your study and fitness blocks.',
        high: 'Final stretch! Almost ready to claim your evening gaming reward.',
        complete: '100% Daily Clear! Every single routine task completed.',
        gamingTime: 'Gaming Arena Live! Stick to your 4-hour target and enjoy.',
      },
    },
    routine: {
      title: 'Daily Routine',
      weeklySchedule: 'Weekly Schedule',
      todayTag: 'Today',
      addActivity: 'Add Activity',
      editActivity: 'Edit Activity',
      filterAll: 'All',
      filterPending: 'Pending',
      filterCompleted: 'Completed',
      completedCount: 'Completed',
      emptyState: 'No activities match this filter.',
      reminderOn: 'Reminder active',
      reminderOff: 'Reminder off',
      copyToAllDays: 'Apply to all 7 days',
      copySuccess: 'Schedule copied to all days of the week',
      deleteConfirm: 'Delete?',
      confirmDelete: 'Delete',
      cancel: 'Cancel',
      form: {
        titleLabel: 'Activity Name',
        titlePlaceholder: 'e.g. Math Revision',
        descLabel: 'Description',
        descPlaceholder: 'Add a short note or goal...',
        startTimeLabel: 'Start Time',
        endTimeLabel: 'End Time',
        optional: 'Optional',
        categoryLabel: 'Category',
        reminderLabel: 'Enable reminder notification for this activity',
        save: 'Save Changes',
        create: 'Add Activity',
      },
    },
    calendar: {
      title: 'Calendar',
      subtitle: 'Inspect your schedule across Daily, Weekly, and Monthly views.',
      viewDaily: 'Daily',
      viewWeekly: 'Weekly',
      viewMonthly: 'Monthly',
      todayBtn: 'Today',
      selectedDateActivities: 'Scheduled Activities',
      upcomingActivities: 'Upcoming Activities',
      noActivities: 'No activities scheduled for this date.',
      activitiesCount: 'activities',
      completedOnDate: 'completed',
    },
    achievements: {
      title: 'Achievements & XP',
      subtitle: 'Earn XP, climb levels, and unlock badges as you clear daily quests.',
      level: 'Level',
      totalXp: 'Total XP',
      nextLevel: 'To Next Level',
      streak: 'Daily Streak',
      streakDays: 'Days',
      badgesUnlocked: 'Badges Unlocked',
      unlockedBadge: 'Unlocked',
      lockedBadge: 'Locked',
      xpReward: 'XP',
      toastUnlocked: 'Achievement Unlocked!',
    },
    reminders: {
      title: 'Reminders',
      subtitle: 'Manage Study, Gaming, Exercise, Sleep, and custom timed reminders.',
      addReminder: 'Add Reminder',
      titleLabel: 'Reminder Title',
      titlePlaceholder: 'e.g. Start Science Practice',
      timeLabel: 'Time',
      categoryLabel: 'Category',
      daysLabel: 'Repeat Days',
      createBtn: 'Save Reminder',
      activeCount: 'Active Reminders',
      permissionHint: 'Grant browser notification permission to receive alerts.',
      enableBrowserNotif: 'Grant Permission',
      noReminders: 'No reminders added yet.',
    },
    music: {
      title: 'Gaming Music Player',
      subtitle: 'Play built-in synth beats or upload your own audio files.',
      uploadFiles: 'Upload Audio Files',
      playlist: 'Playlist',
      nowPlaying: 'Now Playing',
      volume: 'Volume',
      shuffle: 'Shuffle',
      repeatOff: 'Repeat: Off',
      repeatAll: 'Repeat: All',
      repeatOne: 'Repeat: One',
      builtinLabel: 'Built-in Track',
      uploadedLabel: 'Personal Audio',
      removeTrack: 'Remove',
      miniOpen: 'Open Music Player',
    },
    focus: {
      title: 'Focus Mode',
      subtitle: 'Deep study & break intervals with custom timers and session logs.',
      modes: {
        focus25: '25m Focus',
        break5: '5m Short Break',
        deep50: '50m Deep Focus',
        break10: '10m Long Break',
        custom: 'Custom Timer',
      },
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      customSettings: 'Custom Timer Settings',
      customMinutesLabel: 'Minutes (1 - 180)',
      minutesUnit: 'min',
      applyCustom: 'Apply',
      editPresets: 'Customize Interval Durations',
      historyTitle: 'Focus Session History',
      noHistory: 'No focus sessions completed yet.',
      completedToastTitle: 'Focus Session Complete!',
      completedToastBody: 'Great concentration! You earned +50 XP.',
      xpEarned: '+50 XP',
    },
    gaming: {
      title: 'Gaming Timer',
      subtitle: 'Daily gaming target is 4 hours. Track your live session and remaining budget.',
      remainingTime: 'Remaining Gaming Time',
      totalGamingTime: 'Total Gaming Time',
      targetHours: 'Target',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      confirmReset: 'Confirm Reset',
      add15Min: '+15m Log',
      running: 'Timer Running',
      paused: 'Paused',
      targetReached: '4-hour gaming target reached! Time to wrap up and rest.',
      sessionsTitle: "Today's Gaming Sessions",
      noSessions: 'No gaming sessions logged today yet.',
      sessionLabel: 'Session',
      durationLabel: 'Duration',
    },
    progress: {
      title: 'Progress Tracker',
      subtitle: 'Live completion metrics, category breakdown, and weekly consistency.',
      dailyCompletion: 'Daily Completion',
      gamingTargetProgress: 'Gaming Target Usage',
      tasksCompleted: 'Completed',
      tasksPending: 'Pending',
      weeklyOverview: 'Last 7 Days Performance',
      categoryBreakdown: 'Completion by Category',
      streakLabel: 'Current Streak',
      streakDays: 'Days',
      hoursPlayed: 'Gaming Logged',
      completionRate: 'Completion Rate',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Customize language, notifications, gaming limits, and schedule data.',
      languageSection: 'Language',
      languageDesc: 'Choose app language (times always stay in clear English format).',
      appearanceSection: 'Appearance',
      darkModeLabel: 'Dark Mode (Gaming Theme)',
      darkModeDesc: 'Obsidian black background with neon red gaming accents.',
      notificationsSection: 'Reminders & Notifications',
      enableReminders: 'Activity Reminders',
      enableRemindersDesc: 'Trigger notifications when scheduled activities begin.',
      soundAlerts: 'Sound Alerts',
      soundAlertsDesc: 'Play a clean chime when reminders or timer targets fire.',
      leadTimeLabel: 'Reminder Timing',
      leadTimeAtStart: 'At start time',
      leadTimeMinutes: 'min before',
      browserPermission: 'Device Notification Permission',
      permissionGranted: 'Granted',
      permissionDenied: 'Blocked',
      permissionDefault: 'Not requested',
      permissionUnsupported: 'Not supported in this browser',
      grantPermission: 'Enable Notifications',
      testNotification: 'Send Test Notification',
      gamingSection: 'Gaming Target',
      gamingTargetLabel: 'Daily Gaming Target',
      hoursUnit: 'Hours',
      scheduleDataSection: 'Schedule & Storage',
      editPersonalSchedule: 'Edit Personal Schedule',
      resetDailyProgress: 'Reset Daily Progress',
      resetDailyConfirm: 'Reset today’s tasks & timer?',
      restoreDefaultSchedule: 'Restore Default Schedule',
      restoreDefaultConfirm: 'Restore original 12 tasks?',
      installSection: 'Install Mobile App (PWA)',
      installAppTitle: 'Install SITHU ROUTINE',
      installAppDesc: 'Add to your Android, iOS, or desktop home screen for offline access.',
      installedAlready: 'App is running in standalone installed mode.',
      installButton: 'Install App',
      iosInstallButton: 'Install on iPhone / iPad',
      iosModalTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari toolbar.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      androidInstallButton: 'How to Install on Android',
      androidModalTitle: 'Install on Android Chrome',
      androidStep1: '1. Tap the menu icon (⋮) in the top-right corner of Chrome.',
      androidStep2: '2. Tap "Install app" or "Add to Home screen".',
      close: 'Close',
    },
    notifications: {
      testTitle: 'SITHU ROUTINE Reminder',
      testBody: 'Notifications are active and ready for your daily schedule!',
      taskReminderTitle: 'Activity Reminder',
      customReminderTitle: 'SITHU Reminder',
      gamingTargetTitle: 'Gaming Target Reached!',
      gamingTargetBody: 'You have reached your 4-hour gaming target for today.',
      offlineBanner: 'Offline Mode — Saved data is active.',
    },
  },
};
