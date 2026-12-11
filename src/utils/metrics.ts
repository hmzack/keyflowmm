import { LessonItem, TimelinePoint } from '../types/typing';

/**
 * Standard WPM formulas:
 * - 1 Word = 5 characters (including spaces)
 * - Gross WPM = (Total Characters Typed / 5) / Elapsed Minutes
 * - Net WPM = max(0, Gross WPM - (Uncorrected Errors / Elapsed Minutes))
 * - Accuracy % = (Correct Keystrokes / Total Keystrokes) * 100
 */
export function calculateGrossWpm(totalCharsTyped: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || totalCharsTyped <= 0) return 0;
  const elapsedMinutes = Math.max(elapsedMs / 60000, 1 / 600); // guard against micro-elapsed bursts
  return (totalCharsTyped / 5) / elapsedMinutes;
}

export function calculateNetWpm(
  totalCharsTyped: number,
  uncorrectedErrors: number,
  elapsedMs: number
): number {
  if (elapsedMs <= 0 || totalCharsTyped <= 0) return 0;
  const elapsedMinutes = Math.max(elapsedMs / 60000, 1 / 600);
  const gross = (totalCharsTyped / 5) / elapsedMinutes;
  const penalty = uncorrectedErrors / elapsedMinutes;
  return Math.max(0, gross - penalty);
}

export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  return Math.min(100, Math.max(0, (correctKeystrokes / totalKeystrokes) * 100));
}

/**
 * Consistency % based on the coefficient of variation of per-second WPM values.
 */
export function calculateConsistency(timeline: TimelinePoint[]): number {
  const samples = timeline.map((p) => p.rawWpm).filter((v) => v > 0);
  if (samples.length < 2) return 100;

  const mean = samples.reduce((sum, v) => sum + v, 0) / samples.length;
  if (mean <= 0) return 0;

  const variance =
    samples.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / samples.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;

  return Math.round(Math.max(0, Math.min(100, (1 - cv) * 100)));
}

export function calculateLessonStars(
  lesson: LessonItem,
  netWpm: number,
  accuracy: number
): 0 | 1 | 2 | 3 {
  if (accuracy < lesson.minAccuracy) return 0;
  if (netWpm >= lesson.targetWpm.threeStars && accuracy >= Math.max(96, lesson.minAccuracy)) {
    return 3;
  }
  if (netWpm >= lesson.targetWpm.twoStars && accuracy >= Math.max(92, lesson.minAccuracy)) {
    return 2;
  }
  if (netWpm >= lesson.targetWpm.oneStar) {
    return 1;
  }
  // Still award 1 star if accuracy is great so beginners aren't stuck forever
  return accuracy >= 95 ? 1 : 0;
}

export function getMasteryTier(
  hits: number,
  misses: number,
  avgLatencyMs: number
): 'untested' | 'mastered' | 'needs-practice' | 'weak' {
  const total = hits + misses;
  if (total < 3) return 'untested';
  const errorRate = misses / total;

  if (errorRate >= 0.14 || avgLatencyMs > 420) return 'weak';
  if (errorRate >= 0.05 || avgLatencyMs > 250) return 'needs-practice';
  return 'mastered';
}
