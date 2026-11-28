import React from 'react';

export function EmptyTransactionsIllustration({ className = 'h-28 w-36' }) {
  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="24" y="18" width="132" height="94" rx="14" className="fill-[#D1FAE5]/55 dark:fill-[#064E3B]/40" />
      <rect x="38" y="30" width="104" height="72" rx="10" className="fill-white stroke-[#E2E8F0] dark:fill-[#111827] dark:stroke-[#1E293B]" strokeWidth="1.5" />
      <rect x="52" y="45" width="46" height="8" rx="4" fill="#059669" fillOpacity="0.85" />
      <rect x="108" y="45" width="20" height="8" rx="4" className="fill-[#CBD5E1] dark:fill-[#334155]" />
      <rect x="52" y="62" width="60" height="6" rx="3" className="fill-[#E2E8F0] dark:fill-[#1E293B]" />
      <rect x="52" y="75" width="40" height="6" rx="3" className="fill-[#E2E8F0] dark:fill-[#1E293B]" />
      <circle cx="128" cy="86" r="14" fill="#059669" />
      <path d="M128 80V92M122 86H134" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyBudgetsIllustration({ className = 'h-28 w-36' }) {
  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="90" cy="65" r="48" className="fill-[#D1FAE5]/60 dark:fill-[#064E3B]/35" />
      <rect x="44" y="40" width="92" height="54" rx="10" className="fill-white stroke-[#E2E8F0] dark:fill-[#111827] dark:stroke-[#1E293B]" strokeWidth="1.5" />
      <rect x="56" y="54" width="68" height="7" rx="3.5" className="fill-[#E2E8F0] dark:fill-[#1E293B]" />
      <rect x="56" y="54" width="42" height="7" rx="3.5" fill="#059669" />
      <rect x="56" y="70" width="68" height="7" rx="3.5" className="fill-[#E2E8F0] dark:fill-[#1E293B]" />
      <rect x="56" y="70" width="54" height="7" rx="3.5" fill="#10B981" />
    </svg>
  );
}

export function EmptyGoalsIllustration({ className = 'h-28 w-36' }) {
  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="90" cy="66" r="44" className="fill-[#D1FAE5]/55 dark:fill-[#064E3B]/40" />
      <circle cx="90" cy="66" r="30" className="fill-white stroke-[#059669]" strokeWidth="3" />
      <circle cx="90" cy="66" r="16" stroke="#10B981" strokeWidth="3" />
      <circle cx="90" cy="66" r="5" fill="#059669" />
      <path d="M122 34L94 62M122 34H111M122 34V45" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="dark:stroke-[#F8FAFC]" />
    </svg>
  );
}

export function EmptyReportsIllustration({ className = 'h-28 w-36' }) {
  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="28" y="20" width="124" height="90" rx="14" className="fill-[#D1FAE5]/55 dark:fill-[#064E3B]/35" />
      <rect x="42" y="32" width="96" height="66" rx="10" className="fill-white stroke-[#E2E8F0] dark:fill-[#111827] dark:stroke-[#1E293B]" strokeWidth="1.5" />
      <rect x="56" y="70" width="12" height="16" rx="3" fill="#A7F3D0" />
      <rect x="74" y="58" width="12" height="28" rx="3" fill="#34D399" />
      <rect x="92" y="48" width="12" height="38" rx="3" fill="#059669" />
      <rect x="110" y="62" width="12" height="24" rx="3" fill="#0F172A" className="dark:fill-[#64748B]" />
    </svg>
  );
}

export function WalletCardIllustration({ className = 'h-16 w-24' }) {
  return (
    <svg
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="8" y="16" width="96" height="56" rx="10" fill="#0F172A" />
      <rect x="18" y="10" width="84" height="52" rx="10" fill="#059669" />
      <rect x="28" y="24" width="22" height="15" rx="3" fill="#D1FAE5" />
      <circle cx="84" cy="48" r="6" fill="#34D399" fillOpacity="0.85" />
      <circle cx="75" cy="48" r="6" fill="#A7F3D0" fillOpacity="0.85" />
    </svg>
  );
}

export function FinancialGrowthIllustration({ className = 'h-20 w-28' }) {
  return (
    <svg
      viewBox="0 0 140 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="10" y="10" width="120" height="70" rx="12" className="fill-[#D1FAE5]/55 dark:fill-[#064E3B]/35" />
      <path d="M24 64L48 48L68 54L96 28L114 34" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="96" cy="28" r="4.5" fill="#059669" />
      <circle cx="68" cy="54" r="3.5" fill="#10B981" />
      <circle cx="48" cy="48" r="3.5" fill="#10B981" />
    </svg>
  );
}

export function CalculatorHubIllustration({ className = 'h-36 w-full max-w-[260px]' }) {
  return (
    <svg
      viewBox="0 0 260 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="18" y="14" width="108" height="122" rx="14" fill="#0F172A" />
      <rect x="28" y="24" width="88" height="28" rx="6" fill="#1E293B" />
      <rect x="64" y="34" width="42" height="8" rx="4" fill="#34D399" />
      <rect x="28" y="62" width="18" height="14" rx="4" fill="#334155" />
      <rect x="51" y="62" width="18" height="14" rx="4" fill="#334155" />
      <rect x="74" y="62" width="18" height="14" rx="4" fill="#334155" />
      <rect x="97" y="62" width="19" height="14" rx="4" fill="#059669" />
      <rect x="28" y="82" width="18" height="14" rx="4" fill="#334155" />
      <rect x="51" y="82" width="18" height="14" rx="4" fill="#334155" />
      <rect x="74" y="82" width="18" height="14" rx="4" fill="#334155" />
      <rect x="97" y="82" width="19" height="14" rx="4" fill="#059669" />
      <rect x="28" y="102" width="41" height="18" rx="4" fill="#334155" />
      <rect x="74" y="102" width="42" height="18" rx="4" fill="#10B981" />

      <rect x="142" y="22" width="100" height="54" rx="12" className="fill-white dark:fill-[#1E293B]" stroke="#D1FAE5" strokeWidth="1.5" />
      <rect x="154" y="54" width="12" height="12" rx="3" fill="#A7F3D0" />
      <rect x="172" y="44" width="12" height="22" rx="3" fill="#34D399" />
      <rect x="190" y="34" width="12" height="32" rx="3" fill="#059669" />
      <rect x="208" y="28" width="12" height="38" rx="3" fill="#0F172A" />

      <circle cx="192" cy="108" r="24" fill="#D1FAE5" />
      <path d="M192 84A24 24 0 0 1 214 118" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
      <circle cx="192" cy="108" r="11" fill="#059669" />
    </svg>
  );
}

export function BudgetPlanningIllustration({ className = 'h-36 w-full max-w-[260px]' }) {
  return (
    <svg
      viewBox="0 0 260 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="16" y="18" width="164" height="114" rx="14" className="fill-white dark:fill-[#1E293B]" stroke="#D1FAE5" strokeWidth="1.5" />
      <rect x="30" y="34" width="68" height="8" rx="4" fill="#0F172A" />
      <rect x="30" y="52" width="136" height="10" rx="5" fill="#E2E8F0" />
      <rect x="30" y="52" width="96" height="10" rx="5" fill="#059669" />
      <rect x="30" y="76" width="136" height="10" rx="5" fill="#E2E8F0" />
      <rect x="30" y="76" width="64" height="10" rx="5" fill="#10B981" />
      <rect x="30" y="100" width="136" height="10" rx="5" fill="#E2E8F0" />
      <rect x="30" y="100" width="114" height="10" rx="5" fill="#34D399" />

      <path d="M210 24L238 36V66C238 86 225 102 210 110C195 102 182 86 182 66V36L210 24Z" fill="#059669" />
      <path d="M200 66L207 73L222 57" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InsightsForecastIllustration({ className = 'h-36 w-full max-w-[260px]' }) {
  return (
    <svg
      viewBox="0 0 260 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="14" y="18" width="232" height="114" rx="14" className="fill-white dark:fill-[#1E293B]" stroke="#D1FAE5" strokeWidth="1.5" />
      <path d="M32 106L74 84L112 94L156 54L194 64L226 36" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 106L74 84L112 94L156 54L194 64L226 36V116H32V106Z" fill="#10B981" fillOpacity="0.14" />
      <circle cx="74" cy="84" r="4.5" fill="#10B981" />
      <circle cx="156" cy="54" r="5" fill="#059669" />
      <circle cx="226" cy="36" r="5.5" fill="#0F172A" stroke="#34D399" strokeWidth="2.5" />
      <rect x="30" y="30" width="52" height="18" rx="9" fill="#D1FAE5" />
      <circle cx="42" cy="39" r="4" fill="#059669" />
      <rect x="50" y="36" width="24" height="6" rx="3" fill="#065F46" />
    </svg>
  );
}

export function NotFoundIllustration({ className = 'mx-auto h-32 w-44' }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="24" y="16" width="108" height="86" rx="12" className="fill-[#F8FAFC] dark:fill-[#1E293B]" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="40" y="34" width="54" height="8" rx="4" fill="#CBD5E1" />
      <rect x="40" y="50" width="74" height="7" rx="3.5" fill="#E2E8F0" />
      <rect x="40" y="64" width="44" height="7" rx="3.5" fill="#E2E8F0" />
      <circle cx="122" cy="72" r="24" fill="#D1FAE5" stroke="#059669" strokeWidth="3" />
      <path d="M139 89L154 104" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
      <path d="M115 65L129 79M129 65L115 79" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export const AVATAR_PRESETS = [
  { id: 'initials', label: 'Initials' },
  { id: 'emerald-wallet', label: 'Emerald Wallet' },
  { id: 'growth-pulse', label: 'Growth Pulse' },
  { id: 'navy-shield', label: 'Trust Shield' },
];

export function PresetAvatar({ presetId, initials = 'SP', sizeClass = 'h-14 w-14' }) {
  if (presetId === 'emerald-wallet') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${sizeClass} rounded-xl`} aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#059669" />
        <rect x="10" y="16" width="28" height="18" rx="4" fill="#FFFFFF" />
        <rect x="26" y="22" width="12" height="6" rx="3" fill="#0F172A" />
        <circle cx="29" cy="25" r="1.5" fill="#34D399" />
      </svg>
    );
  }
  if (presetId === 'growth-pulse') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${sizeClass} rounded-xl`} aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#0F172A" />
        <path d="M10 32L19 23L26 27L38 15" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="38" cy="15" r="3" fill="#10B981" />
      </svg>
    );
  }
  if (presetId === 'navy-shield') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${sizeClass} rounded-xl`} aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#065F46" />
        <path d="M24 10L36 15V24C36 31 30.8 36.6 24 39C17.2 36.6 12 31 12 24V15L24 10Z" fill="#34D399" />
        <path d="M19 24L22.5 27.5L29.5 20.5" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <div className={`flex ${sizeClass} items-center justify-center rounded-xl bg-[#059669] font-semibold text-white`}>
      {initials}
    </div>
  );
}
