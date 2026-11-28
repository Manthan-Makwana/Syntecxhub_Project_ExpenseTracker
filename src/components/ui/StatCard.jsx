import React from 'react';
import { motion } from 'framer-motion';

export const StatCard = React.memo(function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'default',
  badge,
}) {
  const toneColor =
    tone === 'success'
      ? 'text-[#059669] dark:text-[#34D399]'
      : tone === 'danger'
        ? 'text-[#DC2626] dark:text-[#F87171]'
        : tone === 'warning'
          ? 'text-[#D97706] dark:text-[#FBBF24]'
          : tone === 'primary'
            ? 'text-[#059669] dark:text-[#10B981]'
            : 'text-[#0F172A] dark:text-[#F8FAFC]';

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-[#1E293B] dark:bg-[#111827]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
          {label}
        </span>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#A7F3D0]/70 bg-[#D1FAE5]/50 text-[#059669] dark:border-[#1E293B] dark:bg-[#1E293B] dark:text-[#10B981]">
            <Icon size={16} aria-hidden="true" />
          </span>
        )}
      </div>

      <div className={`mt-3 break-words text-lg font-semibold leading-tight tabular-nums sm:text-xl ${toneColor}`}>
        {value}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {subtext && (
          <span className="text-xs leading-snug text-[#64748B] dark:text-[#94A3B8]">
            {subtext}
          </span>
        )}
        {badge}
      </div>
    </motion.article>
  );
});
