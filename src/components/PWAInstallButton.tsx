import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Translations } from '../data/translations';

interface PWAInstallButtonProps {
  t: Translations;
  variant?: 'header' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  t,
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState<'ios' | 'android' | null>(null);

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t.settings.installedAlready}</span>
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-2 rounded-xl bg-[#FF1744] px-3.5 py-2 text-xs font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] active:scale-[0.98] transition whitespace-nowrap shrink-0 min-h-[40px]'
            : 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF1744] px-5 py-2.5 text-sm font-semibold text-white shadow-neon hover:bg-[#ff2e56] active:scale-[0.98] transition whitespace-nowrap min-h-[44px]'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{t.settings.installButton}</span>
      </button>
    );
  }

  if (isIOS || variant === 'settings') {
    const guideType = isIOS ? 'ios' : 'android';
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(guideType)}
          className={
            variant === 'header'
              ? 'inline-flex items-center gap-1.5 rounded-xl border border-[#FF1744]/50 bg-[#FF1744]/10 px-3 py-2 text-xs font-semibold text-[#FF1744] hover:bg-[#FF1744]/20 transition whitespace-nowrap shrink-0 min-h-[40px]'
              : 'inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF1744]/50 bg-[#FF1744]/10 px-5 py-2.5 text-sm font-semibold text-[#FF1744] hover:bg-[#FF1744]/20 transition whitespace-nowrap min-h-[44px]'
          }
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>
            {isIOS ? t.settings.iosInstallButton : t.settings.androidInstallButton}
          </span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-6 shadow-2xl">
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                  {showGuide === 'ios'
                    ? t.settings.iosModalTitle
                    : t.settings.androidModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(null)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  aria-label={t.settings.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <p>
                  {showGuide === 'ios' ? t.settings.iosStep1 : t.settings.androidStep1}
                </p>
                <p>
                  {showGuide === 'ios' ? t.settings.iosStep2 : t.settings.androidStep2}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(null)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[#FF1744] py-2.5 text-sm font-semibold text-white shadow-neon-sm hover:bg-[#ff2e56] transition"
              >
                {t.settings.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
