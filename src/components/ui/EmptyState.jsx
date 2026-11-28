import React from 'react';
import { Button } from './Button';

export const EmptyState = React.memo(function EmptyState({
  icon: Icon,
  illustration = null,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-6 py-12 text-center dark:border-[#1E293B] dark:bg-[#111827]/60">
      {illustration ? (
        <div className="mb-3 flex items-center justify-center">{illustration}</div>
      ) : Icon ? (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#94A3B8]">
          <Icon size={20} aria-hidden="true" />
        </div>
      ) : null}
      <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-[#64748B] dark:text-[#94A3B8]">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button className="mt-4" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
});

export function PageSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading financial workspace">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 animate-pulse rounded-xl border border-[#E4E7EC] bg-white p-5 dark:border-[#233040] dark:bg-[#121A23]"
          >
            <div className="h-3 w-24 rounded bg-[#E4E7EC] dark:bg-[#233040]" />
            <div className="mt-4 h-6 w-32 rounded bg-[#E4E7EC] dark:bg-[#233040]" />
            <div className="mt-3 h-3 w-20 rounded bg-[#F2F4F7] dark:bg-[#17212C]" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-xl border border-[#E4E7EC] bg-white lg:col-span-2 dark:border-[#233040] dark:bg-[#121A23]" />
        <div className="h-72 animate-pulse rounded-xl border border-[#E4E7EC] bg-white dark:border-[#233040] dark:bg-[#121A23]" />
      </div>
    </div>
  );
}
