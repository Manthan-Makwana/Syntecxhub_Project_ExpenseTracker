import { useCallback, useEffect, useState } from 'react';
import { Camera, Save, Trash2, UserCheck } from 'lucide-react';
import {
  AVATAR_PRESETS,
  PresetAvatar,
} from '../components/illustrations/FinanceIllustrations';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR } from '../utils/formatters';

export function ProfilePage() {
  const { profile, updateProfile, summaryTotals, healthScore } = useFinance();

  const [form, setForm] = useState(profile);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.fullName?.trim() || !form.email?.trim()) {
        setError('Full name and email address are required.');
        return;
      }
      setError('');
      await updateProfile({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        monthlyIncomeTarget: Number(form.monthlyIncomeTarget) || 0,
        targetSavingsRate: Number(form.targetSavingsRate) || 30,
      });
    },
    [form, updateProfile]
  );

  const handleAvatarUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      setError('Profile photo must be under 512 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('');
        setForm((prev) => ({
          ...prev,
          avatarDataUrl: reader.result,
          avatarPreset: 'custom',
        }));
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const profileInitials = (form.fullName || profile.fullName || 'SP')
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {form.avatarDataUrl ? (
              <img
                src={form.avatarDataUrl}
                alt={profile.fullName || 'User avatar'}
                className="h-14 w-14 rounded-xl border border-[#E2E8F0] object-cover dark:border-[#1E293B]"
              />
            ) : (
              <PresetAvatar
                presetId={form.avatarPreset || profile.avatarPreset || 'initials'}
                initials={profileInitials}
                sizeClass="h-14 w-14 text-lg"
              />
            )}
            <div>
              <h2 className="text-lg font-semibold">{profile.fullName}</h2>
              <p className="text-xs text-[#667085]">
                {profile.role} · {profile.city}
              </p>
              <p className="mt-1 text-xs text-[#667085]">
                Member since {formatDate(profile.memberSince)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge tone="primary">
              <UserCheck size={12} /> Health Score: {healthScore.overallScore}/100
            </Badge>
            <Badge tone="success">
              Net Balance: {formatINR(summaryTotals.availableBalance)}
            </Badge>
          </div>
        </div>
      </Card>

      <Card
        title="Account & Financial Targets"
        subtitle="Update personal identity and planning benchmarks"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
              {error}
            </p>
          )}

          {/* Avatar Style & Photo Upload */}
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F8FAFC] p-3.5 dark:border-[#233040] dark:bg-[#0B1120]">
            <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Profile Avatar
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Choose an illustrated avatar preset or upload a custom photo (max 512 KB, stored locally)
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {AVATAR_PRESETS.map((preset) => {
                const selected = !form.avatarDataUrl && (form.avatarPreset || 'initials') === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        avatarPreset: preset.id,
                        avatarDataUrl: '',
                      }))
                    }
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-[#059669] bg-[#ECFDF5] text-[#059669] dark:border-[#10B981] dark:bg-[#059669]/20 dark:text-[#6EE7B7]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#059669]/50 dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <PresetAvatar presetId={preset.id} initials={profileInitials} sizeClass="h-6 w-6 text-[10px]" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#059669] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F8FAFC]">
                <Camera size={13} aria-hidden="true" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>

              {form.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, avatarDataUrl: '', avatarPreset: 'initials' }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#DC2626]/20"
                >
                  <Trash2 size={13} aria-hidden="true" /> Remove Photo
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1 block text-xs font-medium">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="prof-name"
                type="text"
                value={form.fullName || ''}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="mb-1 block text-xs font-medium">
                Email Address <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="prof-email"
                type="email"
                value={form.email || ''}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="prof-role" className="mb-1 block text-xs font-medium">
                Occupation / Role
              </label>
              <input
                id="prof-role"
                type="text"
                value={form.role || ''}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="prof-city" className="mb-1 block text-xs font-medium">
                City
              </label>
              <input
                id="prof-city"
                type="text"
                value={form.city || ''}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="prof-income" className="mb-1 block text-xs font-medium">
                Monthly Income Benchmark (₹)
              </label>
              <input
                id="prof-income"
                type="number"
                min="0"
                value={form.monthlyIncomeTarget || 0}
                onChange={(e) =>
                  setForm((p) => ({ ...p, monthlyIncomeTarget: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="prof-savings" className="mb-1 block text-xs font-medium">
                Target Savings Rate (%)
              </label>
              <input
                id="prof-savings"
                type="number"
                min="5"
                max="80"
                value={form.targetSavingsRate || 30}
                onChange={(e) =>
                  setForm((p) => ({ ...p, targetSavingsRate: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit">
              <Save size={15} /> Update Profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
