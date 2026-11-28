import { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, Copy, Edit3, Paperclip, Repeat, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR } from '../utils/formatters';

export function TransactionDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transactions, addTransaction, deleteTransaction } = useFinance();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const transaction = useMemo(
    () => transactions.find((t) => t.id === id),
    [transactions, id]
  );

  const handleDuplicate = useCallback(async () => {
    if (!transaction) return;
    const { id: _ignore, ...rest } = transaction;
    const created = await addTransaction({
      ...rest,
      title: `${transaction.title} (Copy)`,
    });
    navigate(`/transactions/${created.id}`);
  }, [transaction, addTransaction, navigate]);

  const handleDelete = useCallback(async () => {
    if (!transaction) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(transaction.id);
      navigate('/transactions');
    } finally {
      setIsDeleting(false);
    }
  }, [transaction, deleteTransaction, navigate]);

  if (!transaction) {
    return (
      <EmptyState
        title="Transaction not found"
        description="This transaction may have been deleted or the URL identifier is invalid."
        actionLabel="Back to Transactions"
        onAction={() => navigate('/transactions')}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#182230] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
        >
          <ArrowLeft size={16} /> Back to Transactions
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleDuplicate()}
          >
            <Copy size={14} /> Duplicate
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/transactions/${transaction.id}/edit`)}
          >
            <Edit3 size={14} /> Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E7EC] pb-5 dark:border-[#233040]">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone={transaction.type === 'income' ? 'success' : 'neutral'}>
                {transaction.type === 'income' ? 'Income' : 'Expense'}
              </Badge>
              {transaction.isRecurring && (
                <Badge tone="primary">
                  <Repeat size={11} /> Recurring
                </Badge>
              )}
            </div>
            <h2 className="mt-2 text-xl font-semibold text-[#182230] dark:text-[#F1F5F9]">
              {transaction.title}
            </h2>
            <p className="mt-1 text-xs text-[#667085] dark:text-[#94A3B8]">
              Transaction ID: {transaction.id}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-[#667085] dark:text-[#94A3B8]">Amount</span>
            <p
              className={`text-2xl font-semibold tabular-nums ${
                transaction.type === 'income'
                  ? 'text-[#16A34A]'
                  : 'text-[#182230] dark:text-[#F1F5F9]'
              }`}
            >
              {transaction.type === 'income' ? '+' : '−'}
              {formatINR(transaction.amount)}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#667085]">Category</dt>
            <dd className="mt-1 font-medium">{transaction.category}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Transaction Date</dt>
            <dd className="mt-1 font-medium">{formatDate(transaction.date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Payment Method</dt>
            <dd className="mt-1 font-medium">{transaction.paymentMethod}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Account / Wallet</dt>
            <dd className="mt-1 font-medium">{transaction.account || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Merchant</dt>
            <dd className="mt-1 font-medium">{transaction.merchant || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Reference Number</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {transaction.referenceNumber || '—'}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-[#667085]">Notes</dt>
            <dd className="mt-1 text-[#344054] dark:text-[#CBD5E1]">
              {transaction.notes || 'No notes recorded.'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Tags</dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {transaction.tags?.length > 0
                ? transaction.tags.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      #{tag}
                    </Badge>
                  ))
                : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#667085]">Receipt Attachment</dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
              {transaction.receiptName ? (
                <>
                  <Paperclip size={14} className="text-[#0F766E]" />
                  {transaction.receiptName}
                </>
              ) : (
                'None'
              )}
            </dd>
          </div>
        </dl>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this transaction?"
        description={`"${transaction.title}" (${formatINR(transaction.amount)}) will be permanently removed.`}
        confirmLabel="Delete Transaction"
        isProcessing={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
