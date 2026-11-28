export function SpendwiseLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="swWalletBg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0C6B35" />
          <stop offset="100%" stopColor="#043018" />
        </linearGradient>
        <linearGradient id="swBarLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#84E848" />
          <stop offset="100%" stopColor="#46B828" />
        </linearGradient>
        <linearGradient id="swBarMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5CD334" />
          <stop offset="100%" stopColor="#269A1B" />
        </linearGradient>
        <linearGradient id="swBarDeep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#32B824" />
          <stop offset="100%" stopColor="#147C15" />
        </linearGradient>
      </defs>

      {/* Rounded emerald squircle background */}
      <rect width="64" height="64" rx="15" fill="url(#swWalletBg)" />

      {/* Back banknote peeking out */}
      <path
        d="M17.5 22.5L40.5 11.2C42.1 10.4 44.1 11.1 44.8 12.7L46.4 16.2L19.2 24.5L17.5 22.5Z"
        fill="#A4F27E"
      />
      {/* Front banknote peeking out */}
      <path
        d="M16 23.2L44.2 15.2C45.9 14.7 47.7 15.8 48.1 17.5L49 21.2L16.5 24.8L16 23.2Z"
        fill="#7CE356"
      />

      {/* White wallet body */}
      <path
        d="M13 24.5C13 22.0147 15.0147 20 17.5 20H47.5C49.9853 20 52 22.0147 52 24.5V45.5C52 47.9853 49.9853 50 47.5 50H17.5C15.0147 50 13 47.9853 13 45.5V24.5Z"
        fill="#FFFFFF"
      />

      {/* Subtle wallet top rim shadow */}
      <path
        d="M17.5 20H47.5C49.5 20 51.2 21.3 51.8 23.1H17.2C15.4 23.1 14 24.3 13.3 25.8V24.5C13.3 22.0 15.2 20 17.5 20Z"
        fill="#E6F5EA"
      />

      {/* Ascending bar chart inside wallet */}
      <rect x="20" y="38.5" width="5.2" height="6.5" rx="1.6" fill="url(#swBarLight)" />
      <rect x="27" y="34" width="5.2" height="11" rx="1.6" fill="url(#swBarMid)" />
      <rect x="34" y="29" width="5.2" height="16" rx="1.6" fill="url(#swBarDeep)" />

      {/* Wallet clasp & circular button */}
      <path
        d="M42.5 31.5H52.8V40.5H42.5C40.0147 40.5 38 38.4853 38 36C38 33.5147 40.0147 31.5 42.5 31.5Z"
        fill="#084421"
      />
      <circle cx="42.8" cy="36" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}

export function SpendwiseBrand({ compact = false }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <SpendwiseLogo className="h-9 w-9 shrink-0" />
      <div className={compact ? 'hidden sm:block' : 'block'}>
        <div className="relative inline-flex items-baseline leading-none">
          <span className="text-[17px] font-bold tracking-tight text-[#0F1E22] dark:text-[#F1F5F9]">
            Spend
          </span>
          <span className="relative text-[17px] font-bold tracking-tight text-[#15801D] dark:text-[#4ADE80]">
            Wise
            <svg
              viewBox="0 0 64 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mt-0.5 block h-1.5 w-full"
              aria-hidden="true"
            >
              <path
                d="M2 5.5C19 1.2 44 1.2 62 4.8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>
        <span className="mt-0.5 block text-[9.5px] font-medium tracking-wide text-[#667085] dark:text-[#94A3B8]">
          Spend Smart. Save More.
        </span>
      </div>
    </div>
  );
}
