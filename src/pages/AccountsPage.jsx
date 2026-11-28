import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  CreditCard,
  Landmark,
  Plus,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { StatCard } from '../components/ui/StatCard';
import { VisualHeroBanner } from '../components/ui/VisualHeroBanner';
import { useFinance } from '../hooks/useFinance';
import { PAYMENT_METHODS } from '../services/seedData';
import { formatDate, formatINR, getTodayIso } from '../utils/formatters';

const TYPE_LABEL = {
  savings: 'Savings Bank',
  current: 'Current Account',
  wallet: 'Digital Wallet',
  cash: 'Cash',
  credit_card: 'Credit Card',
  custom: 'Custom Account',
};

function defaultPaymentMethodForAccount(accountType) {
  switch (accountType) {
    case 'cash':
      return 'Cash';
    case 'wallet':
      return 'UPI';
    case 'credit_card':
      return 'Credit Card';
    default:
      return 'Bank Transfer';
  }
}

export function AccountsPage() {
  const {
    accountSummaries,
    liquidCashTotal,
    creditCardLiabilityTotal,
    transfers,
    categories,
    addTransaction,
    transferBetweenAccounts,
    deleteTransfer,
  } = useFinance();

  const navigate = useNavigate();

  // Right-panel tab: 'transfer' | 'earn'
  const [activeActionTab, setActiveActionTab] = useState('earn');

  // Liquid accounts eligible as transfer source (credit cards cannot be transferred out as cash)
  const liquidSourceAccounts = useMemo(
    () => accountSummaries.filter((a) => a.type !== 'credit_card'),
    [accountSummaries]
  );

  const incomeCategories = useMemo(() => {
    const filtered = categories.filter((c) => c.type === 'income');
    return filtered.length > 0 ? filtered : categories;
  }, [categories]);

  // 1. Earned Money / Deposit State
  const [earnForm, setEarnForm] = useState({
    title: '',
    amount: '',
    category: incomeCategories[0]?.name || 'Salary & Income',
    account: liquidSourceAccounts[0]?.name || accountSummaries[0]?.name || '',
    paymentMethod: 'Bank Transfer',
    date: getTodayIso(),
    notes: '',
    autoSplit: false,
    splitToAccount: accountSummaries.find((a) => a.type === 'cash')?.name || '',
    splitAmount: '',
  });
  const [earnError, setEarnError] = useState('');
  const [isRecordingEarn, setIsRecordingEarn] = useState(false);
  const earnTitleRef = useRef(null);

  // 2. Internal Transfer State
  const [transferForm, setTransferForm] = useState({
    fromAccount: liquidSourceAccounts[0]?.name || '',
    toAccount:
      accountSummaries.find((a) => a.name !== liquidSourceAccounts[0]?.name)?.name || '',
    amount: '',
    date: getTodayIso(),
    notes: '',
  });
  const [transferError, setTransferError] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);

  // Reverse transfer confirmation
  const [reverseTransferTarget, setReverseTransferTarget] = useState(null);

  // Keep default account selections synchronized when accounts load
  useEffect(() => {
    if (accountSummaries.length === 0) return;
    setEarnForm((prev) => ({
      ...prev,
      account: prev.account || liquidSourceAccounts[0]?.name || accountSummaries[0].name,
      category: prev.category || incomeCategories[0]?.name || 'Salary & Income',
      splitToAccount:
        prev.splitToAccount ||
        accountSummaries.find((a) => a.name !== (prev.account || liquidSourceAccounts[0]?.name))
          ?.name ||
        '',
    }));
    setTransferForm((prev) => {
      const from = prev.fromAccount || liquidSourceAccounts[0]?.name || '';
      const to =
        prev.toAccount && prev.toAccount !== from
          ? prev.toAccount
          : accountSummaries.find((a) => a.name !== from)?.name || '';
      return { ...prev, fromAccount: from, toAccount: to };
    });
  }, [accountSummaries, liquidSourceAccounts, incomeCategories]);

  // Derived validation limits for Transfer form
  const selectedSourceAcc = useMemo(
    () => accountSummaries.find((a) => a.name === transferForm.fromAccount) || null,
    [accountSummaries, transferForm.fromAccount]
  );

  const selectedDestAcc = useMemo(
    () => accountSummaries.find((a) => a.name === transferForm.toAccount) || null,
    [accountSummaries, transferForm.toAccount]
  );

  const transferLimits = useMemo(() => {
    const sourceAvailable = Math.max(selectedSourceAcc?.currentBalance ?? 0, 0);
    const isCardBillPayment = selectedDestAcc?.type === 'credit_card';
    const cardLiability = isCardBillPayment
      ? Math.max(selectedDestAcc?.currentBalance ?? 0, 0)
      : Infinity;
    const maxTransferable = isCardBillPayment
      ? Math.min(sourceAvailable, cardLiability)
      : sourceAvailable;

    const entered = Number(transferForm.amount) || 0;
    let liveIssue = '';
    if (transferForm.fromAccount && transferForm.fromAccount === transferForm.toAccount) {
      liveIssue = 'Source and destination accounts must be different.';
    } else if (selectedSourceAcc && selectedSourceAcc.currentBalance <= 0) {
      liveIssue = `${selectedSourceAcc.name} has no available funds to transfer (balance: ${formatINR(selectedSourceAcc.currentBalance)}).`;
    } else if (isCardBillPayment && cardLiability <= 0) {
      liveIssue = `${selectedDestAcc.name} has ₹0 outstanding liability.`;
    } else if (entered > sourceAvailable) {
      liveIssue = `Insufficient funds in ${selectedSourceAcc?.name || 'source account'}. Maximum available is ${formatINR(sourceAvailable)}.`;
    } else if (isCardBillPayment && entered > cardLiability) {
      liveIssue = `Payment exceeds ${selectedDestAcc.name} outstanding bill (${formatINR(cardLiability)}).`;
    }

    return {
      sourceAvailable,
      isCardBillPayment,
      cardLiability,
      maxTransferable,
      liveIssue,
      remainingAfter: Math.max((selectedSourceAcc?.currentBalance ?? 0) - entered, 0),
    };
  }, [selectedSourceAcc, selectedDestAcc, transferForm.amount, transferForm.fromAccount, transferForm.toAccount]);

  const handleEarnAccountChange = useCallback(
    (accountName) => {
      const targetAcc = accountSummaries.find((a) => a.name === accountName);
      setEarnForm((prev) => ({
        ...prev,
        account: accountName,
        paymentMethod: defaultPaymentMethodForAccount(targetAcc?.type),
        splitToAccount:
          prev.splitToAccount === accountName
            ? accountSummaries.find((a) => a.name !== accountName)?.name || ''
            : prev.splitToAccount,
      }));
    },
    [accountSummaries]
  );

  const handleEarnSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (isRecordingEarn) return;

      const amt = Number(earnForm.amount);
      if (!earnForm.title.trim()) {
        setEarnError('Enter a description for your earned income (e.g., Freelance Payout).');
        earnTitleRef.current?.focus();
        return;
      }
      if (!amt || Number.isNaN(amt) || amt <= 0) {
        setEarnError('Enter a positive earned amount greater than ₹0.');
        return;
      }

      const splitAmt = earnForm.autoSplit ? Number(earnForm.splitAmount) || 0 : 0;
      if (earnForm.autoSplit) {
        if (!earnForm.splitToAccount || earnForm.splitToAccount === earnForm.account) {
          setEarnError('Choose a different destination account for the immediate transfer.');
          return;
        }
        if (splitAmt <= 0 || splitAmt > amt) {
          setEarnError(
            `Transfer portion must be between ₹1 and ${formatINR(amt)} (the amount just earned).`
          );
          return;
        }
      }

      setEarnError('');
      setIsRecordingEarn(true);
      try {
        await addTransaction({
          type: 'income',
          title: earnForm.title.trim(),
          amount: Math.round(amt * 100) / 100,
          category: earnForm.category,
          date: earnForm.date || getTodayIso(),
          paymentMethod: earnForm.paymentMethod,
          account: earnForm.account,
          referenceNumber: '',
          merchant: earnForm.title.trim(),
          notes: earnForm.notes.trim() || `Deposited to ${earnForm.account}`,
          tags: ['earned-income'],
          isRecurring: false,
          receiptName: '',
        });

        if (earnForm.autoSplit && splitAmt > 0) {
          const destAcc = accountSummaries.find((a) => a.name === earnForm.splitToAccount);
          const cappedSplit =
            destAcc?.type === 'credit_card'
              ? Math.min(splitAmt, Math.max(destAcc.currentBalance, 0))
              : splitAmt;

          if (cappedSplit > 0) {
            await transferBetweenAccounts({
              fromAccount: earnForm.account,
              toAccount: earnForm.splitToAccount,
              amount: cappedSplit,
              date: earnForm.date || getTodayIso(),
              notes: `Allocated from "${earnForm.title.trim()}"`,
            });
          }
        }

        setEarnForm((prev) => ({
          ...prev,
          title: '',
          amount: '',
          notes: '',
          splitAmount: '',
        }));
      } catch (err) {
        setEarnError(err instanceof Error ? err.message : 'Unable to record deposit.');
      } finally {
        setIsRecordingEarn(false);
      }
    },
    [isRecordingEarn, earnForm, addTransaction, transferBetweenAccounts, accountSummaries]
  );

  const handleTransferSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (isTransferring) return;

      const amt = Number(transferForm.amount);
      if (!transferForm.fromAccount || !transferForm.toAccount) {
        setTransferError('Select both source and destination accounts.');
        return;
      }
      if (!amt || Number.isNaN(amt) || amt <= 0) {
        setTransferError('Enter a positive transfer amount greater than ₹0.');
        return;
      }
      if (transferLimits.liveIssue) {
        setTransferError(transferLimits.liveIssue);
        return;
      }

      setTransferError('');
      setIsTransferring(true);
      try {
        await transferBetweenAccounts({
          fromAccount: transferForm.fromAccount,
          toAccount: transferForm.toAccount,
          amount: amt,
          date: transferForm.date || getTodayIso(),
          notes: transferForm.notes.trim(),
        });
        setTransferForm((prev) => ({ ...prev, amount: '', notes: '' }));
      } catch (err) {
        setTransferError(err instanceof Error ? err.message : 'Transfer failed.');
      } finally {
        setIsTransferring(false);
      }
    },
    [isTransferring, transferForm, transferLimits.liveIssue, transferBetweenAccounts]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="Multi-Account & Wallet Control"
        title="Unified Bank, Wallet & Credit Card Balances"
        description="Record earned deposits into cash, bank accounts, wallets, or credit cards, and transfer funds safely with real balance limits."
        imageSrc="/images/accounts-wallet.jpg"
        imageAlt="SpendWise digital wallet and payment card illustration"
        actions={
          <Button size="sm" onClick={() => navigate('/accounts/new')}>
            <Plus size={15} /> Add Account
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Liquid Cash & Bank Balances"
          value={formatINR(liquidCashTotal)}
          subtext="Excludes credit card limits & debt"
          icon={Wallet}
          tone="primary"
        />
        <StatCard
          label="Credit Card Liabilities"
          value={formatINR(creditCardLiabilityTotal)}
          subtext="Outstanding revolving card spend"
          icon={CreditCard}
          tone={creditCardLiabilityTotal > 0 ? 'warning' : 'default'}
        />
        <StatCard
          label="Net Account Position"
          value={formatINR(liquidCashTotal - creditCardLiabilityTotal)}
          subtext={`${accountSummaries.length} active accounts`}
          icon={Landmark}
          tone="success"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Account Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2 lg:self-start">
          {accountSummaries.map((acc) => {
            const isCard = acc.type === 'credit_card';
            const isNegativeLiquid = !isCard && acc.currentBalance < 0;
            return (
              <Link
                key={acc.id}
                to={`/accounts/${acc.id}`}
                className={`block rounded-xl border bg-white p-5 transition-colors hover:border-[#0F766E] dark:bg-[#121A23] ${
                  isNegativeLiquid
                    ? 'border-[#FECACA] dark:border-[#DC2626]/50'
                    : 'border-[#E4E7EC] dark:border-[#233040]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">{acc.name}</h3>
                    <p className="text-xs text-[#667085]">{acc.institution}</p>
                  </div>
                  <Badge tone={isCard ? 'warning' : isNegativeLiquid ? 'danger' : 'primary'}>
                    {TYPE_LABEL[acc.type] || 'Account'}
                  </Badge>
                </div>

                <p
                  className={`mt-4 text-2xl font-semibold tabular-nums ${
                    isNegativeLiquid
                      ? 'text-[#DC2626]'
                      : isCard && acc.currentBalance > 0
                        ? 'text-[#D97706]'
                        : 'text-[#182230] dark:text-[#F1F5F9]'
                  }`}
                >
                  {formatINR(acc.currentBalance)}
                </p>
                <p className="text-[11px] text-[#667085]">
                  {isCard
                    ? 'Outstanding liability'
                    : isNegativeLiquid
                      ? 'Overdrawn — reverse excess transfer or add deposit'
                      : 'Available balance'}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#E4E7EC] pt-3 text-xs dark:border-[#233040]">
                  <div>
                    <span className="text-[#667085]">Inflows</span>
                    <p className="font-medium tabular-nums text-[#16A34A]">
                      +{formatINR(acc.totalInflows + acc.transferIn)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#667085]">Outflows</span>
                    <p className="font-medium tabular-nums text-[#DC2626]">
                      −{formatINR(acc.totalOutflows + acc.transferOut)}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Right Operations Column: Add Earned Money & Transfer Between Accounts */}
        <div className="space-y-6">
          <Card bodyClassName="p-0">
            {/* Action Mode Switcher */}
            <div className="grid grid-cols-2 border-b border-[#E4E7EC] bg-[#F9FAFB] p-1.5 dark:border-[#233040] dark:bg-[#0E151D]">
              <button
                type="button"
                onClick={() => setActiveActionTab('earn')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  activeActionTab === 'earn'
                    ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#121A23] dark:text-[#5EEAD4]'
                    : 'text-[#667085] hover:text-[#182230] dark:text-[#94A3B8]'
                }`}
              >
                <ArrowDownLeft size={14} /> Add Earned Money
              </button>
              <button
                type="button"
                onClick={() => setActiveActionTab('transfer')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  activeActionTab === 'transfer'
                    ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#121A23] dark:text-[#5EEAD4]'
                    : 'text-[#667085] hover:text-[#182230] dark:text-[#94A3B8]'
                }`}
              >
                <ArrowLeftRight size={14} /> Transfer Funds
              </button>
            </div>

            <div className="p-5">
              {activeActionTab === 'earn' ? (
                <form onSubmit={handleEarnSubmit} className="space-y-3.5" noValidate>
                  <div>
                    <h2 className="text-sm font-semibold text-[#182230] dark:text-[#F1F5F9]">
                      Record Earned Money / Deposit
                    </h2>
                    <p className="mt-0.5 text-xs text-[#667085]">
                      Add salary, freelance, cash earnings, or refunds directly into any wallet, bank, or card.
                    </p>
                  </div>

                  {earnError && (
                    <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
                      {earnError}
                    </p>
                  )}

                  <div>
                    <label htmlFor="earn-title" className="mb-1 block text-xs font-medium">
                      Source / Description <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      ref={earnTitleRef}
                      id="earn-title"
                      type="text"
                      value={earnForm.title}
                      onChange={(e) => {
                        setEarnError('');
                        setEarnForm((p) => ({ ...p, title: e.target.value }));
                      }}
                      placeholder="e.g., Freelance Milestone or Cash Bonus"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="earn-amt" className="mb-1 block text-xs font-medium">
                        Amount (₹) <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="earn-amt"
                        type="number"
                        min="1"
                        step="0.01"
                        value={earnForm.amount}
                        onChange={(e) => {
                          setEarnError('');
                          setEarnForm((p) => ({ ...p, amount: e.target.value }));
                        }}
                        placeholder="15000"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor="earn-date" className="mb-1 block text-xs font-medium">
                        Date
                      </label>
                      <input
                        id="earn-date"
                        type="date"
                        value={earnForm.date}
                        onChange={(e) =>
                          setEarnForm((p) => ({ ...p, date: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="earn-acc" className="mb-1 block text-xs font-medium">
                        Deposit To
                      </label>
                      <select
                        id="earn-acc"
                        value={earnForm.account}
                        onChange={(e) => handleEarnAccountChange(e.target.value)}
                        className={inputClass}
                      >
                        {accountSummaries.map((a) => (
                          <option key={a.id} value={a.name}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="earn-cat" className="mb-1 block text-xs font-medium">
                        Income Category
                      </label>
                      <select
                        id="earn-cat"
                        value={earnForm.category}
                        onChange={(e) =>
                          setEarnForm((p) => ({ ...p, category: e.target.value }))
                        }
                        className={inputClass}
                      >
                        {incomeCategories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="earn-method" className="mb-1 block text-xs font-medium">
                        Payment Channel
                      </label>
                      <select
                        id="earn-method"
                        value={earnForm.paymentMethod}
                        onChange={(e) =>
                          setEarnForm((p) => ({ ...p, paymentMethod: e.target.value }))
                        }
                        className={inputClass}
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="earn-notes" className="mb-1 block text-xs font-medium">
                        Notes
                      </label>
                      <input
                        id="earn-notes"
                        type="text"
                        value={earnForm.notes}
                        onChange={(e) =>
                          setEarnForm((p) => ({ ...p, notes: e.target.value }))
                        }
                        placeholder="Optional note"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Optional immediate split/allocation to Cash, Bank, or Credit Card */}
                  <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3 text-xs dark:border-[#233040] dark:bg-[#0B1117]">
                    <label className="flex cursor-pointer items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={earnForm.autoSplit}
                        onChange={(e) =>
                          setEarnForm((p) => ({ ...p, autoSplit: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-[#E4E7EC] text-[#0F766E]"
                      />
                      <span>Also transfer part of this earning to another account</span>
                    </label>

                    {earnForm.autoSplit && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="earn-split-acc" className="mb-1 block text-[11px] text-[#667085]">
                            Route To
                          </label>
                          <select
                            id="earn-split-acc"
                            value={earnForm.splitToAccount}
                            onChange={(e) =>
                              setEarnForm((p) => ({ ...p, splitToAccount: e.target.value }))
                            }
                            className="h-9 w-full rounded-lg border border-[#E4E7EC] bg-white px-2 text-xs dark:border-[#233040] dark:bg-[#121A23]"
                          >
                            {accountSummaries
                              .filter((a) => a.name !== earnForm.account)
                              .map((a) => (
                                <option key={a.id} value={a.name}>
                                  {a.name}
                                </option>
                              ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="earn-split-amt" className="mb-1 block text-[11px] text-[#667085]">
                            Transfer Amount (₹)
                          </label>
                          <input
                            id="earn-split-amt"
                            type="number"
                            min="1"
                            max={Number(earnForm.amount) || undefined}
                            value={earnForm.splitAmount}
                            onChange={(e) =>
                              setEarnForm((p) => ({ ...p, splitAmount: e.target.value }))
                            }
                            placeholder="5000"
                            className="h-9 w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs tabular-nums dark:border-[#233040] dark:bg-[#121A23]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <Button type="submit" className="w-full" disabled={isRecordingEarn}>
                    <ArrowDownLeft size={15} />
                    {isRecordingEarn ? 'Recording...' : 'Record Earned Money'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleTransferSubmit} className="space-y-3.5" noValidate>
                  <div>
                    <h2 className="text-sm font-semibold text-[#182230] dark:text-[#F1F5F9]">
                      Transfer Between Accounts
                    </h2>
                    <p className="mt-0.5 text-xs text-[#667085]">
                      Rebalance wallets or pay card bills without exceeding available source funds.
                    </p>
                  </div>

                  {(transferError || transferLimits.liveIssue) && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626] dark:border-[#DC2626]/40 dark:bg-[#DC2626]/15"
                    >
                      <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                      <span>{transferError || transferLimits.liveIssue}</span>
                    </div>
                  )}

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <label htmlFor="trf-from" className="font-medium">
                        From Account
                      </label>
                      {selectedSourceAcc && (
                        <span className="tabular-nums text-[#667085]">
                          Available:{' '}
                          <strong
                            className={
                              selectedSourceAcc.currentBalance > 0
                                ? 'text-[#16A34A]'
                                : 'text-[#DC2626]'
                            }
                          >
                            {formatINR(selectedSourceAcc.currentBalance)}
                          </strong>
                        </span>
                      )}
                    </div>
                    <select
                      id="trf-from"
                      value={transferForm.fromAccount}
                      onChange={(e) => {
                        const nextFrom = e.target.value;
                        setTransferError('');
                        setTransferForm((p) => ({
                          ...p,
                          fromAccount: nextFrom,
                          toAccount:
                            p.toAccount === nextFrom
                              ? accountSummaries.find((a) => a.name !== nextFrom)?.name || ''
                              : p.toAccount,
                        }));
                      }}
                      className={inputClass}
                    >
                      {liquidSourceAccounts.map((a) => (
                        <option key={a.id} value={a.name}>
                          {a.name} ({formatINR(a.currentBalance)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <label htmlFor="trf-to" className="font-medium">
                        {transferLimits.isCardBillPayment
                          ? 'Pay Credit Card Bill'
                          : 'To Account'}
                      </label>
                      {transferLimits.isCardBillPayment && (
                        <span className="tabular-nums text-[#D97706]">
                          Due: {formatINR(transferLimits.cardLiability)}
                        </span>
                      )}
                    </div>
                    <select
                      id="trf-to"
                      value={transferForm.toAccount}
                      onChange={(e) => {
                        setTransferError('');
                        setTransferForm((p) => ({ ...p, toAccount: e.target.value }));
                      }}
                      className={inputClass}
                    >
                      {accountSummaries
                        .filter((a) => a.name !== transferForm.fromAccount)
                        .map((a) => (
                          <option key={a.id} value={a.name}>
                            {a.name}
                            {a.type === 'credit_card'
                              ? ` (Due: ${formatINR(a.currentBalance)})`
                              : ` (${formatINR(a.currentBalance)})`}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label htmlFor="trf-amt" className="text-xs font-medium">
                          Amount (₹)
                        </label>
                        {transferLimits.maxTransferable > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setTransferError('');
                              setTransferForm((p) => ({
                                ...p,
                                amount: String(Math.floor(transferLimits.maxTransferable)),
                              }));
                            }}
                            className="text-[11px] font-semibold text-[#0F766E] hover:underline"
                          >
                            Max ({formatINR(transferLimits.maxTransferable)})
                          </button>
                        )}
                      </div>
                      <input
                        id="trf-amt"
                        type="number"
                        min="1"
                        max={transferLimits.maxTransferable || undefined}
                        value={transferForm.amount}
                        onChange={(e) => {
                          setTransferError('');
                          setTransferForm((p) => ({ ...p, amount: e.target.value }));
                        }}
                        placeholder="0"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>

                    <div>
                      <label htmlFor="trf-date" className="mb-1 block text-xs font-medium">
                        Date
                      </label>
                      <input
                        id="trf-date"
                        type="date"
                        value={transferForm.date}
                        onChange={(e) =>
                          setTransferForm((p) => ({ ...p, date: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {Number(transferForm.amount) > 0 && !transferLimits.liveIssue && (
                    <p className="rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] px-3 py-2 text-[11px] tabular-nums text-[#0F766E] dark:border-[#0F766E]/40 dark:bg-[#0F766E]/15 dark:text-[#5EEAD4]">
                      Remaining {selectedSourceAcc?.name} balance after transfer:{' '}
                      <strong>{formatINR(transferLimits.remainingAfter)}</strong>
                    </p>
                  )}

                  <div>
                    <label htmlFor="trf-notes" className="mb-1 block text-xs font-medium">
                      Notes
                    </label>
                    <input
                      id="trf-notes"
                      type="text"
                      value={transferForm.notes}
                      onChange={(e) =>
                        setTransferForm((p) => ({ ...p, notes: e.target.value }))
                      }
                      placeholder="e.g., Monthly wallet top-up"
                      className={inputClass}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={
                      isTransferring ||
                      Boolean(transferLimits.liveIssue) ||
                      transferLimits.maxTransferable <= 0
                    }
                  >
                    <ArrowLeftRight size={15} />
                    {transferLimits.isCardBillPayment
                      ? 'Record Card Payment'
                      : 'Record Transfer'}
                  </Button>
                </form>
              )}
            </div>
          </Card>

          <Card title="Recent Internal Transfers" subtitle="Excluded from income & expense stats">
            {transfers.length === 0 ? (
              <p className="text-xs text-[#667085]">No internal transfers yet.</p>
            ) : (
              <ul className="divide-y divide-[#E4E7EC] text-xs dark:divide-[#233040]">
                {transfers.slice(0, 6).map((tr) => (
                  <li key={tr.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {tr.fromAccount} → {tr.toAccount}
                      </p>
                      <p className="text-[#667085]">
                        {formatDate(tr.date, 'short')} {tr.notes ? `· ${tr.notes}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        {formatINR(tr.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReverseTransferTarget(tr)}
                        className="rounded p-1 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        title="Reverse transfer"
                        aria-label={`Reverse transfer ${tr.fromAccount} to ${tr.toAccount}`}
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(reverseTransferTarget)}
        title="Reverse internal transfer?"
        description={
          reverseTransferTarget
            ? `Undo the ${formatINR(reverseTransferTarget.amount)} transfer from ${reverseTransferTarget.fromAccount} to ${reverseTransferTarget.toAccount}? Both account balances will be restored.`
            : ''
        }
        confirmLabel="Reverse Transfer"
        onConfirm={async () => {
          if (reverseTransferTarget) {
            await deleteTransfer(reverseTransferTarget.id);
          }
          setReverseTransferTarget(null);
        }}
        onCancel={() => setReverseTransferTarget(null)}
      />
    </div>
  );
}
