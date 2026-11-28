import React from 'react';

const TONE_MAP = {
  neutral:
    'bg-[#F1F5F9] text-[#334155] border-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:border-[#334155]',
  primary:
    'bg-[#D1FAE5]/60 text-[#059669] border-[#A7F3D0] dark:bg-[#059669]/20 dark:text-[#34D399] dark:border-[#059669]/40',
  success:
    'bg-[#D1FAE5]/60 text-[#059669] border-[#A7F3D0] dark:bg-[#059669]/20 dark:text-[#34D399] dark:border-[#059669]/40',
  danger:
    'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA] dark:bg-[#DC2626]/20 dark:text-[#F87171] dark:border-[#DC2626]/40',
  warning:
    'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A] dark:bg-[#D97706]/20 dark:text-[#FBBF24] dark:border-[#D97706]/40',
};

export const Badge = React.memo(function Badge({
  children,
  tone = 'neutral',
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${TONE_MAP[tone] || TONE_MAP.neutral} ${className}`}
    >
      {children}
    </span>
  );
});
