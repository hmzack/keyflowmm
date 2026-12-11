import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Clock,
  Flame,
  Star,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { KeyStat, LanguageLayout, SessionResult } from '../types/typing';
import { getMasteryTier } from '../utils/metrics';
import { VisualKeyboard } from './VisualKeyboard';

interface StatsDashboardProps {
  keyStats: Record<string, KeyStat>;
  history: SessionResult[];
  defaultLanguage: LanguageLayout;
  onClearAllData: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  keyStats,
  history,
  defaultLanguage,
  onClearAllData,
}) => {
  const [heatmapLang, setHeatmapLang] = useState<LanguageLayout>(defaultLanguage);
  const [modeFilter, setModeFilter] = useState<'all' | 'speed' | 'lesson' | 'weak-keys'>('all');
  const [hoveredKey, setHoveredKey] = useState<{
    key: string;
    stat: KeyStat | null;
    label: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const summary = useMemo(() => {
    if (history.length === 0) {
      return { bestWpm: 0, avgWpm: 0, avgAcc: 0, totalRuns: 0, totalMinutes: 0 };
    }
    const bestWpm = Math.max(...history.map((h) => h.netWpm));
    const avgWpm = history.reduce((sum, h) => sum + h.netWpm, 0) / history.length;
    const avgAcc = history.reduce((sum, h) => sum + h.accuracy, 0) / history.length;
    const totalSeconds = history.reduce((sum, h) => sum + h.elapsedSeconds, 0);
    return {
      bestWpm: Math.round(bestWpm),
      avgWpm: Math.round(avgWpm),
      avgAcc: Math.round(avgAcc * 10) / 10,
      totalRuns: history.length,
      totalMinutes: Math.max(1, Math.round(totalSeconds / 60)),
    };
  }, [history]);

  const masteredCount = useMemo(() => {
    return Object.values(keyStats).filter((s) => {
      const avg = s.latencyCount > 0 ? s.totalLatencyMs / s.latencyCount : 0;
      return getMasteryTier(s.hits, s.misses, avg) === 'mastered';
    }).length;
  }, [keyStats]);

  const filteredHistory = useMemo(() => {
    if (modeFilter === 'all') return history;
    return history.filter((h) => h.mode === modeFilter);
  }, [history, modeFilter]);

  // Chronological progression (oldest -> newest, up to last 30 runs)
  const progression = useMemo(() => {
    return [...filteredHistory].slice(0, 30).reverse();
  }, [filteredHistory]);

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Award className="w-4 h-4 text-amber-500" /> Best Net WPM
          </div>
          <div className="font-mono text-3xl font-extrabold text-amber-500 dark:text-amber-400 mt-1.5">
            {summary.bestWpm || '—'}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <TrendingUp className="w-4 h-4 text-sky-400" /> Avg WPM
          </div>
          <div className="font-mono text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-1.5">
            {summary.avgWpm || '—'}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Activity className="w-4 h-4 text-emerald-500" /> Avg Accuracy
          </div>
          <div className="font-mono text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1.5">
            {summary.totalRuns > 0 ? `${summary.avgAcc}%` : '—'}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Flame className="w-4 h-4 text-rose-400" /> Mastered Keys
          </div>
          <div className="font-mono text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-1.5">
            {masteredCount}
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="w-4 h-4 text-indigo-400" /> Sessions / Time
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-1.5">
            {summary.totalRuns}{' '}
            <span className="text-sm font-medium text-slate-400">
              / {summary.totalRuns > 0 ? `${summary.totalMinutes}m` : '0m'}
            </span>
          </div>
        </div>
      </div>

      {/* Keyboard Mastery Heatmap */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Keyboard Mastery Heatmap
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover any key to inspect your accuracy and speed per key.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Legend */}
            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/60 border border-emerald-500" /> Fast &amp; Accurate
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-amber-500/60 border border-amber-500" /> Needs Practice
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-rose-500/60 border border-rose-500" /> High Error
              </span>
            </div>

            {/* Heatmap Layout Toggle */}
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setHeatmapLang('en')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  heatmapLang === 'en'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setHeatmapLang('my')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  heatmapLang === 'my'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                MY
              </button>
            </div>
          </div>
        </div>

        <VisualKeyboard
          language={heatmapLang}
          mode="heatmap"
          keyStats={keyStats}
          onHoverKeyStat={setHoveredKey}
        />

        {/* Hover Key Inspector Strip */}
        <div className="min-h-[38px] rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {hoveredKey ? (
            hoveredKey.stat && hoveredKey.stat.hits + hoveredKey.stat.misses > 0 ? (
              <>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  Key <span className="font-mono text-amber-500 px-1">{hoveredKey.label}</span>
                </span>
                <div className="flex items-center gap-4 font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Accuracy:{' '}
                    {Math.round(
                      (hoveredKey.stat.hits / (hoveredKey.stat.hits + hoveredKey.stat.misses)) * 100
                    )}
                    %
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    Hits: {hoveredKey.stat.hits} • Misses: {hoveredKey.stat.misses}
                  </span>
                  <span className="text-sky-600 dark:text-sky-400">
                    Avg Speed:{' '}
                    {hoveredKey.stat.latencyCount > 0
                      ? `${Math.round(hoveredKey.stat.totalLatencyMs / hoveredKey.stat.latencyCount)}ms`
                      : '—'}
                  </span>
                </div>
              </>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Key <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{hoveredKey.label}</span> — not practiced yet. Complete a test or lesson to populate heatmap data.
              </span>
            )
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              Hover over any keycap above to inspect per-key hits, error rate, and reaction latency.
            </span>
          )}
        </div>
      </div>

      {/* WPM & Accuracy Progression Line Chart */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              WPM &amp; Accuracy Progression
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-400 rounded inline-block" /> Net WPM
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-emerald-400 rounded inline-block" /> Accuracy %
            </span>
          </div>
        </div>

        <ProgressionChart sessions={progression} />
      </div>

      {/* Session History Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Session History
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode filter pills */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'speed', label: 'Speed' },
                  { id: 'lesson', label: 'Lessons' },
                  { id: 'weak-keys', label: 'Weak Keys' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModeFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    modeFilter === tab.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {history.length > 0 && (
              confirmClear ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-rose-500 transition-colors"
                  title="Clear saved localStorage history and stats"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Data</span>
                </button>
              )
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400 dark:text-slate-500">
            No completed sessions yet. Finish a Speed Test, Lesson, or Weak-Key drill to see your history here!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Date</th>
                  <th className="py-2.5 pr-4 font-semibold">Mode</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Net WPM</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Raw</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Accuracy</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Consistency</th>
                  <th className="py-2.5 font-semibold text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredHistory.slice(0, 25).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono text-xs">
                      {new Date(item.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {item.modeDetail}
                      </span>
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono uppercase text-slate-500">
                        {item.language}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono font-bold text-amber-500 dark:text-amber-400">
                      {Math.round(item.netWpm)}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono text-slate-500 dark:text-slate-400">
                      {Math.round(item.grossWpm)}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {Math.round(item.accuracy)}%
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono text-slate-500 dark:text-slate-400">
                      {item.consistency}%
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      {typeof item.starsEarned === 'number' ? (
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= (item.starsEarned ?? 0)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          ))}
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-slate-400">{item.elapsedSeconds}s</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const ProgressionChart: React.FC<{ sessions: SessionResult[] }> = ({ sessions }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (sessions.length < 2) {
    return (
      <div className="h-[190px] rounded-xl bg-slate-100/70 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-sm text-slate-400">
        Complete at least 2 sessions to track your WPM &amp; accuracy growth trend.
      </div>
    );
  }

  const width = 820;
  const height = 200;
  const padL = 40;
  const padR = 40;
  const padT = 18;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxWpm = Math.max(60, Math.ceil(Math.max(...sessions.map((s) => s.netWpm)) / 20) * 20);
  const getX = (i: number) => padL + (i / (sessions.length - 1)) * innerW;
  const getWpmY = (v: number) => padT + innerH - (v / maxWpm) * innerH;
  const getAccY = (v: number) => padT + innerH - (v / 100) * innerH;

  const wpmPath = `M ${sessions.map((s, i) => `${getX(i).toFixed(1)},${getWpmY(s.netWpm).toFixed(1)}`).join(' L ')}`;
  const accPath = `M ${sessions.map((s, i) => `${getX(i).toFixed(1)},${getAccY(s.accuracy).toFixed(1)}`).join(' L ')}`;

  const hovered = hoverIdx !== null ? sessions[hoverIdx] : null;

  return (
    <div className="relative rounded-xl bg-slate-100/60 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 p-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {[0, 0.5, 1].map((t) => {
          const y = padT + innerH - t * innerH;
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="currentColor"
                className="text-slate-300/60 dark:text-slate-800"
              />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-amber-500 text-[10px] font-mono">
                {Math.round(maxWpm * t)}
              </text>
              <text x={width - padR + 8} y={y + 4} textAnchor="start" className="fill-emerald-500 text-[10px] font-mono">
                {Math.round(100 * t)}%
              </text>
            </g>
          );
        })}

        <path d={accPath} fill="none" stroke="#10b981" strokeWidth={2} strokeDasharray="4 4" opacity={0.85} />
        <path d={wpmPath} fill="none" stroke="#f59e0b" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" />

        {sessions.map((s, i) => (
          <g key={s.id}>
            <circle
              cx={getX(i)}
              cy={getWpmY(s.netWpm)}
              r={hoverIdx === i ? 5 : 3}
              className="fill-amber-400 cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
            />
          </g>
        ))}
      </svg>

      {hovered && (
        <div className="pointer-events-none absolute top-3 left-14 rounded-lg bg-slate-900/95 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 shadow-lg">
          <span className="font-semibold text-amber-400">{Math.round(hovered.netWpm)} WPM</span>
          <span className="mx-2 text-slate-500">•</span>
          <span className="text-emerald-400">{Math.round(hovered.accuracy)}% acc</span>
          <span className="mx-2 text-slate-500">•</span>
          <span className="text-slate-400">{hovered.modeDetail}</span>
        </div>
      )}
    </div>
  );
};
