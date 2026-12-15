import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Play,
  Star,
  Unlock,
  GraduationCap,
} from 'lucide-react';
import { LESSONS, LESSON_MODULES, getLessonsByModule, getNextLesson } from '../data/lessons';
import { LessonItem, LessonProgress, SessionResult, TypingSettings } from '../types/typing';
import { calculateLessonStars } from '../utils/metrics';
import { KeyDeltaEntry, TypingArea } from './TypingArea';
import { ResultsScreen } from './ResultsScreen';
import { VisualKeyboard } from './VisualKeyboard';

interface LessonsViewProps {
  settings: TypingSettings;
  onUpdateSettings: (patch: Partial<TypingSettings>) => void;
  lessonProgress: Record<string, LessonProgress>;
  initialModuleId?: number;
  onRecordLessonResult: (
    lesson: LessonItem,
    result: SessionResult,
    stars: 0 | 1 | 2 | 3,
    keyDelta: Record<string, KeyDeltaEntry>
  ) => void;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  settings,
  onUpdateSettings,
  lessonProgress,
  initialModuleId = 1,
  onRecordLessonResult,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<number>(initialModuleId);

  React.useEffect(() => {
    setSelectedModuleId(initialModuleId);
  }, [initialModuleId]);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [lastResult, setLastResult] = useState<SessionResult | null>(null);
  const [nextChar, setNextChar] = useState<string | null>(null);
  const [lastPress, setLastPress] = useState<{ code: string; isCorrect: boolean; seq: number } | null>(
    null
  );

  // Compute total earned stars across curriculum
  const { totalStars, maxStars, completedCount } = useMemo(() => {
    let stars = 0;
    let done = 0;
    for (const l of LESSONS) {
      const p = lessonProgress[l.id];
      if (p && p.stars > 0) {
        stars += p.stars;
        done += 1;
      }
    }
    return { totalStars: stars, maxStars: LESSONS.length * 3, completedCount: done };
  }, [lessonProgress]);

  // Sequential unlock logic: first lesson of Module 1 & Module 6 (Myanmar track) always unlocked,
  // or any lesson right after a completed lesson, or all if unlockAllLessons is enabled.
  const isLessonUnlocked = useCallback(
    (lesson: LessonItem): boolean => {
      if (settings.unlockAllLessons) return true;
      if (lesson.id === 'm1-l1' || lesson.id === 'm6-l1') return true;
      const idx = LESSONS.findIndex((l) => l.id === lesson.id);
      if (idx <= 0) return true;
      const prevLesson = LESSONS[idx - 1];
      return (lessonProgress[prevLesson.id]?.stars ?? 0) > 0;
    },
    [lessonProgress, settings.unlockAllLessons]
  );

  const startLesson = useCallback((lesson: LessonItem) => {
    setActiveLesson(lesson);
    setSelectedModuleId(lesson.moduleId);
    setLastResult(null);
    setRunKey((k) => k + 1);
  }, []);

  const handleLessonComplete = useCallback(
    (result: SessionResult, keyDelta: Record<string, KeyDeltaEntry>) => {
      if (!activeLesson) return;
      const stars = calculateLessonStars(activeLesson, result.netWpm, result.accuracy);
      const enrichedResult: SessionResult = {
        ...result,
        lessonId: activeLesson.id,
        starsEarned: stars,
      };
      setLastResult(enrichedResult);
      onRecordLessonResult(activeLesson, enrichedResult, stars, keyDelta);
    },
    [activeLesson, onRecordLessonResult]
  );

  // ================= ACTIVE LESSON PRACTICE VIEW =================
  if (activeLesson) {
    const nextLesson = getNextLesson(activeLesson.id);
    const activeModule = LESSON_MODULES.find((m) => m.id === activeLesson.moduleId);

    return (
      <div className="space-y-5">
        {/* Top Lesson Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveLesson(null);
                setLastResult(null);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-500 text-xs font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Curriculum</span>
            </button>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-500 dark:text-amber-400">
                {activeModule?.badge} • Lesson {activeLesson.moduleId}.{activeLesson.order}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                {activeLesson.title}{' '}
                <span className="font-normal text-slate-500 dark:text-slate-400 hidden sm:inline">
                  — {activeLesson.subtitle}
                </span>
              </h2>
            </div>
          </div>

          {/* Focus Keys + Star Goal Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1">
              {activeLesson.focusKeys.slice(0, 6).map((k) => (
                <span
                  key={k}
                  className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 font-mono font-bold text-amber-600 dark:text-amber-300"
                >
                  {k}
                </span>
              ))}
            </div>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-[11px] text-slate-500 dark:text-slate-400">
              3★ Goal: <strong className="text-slate-700 dark:text-slate-200">{activeLesson.targetWpm.threeStars} WPM</strong> &amp; 96% acc
            </span>
          </div>
        </div>

        {/* Results OR Typing Workspace + Interactive Keyboard */}
        {lastResult ? (
          <ResultsScreen
            result={lastResult}
            onRepeat={() => {
              setLastResult(null);
              setRunKey((k) => k + 1);
            }}
            onNextLesson={nextLesson ? () => startLesson(nextLesson) : undefined}
            nextLessonTitle={nextLesson?.title}
            onBackToList={() => {
              setActiveLesson(null);
              setLastResult(null);
            }}
          />
        ) : (
          <div className="space-y-6">
            <TypingArea
              key={`${activeLesson.id}-${runKey}`}
              text={activeLesson.text}
              mode="lesson"
              modeDetail={`Lesson ${activeLesson.moduleId}.${activeLesson.order}: ${activeLesson.title}`}
              language={activeLesson.language}
              settings={settings}
              onUpdateSettings={onUpdateSettings}
              onComplete={handleLessonComplete}
              onRestart={() => setRunKey((k) => k + 1)}
              onNextCharChange={setNextChar}
              onKeyPressFeedback={setLastPress}
              lessonId={activeLesson.id}
            />

            {settings.showKeyboard && (
              <VisualKeyboard
                language={activeLesson.language}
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
  }

  // ================= CURRICULUM OVERVIEW VIEW =================
  const activeModule =
    LESSON_MODULES.find((m) => m.id === selectedModuleId) ?? LESSON_MODULES[0];
  const moduleLessons = getLessonsByModule(activeModule.id);

  return (
    <div className="space-y-6">
      {/* Curriculum Mastery Header */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Structured Touch-Typing Curriculum
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedCount} of {LESSONS.length} lessons completed • {totalStars}/{maxStars} stars earned
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Progress Bar */}
          <div className="hidden sm:block w-36">
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${Math.round((completedCount / LESSONS.length) * 100)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onUpdateSettings({ unlockAllLessons: !settings.unlockAllLessons })}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              settings.unlockAllLessons
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/35'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500/40'
            }`}
          >
            {settings.unlockAllLessons ? (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>All Unlocked</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Unlock All / Jump Ahead</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Module Selector Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {LESSON_MODULES.map((mod) => {
          const lessonsInMod = getLessonsByModule(mod.id);
          const doneInMod = lessonsInMod.filter((l) => (lessonProgress[l.id]?.stars ?? 0) > 0).length;
          const isSelected = mod.id === selectedModuleId;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelectedModuleId(mod.id)}
              className={`text-left rounded-xl p-3 border transition-all ${
                isSelected
                  ? 'bg-amber-500/15 border-amber-500/50 shadow-sm'
                  : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className={isSelected ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}>
                  Mod {mod.id}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {doneInMod}/{lessonsInMod.length}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1 truncate">
                {mod.badge}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Module Lessons List */}
      <div className="space-y-3">
        <div className="px-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {activeModule.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {activeModule.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {moduleLessons.map((lesson) => {
            const unlocked = isLessonUnlocked(lesson);
            const prog = lessonProgress[lesson.id];
            const stars = prog?.stars ?? 0;

            return (
              <button
                key={lesson.id}
                type="button"
                disabled={!unlocked}
                onClick={() => startLesson(lesson)}
                className={`group text-left rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                  unlocked
                    ? 'bg-white dark:bg-slate-900/85 border-slate-200 dark:border-slate-800 hover:border-amber-500/50 hover:shadow-md cursor-pointer'
                    : 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800/60 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-semibold text-slate-400">
                        {lesson.moduleId}.{lesson.order}
                      </span>
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 group-hover:text-amber-500 transition-colors">
                        {lesson.title}
                      </h4>
                      {stars > 0 && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {lesson.subtitle}
                    </p>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Focus keys + best score footer */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-1">
                    {lesson.focusKeys.slice(0, 6).map((k) => (
                      <span
                        key={k}
                        className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300"
                      >
                        {k}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    {prog && prog.bestWpm > 0 ? (
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        {prog.bestWpm} WPM • {prog.bestAccuracy}%
                      </span>
                    ) : unlocked ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                        <Play className="w-3.5 h-3.5 fill-current" /> Start
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
