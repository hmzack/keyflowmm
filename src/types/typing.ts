export type AppTab = 'speed' | 'lessons' | 'weak-keys' | 'stats';

export type LanguageLayout = 'en' | 'my';

export type SpeedSubMode = 'time' | 'words' | 'quotes' | 'custom';

export type TimeOption = 15 | 30 | 60 | 180;
export type WordCountOption = 10 | 25 | 50 | 100;

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface TypingSettings {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  stopOnError: boolean;
  showKeyboard: boolean;
  showFingerHints: boolean;
  language: LanguageLayout;
  unlockAllLessons: boolean;
}

export interface KeyStat {
  key: string;
  hits: number;
  misses: number;
  totalLatencyMs: number;
  latencyCount: number;
  lastPracticed: number;
}

export interface LessonProgress {
  stars: 0 | 1 | 2 | 3;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  completedAt?: number;
}

export interface TimelinePoint {
  second: number;
  netWpm: number;
  rawWpm: number;
  errors: number;
}

export interface ProblemKeySummary {
  key: string;
  misses: number;
  hits: number;
}

export interface SessionResult {
  id: string;
  timestamp: number;
  mode: 'speed' | 'lesson' | 'weak-keys';
  modeDetail: string;
  language: LanguageLayout;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  consistency: number;
  elapsedSeconds: number;
  totalCharsTyped: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  uncorrectedErrors: number;
  timeline: TimelinePoint[];
  problemKeys: ProblemKeySummary[];
  missedWords: string[];
  lessonId?: string;
  starsEarned?: 0 | 1 | 2 | 3;
}

export interface LessonItem {
  id: string;
  moduleId: number;
  order: number;
  title: string;
  subtitle: string;
  focusKeys: string[];
  language: LanguageLayout;
  targetWpm: {
    oneStar: number;
    twoStars: number;
    threeStars: number;
  };
  minAccuracy: number;
  text: string;
}

export interface LessonModule {
  id: number;
  title: string;
  description: string;
  language: LanguageLayout;
  badge: string;
}
