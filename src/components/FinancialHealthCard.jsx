import React from 'react';
import { Activity } from 'lucide-react';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

export const FinancialHealthCard = React.memo(function FinancialHealthCard({
  healthScore,
  compact = false,
}) {
  const tone =
    healthScore.overallScore >= 80
      ? 'success'
      : healthScore.overallScore >= 60
        ? 'primary'
        : healthScore.overallScore >= 45
          ? 'warning'
          : 'danger';

  return (
    <Card
      title="Financial Health Score"
      subtitle="Illustrative personal budgeting score (not an official credit score)"
      action={
        <Badge tone={tone}>
          <Activity size={12} aria-hidden="true" />
          {healthScore.rating}
        </Badge>
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] dark:border-[#233040] dark:bg-[#0B1117]">
          <span className="text-3xl font-semibold tabular-nums text-[#182230] dark:text-[#F1F5F9]">
            {healthScore.overallScore}
          </span>
          <span className="text-[11px] text-[#667085] dark:text-[#94A3B8]">
            out of 100
          </span>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          {healthScore.components.map((comp) => {
            const pct = Math.round((comp.score / comp.maxScore) * 100);
            return (
              <div key={comp.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#182230] dark:text-[#F1F5F9]">
                    {comp.label}
                  </span>
                  <span className="shrink-0 tabular-nums text-[#667085] dark:text-[#94A3B8]">
                    {comp.score}/{comp.maxScore}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E7EC] dark:bg-[#233040]">
                  <div
                    className="h-full rounded-full bg-[#0F766E] dark:bg-[#14B8A6]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {!compact && (
                  <p className="text-[11px] text-[#667085] dark:text-[#94A3B8]">
                    {comp.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {!compact && (
        <div className="mt-5 space-y-2 border-t border-[#E4E7EC] pt-4 dark:border-[#233040]">
          <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
            <strong className="font-medium text-[#182230] dark:text-[#F1F5F9]">
              Formula:
            </strong>{' '}
            {healthScore.formulaSummary}
          </p>
          <ul className="space-y-1 text-xs text-[#182230] dark:text-[#CBD5E1]">
            {healthScore.suggestions.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
});
