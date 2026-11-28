import { useCallback, useMemo, useRef, useState } from 'react';
import { Edit3, PiggyBank, Plus, Trash2 } from 'lucide-react';
import {
  BudgetPlanningIllustration,
  EmptyBudgetsIllustration,
} from '../components/illustrations/FinanceIllustrations';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { VisualHeroBanner } from '../components/ui/VisualHeroBanner';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR } from '../utils/formatters';

const DEFAULT_FORM = {
  name: '',
  category: 'Food & Groceries',
  amount: '',
  startDate: '2026-11-01',
  endDate: '2026-11-30',
  alertThreshold: '80',
};

export function BudgetsPage() {
  const {
    categories,
    budgetStatuses,
    addBudget,
    updateBudget,
    deleteBudget,
  } = useFinance();

  const [form, setForm] = useState(DEFAULT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const nameRef = useRef(null);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const totals = useMemo(() => {
    const allocated = budgetStatuses.reduce((s, b) => s + b.amount, 0);
    const spent = budgetStatuses.reduce((s, b) => s + b.spent, 0);
    const remaining = Math.max(allocated - spent, 0);
    const exceededCount = budgetStatuses.filter((b) => b.status === 'exceeded').length;
    return { allocated, spent, remaining, exceededCount };
  }, [budgetStatuses]);

  const handleEdit = useCallback((b) => {
    setEditingId(b.id);
    setForm({
      name: b.name,
      category: b.category,
      amount: String(b.amount),
      startDate: b.startDate,
      endDate: b.endDate,
      alertThreshold: String(b.alertThreshold),
    });
    setErrors({});
    nameRef.current?.focus();
  }, []);

  const handleReset = useCallback(() => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setErrors({});
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const nextErrors = {};
      if (!form.name.trim()) nextErrors.name = 'Budget name is required.';
      if (!form.amount || Number(form.amount) <= 0)
        nextErrors.amount = 'Enter a valid budget limit.';
      if (!form.startDate || !form.endDate || form.endDate < form.startDate)
        nextErrors.endDate = 'End date must be on or after start date.';
      const threshold = Number(form.alertThreshold);
      if (Number.isNaN(threshold) || threshold < 10 || threshold > 100)
        nextErrors.alertThreshold = 'Threshold must be between 10% and 100%.';

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      setIsSaving(true);
      try {
        const payload = {
          name: form.name.trim(),
          category: form.category,
          amount: Number(form.amount),
          startDate: form.startDate,
          endDate: form.endDate,
          alertThreshold: threshold,
        };
        if (editingId) await updateBudget(editingId, payload);
        else await addBudget(payload);
        handleReset();
      } finally {
        setIsSaving(false);
      }
    },
    [form, editingId, updateBudget, addBudget, handleReset]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="Category Spending Limits"
        title="Proactive Monthly Budget Controls"
        description="Set category spending caps, track real-time utilization synced from your ledger, and receive early threshold alerts before overspending."
        illustration={<BudgetPlanningIllustration />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Allocated Budgets" value={formatINR(totals.allocated)} icon={PiggyBank} />
        <StatCard label="Amount Spent" value={formatINR(totals.spent)} tone="primary" />
        <StatCard label="Remaining Budget" value={formatINR(totals.remaining)} tone="success" />
        <StatCard
          label="Budget Alerts"
          value={String(totals.exceededCount)}
          subtext="Categories over 100% limit"
          tone={totals.exceededCount > 0 ? 'danger' : 'default'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title={editingId ? 'Edit Budget' : 'Create Category Budget'}
          subtitle="Spending automatically syncs from your ledger"
        >
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="bud-name" className="mb-1 block text-xs font-medium">
                Budget Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                ref={nameRef}
                id="bud-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Monthly Dining Cap"
                className={inputClass}
              />
              {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="bud-category" className="mb-1 block text-xs font-medium">
                Category
              </label>
              <select
                id="bud-category"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={inputClass}
              >
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bud-amount" className="mb-1 block text-xs font-medium">
                  Budget Amount (₹) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="bud-amount"
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  placeholder="9000"
                  className={`${inputClass} tabular-nums`}
                />
                {errors.amount && <p className="mt-1 text-xs text-[#DC2626]">{errors.amount}</p>}
              </div>

              <div>
                <label htmlFor="bud-threshold" className="mb-1 block text-xs font-medium">
                  Alert Threshold (%)
                </label>
                <input
                  id="bud-threshold"
                  type="number"
                  min="10"
                  max="100"
                  value={form.alertThreshold}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, alertThreshold: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
                {errors.alertThreshold && (
                  <p className="mt-1 text-xs text-[#DC2626]">{errors.alertThreshold}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bud-start" className="mb-1 block text-xs font-medium">
                  Start Date
                </label>
                <input
                  id="bud-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="bud-end" className="mb-1 block text-xs font-medium">
                  End Date
                </label>
                <input
                  id="bud-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </div>
            {errors.endDate && <p className="text-xs text-[#DC2626]">{errors.endDate}</p>}

            <div className="flex justify-end gap-2 pt-1">
              {editingId && (
                <Button variant="secondary" onClick={handleReset}>
                  Cancel
                </Button>
              )}
              <Button type="submit" disabled={isSaving}>
                <Plus size={15} />
                {editingId ? 'Save Changes' : 'Create Budget'}
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {budgetStatuses.length === 0 ? (
            <EmptyState
              icon={PiggyBank}
              illustration={<EmptyBudgetsIllustration />}
              title="No budgets configured"
              description="Create your first category budget to monitor spending thresholds."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {budgetStatuses.map((b) => {
                const barClass =
                  b.status === 'exceeded'
                    ? 'bg-[#DC2626]'
                    : b.status === 'warning'
                      ? 'bg-[#D97706]'
                      : 'bg-[#16A34A]';
                const badgeTone =
                  b.status === 'exceeded'
                    ? 'danger'
                    : b.status === 'warning'
                      ? 'warning'
                      : 'success';
                const statusLabel =
                  b.status === 'exceeded'
                    ? 'Exceeded'
                    : b.status === 'warning'
                      ? 'Near Limit'
                      : 'On Track';

                return (
                  <Card key={b.id}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold">{b.name}</h3>
                        <p className="text-xs text-[#667085]">
                          {b.category} · {formatDate(b.startDate, 'short')} –{' '}
                          {formatDate(b.endDate, 'short')}
                        </p>
                      </div>
                      <Badge tone={badgeTone}>{statusLabel}</Badge>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="tabular-nums font-medium">
                          {formatINR(b.spent)} spent
                        </span>
                        <span className="tabular-nums text-[#667085]">
                          of {formatINR(b.amount)} ({Math.round(b.percentage)}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4E7EC] dark:bg-[#233040]">
                        <div
                          className={`h-full rounded-full transition-all ${barClass}`}
                          style={{ width: `${Math.min(b.percentage, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E4E7EC] pt-3 text-xs dark:border-[#233040]">
                      <div className="space-y-0.5">
                        <p className="tabular-nums font-medium">
                          {b.overage > 0
                            ? `${formatINR(b.overage)} over limit`
                            : `${formatINR(b.remaining)} remaining`}
                        </p>
                        <p className="text-[#667085]">
                          {b.daysRemaining} day(s) left · Alert at {b.alertThreshold}%
                        </p>
                      </div>

                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(b)}
                          className="rounded-md p-1.5 text-[#667085] hover:bg-[#F2F4F7] dark:hover:bg-[#17212C]"
                          aria-label={`Edit ${b.name}`}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(b.id)}
                          className="rounded-md p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          aria-label={`Delete ${b.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete budget?"
        description="Removing this budget stops tracking alerts for this category period without deleting your transactions."
        confirmLabel="Delete Budget"
        onConfirm={async () => {
          await deleteBudget(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
