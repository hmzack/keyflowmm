import { KeyStat, LessonProgress, SessionResult, TypingSettings } from '../types/typing';

const KEYS = {
  SETTINGS: 'keyflow_settings_v1',
  KEY_STATS: 'keyflow_keystats_v1',
  LESSON_PROGRESS: 'keyflow_lessons_v1',
  SESSION_HISTORY: 'keyflow_history_v1',
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const DEFAULT_SETTINGS: TypingSettings = {
  theme: 'dark',
  soundEnabled: true,
  stopOnError: false,
  showKeyboard: true,
  showFingerHints: true,
  language: 'en',
  unlockAllLessons: false,
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeReadUnknown(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): TypingSettings {
  const parsed = safeReadUnknown(KEYS.SETTINGS);
  if (!isPlainObject(parsed)) return { ...DEFAULT_SETTINGS };

  return {
    theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : DEFAULT_SETTINGS.theme,
    soundEnabled:
      typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    stopOnError:
      typeof parsed.stopOnError === 'boolean' ? parsed.stopOnError : DEFAULT_SETTINGS.stopOnError,
    showKeyboard:
      typeof parsed.showKeyboard === 'boolean' ? parsed.showKeyboard : DEFAULT_SETTINGS.showKeyboard,
    showFingerHints:
      typeof parsed.showFingerHints === 'boolean'
        ? parsed.showFingerHints
        : DEFAULT_SETTINGS.showFingerHints,
    language: parsed.language === 'my' || parsed.language === 'en' ? parsed.language : DEFAULT_SETTINGS.language,
    unlockAllLessons:
      typeof parsed.unlockAllLessons === 'boolean'
        ? parsed.unlockAllLessons
        : DEFAULT_SETTINGS.unlockAllLessons,
  };
}

export function saveSettings(settings: TypingSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function loadKeyStats(): Record<string, KeyStat> {
  const parsed = safeReadUnknown(KEYS.KEY_STATS);
  if (!isPlainObject(parsed)) return {};

  const clean: Record<string, KeyStat> = {};
  for (const [k, val] of Object.entries(parsed)) {
    if (FORBIDDEN_KEYS.has(k) || !isPlainObject(val)) continue;
    const hits = typeof val.hits === 'number' && Number.isFinite(val.hits) ? Math.max(0, val.hits) : 0;
    const misses = typeof val.misses === 'number' && Number.isFinite(val.misses) ? Math.max(0, val.misses) : 0;
    const totalLatencyMs =
      typeof val.totalLatencyMs === 'number' && Number.isFinite(val.totalLatencyMs)
        ? Math.max(0, val.totalLatencyMs)
        : 0;
    const latencyCount =
      typeof val.latencyCount === 'number' && Number.isFinite(val.latencyCount)
        ? Math.max(0, val.latencyCount)
        : 0;
    const lastPracticed =
      typeof val.lastPracticed === 'number' && Number.isFinite(val.lastPracticed)
        ? val.lastPracticed
        : 0;

    clean[k] = { key: k, hits, misses, totalLatencyMs, latencyCount, lastPracticed };
  }
  return clean;
}

export function saveKeyStats(stats: Record<string, KeyStat>): void {
  safeWrite(KEYS.KEY_STATS, stats);
}

export function mergeKeyStats(
  existing: Record<string, KeyStat>,
  delta: Record<string, { hits: number; misses: number; totalLatencyMs: number; latencyCount: number }>
): Record<string, KeyStat> {
  const next: Record<string, KeyStat> = { ...existing };
  const now = Date.now();

  for (const [rawKey, entry] of Object.entries(delta)) {
    const normalized = rawKey.length === 1 && /[A-Z]/.test(rawKey) ? rawKey.toLowerCase() : rawKey;
    if (!normalized || FORBIDDEN_KEYS.has(normalized)) continue;

    const prev = next[normalized] ?? {
      key: normalized,
      hits: 0,
      misses: 0,
      totalLatencyMs: 0,
      latencyCount: 0,
      lastPracticed: now,
    };

    next[normalized] = {
      key: normalized,
      hits: prev.hits + entry.hits,
      misses: prev.misses + entry.misses,
      totalLatencyMs: prev.totalLatencyMs + entry.totalLatencyMs,
      latencyCount: prev.latencyCount + entry.latencyCount,
      lastPracticed: now,
    };
  }

  saveKeyStats(next);
  return next;
}

export function loadLessonProgress(): Record<string, LessonProgress> {
  const parsed = safeReadUnknown(KEYS.LESSON_PROGRESS);
  if (!isPlainObject(parsed)) return {};

  const clean: Record<string, LessonProgress> = {};
  for (const [id, val] of Object.entries(parsed)) {
    if (FORBIDDEN_KEYS.has(id) || !isPlainObject(val)) continue;
    const rawStars = typeof val.stars === 'number' ? Math.round(val.stars) : 0;
    const stars = Math.min(3, Math.max(0, rawStars)) as 0 | 1 | 2 | 3;
    clean[id] = {
      stars,
      bestWpm: typeof val.bestWpm === 'number' && Number.isFinite(val.bestWpm) ? Math.max(0, val.bestWpm) : 0,
      bestAccuracy:
        typeof val.bestAccuracy === 'number' && Number.isFinite(val.bestAccuracy)
          ? Math.min(100, Math.max(0, val.bestAccuracy))
          : 0,
      attempts:
        typeof val.attempts === 'number' && Number.isFinite(val.attempts) ? Math.max(0, val.attempts) : 0,
      completedAt:
        typeof val.completedAt === 'number' && Number.isFinite(val.completedAt)
          ? val.completedAt
          : undefined,
    };
  }
  return clean;
}

export function saveLessonProgress(progress: Record<string, LessonProgress>): void {
  safeWrite(KEYS.LESSON_PROGRESS, progress);
}

export function updateLessonProgressRecord(
  existing: Record<string, LessonProgress>,
  lessonId: string,
  wpm: number,
  accuracy: number,
  stars: 0 | 1 | 2 | 3
): Record<string, LessonProgress> {
  if (FORBIDDEN_KEYS.has(lessonId)) return existing;
  const prev = existing[lessonId];
  const next: Record<string, LessonProgress> = {
    ...existing,
    [lessonId]: {
      stars: Math.max(prev?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
      bestWpm: Math.max(prev?.bestWpm ?? 0, Math.round(wpm)),
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, Math.round(accuracy)),
      attempts: (prev?.attempts ?? 0) + 1,
      completedAt: stars > 0 ? Date.now() : prev?.completedAt,
    },
  };
  saveLessonProgress(next);
  return next;
}

export function loadSessionHistory(): SessionResult[] {
  const parsed = safeReadUnknown(KEYS.SESSION_HISTORY);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is SessionResult =>
      isPlainObject(item) &&
      typeof item.id === 'string' &&
      typeof item.timestamp === 'number' &&
      typeof item.netWpm === 'number' &&
      typeof item.accuracy === 'number'
  );
}

export function appendSessionHistory(
  existing: SessionResult[],
  result: SessionResult
): SessionResult[] {
  const next = [result, ...existing].slice(0, 150);
  safeWrite(KEYS.SESSION_HISTORY, next);
  return next;
}

export function clearAllUserData(): void {
  try {
    localStorage.removeItem(KEYS.KEY_STATS);
    localStorage.removeItem(KEYS.LESSON_PROGRESS);
    localStorage.removeItem(KEYS.SESSION_HISTORY);
  } catch {
    // ignore
  }
}
