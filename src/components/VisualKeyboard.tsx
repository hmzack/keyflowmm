import React from 'react';
import { FINGER_INFO, KEYBOARD_ROWS, KeyDef, findKeyForChar } from '../data/keyboardLayout';
import { KeyStat, LanguageLayout } from '../types/typing';
import { getMasteryTier } from '../utils/metrics';

interface KeyPressFlash {
  code: string;
  isCorrect: boolean;
  seq: number;
}

interface VisualKeyboardProps {
  language: LanguageLayout;
  nextChar?: string | null;
  showFingerHints?: boolean;
  lastPress?: KeyPressFlash | null;
  mode?: 'guide' | 'heatmap';
  keyStats?: Record<string, KeyStat>;
  onHoverKeyStat?: (info: { key: string; stat: KeyStat | null; label: string } | null) => void;
}

export const VisualKeyboard: React.FC<VisualKeyboardProps> = ({
  language,
  nextChar = null,
  showFingerHints = true,
  lastPress = null,
  mode = 'guide',
  keyStats = {},
  onHoverKeyStat,
}) => {
  const isBackspaceTarget = nextChar === 'Backspace';
  const lookup = nextChar && !isBackspaceTarget ? findKeyForChar(nextChar, language) : null;

  const targetCode = isBackspaceTarget ? 'Backspace' : lookup?.keyDef.code ?? null;
  const shiftCode = lookup?.recommendedShiftCode ?? null;
  const targetFinger = isBackspaceTarget
    ? FINGER_INFO['right-pinky']
    : lookup
      ? FINGER_INFO[lookup.keyDef.finger]
      : null;

  const getKeyLegend = (keyDef: KeyDef) => {
    if (keyDef.isSpecial) {
      return { primary: keyDef.label ?? '', secondary: '', qwertyHint: '' };
    }
    if (language === 'en') {
      const showShiftLegend = keyDef.enShift !== keyDef.en.toUpperCase();
      return {
        primary: keyDef.en.length === 1 && /[a-z]/.test(keyDef.en) ? keyDef.en.toUpperCase() : keyDef.en,
        secondary: showShiftLegend ? keyDef.enShift : '',
        qwertyHint: '',
      };
    }
    return {
      primary: keyDef.my,
      secondary: keyDef.myShift,
      qwertyHint: keyDef.en.toUpperCase(),
    };
  };

  const getHeatmapStyle = (keyDef: KeyDef): string => {
    if (keyDef.isSpecial) {
      return 'bg-slate-200/70 dark:bg-slate-800/60 text-slate-400 border-slate-300/70 dark:border-slate-700/60';
    }
    const charKey = (language === 'en' ? keyDef.en : keyDef.my).toLowerCase();
    const stat = keyStats[charKey];
    if (!stat) {
      return 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700/80';
    }
    const avgLatency = stat.latencyCount > 0 ? stat.totalLatencyMs / stat.latencyCount : 0;
    const tier = getMasteryTier(stat.hits, stat.misses, avgLatency);

    if (tier === 'mastered') {
      return 'bg-emerald-500/20 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-500/10';
    }
    if (tier === 'needs-practice') {
      return 'bg-amber-500/20 dark:bg-amber-500/25 text-amber-700 dark:text-amber-300 border-amber-500/50 shadow-sm shadow-amber-500/10';
    }
    if (tier === 'weak') {
      return 'bg-rose-500/20 dark:bg-rose-500/25 text-rose-700 dark:text-rose-300 border-rose-500/50 shadow-sm shadow-rose-500/10';
    }
    return 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700/80';
  };

  const getGuideStyle = (keyDef: KeyDef): string => {
    const isTarget = keyDef.code === targetCode;
    const isShiftTarget = keyDef.code === shiftCode;
    const isJustPressed = lastPress && lastPress.code === keyDef.code;

    if (isTarget) {
      if (isBackspaceTarget) {
        return 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/35 ring-2 ring-rose-400/50 scale-[1.03] z-10';
      }
      return 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/35 ring-2 ring-amber-400/50 scale-[1.03] z-10 font-bold';
    }

    if (isShiftTarget) {
      return 'bg-sky-500/25 dark:bg-sky-500/30 text-sky-700 dark:text-sky-200 border-sky-400 shadow-md shadow-sky-500/20 ring-1 ring-sky-400/40';
    }

    if (isJustPressed) {
      return lastPress.isCorrect
        ? 'key-pressed bg-emerald-500/25 border-emerald-400 text-emerald-700 dark:text-emerald-200'
        : 'key-pressed bg-rose-500/25 border-rose-400 text-rose-700 dark:text-rose-200';
    }

    const fingerTint = showFingerHints && !keyDef.isSpecial ? FINGER_INFO[keyDef.finger].colorClass : '';

    return `bg-white dark:bg-slate-800/85 text-slate-700 dark:text-slate-200 border-slate-300/90 dark:border-slate-700/90 ${fingerTint}`;
  };

  return (
    <div className="w-full select-none">
      {/* Finger Guide Pill Header (Guide Mode Only) */}
      {mode === 'guide' && showFingerHints && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <div className="flex items-center gap-2 min-h-[26px]">
            {targetFinger ? (
              <>
                <span className="text-slate-500 dark:text-slate-400 font-medium">Next key:</span>
                <span className="inline-flex items-center justify-center min-w-[26px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/35 font-mono font-semibold">
                  {nextChar === ' ' ? 'Space' : nextChar}
                </span>
                <span className="text-slate-400">→</span>
                {shiftCode && (
                  <>
                    <span className="px-2 py-0.5 rounded-full border text-[11px] font-medium bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30">
                      {shiftCode === 'ShiftLeft' ? 'Left Pinky (Shift)' : 'Right Pinky (Shift)'}
                    </span>
                    <span className="text-slate-400">+</span>
                  </>
                )}
                <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${targetFinger.badgeBg}`}>
                  {targetFinger.label}
                </span>
              </>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">
                Place index fingers on <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">F</span> &amp;{' '}
                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">J</span> to begin
              </span>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> Pinky
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Ring
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Middle
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> L-Index
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-400" /> R-Index
            </span>
          </div>
        </div>
      )}

      {/* Keyboard Frame */}
      <div className="rounded-2xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 p-2 sm:p-3 shadow-inner">
        <div className="flex flex-col gap-1.5">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center justify-center gap-1 sm:gap-1.5">
              {row.map((keyDef) => {
                const { primary, secondary, qwertyHint } = getKeyLegend(keyDef);
                const flexWeight = keyDef.width ?? 1;
                const styleClass = mode === 'heatmap' ? getHeatmapStyle(keyDef) : getGuideStyle(keyDef);

                const charKey = (language === 'en' ? keyDef.en : keyDef.my).toLowerCase();
                const stat = !keyDef.isSpecial ? keyStats[charKey] ?? null : null;

                return (
                  <div
                    key={keyDef.code}
                    style={{ flex: `${flexWeight} 1 0%` }}
                    onMouseEnter={() => {
                      if (mode === 'heatmap' && onHoverKeyStat && !keyDef.isSpecial) {
                        onHoverKeyStat({
                          key: charKey,
                          stat,
                          label: language === 'en' ? keyDef.en.toUpperCase() : `${keyDef.my} (${keyDef.en.toUpperCase()})`,
                        });
                      }
                    }}
                    onMouseLeave={() => {
                      if (mode === 'heatmap' && onHoverKeyStat) {
                        onHoverKeyStat(null);
                      }
                    }}
                    className={`relative h-10 sm:h-12 rounded-lg border border-b-2 flex flex-col items-center justify-center transition-all duration-75 ${styleClass} ${
                      mode === 'heatmap' && !keyDef.isSpecial ? 'cursor-pointer hover:brightness-110' : ''
                    }`}
                  >
                    {/* Shifted top-left legend */}
                    {secondary && (
                      <span className="absolute top-0.5 left-1.5 text-[9px] sm:text-[10px] opacity-60 leading-none font-mono">
                        {secondary}
                      </span>
                    )}

                    {/* Physical QWERTY hint in Myanmar mode */}
                    {qwertyHint && (
                      <span className="absolute bottom-0.5 right-1 text-[8px] sm:text-[9px] opacity-45 leading-none font-mono">
                        {qwertyHint}
                      </span>
                    )}

                    {/* Main Legend */}
                    <span
                      className={`${
                        keyDef.isSpecial
                          ? 'text-[10px] sm:text-xs font-medium tracking-wide opacity-80'
                          : language === 'my'
                            ? 'text-sm sm:text-base font-myanmar font-medium'
                            : 'text-xs sm:text-sm font-mono font-semibold'
                      }`}
                    >
                      {primary}
                    </span>

                    {/* Tactile bump bar on F and J */}
                    {keyDef.hasBump && (
                      <span className="absolute bottom-1 w-3 h-[2px] rounded-full bg-current opacity-50" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
