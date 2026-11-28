import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Paperclip, Repeat, Sparkles, X } from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { ACCOUNTS_LIST, PAYMENT_METHODS } from '../services/seedData';
import { formatINR, getTodayIso } from '../utils/formatters';
import {
  extractFrequentMerchantsAndTemplates,
  findPossibleDuplicateTransactions,
  parseReceiptTextHints,
  suggestCategoryFromText,
} from '../utils/receiptSmartHelper';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { ConfirmDialog } from './ui/ConfirmDialog';

function createBlankValues(categories, defaultDate, accountNames) {
  const defaultExpenseCat =
    categories.find((c) => c.type === 'expense')?.name || 'Food & Groceries';
  return {
    type: 'expense',
    title: '',
    amount: '',
    category: defaultExpenseCat,
    date: defaultDate || getTodayIso(),
    paymentMethod: 'UPI',
    account: accountNames[0] || ACCOUNTS_LIST[0],
    referenceNumber: '',
    merchant: '',
    notes: '',
    tags: '',
    receiptName: '',
    receiptPreviewUrl: '',
    isRecurring: false,
  };
}

export function TransactionForm({
  mode = 'create',
  initialTransaction = null,
  defaultDate = '',
  categories = [],
  onSave,
  onCancel,
}) {
  const { transactions, accounts } = useFinance();

  const accountNames = useMemo(() => {
    const names = accounts.map((a) => a.name);
    return names.length > 0 ? names : ACCOUNTS_LIST;
  }, [accounts]);

  const initialFormState = useMemo(() => {
    if (initialTransaction) {
      return {
        type: initialTransaction.type || 'expense',
        title: initialTransaction.title || '',
        amount: String(initialTransaction.amount ?? ''),
        category: initialTransaction.category || 'Food & Groceries',
        date: initialTransaction.date || getTodayIso(),
        paymentMethod: initialTransaction.paymentMethod || 'UPI',
        account: initialTransaction.account || accountNames[0],
        referenceNumber: initialTransaction.referenceNumber || '',
        merchant: initialTransaction.merchant || '',
        notes: initialTransaction.notes || '',
        tags: Array.isArray(initialTransaction.tags)
          ? initialTransaction.tags.join(', ')
          : initialTransaction.tags || '',
        receiptName: initialTransaction.receiptName || '',
        receiptPreviewUrl: initialTransaction.receiptPreviewUrl || '',
        isRecurring: Boolean(initialTransaction.isRecurring),
      };
    }
    return createBlankValues(categories, defaultDate, accountNames);
  }, [initialTransaction, categories, defaultDate, accountNames]);

  const [values, setValues] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [receiptNotesInput, setReceiptNotesInput] = useState('');

  const titleInputRef = useRef(null);
  const amountInputRef = useRef(null);
  const categorySelectRef = useRef(null);
  const dateInputRef = useRef(null);
  const receiptInputRef = useRef(null);

  useEffect(() => {
    setValues(initialFormState);
  }, [initialFormState]);

  useEffect(() => {
    titleInputRef.current?.focus();
  }, [mode]);

  const isDirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(initialFormState),
    [values, initialFormState]
  );

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty && !isSubmitting) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isSubmitting]);

  const availableCategories = useMemo(() => {
    const filtered = categories.filter((c) => c.type === values.type);
    return filtered.length > 0 ? filtered : categories;
  }, [categories, values.type]);

  const frequentTemplates = useMemo(
    () => extractFrequentMerchantsAndTemplates(transactions),
    [transactions]
  );

  const suggestedCategory = useMemo(() => {
    if (values.type !== 'expense') return null;
    const suggestion = suggestCategoryFromText(
      `${values.merchant} ${values.title}`,
      categories
    );
    return suggestion && suggestion !== values.category ? suggestion : null;
  }, [values.merchant, values.title, values.type, values.category, categories]);

  const possibleDuplicates = useMemo(() => {
    if (mode !== 'create') return [];
    return findPossibleDuplicateTransactions(
      {
        type: values.type,
        title: values.title,
        merchant: values.merchant,
        amount: values.amount,
        date: values.date,
      },
      transactions
    );
  }, [mode, values.type, values.title, values.merchant, values.amount, values.date, transactions]);

  const handleFieldChange = useCallback(
    (field, value) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value };
        if (field === 'type') {
          const matchingCats = categories.filter((c) => c.type === value);
          if (matchingCats.length > 0 && !matchingCats.some((c) => c.name === prev.category)) {
            next.category = matchingCats[0].name;
          }
        }
        return next;
      });
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    },
    [categories]
  );

  const handleApplyTemplate = useCallback((tpl) => {
    setValues((prev) => ({
      ...prev,
      type: tpl.type || 'expense',
      title: tpl.title || prev.title,
      amount: String(tpl.amount || ''),
      category: tpl.category || prev.category,
      merchant: tpl.merchant || prev.merchant,
      paymentMethod: tpl.paymentMethod || prev.paymentMethod,
      account: tpl.account || prev.account,
    }));
  }, []);

  const handleReceiptChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFieldChange('receiptName', file.name);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && reader.result.length < 180000) {
          handleFieldChange('receiptPreviewUrl', reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      handleFieldChange('receiptPreviewUrl', '');
    }
  }, [handleFieldChange]);

  const handleExtractReceiptHints = useCallback(() => {
    const hints = parseReceiptTextHints(receiptNotesInput);
    if (!hints) return;
    setValues((prev) => ({
      ...prev,
      title: prev.title || hints.merchantHint,
      merchant: prev.merchant || hints.merchantHint,
      amount: hints.amount ? String(hints.amount) : prev.amount,
      date: hints.date || prev.date,
    }));
  }, [receiptNotesInput]);

  const handleClearReceipt = useCallback(() => {
    if (receiptInputRef.current) {
      receiptInputRef.current.value = '';
    }
    handleFieldChange('receiptName', '');
    handleFieldChange('receiptPreviewUrl', '');
  }, [handleFieldChange]);

  const validate = useCallback(() => {
    const nextErrors = {};
    const parsedAmount = Number(values.amount);

    if (!values.title.trim()) {
      nextErrors.title = 'Transaction title is required.';
    }
    if (!values.amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter a positive amount greater than ₹0.';
    }
    if (!values.category) {
      nextErrors.category = 'Select a category.';
    }
    if (!values.date) {
      nextErrors.date = 'Select a transaction date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) titleInputRef.current?.focus();
      else if (nextErrors.amount) amountInputRef.current?.focus();
      else if (nextErrors.category) categorySelectRef.current?.focus();
      else if (nextErrors.date) dateInputRef.current?.focus();
      return false;
    }

    return true;
  }, [values]);

  const submitForm = useCallback(
    async (addAnother = false) => {
      if (isSubmitting) return;
      if (!validate()) return;

      setIsSubmitting(true);
      try {
        const payload = {
          type: values.type,
          title: values.title.trim(),
          amount: Math.round(Number(values.amount) * 100) / 100,
          category: values.category,
          date: values.date,
          paymentMethod: values.paymentMethod,
          account: values.account,
          referenceNumber: values.referenceNumber.trim(),
          merchant: values.merchant.trim(),
          notes: values.notes.trim(),
          tags: values.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          receiptName: values.receiptName,
          receiptPreviewUrl: values.receiptPreviewUrl,
          isRecurring: Boolean(values.isRecurring),
        };

        await onSave(payload, { addAnother });

        if (addAnother) {
          const fresh = createBlankValues(categories, values.date, accountNames);
          fresh.type = values.type;
          fresh.category = values.category;
          setValues(fresh);
          setErrors({});
          if (receiptInputRef.current) receiptInputRef.current.value = '';
          titleInputRef.current?.focus();
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, validate, values, onSave, categories, accountNames]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      void submitForm(false);
    },
    [submitForm]
  );

  const handleCancelClick = useCallback(() => {
    if (isDirty) {
      setShowLeaveConfirm(true);
    } else {
      onCancel();
    }
  }, [isDirty, onCancel]);

  const inputBase =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Frequent Merchant Templates */}
        {mode === 'create' && frequentTemplates.length > 0 && (
          <Card
            title="Quick Templates from Frequent Merchants"
            subtitle="Prefill common entries in one click and adjust before saving"
          >
            <div className="flex flex-wrap gap-2">
              {frequentTemplates.map((tpl) => (
                <button
                  key={tpl.merchant}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-1.5 text-xs font-medium text-[#344054] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#CBD5E1]"
                >
                  {tpl.merchant} · {formatINR(tpl.amount)}
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Duplicate Warning */}
        {possibleDuplicates.length > 0 && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E] dark:border-[#D97706]/40 dark:bg-[#D97706]/10 dark:text-[#FBBF24]"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Possible duplicate transaction detected</p>
              <p className="mt-0.5">
                A similar entry ({possibleDuplicates[0].title} for{' '}
                {formatINR(possibleDuplicates[0].amount)} on {possibleDuplicates[0].date}) already
                exists. Review before saving.
              </p>
            </div>
          </div>
        )}

        <Card
          title="Transaction Information"
          subtitle="Core classification, amount, and booking date"
        >
          <div className="space-y-4">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]">
                Transaction Type <span className="text-[#DC2626]">*</span>
              </span>
              <div className="inline-flex rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-1 dark:border-[#233040] dark:bg-[#0B1117]">
                {['expense', 'income'].map((typeOption) => {
                  const active = values.type === typeOption;
                  return (
                    <button
                      key={typeOption}
                      type="button"
                      onClick={() => handleFieldChange('type', typeOption)}
                      className={`h-8 rounded-md px-4 text-xs font-medium capitalize transition-colors ${
                        active
                          ? typeOption === 'income'
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-[#0F766E] text-white'
                          : 'text-[#667085] hover:text-[#182230] dark:text-[#94A3B8]'
                      }`}
                    >
                      {typeOption}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label
                  htmlFor="txn-title"
                  className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
                >
                  Transaction Title <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  ref={titleInputRef}
                  id="txn-title"
                  type="text"
                  value={values.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="e.g., BigBasket Weekly Groceries"
                  className={`${inputBase} ${errors.title ? '!border-[#DC2626]' : ''}`}
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="txn-amount"
                  className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
                >
                  Amount (INR) <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[#667085]">
                    ₹
                  </span>
                  <input
                    ref={amountInputRef}
                    id="txn-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={values.amount}
                    onChange={(e) => handleFieldChange('amount', e.target.value)}
                    placeholder="0.00"
                    className={`${inputBase} pl-7 tabular-nums ${errors.amount ? '!border-[#DC2626]' : ''}`}
                    aria-invalid={Boolean(errors.amount)}
                  />
                </div>
                {errors.amount && (
                  <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                    {errors.amount}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="txn-date"
                  className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
                >
                  Transaction Date <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  ref={dateInputRef}
                  id="txn-date"
                  type="date"
                  value={values.date}
                  onChange={(e) => handleFieldChange('date', e.target.value)}
                  className={`${inputBase} ${errors.date ? '!border-[#DC2626]' : ''}`}
                  aria-invalid={Boolean(errors.date)}
                />
                {errors.date && (
                  <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                    {errors.date}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="txn-category"
                    className="block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
                  >
                    Category <span className="text-[#DC2626]">*</span>
                  </label>
                  {suggestedCategory && (
                    <button
                      type="button"
                      onClick={() => handleFieldChange('category', suggestedCategory)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
                    >
                      <Sparkles size={12} /> Use suggested: {suggestedCategory}
                    </button>
                  )}
                </div>
                <select
                  ref={categorySelectRef}
                  id="txn-category"
                  value={values.category}
                  onChange={(e) => handleFieldChange('category', e.target.value)}
                  className={inputBase}
                >
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                    {errors.category}
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card
          title="Payment Information"
          subtitle="Settlement channel, wallet/account, and optional reference"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="txn-method"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Payment Method <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="txn-method"
                value={values.paymentMethod}
                onChange={(e) => handleFieldChange('paymentMethod', e.target.value)}
                className={inputBase}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="txn-account"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Account or Wallet
              </label>
              <select
                id="txn-account"
                value={values.account}
                onChange={(e) => handleFieldChange('account', e.target.value)}
                className={inputBase}
              >
                {accountNames.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="txn-ref"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Reference Number <span className="text-[#667085]">(optional)</span>
              </label>
              <input
                id="txn-ref"
                type="text"
                value={values.referenceNumber}
                onChange={(e) => handleFieldChange('referenceNumber', e.target.value)}
                placeholder="e.g., UPI-6481002"
                className={inputBase}
              />
            </div>
          </div>
        </Card>

        <Card
          title="Smart Receipt Entry & Additional Details"
          subtitle="Merchant metadata, receipt preview, and optional text extraction"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="txn-merchant"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Merchant Name
              </label>
              <input
                id="txn-merchant"
                type="text"
                value={values.merchant}
                onChange={(e) => handleFieldChange('merchant', e.target.value)}
                placeholder="e.g., Swiggy, BESCOM, BigBasket"
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="txn-tags"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Tags <span className="text-[#667085]">(comma separated)</span>
              </label>
              <input
                id="txn-tags"
                type="text"
                value={values.tags}
                onChange={(e) => handleFieldChange('tags', e.target.value)}
                placeholder="e.g., groceries, essential"
                className={inputBase}
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="txn-notes"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Notes
              </label>
              <textarea
                id="txn-notes"
                rows={2}
                value={values.notes}
                onChange={(e) => handleFieldChange('notes', e.target.value)}
                placeholder="Add helpful context or reimbursement notes..."
                className="w-full rounded-lg border border-[#E4E7EC] bg-white p-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]"
              />
            </div>

            <div>
              <label
                htmlFor="txn-receipt"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Receipt Attachment <span className="text-[#667085]">(image or PDF)</span>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={receiptInputRef}
                  id="txn-receipt"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleReceiptChange}
                  className="hidden"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => receiptInputRef.current?.click()}
                >
                  <Paperclip size={14} aria-hidden="true" />
                  {values.receiptName ? 'Replace File' : 'Attach Receipt'}
                </Button>
                {values.receiptName && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-2.5 py-1 text-xs text-[#182230] dark:border-[#233040] dark:bg-[#17212C] dark:text-[#F1F5F9]">
                    {values.receiptName}
                    <button
                      type="button"
                      onClick={handleClearReceipt}
                      className="text-[#667085] hover:text-[#DC2626]"
                      aria-label="Remove receipt"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
              </div>
              {values.receiptPreviewUrl && (
                <img
                  src={values.receiptPreviewUrl}
                  alt="Receipt preview"
                  className="mt-2 max-h-36 rounded-lg border border-[#E4E7EC] object-contain dark:border-[#233040]"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="txn-receipt-text"
                className="mb-1.5 block text-xs font-medium text-[#344054] dark:text-[#CBD5E1]"
              >
                Quick Receipt Text Parser <span className="text-[#667085]">(optional)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="txn-receipt-text"
                  type="text"
                  value={receiptNotesInput}
                  onChange={(e) => setReceiptNotesInput(e.target.value)}
                  placeholder="Paste SMS/receipt line e.g. Swiggy ₹820 on 2026-11-27"
                  className={inputBase}
                />
                <Button variant="secondary" size="sm" onClick={handleExtractReceiptHints}>
                  Extract
                </Button>
              </div>
            </div>

            <div className="flex items-center md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#182230] dark:text-[#F1F5F9]">
                <input
                  type="checkbox"
                  checked={values.isRecurring}
                  onChange={(e) => handleFieldChange('isRecurring', e.target.checked)}
                  className="h-4 w-4 rounded border-[#E4E7EC] text-[#0F766E] focus:ring-[#0F766E]"
                />
                <Repeat size={15} className="text-[#667085]" aria-hidden="true" />
                <span>Mark as recurring transaction</span>
              </label>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <Button variant="secondary" onClick={handleCancelClick} disabled={isSubmitting}>
            Cancel
          </Button>
          {mode === 'create' && (
            <Button
              variant="secondary"
              onClick={() => void submitForm(true)}
              disabled={isSubmitting}
            >
              Save &amp; Add Another
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : mode === 'edit'
                ? 'Update Transaction'
                : 'Save Transaction'}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={showLeaveConfirm}
        title="Discard unsaved changes?"
        description="You have unsaved edits in this transaction form. Leaving now will discard them."
        confirmLabel="Discard Changes"
        cancelLabel="Stay on Form"
        onConfirm={() => {
          setShowLeaveConfirm(false);
          onCancel();
        }}
        onCancel={() => setShowLeaveConfirm(false)}
      />
    </>
  );
}
