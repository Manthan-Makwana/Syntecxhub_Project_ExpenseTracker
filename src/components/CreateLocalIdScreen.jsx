import { useState } from 'react';
import { ArrowRight, Lock, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SpendwiseBrand } from '../assets/brandLogo';
import { useFinance } from '../hooks/useFinance';
import { AVATAR_PRESETS, PresetAvatar } from './illustrations/FinanceIllustrations';
import { Button } from './ui/Button';

export function CreateLocalIdScreen() {
  const { updateProfile, resetDemoData } = useFinance();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [monthlyIncomeTarget, setMonthlyIncomeTarget] = useState('');
  const [avatarPreset, setAvatarPreset] = useState('initials');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initials = (fullName || 'SW')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    if (!cleanName) {
      setError('Please enter your name to create your local SpendWise ID.');
      return;
    }
    if (!cleanEmail) {
      setError('Please enter an email or local username ID.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await updateProfile({
        fullName: cleanName,
        email: cleanEmail,
        role: 'Personal Finance',
        city: city.trim(),
        monthlyIncomeTarget: Number(monthlyIncomeTarget) || 0,
        targetSavingsRate: 30,
        riskProfile: 'Balanced',
        avatarPreset,
        avatarDataUrl: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create local ID.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#F8FAFC]';

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm dark:border-[#1E293B] dark:bg-[#111827]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Brand & Local-First Trust Panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#0F172A] via-[#064E3B] to-[#059669] p-7 text-white lg:col-span-5">
            <div>
              <div className="inline-flex rounded-xl bg-white/95 px-3 py-2 shadow-xs">
                <SpendwiseBrand />
              </div>

              <h1 className="mt-6 text-2xl font-bold tracking-tight">
                Create Your Local SpendWise ID
              </h1>
              <p className="mt-2.5 text-xs leading-relaxed text-[#D1FAE5]">
                No account exists yet. Create your personal ID below to initialize a clean{' '}
                <strong>₹0</strong> workspace stored privately in your browser.
              </p>

              <ul className="mt-6 space-y-3 text-xs text-[#ECFDF5]">
                <li className="flex items-start gap-2.5">
                  <Lock size={15} className="mt-0.5 shrink-0 text-[#34D399]" />
                  <span>
                    <strong>100% Local Browser Storage:</strong> Zero cloud servers, zero bank
                    logins, and zero passwords.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#34D399]" />
                  <span>
                    <strong>Clean ₹0 Starting Slate:</strong> All balances, budgets, and goals start
                    at zero until you add your own records.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles size={15} className="mt-0.5 shrink-0 text-[#34D399]" />
                  <span>
                    <strong>Instant Portability:</strong> Export JSON backups, CSV, or Excel files
                    anytime from Settings.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-white/15 pt-4 text-[11px] text-[#A7F3D0]">
              Protected by local-first custody ·{' '}
              <Link to="/privacy-policy" className="underline hover:text-white">
                Privacy Policy
              </Link>{' '}
              ·{' '}
              <Link to="/terms" className="underline hover:text-white">
                Terms
              </Link>
            </div>
          </div>

          {/* Right ID Creation Form */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D1FAE5] text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]">
                <UserPlus size={18} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Set Up Your Profile
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Stored locally in your browser&apos;s LocalStorage
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626] dark:bg-[#DC2626]/15"
                >
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onboard-name" className="mb-1 block text-xs font-medium">
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="onboard-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Manthan Makwana"
                    className={inputClass}
                    autoFocus
                  />
                </div>

                <div>
                  <label htmlFor="onboard-email" className="mb-1 block text-xs font-medium">
                    Email or Local User ID <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="onboard-email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., manthan@spendwise.in"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onboard-city" className="mb-1 block text-xs font-medium">
                    City (Optional)
                  </label>
                  <input
                    id="onboard-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Ahmedabad, Gujarat"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="onboard-income" className="mb-1 block text-xs font-medium">
                    Monthly Income Target (₹, Optional)
                  </label>
                  <input
                    id="onboard-income"
                    type="number"
                    min="0"
                    value={monthlyIncomeTarget}
                    onChange={(e) => setMonthlyIncomeTarget(e.target.value)}
                    placeholder="0"
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  Choose Avatar Style
                </p>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAvatarPreset(preset.id)}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        avatarPreset === preset.id
                          ? 'border-[#059669] bg-[#ECFDF5] text-[#059669] dark:border-[#10B981] dark:bg-[#059669]/20 dark:text-[#6EE7B7]'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#059669]/50 dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <PresetAvatar
                        presetId={preset.id}
                        initials={initials}
                        sizeClass="h-6 w-6 text-[10px]"
                      />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => void resetDemoData()}
                  className="text-xs font-medium text-[#64748B] underline transition-colors hover:text-[#059669] dark:text-[#94A3B8]"
                >
                  Or preview with Sample Demo Data
                </button>

                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating ID...' : 'Create Local ID & Start'}
                  <ArrowRight size={15} aria-hidden="true" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
