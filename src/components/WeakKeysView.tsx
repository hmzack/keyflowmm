import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Sparkles, Target } from 'lucide-react';
import { generateWeakKeyText } from '../data/wordLists';
import { KeyStat, SessionResult, TypingSettings } from '../types/typing';
import { getMasteryTier } from '../utils/metrics';
import { KeyDeltaEntry, TypingArea } from './TypingArea';
import { ResultsScreen } from './ResultsScreen';
import { VisualKeyboard } from './VisualKeyboard';

interface WeakKeysViewProps {
  settings: TypingSettings;
  onUpdateSettings: (patch: Partial<TypingSettings>) => void;
  keyStats: Record<string, KeyStat>;
  onRecordResult: (result: SessionResult, keyDelta: Record<string, KeyDeltaEntry>) => void;
}

const EN_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const MY_CORE_KEYS = [
  'က', 'ခ', 'င', 'စ', 'ဆ', 'တ', 'ထ', 'န',
  'ပ', 'ဖ', 'ဘ', 'မ', 'ယ', 'လ', 'သ', 'ဟ', 'အ',
  'ာ', 'ိ', 'ီ', 'ု', 'ူ', 'ေ', '်', '့', 'း',
];

export const WeakKeysView: React.FC<WeakKeysViewProps> = ({
  settings,
  onUpdateSettings,
  keyStats,
  onRecordResult,
}) => {
  const keyPool = settings.language === 'my' ? MY_CORE_KEYS : EN_LETTERS;

  // Score every key by weakness: higher score = needs more practice
  const rankedWeakKeys = useMemo(() => {
    return keyPool
      .map((ch) => {
        const stat = keyStats[ch];
        if (!stat || stat.hits + stat.misses < 2) {
          return { key: ch, weakness: 0.45, errorRate: 0, avgLatency: 0, total: 0, tier: 'untested' as const };
        }
        const total = stat.hits + stat.misses;
        const errorRate = stat.misses / total;
        const avgLatency = stat.latencyCount > 0 ? stat.totalLatencyMs / stat.latencyCount : 240;
        const tier = getMasteryTier(stat.hits, stat.misses, avgLatency);
        const weakness = errorRate * 2.5 + Math.min(1.5, avgLatency / 450);
        return { key: ch, weakness, errorRate, avgLatency, total, tier };
      })
      .sort((a, b) => b.weakness - a.weakness);
  }, [keyPool, keyStats]);

  const autoTargets = useMemo(() => {
    const practicedWeak = rankedWeakKeys.filter((k) => k.total >= 2).slice(0, 5);
    if (practicedWeak.length >= 3) {
      return practicedWeak.map((k) => k.key);
    }
    return rankedWeakKeys.slice(0, 5).map((k) => k.key);
  }, [rankedWeakKeys]);

  const [selectedTargets, setSelectedTargets] = useState<string[]>(() => autoTargets);
  const [isAutoMode, setIsAutoMode] = useState(true);
  const [drillText, setDrillText] = useState<string>(() =>
    generateWeakKeyText(autoTargets, settings.language, 28)
  );
  const [runKey, setRunKey] = useState(0);
  const [lastResult, setLastResult] = useState<SessionResult | null>(null);
  const [nextChar, setNextChar] = useState<string | null>(null);
  const [lastPress, setLastPress] = useState<{ code: string; isCorrect: boolean; seq: number } | null>(
    null
  );

  // Sync targets when language switches or auto mode updates
  useEffect(() => {
    if (isAutoMode) {
      setSelectedTargets(autoTargets);
      setDrillText(generateWeakKeyText(autoTargets, settings.language, 28));
      setLastResult(null);
      setRunKey((k) => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.language]);

  const regenerateDrill = useCallback(
    (targets?: string[]) => {
      const active = targets ?? selectedTargets;
      setDrillText(generateWeakKeyText(active, settings.language, 28));
      setLastResult(null);
      setRunKey((k) => k + 1);
    },
    [selectedTargets, settings.language]
  );

  const toggleKeyTarget = (key: string) => {
    setIsAutoMode(false);
    setSelectedTargets((prev) => {
      const exists = prev.includes(key);
      const next = exists ? prev.filter((k) => k !== key) : [...prev, key].slice(-8);
      const safeNext = next.length > 0 ? next : [key];
      setDrillText(generateWeakKeyText(safeNext, settings.language, 28));
      setLastResult(null);
      setRunKey((k) => k + 1);
      return safeNext;
    });
  };

  const handleAutoTarget = () => {
    setIsAutoMode(true);
    setSelectedTargets(autoTargets);
    regenerateDrill(autoTargets);
  };

  const handleComplete = useCallback(
    (result: SessionResult, keyDelta: Record<string, KeyDeltaEntry>) => {
      setLastResult(result);
      onRecordResult(result, keyDelta);
    },
    [onRecordResult]
  );

  const keyMetricMap = useMemo(
    () => Object.fromEntries(rankedWeakKeys.map((item) => [item.key, item])),
    [rankedWeakKeys]
  );

  return (
    <div className="space-y-6">
      {/* Adaptive Keybr-Style Confidence Strip */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Adaptive Weak-Key Trainer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any key below to customize your target set, or let KeyFlowMM auto-target your slowest &amp; most mistyped keys.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAutoTarget}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                isAutoMode
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto-Target Weakest</span>
            </button>

            <button
              type="button"
              onClick={() => regenerateDrill()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:text-amber-500 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Words</span>
            </button>
          </div>
        </div>

        {/* Interactive Letter Mastery Tiles */}
        <div className="flex flex-wrap gap-1.5">
          {keyPool.map((ch) => {
            const info = keyMetricMap[ch];
            const isTargeted = selectedTargets.includes(ch);
            const tier = info?.tier ?? 'untested';

            const barColor =
              tier === 'mastered'
                ? 'bg-emerald-500'
                : tier === 'needs-practice'
                  ? 'bg-amber-400'
                  : tier === 'weak'
                    ? 'bg-rose-500'
                    : 'bg-slate-300 dark:bg-slate-700';

            return (
              <button
                key={ch}
                type="button"
                onClick={() => toggleKeyTarget(ch)}
                title={
                  info && info.total > 0
                    ? `Key "${ch.toUpperCase()}": ${Math.round((1 - info.errorRate) * 100)}% acc • ${Math.round(info.avgLatency)}ms avg`
                    : `Key "${ch.toUpperCase()}": Not enough data yet`
                }
                className={`relative w-9 h-10 sm:w-10 sm:h-11 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  isTargeted
                    ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-200 shadow-sm ring-1 ring-amber-500/40 -translate-y-0.5'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                <span
                  className={
                    settings.language === 'my'
                      ? 'font-myanmar text-sm font-medium'
                      : 'font-mono text-xs sm:text-sm font-bold uppercase'
                  }
                >
                  {ch}
                </span>
                <span className={`mt-1 w-5 h-1 rounded-full ${barColor}`} />
              </button>
            );
          })}
        </div>

        {/* Currently Targeted Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">Targeting keys:</span>
            <div className="flex items-center gap-1">
              {selectedTargets.map((k) => (
                <span
                  key={k}
                  className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 font-mono font-bold text-amber-600 dark:text-amber-300 uppercase"
                >
                  {k}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Fast &amp; Accurate
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Improving
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Weak
            </span>
          </div>
        </div>
      </div>

      {/* Results OR Live Adaptive Drill + Keyboard */}
      {lastResult ? (
        <ResultsScreen
          result={lastResult}
          onRepeat={() => {
            if (isAutoMode) {
              setSelectedTargets(autoTargets);
              regenerateDrill(autoTargets);
            } else {
              regenerateDrill();
            }
          }}
          onPracticeMissedWords={(missed) => {
            setDrillText([...missed, ...missed, ...missed].join(' '));
            setLastResult(null);
            setRunKey((k) => k + 1);
          }}
        />
      ) : (
        <div className="space-y-6">
          <TypingArea
            key={runKey}
            text={drillText}
            mode="weak-keys"
            modeDetail={`Weak Keys (${selectedTargets.slice(0, 5).join(', ').toUpperCase()})`}
            language={settings.language}
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            onComplete={handleComplete}
            onRestart={() => regenerateDrill()}
            onNextCharChange={setNextChar}
            onKeyPressFeedback={setLastPress}
          />

          {settings.showKeyboard && (
            <VisualKeyboard
              language={settings.language}
              nextChar={nextChar}
              showFingerHints={settings.showFingerHints}
              lastPress={lastPress}
              mode="guide"
            />
          )}
        </div>
      )}
    </div>
  );
};
