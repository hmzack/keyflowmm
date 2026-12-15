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

interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

const ROUTE_META: Record<AppTab | 'myanmar', RouteMeta> = {
  speed: {
    path: '/',
    title: 'KeyFlowMM — Myanmar Typing Tutor & English Speed Test (WPM)',
    description:
      'Free Myanmar Typing Tutor, Myanmar Tutor & English QWERTY speed test. Practice Myanmar3 Unicode (မြန်မာ လက်ကွက်), structured lessons, finger-guide keyboard, and live WPM charts.',
  },
  lessons: {
    path: '/lessons',
    title: 'Touch Typing Lessons (Modules 1–6) | KeyFlowMM Myanmar Typing Tutor',
    description:
      'Step-by-step English QWERTY and Myanmar3 Unicode touch typing lessons from Home Row to Numbers, Shift Key, and Myanmar Unicode Basics with 1–3 star tracking.',
  },
  myanmar: {
    path: '/myanmar-typing',
    title: 'Myanmar Typing Tutor & Myanmar3 Unicode Lessons (မြန်မာ လက်ကွက်) | KeyFlowMM',
    description:
      'Learn Myanmar Typing online free with KeyFlowMM Myanmar Tutor. Practice Myanmar3 Unicode consonants, vowels, and sentences with an interactive finger-guide keyboard.',
  },
  'weak-keys': {
    path: '/weak-keys',
    title: 'Adaptive Weak-Key Typing Trainer | KeyFlowMM Typing Tutor',
    description:
      'Improve your typing speed and accuracy faster by targeting your slowest and most mistyped English or Myanmar Unicode keys with dynamic practice drills.',
  },
  stats: {
    path: '/stats',
    title: 'Keyboard Mastery Heatmap & WPM Stats | KeyFlowMM',
    description:
      'Track your WPM progression, accuracy trends, session history, and color-coded QWERTY & Myanmar3 keyboard mastery heatmap.',
  },
};

function parseRouteFromPath(pathname: string): { tab: AppTab; isMyanmarRoute: boolean } {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/myanmar-typing') return { tab: 'lessons', isMyanmarRoute: true };
  if (clean === '/lessons') return { tab: 'lessons', isMyanmarRoute: false };
  if (clean === '/weak-keys') return { tab: 'weak-keys', isMyanmarRoute: false };
  if (clean === '/stats') return { tab: 'stats', isMyanmarRoute: false };
  return { tab: 'speed', isMyanmarRoute: false };
}

export const App: React.FC = () => {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseRouteFromPath(window.location.pathname)
      : { tab: 'speed' as AppTab, isMyanmarRoute: false };

  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [lessonInitialModule, setLessonInitialModule] = useState<number>(
    initialRoute.isMyanmarRoute ? 6 : 1
  );
  const [isMyanmarLanding, setIsMyanmarLanding] = useState<boolean>(initialRoute.isMyanmarRoute);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  const [settings, setSettings] = useState<TypingSettings>(() => {
    const loaded = loadSettings();
    return initialRoute.isMyanmarRoute ? { ...loaded, language: 'my' } : loaded;
  });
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

  // Update SEO document title, meta description, and canonical link on route change
  useEffect(() => {
    const metaKey = isMyanmarLanding && activeTab === 'lessons' ? 'myanmar' : activeTab;
    const meta = ROUTE_META[metaKey];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', `https://keyflowmm.com${meta.path}`);
  }, [activeTab, isMyanmarLanding]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setActiveTab(parsed.tab);
      setIsMyanmarLanding(parsed.isMyanmarRoute);
      if (parsed.isMyanmarRoute) {
        setLessonInitialModule(6);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<TypingSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleSelectTab = useCallback(
    (tab: AppTab, opts?: { myanmarLanding?: boolean }) => {
      const myanmarMode = Boolean(opts?.myanmarLanding);
      setActiveTab(tab);
      setIsMyanmarLanding(myanmarMode);
      if (myanmarMode) {
        setLessonInitialModule(6);
        handleUpdateSettings({ language: 'my' });
      } else if (tab === 'lessons') {
        setLessonInitialModule(1);
      }

      const targetPath = myanmarMode ? ROUTE_META.myanmar.path : ROUTE_META[tab].path;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    },
    [handleUpdateSettings]
  );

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
        onSelectTab={(tab) => handleSelectTab(tab)}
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
                initialModuleId={lessonInitialModule}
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
          <TypingGuideSection onNavigate={handleSelectTab} />
        </main>

        <AdSlot variant="sidebar" label="Right sponsor slot" />
      </div>

      {/* Minimalist Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-5 px-4 text-xs text-slate-500 dark:text-slate-500">
        <div className="max-w-[1000px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">KeyFlowMM</span> — Free Myanmar Typing Tutor &amp; English speed test. Progress auto-saved locally.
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
