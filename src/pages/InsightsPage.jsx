import { useCallback, useMemo, useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FinancialHealthCard } from '../components/FinancialHealthCard';
import { InsightsForecastIllustration } from '../components/illustrations/FinanceIllustrations';
import { SafeToSpendCard } from '../components/SafeToSpendCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { VisualHeroBanner } from '../components/ui/VisualHeroBanner';
import { useFinance } from '../hooks/useFinance';
import { simulatePurchase } from '../utils/financeEngine';
import { formatINR, getTodayIso } from '../utils/formatters';

export function InsightsPage() {
  const {
    transactions,
    categories,
    budgets,
    goals,
    settings,
    safeToSpend,
    insights,
    healthScore,
    addTransaction,
  } = useFinance();

  const navigate = useNavigate();

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const [simForm, setSimForm] = useState({
    productName: 'Noise-Canceling Headphones',
    amount: '12500',
    category: 'Shopping & Lifestyle',
    plannedDate: getTodayIso(),
  });
  const [confirmCommit, setConfirmCommit] = useState(false);

  const simulation = useMemo(
    () =>
      simulatePurchase({
        purchaseAmount: simForm.amount,
        category: simForm.category,
        plannedDate: simForm.plannedDate,
        safeToSpend,
        budgets,
        transactions,
        goals,
        settings,
      }),
    [simForm, safeToSpend, budgets, transactions, goals, settings]
  );

  const handleCommitPurchase = useCallback(async () => {
    if (!simForm.productName.trim() || simulation.amount <= 0) return;
    const created = await addTransaction({
      type: 'expense',
      title: simForm.productName.trim(),
      amount: simulation.amount,
      category: simForm.category,
      date: simForm.plannedDate || getTodayIso(),
      paymentMethod: 'UPI',
      account: 'HDFC Savings',
      merchant: '',
      notes: 'Converted from What-If Expense Simulator',
      tags: ['planned-purchase'],
      isRecurring: false,
      receiptName: '',
    });
    setConfirmCommit(false);
    navigate(`/transactions/${created.id}`);
  }, [simForm, simulation.amount, addTransaction, navigate]);

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="Financial Intelligence & What-If Lab"
        title="Data-Backed Insights & Purchase Impact"
        description="Every insight, health score, and Safe-to-Spend allowance is computed directly from your actual ledger history—never guessed."
        illustration={<InsightsForecastIllustration />}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SafeToSpendCard safeToSpend={safeToSpend} />
        <FinancialHealthCard healthScore={healthScore} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Rule-Based Smart Spending Insights */}
        <Card
          className="lg:col-span-2"
          title="Rule-Based Spending Insights"
          subtitle="Computed deterministically from your recorded transactions"
        >
          <ul className="space-y-3">
            {insights.map((ins) => {
              const tone =
                ins.severity === 'danger'
                  ? 'danger'
                  : ins.severity === 'warning'
                    ? 'warning'
                    : 'primary';
              return (
                <li
                  key={ins.id}
                  className="rounded-lg border border-[#E4E7EC] p-3.5 dark:border-[#233040]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lightbulb
                        size={15}
                        className="shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <h3 className="text-xs font-semibold text-[#182230] dark:text-[#F1F5F9]">
                        {ins.title}
                      </h3>
                    </div>
                    <Badge tone={tone}>{ins.metric}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-[#667085] dark:text-[#94A3B8]">
                    {ins.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Interactive What-If Expense Simulator */}
        <Card
          className="lg:col-span-3"
          title="“What If I Buy This?” Expense Simulator"
          subtitle="Preview balance, budget, daily allowance, and goal impact before spending"
          action={
            <Badge tone={simulation.exceedsLimits ? 'warning' : 'success'}>
              <Calculator size={12} />
              {simulation.exceedsLimits ? 'Exceeds Limits' : 'Within Limits'}
            </Badge>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sim-name" className="mb-1 block text-xs font-medium">
                Product or Purchase Name
              </label>
              <input
                id="sim-name"
                type="text"
                value={simForm.productName}
                onChange={(e) =>
                  setSimForm((p) => ({ ...p, productName: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="sim-amount" className="mb-1 block text-xs font-medium">
                Purchase Amount (₹)
              </label>
              <input
                id="sim-amount"
                type="number"
                min="0"
                value={simForm.amount}
                onChange={(e) =>
                  setSimForm((p) => ({ ...p, amount: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="sim-cat" className="mb-1 block text-xs font-medium">
                Category
              </label>
              <select
                id="sim-cat"
                value={simForm.category}
                onChange={(e) =>
                  setSimForm((p) => ({ ...p, category: e.target.value }))
                }
                className={inputClass}
              >
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sim-date" className="mb-1 block text-xs font-medium">
                Planned Purchase Date
              </label>
              <input
                id="sim-date"
                type="date"
                value={simForm.plannedDate}
                onChange={(e) =>
                  setSimForm((p) => ({ ...p, plannedDate: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>

          {/* Simulation Results */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3.5 dark:border-[#233040] dark:bg-[#0B1117]">
              <span className="text-xs text-[#667085]">Balance After Purchase</span>
              <p
                className={`mt-1 text-lg font-semibold tabular-nums ${
                  simulation.remainingBalanceAfter < 0 ? 'text-[#DC2626]' : ''
                }`}
              >
                {formatINR(simulation.remainingBalanceAfter)}
              </p>
            </div>

            <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3.5 dark:border-[#233040] dark:bg-[#0B1117]">
              <span className="text-xs text-[#667085]">Updated Daily Allowance</span>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                {formatINR(simulation.updatedDailyAllowance)}/day
              </p>
              <span className="text-[11px] text-[#667085]">
                Drop of {formatINR(simulation.allowanceDrop)}/day
              </span>
            </div>

            <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3.5 dark:border-[#233040] dark:bg-[#0B1117]">
              <span className="text-xs text-[#667085]">Savings Goal Impact</span>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {simulation.primaryGoal
                  ? `+${simulation.goalDelayMonths} mo`
                  : 'No active goal'}
              </p>
              {simulation.primaryGoal && (
                <span className="block truncate text-[11px] text-[#667085]">
                  Delay on {simulation.primaryGoal.name}
                </span>
              )}
            </div>
          </div>

          {simulation.budgetImpact && (
            <div className="mt-4 rounded-lg border border-[#E4E7EC] p-3.5 text-xs dark:border-[#233040]">
              <div className="flex justify-between">
                <span className="font-medium">
                  {simulation.budgetImpact.budgetName} Budget Impact
                </span>
                <span className="tabular-nums">
                  {formatINR(simulation.budgetImpact.projectedSpent)} /{' '}
                  {formatINR(simulation.budgetImpact.limit)} (
                  {Math.round(simulation.budgetImpact.projectedPercentage)}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E4E7EC] dark:bg-[#233040]">
                <div
                  className={`h-full rounded-full ${
                    simulation.budgetImpact.willExceed ? 'bg-[#DC2626]' : 'bg-[#0F766E]'
                  }`}
                  style={{
                    width: `${Math.min(simulation.budgetImpact.projectedPercentage, 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {simulation.warnings.length > 0 ? (
            <div className="mt-4 space-y-1.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E] dark:border-[#D97706]/40 dark:bg-[#D97706]/10 dark:text-[#FBBF24]">
              {simulation.warnings.map((w, i) => (
                <p key={i} className="flex items-start gap-2">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#166534] dark:border-[#16A34A]/40 dark:bg-[#16A34A]/15 dark:text-[#4ADE80]">
              <CheckCircle2 size={15} />
              <span>
                This simulated purchase stays within your configured balance and budget thresholds.
              </span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7EC] pt-4 dark:border-[#233040]">
            <p className="text-xs text-[#667085]">
              Simulation only — no transaction is saved until you confirm.
            </p>
            <Button
              disabled={simulation.amount <= 0 || !simForm.productName.trim()}
              onClick={() => setConfirmCommit(true)}
            >
              Record as Actual Transaction
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmCommit}
        title="Confirm simulated purchase?"
        description={`Create a real expense transaction for "${simForm.productName}" (${formatINR(simulation.amount)}) on ${simForm.plannedDate}?`}
        confirmLabel="Record Expense"
        variant="primary"
        onConfirm={() => void handleCommitPurchase()}
        onCancel={() => setConfirmCommit(false)}
      />
    </div>
  );
}
