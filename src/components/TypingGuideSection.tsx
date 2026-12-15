import React, { useState } from 'react';
import { BookOpen, Calculator, ChevronDown, Globe2, Hand, HelpCircle } from 'lucide-react';
import { AppTab } from '../types/typing';

interface FaqItem {
  q: string;
  a: string;
}

interface TypingGuideSectionProps {
  onNavigate?: (tab: AppTab, opts?: { myanmarLanding?: boolean }) => void;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Do I need to install a Myanmar keyboard to practice Myanmar Typing?',
    a: 'No! KeyFlowMM is a complete Myanmar Typing Tutor with a built-in Myanmar3 Unicode layout mapper. You can practice Myanmar typing immediately on any standard US QWERTY keyboard while following the on-screen keycap hints—or switch your OS to native Myanmar3/Pyidaungsu IME, which works seamlessly too.',
  },
  {
    q: 'What is a good typing speed (WPM) to aim for?',
    a: 'The average casual typist types around 35–45 WPM. Reaching 60+ WPM with 96%+ accuracy is considered productive for office and study work, while 80–100+ WPM puts you in the top tier of touch typists. Focus on 95%+ accuracy first—speed follows naturally once muscle memory sets in.',
  },
  {
    q: 'How does the Adaptive Weak-Key Trainer improve speed faster?',
    a: 'Instead of repeating words you already type easily, the Weak-Key Trainer tracks your per-key accuracy and millisecond reaction latency locally in your browser. It then generates focused drills targeting your slowest and most mistyped letters until every key reaches balanced mastery.',
  },
  {
    q: 'When should I turn on "Stop on Error" mode?',
    a: 'Turn on Stop on Error while learning new rows in Structured Lessons (Modules 1–6). It requires pressing Backspace to fix every mistake before advancing, which prevents bad muscle memory from forming. Switch back to Standard Flow Mode for realistic speed tests.',
  },
  {
    q: 'Is my typing data or custom text sent to a server?',
    a: 'Never. KeyFlowMM runs 100% client-side in your browser for zero input lag and complete privacy. Your settings, lesson stars, key heatmap, and run history stay strictly in your browser localStorage and can be reset anytime from the Stats dashboard.',
  },
];

export const TypingGuideSection: React.FC<TypingGuideSectionProps> = ({ onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="typing-guide-heading"
      className="pt-8 border-t border-slate-200/80 dark:border-slate-800/80 space-y-6"
    >
      {/* Section Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Myanmar Typing Tutor &amp; Touch Typing Guide</span>
        </div>
        <h1
          id="typing-guide-heading"
          className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100"
        >
          Free Myanmar Typing Tutor &amp; English Speed Test (WPM)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          KeyFlowMM is a free online <strong>Myanmar Tutor</strong> and{' '}
          <strong>Myanmar Typing Tutor</strong> designed for students, office professionals, and
          developers. Build fast, accurate <strong>Myanmar Typing</strong> (Myanmar3 Unicode) and
          English QWERTY touch typing skills with structured lessons, live finger guides, and
          zero-lag WPM speed tests.
        </p>

        {/* Burmese SEO Summary */}
        <p className="font-myanmar text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed pt-1">
          <strong className="text-slate-800 dark:text-slate-200">KeyFlowMM မြန်မာ လက်ကွက် လေ့ကျင့်ခန်း</strong> — အင်္ဂလိပ် QWERTY နှင့် မြန်မာ ယူနီကုဒ် (Myanmar3) လက်ကွက်များကို အခမဲ့ လေ့ကျင့်နိုင်သော Online Typing Tutor ဖြစ်ပါသည်။ ဗျည်း၊ သရ၊ အသတ်များကို လက်ချောင်းနေရာပြ လမ်းညွှန် Keyboard ဖြင့် အလွယ်တကူ လေ့ကျင့်ပြီး မိမိ၏ WPM အမြန်နှုန်းနှင့် တိကျမှုကို တိုက်ရိုက် စစ်ဆေးနိုင်ပါသည်။
        </p>

        {/* Internal Quick-Jump SEO Links */}
        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
          <a
            href="/myanmar-typing"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('lessons', { myanmarLanding: true });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold hover:bg-emerald-500/25 transition-colors"
          >
            Start Myanmar Typing Lessons →
          </a>
          <a
            href="/lessons"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('lessons');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-slate-700 font-medium hover:border-amber-500/40 transition-colors"
          >
            Browse Modules 1–6
          </a>
          <a
            href="/weak-keys"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('weak-keys');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-slate-700 font-medium hover:border-amber-500/40 transition-colors"
          >
            Train Weak Keys
          </a>
        </div>
      </div>

      {/* 3-Column Educational Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Finger Placement */}
        <article className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center">
            <Hand className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            1. Home-Row Finger Anchors
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Rest your left index finger on <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs font-semibold">F</kbd> and your right index finger on{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs font-semibold">J</kbd>—feel the small tactile bumps on both keys. Return every finger to the home row (<span className="font-mono">A S D F</span> and <span className="font-mono">J K L ;</span>) after each reach, and always press Shift with the opposite hand&apos;s pinky.
          </p>
        </article>

        {/* Card 2: Myanmar3 Unicode Guide */}
        <article className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center">
            <Globe2 className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            2. Myanmar3 Unicode Typing Order
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Unlike older legacy encodings, standard <strong>Myanmar Typing</strong> in Unicode follows logical phonetic order: type the base consonant first, then vowel signs and tone marks (for example,{' '}
            <span className="font-myanmar text-slate-800 dark:text-slate-200 font-medium">က + ေ + ာ + င + ် + း = ကောင်း</span>). Start with <strong>Module 6</strong> in our Myanmar Tutor to master each key with live QWERTY sub-legends.
          </p>
        </article>

        {/* Card 3: Standard WPM Formulas */}
        <article className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-500 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            3. How WPM &amp; Accuracy Work
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            KeyFlowMM uses the international typing standard where <strong>1 Word = 5 characters</strong> (including spaces).{' '}
            <strong>Gross WPM</strong> measures raw speed, while <strong>Net WPM</strong> deducts uncorrected errors per minute—rewarding clean, consistent rhythm over reckless speed.
          </p>
        </article>
      </div>

      {/* Expandable FAQ Accordion */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-amber-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-2.5 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-amber-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 pr-6 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
