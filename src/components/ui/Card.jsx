import React from 'react';

export const Card = React.memo(function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  bodyClassName = '',
}) {
  return (
    <section
      className={`rounded-xl border border-[#E2E8F0] bg-white shadow-xs transition-colors dark:border-[#1E293B] dark:bg-[#111827] ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 dark:border-[#1E293B]">
          <div>
            {title && (
              <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={`p-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
});
