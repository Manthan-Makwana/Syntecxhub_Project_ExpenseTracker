import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { formatINR } from '../utils/formatters';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

export const SafeToSpendCard = React.memo(function SafeToSpendCard({ safeToSpend }) {
  const { settings } = useFinance();
  void settings?.privacyMode;
  return (
    <Card
      title="Safe-to-Spend Daily Allowance"
      subtitle="Calculated after reserving upcoming bills & goal allocations"
      action={
        <Badge tone={safeToSpend.dailySafeToSpend > 0 ? 'primary' : 'warning'}>
          <ShieldCheck size={12} aria-hidden="true" />
          {safeToSpend.remainingDays} days left
        </Badge>
      }
    >
      <div className="rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] p-4 dark:border-[#0F766E]/40 dark:bg-[#0F766E]/15">
        <p className="text-sm font-medium text-[#182230] dark:text-[#F1F5F9]">
          You can safely spend{' '}
          <span className="font-semibold text-[#0F766E] tabular-nums dark:text-[#5EEAD4]">
            {formatINR(safeToSpend.dailySafeToSpend)}
          </span>{' '}
          per day for the remainder of this month.
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-lg border border-[#E4E7EC] p-2.5 dark:border-[#233040]">
          <dt className="text-[#667085] dark:text-[#94A3B8]">Available Balance</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#182230] dark:text-[#F1F5F9]">
            {formatINR(safeToSpend.availableBalance)}
          </dd>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] p-2.5 dark:border-[#233040]">
          <dt className="text-[#667085] dark:text-[#94A3B8]">Remaining Budget</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#182230] dark:text-[#F1F5F9]">
            {formatINR(safeToSpend.remainingMonthlyBudget)}
          </dd>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] p-2.5 dark:border-[#233040]">
          <dt className="text-[#667085] dark:text-[#94A3B8]">Due Recurring Bills</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#D97706]">
            −{formatINR(safeToSpend.upcomingRecurringThisMonth)}
          </dd>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] p-2.5 dark:border-[#233040]">
          <dt className="text-[#667085] dark:text-[#94A3B8]">Goal Reserve</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
            −{formatINR(safeToSpend.plannedSavingsReserve)}
          </dd>
        </div>
      </dl>
    </Card>
  );
});
