import React from 'react';
import {
  BarChart3,
  Globe,
  GraduationCap,
  Keyboard,
  Moon,
  Sun,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { AppTab, TypingSettings } from '../types/typing';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  settings: TypingSettings;
  onUpdateSettings: (patch: Partial<TypingSettings>) => void;
}

const NAV_TABS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'speed', label: 'Speed Test', icon: Zap },
  { id: 'lessons', label: 'Lessons', icon: GraduationCap },
  { id: 'weak-keys', label: 'Weak Keys', icon: Target },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  settings,
  onUpdateSettings,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/85 dark:bg-[#0f172a]/85 backdrop-blur-md">
      <div className="max-w-[1000px] mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onSelectTab('speed')}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <Keyboard className="w-5 h-5" />
          </div>
          <div className="text-left leading-tight">
            <div className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
              Key<span className="text-amber-500 dark:text-amber-400">FlowMM</span>
            </div>
            <div className="hidden sm:block text-[10px] font-medium uppercase tracking-widest text-slate-400">
              Typing Tutor
            </div>
          </div>
        </button>

        {/* Center Navigation Tabs */}
        <nav
          aria-label="Primary Modes"
          className="flex items-center gap-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/90 p-1 border border-slate-300/60 dark:border-slate-800"
        >
          {NAV_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Language Switcher, Sound, Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Language / Layout Toggle (English QWERTY / Myanmar Unicode) */}
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ language: settings.language === 'en' ? 'my' : 'en' })
            }
            title="Switch Language / Keyboard Layout (English QWERTY ↔ Myanmar Unicode)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-200/75 dark:bg-slate-800/80 border border-slate-300/70 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500/50 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-amber-500" />
            <span>{settings.language === 'en' ? 'EN' : 'MY'}</span>
          </button>

          {/* Audio Feedback Toggle */}
          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            title={settings.soundEnabled ? 'Mute keystroke audio' : 'Enable keystroke audio'}
            className="p-2 rounded-xl bg-slate-200/75 dark:bg-slate-800/80 border border-slate-300/70 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:text-amber-500 transition-colors"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Dark / Light Theme Toggle */}
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            title={settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl bg-slate-200/75 dark:bg-slate-800/80 border border-slate-300/70 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:text-amber-500 transition-colors"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-500" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
