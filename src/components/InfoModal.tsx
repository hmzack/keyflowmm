import React, { useEffect } from 'react';
import { Info, Mail, ShieldCheck, X } from 'lucide-react';

export type InfoModalType = 'about' | 'privacy' | 'contact' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ type, onClose }) => {
  useEffect(() => {
    if (!type) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [type, onClose]);

  if (!type) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-[fadeIn_150ms_ease-out]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            {type === 'about' && <Info className="w-5 h-5 text-amber-500" />}
            {type === 'privacy' && <ShieldCheck className="w-5 h-5 text-emerald-500" />}
            {type === 'contact' && <Mail className="w-5 h-5 text-sky-500" />}
            <h2
              id="info-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              {type === 'about' && 'About KeyFlowMM'}
              {type === 'privacy' && 'Privacy Policy'}
              {type === 'contact' && 'Contact & Feedback'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {type === 'about' && (
          <div className="space-y-3 leading-relaxed">
            <p>
              <strong className="text-slate-900 dark:text-slate-100">KeyFlowMM</strong> is a free,
              zero-lag touch-typing tutor and speed test built for both{' '}
              <strong className="text-slate-900 dark:text-slate-100">English (QWERTY)</strong> and{' '}
              <strong className="text-slate-900 dark:text-slate-100">Myanmar Unicode (Myanmar3)</strong>{' '}
              learners.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Speed Test:</strong> Time, Words, Quotes, and Custom Text drills with live
                Net/Raw WPM, accuracy, consistency, and downloadable PNG result cards.
              </li>
              <li>
                <strong>Structured Curriculum (Modules 1–6):</strong> Step-by-step finger placement
                lessons from Home Row through Capitals, Numbers, and Myanmar Unicode basics.
              </li>
              <li>
                <strong>Adaptive Weak-Key Trainer:</strong> Automatically targets your slowest and
                most mistyped keys to build balanced muscle memory.
              </li>
              <li>
                <strong>Keyboard Heatmap &amp; Analytics:</strong> Visual per-key accuracy and speed
                tracking stored privately on your own device.
              </li>
            </ul>
            <p className="text-xs text-slate-400 pt-1">
              Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Tab</kbd> +{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Enter</kbd> anytime to restart a test instantly.
            </p>
          </div>
        )}

        {type === 'privacy' && (
          <div className="space-y-3 leading-relaxed">
            <p className="text-xs text-slate-400">Effective Date: December 2026 • keyflowmm.com</p>
            <p>
              Your privacy matters. <strong className="text-slate-900 dark:text-slate-100">KeyFlowMM</strong>{' '}
              runs 100% in your browser—we do not require sign-up and we do not collect, log, or
              transmit what you type to any server.
            </p>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                1. Local Storage Data
              </h3>
              <p>
                Your typing history, lesson stars, per-key accuracy stats, and preferences (theme,
                audio, language) are saved strictly inside your browser&apos;s{' '}
                <code className="font-mono text-xs">localStorage</code>. You can permanently delete
                this data anytime from the <strong>Stats → Reset Data</strong> button.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                2. Third-Party Services &amp; Advertising
              </h3>
              <p>
                KeyFlowMM uses Cloudflare for secure content delivery and Google Fonts for typography.
                In the future, we may display non-intrusive ads via third-party networks such as{' '}
                <strong>Google AdSense</strong>, which may use cookies to serve relevant ads based on
                prior visits. You can manage or opt out of personalized advertising anytime in{' '}
                <a
                  href="https://adssettings.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-600 dark:text-amber-400 underline hover:no-underline"
                >
                  Google Ads Settings
                </a>
                .
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                3. Contact
              </h3>
              <p>
                For privacy questions or data inquiries, contact us at{' '}
                <a
                  href="mailto:support@keyflowmm.com"
                  className="text-amber-600 dark:text-amber-400 underline hover:no-underline"
                >
                  support@keyflowmm.com
                </a>
                .
              </p>
            </div>
          </div>
        )}

        {type === 'contact' && (
          <div className="space-y-3 leading-relaxed">
            <p>
              Have feedback, lesson suggestions, Myanmar Unicode layout improvements, or partnership
              inquiries for <strong className="text-slate-900 dark:text-slate-100">KeyFlowMM</strong>?
            </p>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
              <div className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                Email
              </div>
              <a
                href="mailto:support@keyflowmm.com"
                className="font-mono text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline"
              >
                support@keyflowmm.com
              </a>
              <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                Website: https://keyflowmm.com
              </div>
            </div>
            <p className="text-xs text-slate-400">
              KeyFlowMM is free for students, developers, and everyday learners worldwide.
            </p>
          </div>
        )}

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
