import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Download,
  RotateCcw,
  Star,
  Target,
  AlertTriangle,
} from 'lucide-react';
import { SessionResult } from '../types/typing';
import { downloadResultCardPng } from '../utils/certificateCanvas';
import { WpmChart } from './WpmChart';

interface ResultsScreenProps {
  result: SessionResult;
  onRepeat: () => void;
  onNextLesson?: () => void;
  nextLessonTitle?: string;
  onPracticeMissedWords?: (words: string[]) => void;
  onBackToList?: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  result,
  onRepeat,
  onNextLesson,
  nextLessonTitle,
  onPracticeMissedWords,
  onBackToList,
}) => {
  const [tabArmed, setTabArmed] = useState(false);
  const tabTimerRef = useRef<number | null>(null);

  // Support Tab + Enter on Results Screen too
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        setTabArmed(true);
        if (tabTimerRef.current) window.clearTimeout(tabTimerRef.current);
        tabTimerRef.current = window.setTimeout(() => setTabArmed(false), 1800);
        return;
      }
      if (e.key === 'Enter' && tabArmed) {
        e.preventDefault();
        setTabArmed(false);
        onRepeat();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onRepeat, tabArmed]);

  return (
    <div className="w-full space-y-5 animate-[fadeIn_180ms_ease-out]">
      {/* Header Banner */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-xl shadow-slate-900/5 dark:shadow-black/25">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-amber-500 dark:text-amber-400">
              <Award className="w-4 h-4" />
              <span>Run Complete</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500 dark:text-slate-400">{result.modeDetail}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              Performance Summary
            </h2>
          </div>

          {/* Lesson Stars Display */}
          {typeof result.starsEarned === 'number' && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-6 h-6 ${
                      n <= (result.starsEarned ?? 0)
                        ? 'fill-amber-400 text-amber-400 drop-shadow-sm'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-300 ml-1">
                {result.starsEarned === 3
                  ? 'Mastered!'
                  : result.starsEarned > 0
                    ? 'Lesson Passed'
                    : 'Keep Practicing'}
              </span>
            </div>
          )}
        </div>

        {/* Big Bold KPIs + Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
          {/* Left Primary Big Numbers */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1 lg:col-span-2 rounded-xl bg-amber-500/10 border border-amber-500/25 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Net WPM
              </div>
              <div className="font-mono text-5xl sm:text-6xl font-extrabold text-amber-500 dark:text-amber-400 leading-none mt-1.5">
                {Math.round(result.netWpm)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {result.netWpm.toFixed(1)} exact • {result.elapsedSeconds}s
              </div>
            </div>

            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Accuracy
              </div>
              <div className="font-mono text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {Math.round(result.accuracy)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {result.correctKeystrokes}/{result.totalKeystrokes} keys
              </div>
            </div>

            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Raw WPM
              </div>
              <div className="font-mono text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100 mt-1">
                {Math.round(result.grossWpm)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Consistency {result.consistency}%
              </div>
            </div>
          </div>

          {/* Right WPM Over Time Chart */}
          <div className="lg:col-span-8">
            <WpmChart timeline={result.timeline} height={220} />
          </div>
        </div>

        {/* Secondary Metrics & Problem Keys Strip */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <span className="uppercase tracking-wider block text-[10px]">Consistency</span>
              <span className="font-mono text-base font-semibold text-slate-800 dark:text-slate-200">
                {result.consistency}%
              </span>
            </div>
            <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <span className="uppercase tracking-wider block text-[10px]">Uncorrected Errors</span>
              <span
                className={`font-mono text-base font-semibold ${
                  result.uncorrectedErrors > 0
                    ? 'text-rose-500 dark:text-rose-400'
                    : 'text-emerald-500 dark:text-emerald-400'
                }`}
              >
                {result.uncorrectedErrors}
              </span>
            </div>
            <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <span className="uppercase tracking-wider block text-[10px]">Characters Typed</span>
              <span className="font-mono text-base font-semibold text-slate-800 dark:text-slate-200">
                {result.totalCharsTyped}
              </span>
            </div>
          </div>

          {/* Problem Keys from this run */}
          <div className="flex flex-wrap items-center md:justify-end gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              Problem Keys:
            </span>
            {result.problemKeys.length > 0 ? (
              result.problemKeys.map((pk) => (
                <span
                  key={pk.key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-mono text-rose-600 dark:text-rose-300"
                >
                  <span className="font-bold">{pk.key === 'space' ? 'Space' : pk.key}</span>
                  <span className="opacity-70 text-[10px]">{pk.misses}×</span>
                </span>
              ))
            ) : (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Clean run — zero missed keys!
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all"
              >
                <span>Next: {nextLessonTitle ?? 'Next Lesson'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onRepeat}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                tabArmed
                  ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300 scale-105'
                  : onNextLesson
                    ? 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{tabArmed ? 'Press Enter Now' : 'Repeat Test'}</span>
              <span className="hidden sm:inline text-[10px] opacity-70 font-mono ml-0.5">
                (Tab+Enter)
              </span>
            </button>

            {onPracticeMissedWords && result.missedWords.length > 0 && (
              <button
                type="button"
                onClick={() => onPracticeMissedWords(result.missedWords)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 border border-rose-500/35 font-semibold text-sm transition-colors"
              >
                <Target className="w-4 h-4" />
                <span>Practice Missed Words ({result.missedWords.length})</span>
              </button>
            )}

            {onBackToList && (
              <button
                type="button"
                onClick={onBackToList}
                className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                All Lessons
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => downloadResultCardPng(result)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4 text-amber-500" />
            <span>Download Result Card (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
