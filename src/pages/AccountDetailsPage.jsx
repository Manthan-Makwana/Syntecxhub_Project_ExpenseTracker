import { useMemo, useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR } from '../utils/formatters';

export function AccountDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accountSummaries, transactions, transfers, deleteAccount } = useFinance();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const account = useMemo(
    () => accountSummaries.find((a) => a.id === id),
    [accountSummaries, id]
  );

  const accountTransactions = useMemo(
    () =>
      account
        ? transactions
            .filter((t) => t.account === account.name)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [transactions, account]
  );

  const accountTransfers = useMemo(
    () =>
      account
        ? transfers.filter(
            (tr) => tr.fromAccount === account.name || tr.toAccount === account.name
          )
        : [],
    [transfers, account]
  );

  if (!account) {
    return (
      <EmptyState
        title="Account not found"
        description="The requested account or wallet does not exist."
        actionLabel="Back to Accounts"
        onAction={() => navigate('/accounts')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/accounts"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#182230]"
        >
          <ArrowLeft size={16} /> Back to Accounts
        </Link>
        <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
          <Trash2 size={14} /> Remove Account
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard
          label={account.type === 'credit_card' ? 'Outstanding Liability' : 'Current Balance'}
          value={formatINR(account.currentBalance)}
          tone={account.type === 'credit_card' ? 'warning' : 'primary'}
        />
        <StatCard label="Opening Balance" value={formatINR(account.openingBalance)} />
        <StatCard
          label="Total Inflows"
          value={formatINR(account.totalInflows + account.transferIn)}
          tone="success"
        />
        <StatCard
          label="Total Outflows"
          value={formatINR(account.totalOutflows + account.transferOut)}
          tone="danger"
        />
      </div>

      <Card
        title={`${account.name} — Transaction History`}
        subtitle={`${account.institution} · ${accountTransactions.length} ledger transaction(s)`}
      >
        {accountTransactions.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#667085]">
            No transactions linked to this account yet.
          </p>
        ) : (
          <ul className="divide-y divide-[#E4E7EC] text-sm dark:divide-[#233040]">
            {accountTransactions.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-3">
                <div>
                  <Link
                    to={`/transactions/${t.id}`}
                    className="font-medium hover:text-[#0F766E] hover:underline"
                  >
                    {t.title}
                  </Link>
                  <p className="text-xs text-[#667085]">
                    {t.category} · {t.paymentMethod} · {formatDate(t.date)}
                  </p>
                </div>
                <span
                  className={`font-semibold tabular-nums ${
                    t.type === 'income' ? 'text-[#16A34A]' : ''
                  }`}
                >
                  {t.type === 'income' ? '+' : '−'}
                  {formatINR(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {accountTransfers.length > 0 && (
        <Card title="Internal Transfers" subtitle="Excluded from personal income & expense totals">
          <ul className="divide-y divide-[#E4E7EC] text-xs dark:divide-[#233040]">
            {accountTransfers.map((tr) => {
              const isIncoming = tr.toAccount === account.name;
              return (
                <li key={tr.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium">
                      {tr.fromAccount} → {tr.toAccount}
                    </p>
                    <p className="text-[#667085]">{formatDate(tr.date)}</p>
                  </div>
                  <Badge tone={isIncoming ? 'success' : 'neutral'}>
                    {isIncoming ? '+' : '−'}
                    {formatINR(tr.amount)}
                  </Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Remove this account?"
        description="Existing transactions keep their historical records, while the account card is removed."
        confirmLabel="Remove Account"
        onConfirm={async () => {
          await deleteAccount(account.id);
          navigate('/accounts');
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
