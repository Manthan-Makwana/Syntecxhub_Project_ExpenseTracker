import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getStoredConsent, saveConsentPreferences } from '../utils/cookieConsent';
import { Button } from './ui/Button';

export function CookieConsentBanner({ forceOpen = false, onCloseForceOpen }) {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [prefs, setPrefs] = useState({
    preferences: true,
    analytics: false,
  });

  useEffect(() => {
    const existing = getStoredConsent();
    if (existing) {
      setPrefs({
        preferences: Boolean(existing.preferences),
        analytics: Boolean(existing.analytics),
      });
    } else {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (forceOpen) {
      const existing = getStoredConsent();
      if (existing) {
        setPrefs({
          preferences: Boolean(existing.preferences),
          analytics: Boolean(existing.analytics),
        });
      }
      setShowDetails(true);
      setVisible(true);
    }
  }, [forceOpen]);

  const closeBanner = () => {
    setVisible(false);
    setShowDetails(false);
    onCloseForceOpen?.();
  };

  const handleAcceptAll = () => {
    saveConsentPreferences({ preferences: true, analytics: true });
    closeBanner();
  };

  const handleEssentialOnly = () => {
    saveConsentPreferences({ preferences: false, analytics: false });
    closeBanner();
  };

  const handleSaveCustom = () => {
    saveConsentPreferences(prefs);
    closeBanner();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          role="region"
          aria-label="Cookie and storage consent"
          className="fixed bottom-16 left-3 right-3 z-40 mx-auto max-w-2xl rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xl sm:bottom-5 sm:left-auto sm:right-5 sm:p-5 md:bottom-5 dark:border-[#1E293B] dark:bg-[#111827] print:hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D1FAE5] text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]">
                <Cookie size={16} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Cookie &amp; Local Storage Preferences
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  SpendWise stores your financial ledger locally on your device with zero ad
                  trackers. Choose how optional UI preferences and diagnostics are stored.{' '}
                  <Link to="/cookies" className="font-medium text-[#059669] underline">
                    Cookie Policy
                  </Link>{' '}
                  ·{' '}
                  <Link to="/privacy-policy" className="font-medium text-[#059669] underline">
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeBanner}
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
              aria-label="Dismiss cookie banner"
            >
              <X size={15} />
            </button>
          </div>

          {showDetails && (
            <div className="mt-3.5 space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs dark:border-[#1E293B] dark:bg-[#0B1120]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    <ShieldCheck size={13} className="text-[#059669]" />
                    Strictly Necessary Ledger Storage
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Required for local transactions, accounts, budgets, and consent cookie.
                  </p>
                </div>
                <span className="rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-semibold text-[#065F46] dark:bg-[#059669]/20 dark:text-[#6EE7B7]">
                  Always On
                </span>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#E2E8F0] pt-2 dark:border-[#1E293B]">
                <div>
                  <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Workspace Preferences
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Saves theme, Privacy Mode, dashboard widgets, and pinned routes.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.preferences}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, preferences: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#059669]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#E2E8F0] pt-2 dark:border-[#1E293B]">
                <div>
                  <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Performance &amp; UX Diagnostics
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Allows non-identifying client performance timing checks (zero ad tracking).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.analytics}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, analytics: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#059669]"
                />
              </label>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowDetails((s) => !s)}>
              <SlidersHorizontal size={13} aria-hidden="true" />
              {showDetails ? 'Hide Options' : 'Manage Preferences'}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleEssentialOnly}>
              Essential Only
            </Button>
            {showDetails ? (
              <Button size="sm" onClick={handleSaveCustom}>
                Save Preferences
              </Button>
            ) : (
              <Button size="sm" onClick={handleAcceptAll}>
                Accept All
              </Button>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
