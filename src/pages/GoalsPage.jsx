import { useCallback, useMemo, useRef, useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import { EmptyGoalsIllustration } from '../components/illustrations/FinanceIllustrations';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { VisualHeroBanner } from '../components/ui/VisualHeroBanner';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR } from '../utils/formatters';

const BLANK_GOAL = {
  name: '',
  targetAmount: '',
  savedAmount: '0',
  targetDate: '2027-06-30',
  monthlyContribution: '',
  category: 'Safety Net',
};

export function GoalsPage() {
  const { goals, addGoal, contributeToGoal, deleteGoal } = useFinance();

  const [form, setForm] = useState(BLANK_GOAL);
  const [errors, setErrors] = useState({});
  const [contribInputs, setContribInputs] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const nameRef = useRef(null);

  const enrichedGoals = useMemo(() => {
    const now = new Date();
    return goals.map((g) => {
      const target = Number(g.targetAmount) || 0;
      const saved = Number(g.savedAmount) || 0;
      const remaining = Math.max(target - saved, 0);
      const percentage = target > 0 ? Math.min((saved / target) * 100, 100) : 0;

      const [y, m, d] = (g.targetDate || '2027-12-31').split('-').map(Number);
      const targetDt = new Date(y, m - 1, d);
      const monthsUntilTarget = Math.max(
        (targetDt.getFullYear() - now.getFullYear()) * 12 +
          (targetDt.getMonth() - now.getMonth()),
        1
      );
      const suggestedMonthly = remaining > 0 ? Math.ceil(remaining / monthsUntilTarget) : 0;

      const contrib = Number(g.monthlyContribution) || 0;
      let estimatedCompletion = 'Target reached';
      if (remaining > 0) {
        if (contrib > 0) {
          const monthsNeeded = Math.ceil(remaining / contrib);
          const estDate = new Date(now.getFullYear(), now.getMonth() + monthsNeeded, 1);
          estimatedCompletion = new Intl.DateTimeFormat('en-IN', {
            month: 'short',
            year: 'numeric',
          }).format(estDate);
        } else {
          estimatedCompletion = 'Set monthly contribution';
        }
      }

      return {
        ...g,
        remaining,
        percentage,
        suggestedMonthly,
        estimatedCompletion,
      };
    });
  }, [goals]);

  const totals = useMemo(() => {
    const totalSaved = enrichedGoals.reduce((s, g) => s + g.savedAmount, 0);
    const totalTarget = enrichedGoals.reduce((s, g) => s + g.targetAmount, 0);
    const monthlyCommitment = enrichedGoals.reduce(
      (s, g) => s + (g.remaining > 0 ? Number(g.monthlyContribution) || 0 : 0),
      0
    );
    return { totalSaved, totalTarget, monthlyCommitment };
  }, [enrichedGoals]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const nextErrors = {};
      if (!form.name.trim()) nextErrors.name = 'Goal name is required.';
      if (!form.targetAmount || Number(form.targetAmount) <= 0)
        nextErrors.targetAmount = 'Enter a positive target amount.';
      if (Number(form.savedAmount) < 0)
        nextErrors.savedAmount = 'Initial saved amount cannot be negative.';

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      await addGoal({
        name: form.name.trim(),
        targetAmount: Number(form.targetAmount),
        savedAmount: Number(form.savedAmount) || 0,
        targetDate: form.targetDate,
        monthlyContribution: Number(form.monthlyContribution) || 0,
        category: form.category,
      });
      setForm(BLANK_GOAL);
      setErrors({});
      nameRef.current?.focus();
    },
    [form, addGoal]
  );

  const handleAddContribution = useCallback(
    async (goalId) => {
      const val = Number(contribInputs[goalId]);
      if (!val || val <= 0) return;
      await contributeToGoal(goalId, val);
      setContribInputs((prev) => ({ ...prev, [goalId]: '' }));
    },
    [contribInputs, contributeToGoal]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="Goal-Based Wealth Planning"
        title="Turn Monthly Savings Into Measurable Milestones"
        description="Set target dates for emergency reserves, major purchases, and investments with automated completion estimates."
        imageSrc="/images/savings-growth.jpg"
        imageAlt="SpendWise savings jar and financial growth illustration"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Saved in Goals" value={formatINR(totals.totalSaved)} tone="success" icon={Target} />
        <StatCard label="Combined Target" value={formatINR(totals.totalTarget)} />
        <StatCard
          label="Monthly Goal Allocation"
          value={formatINR(totals.monthlyCommitment)}
          subtext="Tracked separately from expenses"
          tone="primary"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title="New Savings Goal"
          subtitle="Allocations remain separate from expenses to prevent double-counting"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="goal-name" className="mb-1 block text-xs font-medium">
                Goal Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                ref={nameRef}
                id="goal-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Emergency Fund, New Laptop"
                className={inputClass}
              />
              {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="goal-target" className="mb-1 block text-xs font-medium">
                  Target Amount (₹) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="goal-target"
                  type="number"
                  min="1"
                  value={form.targetAmount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, targetAmount: e.target.value }))
                  }
                  placeholder="150000"
                  className={`${inputClass} tabular-nums`}
                />
                {errors.targetAmount && (
                  <p className="mt-1 text-xs text-[#DC2626]">{errors.targetAmount}</p>
                )}
              </div>

              <div>
                <label htmlFor="goal-saved" className="mb-1 block text-xs font-medium">
                  Initial Saved (₹)
                </label>
                <input
                  id="goal-saved"
                  type="number"
                  min="0"
                  value={form.savedAmount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, savedAmount: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="goal-date" className="mb-1 block text-xs font-medium">
                  Target Date
                </label>
                <input
                  id="goal-date"
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm((p) => ({ ...p, targetDate: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="goal-monthly" className="mb-1 block text-xs font-medium">
                  Monthly Contribution (₹)
                </label>
                <input
                  id="goal-monthly"
                  type="number"
                  min="0"
                  value={form.monthlyContribution}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, monthlyContribution: e.target.value }))
                  }
                  placeholder="10000"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              <Plus size={15} /> Create Savings Goal
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {enrichedGoals.length === 0 ? (
            <EmptyState
              icon={Target}
              illustration={<EmptyGoalsIllustration />}
              title="No savings goals yet"
              description="Set up dedicated goals for an emergency fund, vacation, education, or vehicle."
            />
          ) : (
            enrichedGoals.map((goal) => (
              <Card key={goal.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold">{goal.name}</h3>
                      <Badge tone={goal.remaining === 0 ? 'success' : 'primary'}>
                        {goal.remaining === 0 ? 'Completed' : `${Math.round(goal.percentage)}%`}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#667085]">
                      Target date: {formatDate(goal.targetDate)} · Estimated completion:{' '}
                      <strong>{goal.estimatedCompletion}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDeleteId(goal.id)}
                    className="rounded-md p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    aria-label={`Delete ${goal.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E4E7EC] dark:bg-[#233040]">
                    <div
                      className="h-full rounded-full bg-[#0F766E] dark:bg-[#14B8A6]"
                      style={{ width: `${goal.percentage}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-[#667085]">Saved</span>
                      <p className="font-semibold tabular-nums">{formatINR(goal.savedAmount)}</p>
                    </div>
                    <div>
                      <span className="text-[#667085]">Remaining</span>
                      <p className="font-semibold tabular-nums">{formatINR(goal.remaining)}</p>
                    </div>
                    <div>
                      <span className="text-[#667085]">Planned Monthly</span>
                      <p className="font-semibold tabular-nums">
                        {formatINR(goal.monthlyContribution)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#667085]">Suggested Monthly</span>
                      <p className="font-semibold tabular-nums text-[#0F766E]">
                        {formatINR(goal.suggestedMonthly)}
                      </p>
                    </div>
                  </div>
                </div>

                {goal.remaining > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E4E7EC] pt-3 dark:border-[#233040]">
                    <input
                      type="number"
                      min="1"
                      placeholder="Contribution ₹"
                      value={contribInputs[goal.id] || ''}
                      onChange={(e) =>
                        setContribInputs((p) => ({ ...p, [goal.id]: e.target.value }))
                      }
                      aria-label={`Add contribution to ${goal.name}`}
                      className="h-9 w-44 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                    />
                    <Button
                      size="sm"
                      onClick={() => void handleAddContribution(goal.id)}
                    >
                      Record Contribution
                    </Button>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete savings goal?"
        description="This removes the goal tracker without affecting your transaction ledger."
        confirmLabel="Delete Goal"
        onConfirm={async () => {
          await deleteGoal(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
