import { useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TransactionForm } from '../components/TransactionForm';
import { useFinance } from '../hooks/useFinance';

export function AddTransactionPage() {
  const { categories, addTransaction } = useFinance();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultDate = searchParams.get('date') || '';

  const handleSave = useCallback(
    async (payload, { addAnother }) => {
      const created = await addTransaction(payload);
      if (!addAnother) {
        navigate(`/transactions/${created.id}`);
      }
    },
    [addTransaction, navigate]
  );

  const handleCancel = useCallback(() => {
    navigate('/transactions');
  }, [navigate]);

  return (
    <div className="mx-auto max-w-3xl">
      <TransactionForm
        mode="create"
        defaultDate={defaultDate}
        categories={categories}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
