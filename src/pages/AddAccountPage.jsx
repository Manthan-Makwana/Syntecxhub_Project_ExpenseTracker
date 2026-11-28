import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useFinance } from '../hooks/useFinance';

export function AddAccountPage() {
  const { addAccount } = useFinance();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    type: 'savings',
    openingBalance: '0',
    creditLimit: '0',
    institution: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.name.trim()) {
        setError('Account name is required.');
        nameRef.current?.focus();
        return;
      }

      const created = await addAccount({
        name: form.name.trim(),
        type: form.type,
        openingBalance: Number(form.openingBalance) || 0,
        creditLimit: form.type === 'credit_card' ? Number(form.creditLimit) || 0 : 0,
        institution: form.institution.trim() || 'Custom Institution',
        notes: form.notes.trim(),
      });
      navigate(`/accounts/${created.id}`);
    },
    [form, addAccount, navigate]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="mx-auto max-w-2xl">
      <Card
        title="Create Account or Wallet"
        subtitle="Track cash, bank accounts, digital wallets, or credit cards locally without bank credentials"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="acc-name" className="mb-1 block text-xs font-medium">
                Account Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                ref={nameRef}
                id="acc-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Kotak 811 Savings"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="acc-type" className="mb-1 block text-xs font-medium">
                Account Type
              </label>
              <select
                id="acc-type"
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className={inputClass}
              >
                <option value="savings">Savings Bank</option>
                <option value="current">Current Account</option>
                <option value="wallet">Digital Wallet</option>
                <option value="cash">Cash</option>
                <option value="credit_card">Credit Card</option>
                <option value="custom">Custom Account</option>
              </select>
            </div>

            <div>
              <label htmlFor="acc-opening" className="mb-1 block text-xs font-medium">
                Opening Balance (₹)
              </label>
              <input
                id="acc-opening"
                type="number"
                value={form.openingBalance}
                onChange={(e) =>
                  setForm((p) => ({ ...p, openingBalance: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="acc-inst" className="mb-1 block text-xs font-medium">
                Institution / Provider
              </label>
              <input
                id="acc-inst"
                type="text"
                value={form.institution}
                onChange={(e) =>
                  setForm((p) => ({ ...p, institution: e.target.value }))
                }
                placeholder="e.g., Kotak Mahindra Bank"
                className={inputClass}
              />
            </div>

            {form.type === 'credit_card' && (
              <div>
                <label htmlFor="acc-limit" className="mb-1 block text-xs font-medium">
                  Credit Limit (₹)
                </label>
                <input
                  id="acc-limit"
                  type="number"
                  min="0"
                  value={form.creditLimit}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, creditLimit: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="acc-notes" className="mb-1 block text-xs font-medium">
                Notes
              </label>
              <input
                id="acc-notes"
                type="text"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Purpose or billing cycle notes"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => navigate('/accounts')}>
              Cancel
            </Button>
            <Button type="submit">Create Account</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
