import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { useFinance } from '../hooks/useFinance';
import { calculateEmi } from '../utils/calculatorEngine';
import { formatDate, formatINR } from '../utils/formatters';

export function DebtDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { debts, updateDebt } = useFinance();

  const debt = useMemo(() => debts.find((d) => d.id === id), [debts, id]);
  const [paymentInput, setPaymentInput] = useState('');

  const projection = useMemo(() => {
    if (!debt) return null;
    return calculateEmi({
      loanAmount: debt.outstandingBalance,
      annualRate: debt.interestRate,
      tenureMonths: Math.max(
        Math.ceil(debt.outstandingBalance / Math.max(debt.monthlyPayment, 1)),
        1
      ),
    });
  }, [debt]);

  if (!debt || !projection) {
    return (
      <EmptyState
        title="Debt record not found"
        description="This loan record could not be located."
        actionLabel="Back to Debt Manager"
        onAction={() => navigate('/debts')}
      />
    );
  }

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const amt = Number(paymentInput);
    if (!amt || amt <= 0) return;
    await updateDebt(debt.id, {
      outstandingBalance: Math.max(debt.outstandingBalance - amt, 0),
    });
    setPaymentInput('');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/debts"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#182230]"
      >
        <ArrowLeft size={16} /> Back to Debt Manager
      </Link>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard
          label="Outstanding Balance"
          value={formatINR(debt.outstandingBalance)}
          tone="danger"
        />
        <StatCard label="Interest Rate" value={`${debt.interestRate}% p.a.`} />
        <StatCard label="Monthly Payment" value={formatINR(debt.monthlyPayment)} />
        <StatCard
          label="Next Due Date"
          value={formatDate(debt.nextPaymentDate, 'short')}
        />
      </div>

      <Card title="Record Principal Payment" subtitle="Update remaining outstanding balance directly">
        <form onSubmit={handleRecordPayment} className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min="1"
            value={paymentInput}
            onChange={(e) => setPaymentInput(e.target.value)}
            placeholder={`Amount e.g. ${debt.monthlyPayment}`}
            className="h-10 w-56 rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
          />
          <Button type="submit">Apply Payment</Button>
        </form>
      </Card>

      <Card title="Remaining Amortization Preview" subtitle="Projected schedule at current balance">
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4E7EC] text-[#667085] dark:border-[#233040]">
              <tr>
                <th className="py-2">Month</th>
                <th className="py-2 text-right">Principal</th>
                <th className="py-2 text-right">Interest</th>
                <th className="py-2 text-right">Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
              {projection.schedule.slice(0, 24).map((row) => (
                <tr key={row.month}>
                  <td className="py-2">Month {row.month}</td>
                  <td className="py-2 text-right tabular-nums">{formatINR(row.principalPaid)}</td>
                  <td className="py-2 text-right tabular-nums">{formatINR(row.interestPaid)}</td>
                  <td className="py-2 text-right font-medium tabular-nums">
                    {formatINR(row.remainingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
