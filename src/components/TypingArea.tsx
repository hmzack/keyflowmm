import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, RotateCcw, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { resolveTypedChar } from '../data/keyboardLayout';
import {
  LanguageLayout,
  ProblemKeySummary,
  SessionResult,
  TimelinePoint,
  TypingSettings,
} from '../types/typing';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateGrossWpm,
  calculateNetWpm,
} from '../utils/metrics';
import { playErrorThud, playKeyClick, playSuccessChime } from '../utils/sound';

export interface KeyDeltaEntry {
  hits: number;
  misses: number;
  totalLatencyMs: number;
  latencyCount: number;
}

interface TypingAreaProps {
  text: string;
  author?: string;
  mode: 'speed' | 'lesson' | 'weak-keys';
  modeDetail: string;
  language: LanguageLayout;
  timeLimitSeconds?: number | null; // set for Time mode
  settings: TypingSettings;
  onUpdateSettings: (patch: Partial<TypingSettings>) => void;
  onComplete: (
    result: SessionResult,
    keyDelta: Record<string, KeyDeltaEntry>
  ) => void;
  onRestart: () => void;
  onNextCharChange?: (char: string | null) => void;
  onKeyPressFeedback?: (feedback: { code: string; isCorrect: boolean; seq: number }) => void;
  lessonId?: string;
  disabled?: boolean;
}

export const TypingArea: React.FC<TypingAreaProps> = ({
  text,
  author,
  mode,
  modeDetail,
  language,
  timeLimitSeconds = null,
  settings,
  onUpdateSettings,
  onComplete,
  onRestart,
  onNextCharChange,
  onKeyPressFeedback,
  lessonId,
  disabled = false,
}) => {
  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);
  const wordCharArrays = useMemo(() => words.map((w) => Array.from(w)), [words]);

  const [typedWords, setTypedWords] = useState<string[][]>(() => words.map(() => []));
  const [wordIdx, setWordIdx] = useState(0);
  const [stopErrorChar, setStopErrorChar] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [tabArmed, setTabArmed] = useState(false);

  // Live HUD state
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveNetWpm, setLiveNetWpm] = useState(0);
  const [liveAccuracy, setLiveAccuracy] = useState(100);

  // Caret & viewport scrolling refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [caretPos, setCaretPos] = useState({ x: 0, y: 4, h: 28 });
  const [scrollOffsetY, setScrollOffsetY] = useState(0);

  // High-precision zero-lag mutable engine refs
  const startTimeRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const typedWordsRef = useRef<string[][]>(words.map(() => []));
  const wordIdxRef = useRef<number>(0);
  const stopErrorRef = useRef<string | null>(null);
  const isFinishedRef = useRef<boolean>(false);

  const totalKeystrokesRef = useRef(0);
  const correctKeystrokesRef = useRef(0);
  const keyDeltaRef = useRef<Record<string, KeyDeltaEntry>>({});
  const missedWordsRef = useRef<Set<string>>(new Set());
  const timelineRef = useRef<TimelinePoint[]>([]);
  const errorsInCurrentSecondRef = useRef(0);
  const keyFeedbackSeqRef = useRef(0);
  const tabTimerRef = useRef<number | null>(null);

  // Keep latest props in refs for zero-stale closures inside keydown handler
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const languageRef = useRef(language);
  languageRef.current = language;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onRestartRef = useRef(onRestart);
  onRestartRef.current = onRestart;

  // Reset entire engine whenever `text` changes
  useEffect(() => {
    const empty = words.map(() => []);
    typedWordsRef.current = empty;
    wordIdxRef.current = 0;
    stopErrorRef.current = null;
    isFinishedRef.current = false;
    startTimeRef.current = null;
    lastKeyTimeRef.current = null;
    totalKeystrokesRef.current = 0;
    correctKeystrokesRef.current = 0;
    keyDeltaRef.current = {};
    missedWordsRef.current = new Set();
    timelineRef.current = [];
    errorsInCurrentSecondRef.current = 0;

    setTypedWords(empty);
    setWordIdx(0);
    setStopErrorChar(null);
    setIsActive(false);
    setIsFinished(false);
    setElapsedSec(0);
    setLiveNetWpm(0);
    setLiveAccuracy(100);
    setScrollOffsetY(0);
    setTabArmed(false);
  }, [words, text]);

  // Helper to compute total typed characters & uncorrected errors right now
  const computeCurrentCharStats = useCallback(() => {
    const tWords = typedWordsRef.current;
    const currentW = wordIdxRef.current;
    let totalTyped = 0;
    let uncorrected = 0;

    for (let wi = 0; wi <= currentW && wi < wordCharArrays.length; wi++) {
      const target = wordCharArrays[wi];
      const typed = tWords[wi] ?? [];
      totalTyped += typed.length;

      // Count spaces between completed words
      if (wi < currentW) {
        totalTyped += 1;
      }

      const maxLen = wi < currentW ? Math.max(target.length, typed.length) : typed.length;
      for (let ci = 0; ci < maxLen; ci++) {
        if (typed[ci] !== target[ci]) {
          uncorrected += 1;
        }
      }
    }

    return { totalTyped, uncorrected };
  }, [wordCharArrays]);

  // Finalize session cleanly
  const finishSession = useCallback(() => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    setIsFinished(true);
    setIsActive(false);

    const now = performance.now();
    const start = startTimeRef.current ?? now;
    const rawElapsedMs = Math.max(250, now - start);
    const effectiveMs =
      timeLimitSeconds && rawElapsedMs >= timeLimitSeconds * 1000
        ? timeLimitSeconds * 1000
        : rawElapsedMs;

    const { totalTyped, uncorrected } = computeCurrentCharStats();
    const grossWpm = calculateGrossWpm(totalTyped, effectiveMs);
    const netWpm = calculateNetWpm(totalTyped, uncorrected, effectiveMs);
    const accuracy = calculateAccuracy(
      correctKeystrokesRef.current,
      totalKeystrokesRef.current
    );

    // Ensure final point is recorded in timeline
    const finalSec = Math.max(1, Math.round(effectiveMs / 1000));
    const timeline = [...timelineRef.current];
    if (timeline.length === 0 || timeline[timeline.length - 1].second < finalSec) {
      timeline.push({
        second: finalSec,
        netWpm: Math.round(netWpm * 10) / 10,
        rawWpm: Math.round(grossWpm * 10) / 10,
        errors: errorsInCurrentSecondRef.current,
      });
    }

    const consistency = calculateConsistency(timeline);

    // Build problem keys list sorted by misses descending
    const problemKeys: ProblemKeySummary[] = Object.entries(keyDeltaRef.current)
      .filter(([, entry]) => entry.misses > 0)
      .map(([key, entry]) => ({ key, misses: entry.misses, hits: entry.hits }))
      .sort((a, b) => b.misses - a.misses)
      .slice(0, 6);

    if (settingsRef.current.soundEnabled) {
      playSuccessChime();
    }

    const result: SessionResult = {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      mode,
      modeDetail,
      language: languageRef.current,
      netWpm: Math.round(netWpm * 10) / 10,
      grossWpm: Math.round(grossWpm * 10) / 10,
      accuracy: Math.round(accuracy * 10) / 10,
      consistency,
      elapsedSeconds: Math.round((effectiveMs / 1000) * 10) / 10,
      totalCharsTyped: totalTyped,
      correctKeystrokes: correctKeystrokesRef.current,
      totalKeystrokes: totalKeystrokesRef.current,
      uncorrectedErrors: uncorrected,
      timeline,
      problemKeys,
      missedWords: Array.from(missedWordsRef.current),
      lessonId,
    };

    onCompleteRef.current(result, { ...keyDeltaRef.current });
  }, [computeCurrentCharStats, lessonId, mode, modeDetail, timeLimitSeconds]);

  // Compute next required character for VisualKeyboard
  const nextExpectedChar = useMemo(() => {
    if (isFinished) return null;
    if (stopErrorChar !== null) return 'Backspace';
    const currentTarget = wordCharArrays[wordIdx];
    const currentTyped = typedWords[wordIdx] ?? [];
    if (!currentTarget) return null;
    if (currentTyped.length < currentTarget.length) {
      return currentTarget[currentTyped.length];
    }
    if (wordIdx < wordCharArrays.length - 1) {
      return ' ';
    }
    return null;
  }, [isFinished, stopErrorChar, wordCharArrays, wordIdx, typedWords]);

  useEffect(() => {
    onNextCharChange?.(nextExpectedChar);
  }, [nextExpectedChar, onNextCharChange]);

  // 1-second precision timer loop using performance.now()
  useEffect(() => {
    if (!isActive || isFinished) return;

    let lastRecordedSecond = timelineRef.current.length;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current || isFinishedRef.current) return;
      const elapsedMs = performance.now() - startTimeRef.current;
      const currentWholeSec = Math.floor(elapsedMs / 1000);
      setElapsedSec(currentWholeSec);

      const { totalTyped, uncorrected } = computeCurrentCharStats();
      const net = calculateNetWpm(totalTyped, uncorrected, elapsedMs);
      const raw = calculateGrossWpm(totalTyped, elapsedMs);
      const acc = calculateAccuracy(
        correctKeystrokesRef.current,
        totalKeystrokesRef.current
      );

      setLiveNetWpm(Math.round(net));
      setLiveAccuracy(Math.round(acc));

      if (currentWholeSec > lastRecordedSecond && currentWholeSec >= 1) {
        lastRecordedSecond = currentWholeSec;
        timelineRef.current.push({
          second: currentWholeSec,
          netWpm: Math.round(net * 10) / 10,
          rawWpm: Math.round(raw * 10) / 10,
          errors: errorsInCurrentSecondRef.current,
        });
        errorsInCurrentSecondRef.current = 0;
      }

      if (timeLimitSeconds && elapsedMs >= timeLimitSeconds * 1000) {
        finishSession();
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [isActive, isFinished, timeLimitSeconds, computeCurrentCharStats, finishSession]);

  // Record per-key hit/miss & latency
  const recordKeyMetric = useCallback((expectedKey: string, isCorrect: boolean, now: number) => {
    const key = expectedKey === ' ' ? 'space' : expectedKey;
    if (!keyDeltaRef.current[key]) {
      keyDeltaRef.current[key] = { hits: 0, misses: 0, totalLatencyMs: 0, latencyCount: 0 };
    }
    if (isCorrect) {
      keyDeltaRef.current[key].hits += 1;
      if (lastKeyTimeRef.current !== null) {
        const delta = now - lastKeyTimeRef.current;
        if (delta > 15 && delta < 2500) {
          keyDeltaRef.current[key].totalLatencyMs += delta;
          keyDeltaRef.current[key].latencyCount += 1;
        }
      }
    } else {
      keyDeltaRef.current[key].misses += 1;
      errorsInCurrentSecondRef.current += 1;
    }
    lastKeyTimeRef.current = now;
  }, []);

  // Direct zero-lag window keydown listener
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore while an overlay modal dialog is open
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      // Ignore if typing inside an input/textarea/select (e.g. Custom Text modal)
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.tagName === 'SELECT' ||
          targetEl.isContentEditable)
      ) {
        return;
      }

      // Tab + Enter instant restart shortcut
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
        onRestartRef.current();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onRestartRef.current();
        return;
      }

      if (isFinishedRef.current) return;

      // Ignore pure modifier keys
      if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta' ||
        e.key === 'CapsLock'
      ) {
        return;
      }

      setTabArmed(false);
      setIsFocused(true);

      const now = performance.now();

      // Handle Backspace
      if (e.key === 'Backspace') {
        e.preventDefault();

        // In Stop on Error mode, clear the error lock first
        if (stopErrorRef.current !== null) {
          stopErrorRef.current = null;
          setStopErrorChar(null);
          if (settingsRef.current.soundEnabled) playKeyClick(false);
          onKeyPressFeedback?.({
            code: e.code,
            isCorrect: true,
            seq: ++keyFeedbackSeqRef.current,
          });
          return;
        }

        const wIdx = wordIdxRef.current;
        const nextTyped = typedWordsRef.current.map((arr) => [...arr]);

        if (e.ctrlKey || e.altKey) {
          // Delete entire current word
          if (nextTyped[wIdx].length > 0) {
            nextTyped[wIdx] = [];
          } else if (wIdx > 0) {
            wordIdxRef.current = wIdx - 1;
            setWordIdx(wIdx - 1);
            nextTyped[wIdx - 1] = [];
          }
        } else if (nextTyped[wIdx].length > 0) {
          nextTyped[wIdx].pop();
        } else if (wIdx > 0) {
          // Allow stepping back to previous word only if previous word wasn't 100% exact
          const prevTarget = wordCharArrays[wIdx - 1];
          const prevTyped = nextTyped[wIdx - 1];
          const prevWasExact =
            prevTyped.length === prevTarget.length &&
            prevTarget.every((ch, i) => prevTyped[i] === ch);
          if (!prevWasExact) {
            wordIdxRef.current = wIdx - 1;
            setWordIdx(wIdx - 1);
          }
        }

        typedWordsRef.current = nextTyped;
        setTypedWords(nextTyped);
        if (settingsRef.current.soundEnabled) playKeyClick(false);
        return;
      }

      const typedChar = resolveTypedChar(e, languageRef.current);
      if (typedChar === null) return;

      // Prevent browser scrolling on spacebar
      if (typedChar === ' ' || e.key === ' ') {
        e.preventDefault();
      }

      // Start clock on very first real character
      if (startTimeRef.current === null) {
        startTimeRef.current = now;
        lastKeyTimeRef.current = now;
        setIsActive(true);
      }

      const wIdx = wordIdxRef.current;
      const targetWord = wordCharArrays[wIdx];
      if (!targetWord) return;

      const currentTyped = typedWordsRef.current[wIdx] ?? [];

      // ================= STOP ON ERROR MODE =================
      if (settingsRef.current.stopOnError) {
        // Blocked until user presses Backspace
        if (stopErrorRef.current !== null) {
          if (settingsRef.current.soundEnabled) playErrorThud();
          onKeyPressFeedback?.({
            code: e.code,
            isCorrect: false,
            seq: ++keyFeedbackSeqRef.current,
          });
          return;
        }

        const atWordEnd = currentTyped.length >= targetWord.length;
        const expected = atWordEnd ? ' ' : targetWord[currentTyped.length];
        totalKeystrokesRef.current += 1;

        if (typedChar === expected) {
          correctKeystrokesRef.current += 1;
          recordKeyMetric(expected, true, now);
          if (settingsRef.current.soundEnabled) playKeyClick(expected === ' ');
          onKeyPressFeedback?.({
            code: e.code,
            isCorrect: true,
            seq: ++keyFeedbackSeqRef.current,
          });

          if (atWordEnd) {
            if (wIdx + 1 >= wordCharArrays.length) {
              finishSession();
            } else {
              wordIdxRef.current = wIdx + 1;
              setWordIdx(wIdx + 1);
            }
          } else {
            const nextTyped = typedWordsRef.current.map((arr, idx) =>
              idx === wIdx ? [...arr, typedChar] : arr
            );
            typedWordsRef.current = nextTyped;
            setTypedWords(nextTyped);

            // Auto-complete on final character of final word!
            if (
              wIdx === wordCharArrays.length - 1 &&
              nextTyped[wIdx].length === targetWord.length
            ) {
              finishSession();
            }
          }
        } else {
          // Mistake in Stop on Error mode -> lock until Backspace
          stopErrorRef.current = typedChar;
          setStopErrorChar(typedChar);
          recordKeyMetric(expected, false, now);
          missedWordsRef.current.add(words[wIdx]);
          if (settingsRef.current.soundEnabled) playErrorThud();
          onKeyPressFeedback?.({
            code: e.code,
            isCorrect: false,
            seq: ++keyFeedbackSeqRef.current,
          });
        }
        return;
      }

      // ================= STANDARD FLOW MODE =================
      if (typedChar === ' ') {
        // Ignore leading space if nothing typed on this word yet
        if (currentTyped.length === 0) return;

        totalKeystrokesRef.current += 1;
        const wordExact =
          currentTyped.length === targetWord.length &&
          targetWord.every((ch, i) => currentTyped[i] === ch);

        if (!wordExact) {
          missedWordsRef.current.add(words[wIdx]);
        }

        correctKeystrokesRef.current += 1;
        recordKeyMetric(' ', true, now);
        if (settingsRef.current.soundEnabled) playKeyClick(true);
        onKeyPressFeedback?.({
          code: e.code,
          isCorrect: true,
          seq: ++keyFeedbackSeqRef.current,
        });

        if (wIdx + 1 >= wordCharArrays.length) {
          finishSession();
        } else {
          wordIdxRef.current = wIdx + 1;
          setWordIdx(wIdx + 1);
        }
        return;
      }

      // Regular character inside word (or extra character past end of word)
      if (currentTyped.length >= targetWord.length + 8) {
        // Cap extra chars so layout stays tidy
        if (settingsRef.current.soundEnabled) playErrorThud();
        return;
      }

      const expected = targetWord[currentTyped.length]; // undefined if extra
      const isCorrect = expected !== undefined && typedChar === expected;

      totalKeystrokesRef.current += 1;
      if (isCorrect) {
        correctKeystrokesRef.current += 1;
        recordKeyMetric(expected, true, now);
        if (settingsRef.current.soundEnabled) playKeyClick(false);
      } else {
        if (expected !== undefined) {
          recordKeyMetric(expected, false, now);
        } else {
          errorsInCurrentSecondRef.current += 1;
        }
        missedWordsRef.current.add(words[wIdx]);
        if (settingsRef.current.soundEnabled) playErrorThud();
      }

      onKeyPressFeedback?.({
        code: e.code,
        isCorrect,
        seq: ++keyFeedbackSeqRef.current,
      });

      const nextTyped = typedWordsRef.current.map((arr, idx) =>
        idx === wIdx ? [...arr, typedChar] : arr
      );
      typedWordsRef.current = nextTyped;
      setTypedWords(nextTyped);

      // Update live accuracy immediately
      setLiveAccuracy(
        Math.round(
          calculateAccuracy(correctKeystrokesRef.current, totalKeystrokesRef.current)
        )
      );

      // If final word is completely & accurately typed, finish right away!
      if (
        wIdx === wordCharArrays.length - 1 &&
        nextTyped[wIdx].length === targetWord.length &&
        targetWord.every((ch, i) => nextTyped[wIdx][i] === ch)
      ) {
        finishSession();
      }
    };

    const handleBlur = () => setIsFocused(false);
    const handleFocus = () => setIsFocused(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [disabled, finishSession, onKeyPressFeedback, recordKeyMetric, tabArmed, wordCharArrays, words]);

  // Smooth caret position & multi-line scroll recalculation
  const updateCaretPosition = useCallback(() => {
    const inner = innerRef.current;
    if (!inner) return;

    const wordEl = inner.querySelector(`[data-word-idx="${wordIdx}"]`) as HTMLElement | null;
    if (!wordEl) return;

    const currentTypedLen = typedWords[wordIdx]?.length ?? 0;
    const targetLen = wordCharArrays[wordIdx]?.length ?? 0;

    let x = wordEl.offsetLeft;
    let y = wordEl.offsetTop;
    let h = wordEl.offsetHeight || 32;

    if (currentTypedLen < targetLen) {
      const charEl = wordEl.querySelector(
        `[data-char-idx="${currentTypedLen}"]`
      ) as HTMLElement | null;
      if (charEl) {
        x = wordEl.offsetLeft + charEl.offsetLeft;
        y = wordEl.offsetTop + charEl.offsetTop;
        h = charEl.offsetHeight || h;
      }
    } else if (currentTypedLen > targetLen) {
      const lastExtraIdx = currentTypedLen - targetLen - 1;
      const extraEl = wordEl.querySelector(
        `[data-extra-idx="${lastExtraIdx}"]`
      ) as HTMLElement | null;
      if (extraEl) {
        x = wordEl.offsetLeft + extraEl.offsetLeft + extraEl.offsetWidth;
        y = wordEl.offsetTop + extraEl.offsetTop;
        h = extraEl.offsetHeight || h;
      }
    } else {
      // Caret at end of word (waiting for space)
      const lastCharEl = wordEl.querySelector(
        `[data-char-idx="${targetLen - 1}"]`
      ) as HTMLElement | null;
      if (lastCharEl) {
        x = wordEl.offsetLeft + lastCharEl.offsetLeft + lastCharEl.offsetWidth;
        y = wordEl.offsetTop + lastCharEl.offsetTop;
        h = lastCharEl.offsetHeight || h;
      }
    }

    setCaretPos({ x, y, h });

    // Smoothly scroll viewport so active line stays in the top/middle line
    const lineHeight = h + 14;
    if (y > lineHeight) {
      setScrollOffsetY(Math.max(0, y - lineHeight));
    } else {
      setScrollOffsetY(0);
    }
  }, [typedWords, wordCharArrays, wordIdx]);

  useLayoutEffect(() => {
    updateCaretPosition();
  }, [updateCaretPosition, stopErrorChar, language]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => updateCaretPosition());
    ro.observe(container);
    return () => ro.disconnect();
  }, [updateCaretPosition]);

  const timeRemaining = timeLimitSeconds ? Math.max(0, timeLimitSeconds - elapsedSec) : null;

  return (
    <div className="w-full">
      {/* Minimalist Live HUD directly above the typing box */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
        <div className="flex items-center gap-5">
          {/* Primary counter: Countdown OR Word progress */}
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-amber-500 dark:text-amber-400">
              {timeRemaining !== null ? `${timeRemaining}s` : `${wordIdx}/${words.length}`}
            </span>
            <span className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 font-medium">
              {timeRemaining !== null ? 'left' : 'words'}
            </span>
          </div>

          {/* Live WPM */}
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-lg sm:text-xl font-semibold text-slate-700 dark:text-slate-200">
              {isActive ? liveNetWpm : '—'}
            </span>
            <span className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
              wpm
            </span>
          </div>

          {/* Live Accuracy */}
          <div className="hidden sm:flex items-baseline gap-1.5">
            <span className="font-mono text-lg sm:text-xl font-semibold text-emerald-600 dark:text-emerald-400">
              {isActive ? `${liveAccuracy}%` : '—'}
            </span>
            <span className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
              acc
            </span>
          </div>
        </div>

        {/* Inline Practice Toggles */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ stopOnError: !settings.stopOnError })}
            title="Stop on Error: must press Backspace to fix mistakes before advancing"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              settings.stopOnError
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40'
                : 'bg-slate-200/70 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Stop on Error</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ showKeyboard: !settings.showKeyboard })}
            title="Toggle On-Screen Finger-Guide Keyboard"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              settings.showKeyboard
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/35'
                : 'bg-slate-200/70 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keyboard</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            title={settings.soundEnabled ? 'Mute key sounds' : 'Enable key sounds'}
            className="p-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Typing Viewport (Fixed height = CLS 0) */}
      <div
        ref={containerRef}
        onClick={() => setIsFocused(true)}
        className={`relative w-full h-[168px] sm:h-[184px] rounded-2xl border bg-white/80 dark:bg-slate-900/75 px-5 sm:px-7 py-5 overflow-hidden transition-colors cursor-text ${
          stopErrorChar !== null
            ? 'border-rose-500/70 ring-2 ring-rose-500/20'
            : isActive
              ? 'border-amber-500/40 dark:border-amber-500/30 shadow-lg shadow-slate-900/5 dark:shadow-black/20'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        {/* Scrolling Inner Words Wrapper */}
        <div
          ref={innerRef}
          style={{ transform: `translateY(-${scrollOffsetY}px)` }}
          className={`relative flex flex-wrap gap-x-[0.58em] gap-y-3.5 transition-transform duration-150 ease-out select-none ${
            language === 'my'
              ? 'font-myanmar text-[22px] sm:text-[26px] leading-[1.75] tracking-normal'
              : 'font-mono text-[22px] sm:text-[26px] leading-[1.55] tracking-tight'
          }`}
        >
          {/* Smooth-Gliding Vertical Caret */}
          {!isFinished && (
            <span
              className={`typing-caret ${
                stopErrorChar !== null ? 'bg-rose-500' : 'bg-amber-500 dark:bg-amber-400'
              } ${!isActive ? 'typing-caret-idle' : ''}`}
              style={{
                transform: `translate3d(${caretPos.x - 1}px, ${caretPos.y + 2}px, 0)`,
                height: `${Math.max(22, caretPos.h - 4)}px`,
              }}
            />
          )}

          {wordCharArrays.map((targetChars, wi) => {
            const typed = typedWords[wi] ?? [];
            const isPastWord = wi < wordIdx;
            const isCurrentWord = wi === wordIdx;
            const extraChars = typed.slice(targetChars.length);

            const hasWordError =
              isPastWord &&
              (typed.length !== targetChars.length ||
                targetChars.some((ch, idx) => typed[idx] !== ch));

            return (
              <span
                key={`${wi}-${words[wi]}`}
                data-word-idx={wi}
                className={`relative inline-flex items-baseline ${
                  hasWordError ? 'underline decoration-rose-500/60 decoration-2 underline-offset-4' : ''
                }`}
              >
                {targetChars.map((ch, ci) => {
                  const isTyped = ci < typed.length;
                  const isStopBlockedHere =
                    isCurrentWord && stopErrorChar !== null && ci === typed.length;

                  let charClass = 'text-slate-400 dark:text-slate-500'; // upcoming

                  if (isStopBlockedHere) {
                    charClass =
                      'text-rose-500 dark:text-rose-400 bg-rose-500/20 rounded px-[1px] underline decoration-rose-500 decoration-2 underline-offset-4';
                  } else if (isTyped) {
                    if (typed[ci] === ch) {
                      charClass = 'text-slate-900 dark:text-emerald-300'; // correct
                    } else {
                      charClass =
                        'text-rose-600 dark:text-rose-400 bg-rose-500/15 rounded-sm underline decoration-rose-500/80 underline-offset-4'; // incorrect
                    }
                  }

                  return (
                    <span
                      key={ci}
                      data-char-idx={ci}
                      className={`transition-colors duration-75 ${charClass}`}
                    >
                      {ch}
                    </span>
                  );
                })}

                {/* Extra characters typed past the word boundary */}
                {extraChars.map((ex, ei) => (
                  <span
                    key={`extra-${ei}`}
                    data-extra-idx={ei}
                    className="text-rose-700 dark:text-rose-400/90 bg-rose-500/20 rounded-sm underline decoration-rose-500/80 underline-offset-4"
                  >
                    {ex}
                  </span>
                ))}
              </span>
            );
          })}
        </div>

        {/* Stop-on-Error Floating Reminder Pill */}
        {stopErrorChar !== null && (
          <div className="pointer-events-none absolute bottom-3 right-4 px-3 py-1 rounded-full bg-rose-500/90 text-white text-xs font-semibold shadow-md">
            Mistype — press Backspace to fix
          </div>
        )}

        {/* Unfocused subtle overlay */}
        {!isFocused && !isFinished && (
          <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px] flex items-center justify-center transition-opacity">
            <div className="px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 text-sm font-medium shadow-xl">
              Click here or start typing to resume
            </div>
          </div>
        )}
      </div>

      {/* Quote author + Restart / Shortcut Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="text-xs text-slate-400 dark:text-slate-500">
          {author ? (
            <span>
              Quote by <span className="text-slate-600 dark:text-slate-300 font-medium">{author}</span>
            </span>
          ) : (
            <span>
              {language === 'my'
                ? 'Myanmar3 Unicode active — type directly with QWERTY or Myanmar IME'
                : 'Start typing anywhere — zero lag direct keystroke engine'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[10px] border border-slate-300 dark:border-slate-700">
              Tab
            </kbd>
            +
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[10px] border border-slate-300 dark:border-slate-700">
              Enter
            </kbd>
            <span>to restart</span>
          </span>

          <button
            type="button"
            onClick={onRestart}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              tabArmed
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/25 scale-105'
                : 'bg-slate-200/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-300/70 dark:border-slate-700/70 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/40'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{tabArmed ? 'Press Enter to Restart' : 'Restart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
