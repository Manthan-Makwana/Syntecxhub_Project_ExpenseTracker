import { useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TransactionForm } from '../components/TransactionForm';
import { EmptyState } from '../components/ui/EmptyState';
import { useFinance } from '../hooks/useFinance';

export function EditTransactionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transactions, categories, updateTransaction } = useFinance();

  const transaction = useMemo(
    () => transactions.find((t) => t.id === id),
    [transactions, id]
  );

  const handleSave = useCallback(
    async (payload) => {
      await updateTransaction(id, payload);
      navigate(`/transactions/${id}`);
    },
    [id, updateTransaction, navigate]
  );

  const handleCancel = useCallback(() => {
    navigate(`/transactions/${id}`);
  }, [id, navigate]);

  if (!transaction) {
    return (
      <EmptyState
        title="Transaction not found"
        description="Unable to edit because this transaction could not be located."
        actionLabel="Back to Transactions"
        onAction={() => navigate('/transactions')}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <TransactionForm
        mode="edit"
        initialTransaction={transaction}
        categories={categories}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
