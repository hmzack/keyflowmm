import React, { useCallback, useEffect, useState } from 'react';
import { Clock, FileText, Hash, Quote, Type, Sparkles } from 'lucide-react';
import { generateSpeedTestText } from '../data/wordLists';
import {
  SessionResult,
  SpeedSubMode,
  TimeOption,
  TypingSettings,
  WordCountOption,
} from '../types/typing';
import { KeyDeltaEntry, TypingArea } from './TypingArea';
import { ResultsScreen } from './ResultsScreen';
import { VisualKeyboard } from './VisualKeyboard';

interface SpeedTestViewProps {
  settings: TypingSettings;
  onUpdateSettings: (patch: Partial<TypingSettings>) => void;
  onRecordResult: (result: SessionResult, keyDelta: Record<string, KeyDeltaEntry>) => void;
}

const TIME_OPTIONS: TimeOption[] = [15, 30, 60, 180];
const WORD_OPTIONS: WordCountOption[] = [10, 25, 50, 100];

export const SpeedTestView: React.FC<SpeedTestViewProps> = ({
  settings,
  onUpdateSettings,
  onRecordResult,
}) => {
  const [subMode, setSubMode] = useState<SpeedSubMode>('time');
  const [timeOption, setTimeOption] = useState<TimeOption>(30);
  const [wordOption, setWordOption] = useState<WordCountOption>(25);
  const [includePunctuation, setIncludePunctuation] = useState(false);
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [customDraft, setCustomDraft] = useState(
    'Practice typing any paragraph you like here. Consistent rhythm and calm accuracy always beat rushing.'
  );
  const [isEditingCustom, setIsEditingCustom] = useState(false);

  const [promptData, setPromptData] = useState<{ text: string; author?: string }>(() =>
    generateSpeedTestText({
      subMode: 'time',
      wordCount: 25,
      timeSeconds: 30,
      language: settings.language,
      includePunctuation: false,
      includeNumbers: false,
    })
  );
  const [runKey, setRunKey] = useState(0);
  const [lastResult, setLastResult] = useState<SessionResult | null>(null);
  const [missedDrillActive, setMissedDrillActive] = useState(false);

  // Live visual keyboard feedback
  const [nextChar, setNextChar] = useState<string | null>(null);
  const [lastPress, setLastPress] = useState<{ code: string; isCorrect: boolean; seq: number } | null>(
    null
  );

  const regenerateTest = useCallback(
    (overrides?: {
      subMode?: SpeedSubMode;
      timeOption?: TimeOption;
      wordOption?: WordCountOption;
      includePunctuation?: boolean;
      includeNumbers?: boolean;
      customText?: string;
    }) => {
      const m = overrides?.subMode ?? subMode;
      const t = overrides?.timeOption ?? timeOption;
      const w = overrides?.wordOption ?? wordOption;
      const p = overrides?.includePunctuation ?? includePunctuation;
      const n = overrides?.includeNumbers ?? includeNumbers;
      const c = overrides?.customText ?? customDraft;

      const generated = generateSpeedTestText({
        subMode: m,
        wordCount: w,
        timeSeconds: t,
        language: settings.language,
        includePunctuation: p,
        includeNumbers: n,
        customText: c,
      });

      setPromptData(generated);
      setLastResult(null);
      setMissedDrillActive(false);
      setRunKey((k) => k + 1);
    },
    [customDraft, includeNumbers, includePunctuation, settings.language, subMode, timeOption, wordOption]
  );

  // Regenerate when language changes
  useEffect(() => {
    regenerateTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.language]);

  const handleComplete = useCallback(
    (result: SessionResult, keyDelta: Record<string, KeyDeltaEntry>) => {
      setLastResult(result);
      onRecordResult(result, keyDelta);
    },
    [onRecordResult]
  );

  const handlePracticeMissedWords = useCallback((missedWords: string[]) => {
    // Repeat missed words 3x shuffled for focused mastery
    const expanded: string[] = [];
    for (let i = 0; i < 3; i++) {
      for (const w of missedWords) {
        expanded.push(w);
      }
    }
    setPromptData({ text: expanded.join(' ') });
    setMissedDrillActive(true);
    setLastResult(null);
    setRunKey((k) => k + 1);
  }, []);

  const modeDetail = missedDrillActive
    ? 'Missed Words Drill'
    : subMode === 'time'
      ? `Time ${timeOption}s`
      : subMode === 'words'
        ? `Words ${wordOption}`
        : subMode === 'quotes'
          ? 'Quotes'
          : 'Custom Text';

  return (
    <div className="space-y-6">
      {/* Monkeytype-style Compact Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-200/75 dark:bg-slate-900/90 border border-slate-300/70 dark:border-slate-800 px-3 py-2 text-xs shadow-sm">
        {/* Punctuation & Numbers Toggles (applicable to Time & Words) */}
        {(subMode === 'time' || subMode === 'words') && (
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  const next = !includePunctuation;
                  setIncludePunctuation(next);
                  regenerateTest({ includePunctuation: next });
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                  includePunctuation
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span className="font-mono">@</span> punctuation
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !includeNumbers;
                  setIncludeNumbers(next);
                  regenerateTest({ includeNumbers: next });
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                  includeNumbers
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Hash className="w-3.5 h-3.5" /> numbers
              </button>
            </div>

            <div className="hidden sm:block h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1" />
          </>
        )}

        {/* Sub-Mode Switcher */}
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'time', label: 'Time', icon: Clock },
              { id: 'words', label: 'Words', icon: Type },
              { id: 'quotes', label: 'Quotes', icon: Quote },
              { id: 'custom', label: 'Custom', icon: FileText },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSubMode(id);
                setIsEditingCustom(id === 'custom');
                regenerateTest({ subMode: id });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                subMode === id
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Sub-Options (Time or Word Counts) */}
        {(subMode === 'time' || subMode === 'words') && (
          <>
            <div className="hidden sm:block h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1" />
            <div className="flex items-center gap-1">
              {subMode === 'time'
                ? TIME_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setTimeOption(sec);
                        regenerateTest({ timeOption: sec });
                      }}
                      className={`px-2.5 py-1.5 rounded-lg font-mono font-semibold transition-colors ${
                        timeOption === sec
                          ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))
                : WORD_OPTIONS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => {
                        setWordOption(cnt);
                        regenerateTest({ wordOption: cnt });
                      }}
                      className={`px-2.5 py-1.5 rounded-lg font-mono font-semibold transition-colors ${
                        wordOption === cnt
                          ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
            </div>
          </>
        )}
      </div>

      {/* Custom Text Input Panel */}
      {subMode === 'custom' && isEditingCustom && (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <label
              htmlFor="custom-typing-text"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Paste or write your custom paragraph
            </label>
            <span className="text-xs text-slate-400 font-mono">
              {customDraft.trim().split(/\s+/).filter(Boolean).length} words • {customDraft.length}/5000 chars
            </span>
          </div>
          <textarea
            id="custom-typing-text"
            rows={3}
            maxLength={5000}
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value.slice(0, 5000))}
            placeholder="Paste any English or Myanmar paragraph here..."
            className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsEditingCustom(false);
                regenerateTest({ subMode: 'custom', customText: customDraft });
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
            >
              Apply &amp; Start Typing
            </button>
          </div>
        </div>
      )}

      {/* Missed Words Banner */}
      {missedDrillActive && !lastResult && (
        <div className="flex items-center justify-between rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          <span className="inline-flex items-center gap-2 font-medium">
            <Sparkles className="w-4 h-4" />
            Focused drill on your missed words from the previous run
          </span>
          <button
            type="button"
            onClick={() => regenerateTest()}
            className="underline hover:no-underline font-semibold"
          >
            Back to normal test
          </button>
        </div>
      )}

      {/* Main Content: Typing Box OR Post-Test Results */}
      {lastResult ? (
        <ResultsScreen
          result={lastResult}
          onRepeat={() => regenerateTest()}
          onPracticeMissedWords={handlePracticeMissedWords}
        />
      ) : (
        <div className="space-y-6">
          {subMode === 'custom' && !isEditingCustom && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsEditingCustom(true)}
                className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline"
              >
                Edit Custom Text
              </button>
            </div>
          )}

          <TypingArea
            key={runKey}
            text={promptData.text}
            author={promptData.author}
            mode="speed"
            modeDetail={modeDetail}
            language={settings.language}
            timeLimitSeconds={!missedDrillActive && subMode === 'time' ? timeOption : null}
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            onComplete={handleComplete}
            onRestart={() => regenerateTest()}
            onNextCharChange={setNextChar}
            onKeyPressFeedback={setLastPress}
            disabled={isEditingCustom}
          />

          {/* Optional Toggleable On-Screen Keyboard */}
          {settings.showKeyboard && (
            <div className="pt-1">
              <VisualKeyboard
                language={settings.language}
                nextChar={nextChar}
                showFingerHints={settings.showFingerHints}
                lastPress={lastPress}
                mode="guide"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
