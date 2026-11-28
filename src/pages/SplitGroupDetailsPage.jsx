import { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Plus, UserPlus } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useFinance } from '../hooks/useFinance';
import { computeGroupBalances, computeSplitShares } from '../utils/splitEngine';
import { formatDate, formatINR, getTodayIso } from '../utils/formatters';

export function SplitGroupDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { splitGroups, updateSplitGroup, showToast } = useFinance();

  const group = useMemo(() => splitGroups.find((g) => g.id === id), [splitGroups, id]);

  const [newParticipant, setNewParticipant] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(group?.participants?.[0] || '');
  const [splitType, setSplitType] = useState('equal');
  const [customValues, setCustomValues] = useState({});
  const [date, setDate] = useState(getTodayIso());
  const [error, setError] = useState('');

  const summary = useMemo(
    () => (group ? computeGroupBalances(group) : null),
    [group]
  );

  const sharePreview = useMemo(() => {
    if (!group) return { shares: {}, isValid: false, error: '' };
    return computeSplitShares({
      amount,
      participants: group.participants,
      splitType,
      customValues,
    });
  }, [group, amount, splitType, customValues]);

  const handleAddParticipant = useCallback(
    async (e) => {
      e.preventDefault();
      if (!group || !newParticipant.trim()) return;
      const trimmed = newParticipant.trim();
      if (group.participants.includes(trimmed)) return;
      await updateSplitGroup(group.id, {
        participants: [...group.participants, trimmed],
      });
      setNewParticipant('');
      showToast(`Added ${trimmed} to ${group.name}.`);
    },
    [group, newParticipant, updateSplitGroup, showToast]
  );

  const handleAddExpense = useCallback(
    async (e) => {
      e.preventDefault();
      if (!group) return;
      if (!title.trim()) {
        setError('Expense description is required.');
        return;
      }
      if (!sharePreview.isValid) {
        setError(sharePreview.error || 'Check split values.');
        return;
      }
      setError('');

      const newExp = {
        id: `sexp-${Date.now()}`,
        title: title.trim(),
        amount: Number(amount),
        paidBy: paidBy || group.participants[0],
        splitType,
        date,
        shares: sharePreview.shares,
      };

      await updateSplitGroup(group.id, {
        expenses: [newExp, ...(group.expenses || [])],
      });
      setTitle('');
      setAmount('');
      setCustomValues({});
      showToast(`Recorded "${newExp.title}" in ${group.name}.`);
    },
    [group, title, amount, paidBy, splitType, date, sharePreview, updateSplitGroup, showToast]
  );

  const handleMarkSettled = useCallback(
    async (transfer) => {
      if (!group) return;
      const settlementRecord = {
        id: `stl-${Date.now()}`,
        from: transfer.from,
        to: transfer.to,
        amount: transfer.amount,
        date: getTodayIso(),
      };
      await updateSplitGroup(group.id, {
        settlements: [settlementRecord, ...(group.settlements || [])],
      });
      showToast(`Settled ${formatINR(transfer.amount)} from ${transfer.from} to ${transfer.to}.`);
    },
    [group, updateSplitGroup, showToast]
  );

  if (!group || !summary) {
    return (
      <EmptyState
        title="Split group not found"
        description="The group you requested does not exist."
        actionLabel="Back to Split Expenses"
        onAction={() => navigate('/split-expenses')}
      />
    );
  }

  const inputClass =
    'h-9 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/split-expenses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#182230]"
        >
          <ArrowLeft size={16} /> Back to Split Groups
        </Link>

        <form onSubmit={handleAddParticipant} className="flex items-center gap-2">
          <input
            type="text"
            value={newParticipant}
            onChange={(e) => setNewParticipant(e.target.value)}
            placeholder="Add participant..."
            className="h-9 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs dark:border-[#233040] dark:bg-[#0B1117]"
          />
          <Button type="submit" variant="secondary" size="sm">
            <UserPlus size={14} /> Add Person
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Record Shared Expense */}
        <Card title={`Add Shared Bill (${group.name})`} subtitle="Choose who paid and split method">
          <form onSubmit={handleAddExpense} className="space-y-3.5">
            {error && (
              <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
                {error}
              </p>
            )}

            <div>
              <label htmlFor="sp-title" className="mb-1 block text-xs font-medium">
                Description
              </label>
              <input
                id="sp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Dinner at Koshy's"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sp-amt" className="mb-1 block text-xs font-medium">
                  Amount (₹)
                </label>
                <input
                  id="sp-amt"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="sp-date" className="mb-1 block text-xs font-medium">
                  Date
                </label>
                <input
                  id="sp-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sp-paidby" className="mb-1 block text-xs font-medium">
                  Paid By
                </label>
                <select
                  id="sp-paidby"
                  value={paidBy || group.participants[0]}
                  onChange={(e) => setPaidBy(e.target.value)}
                  className={inputClass}
                >
                  {group.participants.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sp-type" className="mb-1 block text-xs font-medium">
                  Split Method
                </label>
                <select
                  id="sp-type"
                  value={splitType}
                  onChange={(e) => setSplitType(e.target.value)}
                  className={inputClass}
                >
                  <option value="equal">Equal</option>
                  <option value="percentage">Percentage (%)</option>
                  <option value="custom">Custom Amount (₹)</option>
                  <option value="shares">Weighted Shares</option>
                </select>
              </div>
            </div>

            {splitType !== 'equal' && (
              <div className="space-y-2 rounded-lg border border-[#E4E7EC] p-3 text-xs dark:border-[#233040]">
                <p className="font-medium">
                  {splitType === 'percentage'
                    ? 'Enter % per person (total 100%)'
                    : splitType === 'custom'
                      ? 'Enter exact ₹ per person'
                      : 'Enter share weight per person (e.g., 1, 2)'}
                </p>
                {group.participants.map((p) => (
                  <div key={p} className="flex items-center justify-between gap-2">
                    <span>{p}</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={customValues[p] || ''}
                      onChange={(e) =>
                        setCustomValues((prev) => ({ ...prev, [p]: e.target.value }))
                      }
                      className="h-8 w-24 rounded border border-[#E4E7EC] px-2 text-right tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                    />
                  </div>
                ))}
              </div>
            )}

            <Button type="submit" className="w-full">
              <Plus size={14} /> Add Shared Expense
            </Button>
          </form>
        </Card>

        {/* Balances & Simplified Settlements */}
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card title="Net Balances" subtitle={`Total group spend: ${formatINR(summary.totalGroupSpend)}`}>
              <ul className="space-y-2 text-xs">
                {summary.balances.map((b) => (
                  <li
                    key={b.person}
                    className="flex items-center justify-between rounded-lg border border-[#E4E7EC] px-3 py-2 dark:border-[#233040]"
                  >
                    <span className="font-medium">{b.person}</span>
                    <Badge
                      tone={
                        b.balance > 0.5 ? 'success' : b.balance < -0.5 ? 'danger' : 'neutral'
                      }
                    >
                      {b.balance > 0.5
                        ? `Gets back ${formatINR(b.balance)}`
                        : b.balance < -0.5
                          ? `Owes ${formatINR(Math.abs(b.balance))}`
                          : 'Settled'}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Simplified Settlements" subtitle="Minimum transfers to settle everyone">
              {summary.simplifiedTransfers.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#16A34A]">
                  Everyone in {group.name} is settled up!
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {summary.simplifiedTransfers.map((tr) => (
                    <li
                      key={tr.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#E4E7EC] p-2.5 dark:border-[#233040]"
                    >
                      <div>
                        <p className="font-medium">
                          {tr.from} → {tr.to}
                        </p>
                        <p className="tabular-nums text-[#0F766E]">
                          {formatINR(tr.amount)}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleMarkSettled(tr)}
                      >
                        <CheckCircle2 size={13} className="text-[#16A34A]" /> Settle
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card title="Shared Expense History" subtitle="Recorded group bills">
            {group.expenses.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#667085]">
                No shared expenses added yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E7EC] text-xs dark:divide-[#233040]">
                {group.expenses.map((exp) => (
                  <li key={exp.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium">{exp.title}</p>
                      <p className="text-[#667085]">
                        Paid by <strong>{exp.paidBy}</strong> · Split: {exp.splitType} ·{' '}
                        {formatDate(exp.date)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatINR(exp.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
