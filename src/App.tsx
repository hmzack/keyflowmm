import React, { useCallback, useEffect, useState } from 'react';
import { AdSlot } from './components/AdSlot';
import { Header } from './components/Header';
import { InfoModal, InfoModalType } from './components/InfoModal';
import { LessonsView } from './components/LessonsView';
import { SpeedTestView } from './components/SpeedTestView';
import { StatsDashboard } from './components/StatsDashboard';
import { KeyDeltaEntry } from './components/TypingArea';
import { TypingGuideSection } from './components/TypingGuideSection';
import { WeakKeysView } from './components/WeakKeysView';
import {
  AppTab,
  KeyStat,
  LessonItem,
  LessonProgress,
  SessionResult,
  TypingSettings,
} from './types/typing';
import {
  appendSessionHistory,
  clearAllUserData,
  loadKeyStats,
  loadLessonProgress,
  loadSessionHistory,
  loadSettings,
  mergeKeyStats,
  saveSettings,
  updateLessonProgressRecord,
} from './utils/storage';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('speed');
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [settings, setSettings] = useState<TypingSettings>(() => loadSettings());
  const [keyStats, setKeyStats] = useState<Record<string, KeyStat>>(() => loadKeyStats());
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgress>>(() =>
    loadLessonProgress()
  );
  const [history, setHistory] = useState<SessionResult[]>(() => loadSessionHistory());

  // Sync dark/light mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const handleUpdateSettings = useCallback((patch: Partial<TypingSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleRecordResult = useCallback(
    (result: SessionResult, keyDelta: Record<string, KeyDeltaEntry>) => {
      setKeyStats((prev) => mergeKeyStats(prev, keyDelta));
      setHistory((prev) => appendSessionHistory(prev, result));
    },
    []
  );

  const handleRecordLessonResult = useCallback(
    (
      lesson: LessonItem,
      result: SessionResult,
      stars: 0 | 1 | 2 | 3,
      keyDelta: Record<string, KeyDeltaEntry>
    ) => {
      setKeyStats((prev) => mergeKeyStats(prev, keyDelta));
      setHistory((prev) => appendSessionHistory(prev, result));
      setLessonProgress((prev) =>
        updateLessonProgressRecord(prev, lesson.id, result.netWpm, result.accuracy, stars)
      );
    },
    []
  );

  const handleClearAllData = useCallback(() => {
    clearAllUserData();
    setKeyStats({});
    setLessonProgress({});
    setHistory([]);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Main Centered Workspace with optional 2xl side AdSlots (CLS = 0) */}
      <div className="flex-1 w-full flex justify-center gap-6 px-4 py-6 sm:py-8">
        <AdSlot variant="sidebar" label="Left sponsor slot" />

        <main className="w-full max-w-[1000px] flex flex-col justify-between gap-8">
          <div>
            {activeTab === 'speed' && (
              <SpeedTestView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onRecordResult={handleRecordResult}
              />
            )}

            {activeTab === 'lessons' && (
              <LessonsView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                lessonProgress={lessonProgress}
                onRecordLessonResult={handleRecordLessonResult}
              />
            )}

            {activeTab === 'weak-keys' && (
              <WeakKeysView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                keyStats={keyStats}
                onRecordResult={handleRecordResult}
              />
            )}

            {activeTab === 'stats' && (
              <StatsDashboard
                keyStats={keyStats}
                history={history}
                defaultLanguage={settings.language}
                onClearAllData={handleClearAllData}
              />
            )}
          </div>

          {/* Non-intrusive Bottom Leaderboard Ad Slot (fixed 90px height, CLS = 0) */}
          <div className="pt-2">
            <AdSlot variant="leaderboard" label="Bottom sponsor banner" />
          </div>

          {/* Below-the-fold Educational Guide & FAQ (SEO + AdSense Content) */}
          <TypingGuideSection />
        </main>

        <AdSlot variant="sidebar" label="Right sponsor slot" />
      </div>

      {/* Minimalist Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-5 px-4 text-xs text-slate-500 dark:text-slate-500">
        <div className="max-w-[1000px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">KeyFlowMM</span> — 100% client-side typing tutor &amp; speed test. Progress auto-saved locally.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setInfoModal('about')}
              className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('contact')}
              className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
            >
              Contact
            </button>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <span className="hidden sm:inline">Tab + Enter: Restart</span>
          </div>
        </div>
      </footer>

      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
};

export default App;
