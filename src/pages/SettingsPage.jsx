import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, FileUp, RotateCcw, Save, Upload } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useFinance } from '../hooks/useFinance';
import { spendwiseApi } from '../services/mockApi';
import { parseTransactionsCsv } from '../utils/receiptSmartHelper';

export function SettingsPage() {
  const {
    settings,
    transactions,
    updateSettings,
    resetDemoData,
    clearAllData,
    importFullBackup,
    importTransactionsBatch,
    showToast,
  } = useFinance();

  const [form, setForm] = useState(settings);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importStatus, setImportStatus] = useState('');

  const jsonInputRef = useRef(null);
  const csvInputRef = useRef(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      await updateSettings({
        ...form,
        dailyAlertLimit: Number(form.dailyAlertLimit) || 2500,
        largeExpenseThreshold: Number(form.largeExpenseThreshold) || 5000,
        lowBalanceWarning: Number(form.lowBalanceWarning) || 15000,
      });
    },
    [form, updateSettings]
  );

  const handleExportBackup = useCallback(() => {
    const db = spendwiseApi.exportFullBackup();
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('JSON backup exported.');
  }, [showToast]);

  const handleImportJson = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || !Array.isArray(parsed.transactions)) {
          setImportStatus('Invalid JSON backup: missing transactions array.');
          return;
        }
        await importFullBackup(parsed);
        setImportStatus(`Restored backup (${parsed.transactions.length} transactions).`);
      } catch {
        setImportStatus('Unable to parse JSON backup file.');
      } finally {
        if (jsonInputRef.current) jsonInputRef.current.value = '';
      }
    },
    [importFullBackup]
  );

  const handleImportCsv = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const result = parseTransactionsCsv(text, transactions);
        if (result.validRows.length > 0) {
          await importTransactionsBatch(result.validRows);
        }
        setImportStatus(
          `CSV import: ${result.validRows.length} added, ${result.skippedDuplicates} duplicate(s) skipped${
            result.errors.length ? `, ${result.errors.length} row error(s)` : ''
          }.`
        );
      } catch {
        setImportStatus('Unable to read CSV file.');
      } finally {
        if (csvInputRef.current) csvInputRef.current.value = '';
      }
    },
    [transactions, importTransactionsBatch]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        <Card
          title="Appearance & Preferences"
          subtitle="Theme and display defaults persisted locally"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-theme" className="mb-1 block text-xs font-medium">
                Theme Mode
              </label>
              <select
                id="set-theme"
                value={form.theme}
                onChange={(e) => setForm((p) => ({ ...p, theme: e.target.value }))}
                className={inputClass}
              >
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-week" className="mb-1 block text-xs font-medium">
                Calendar Week Starts On
              </label>
              <select
                id="set-week"
                value={form.weekStartsOn}
                onChange={(e) =>
                  setForm((p) => ({ ...p, weekStartsOn: e.target.value }))
                }
                className={inputClass}
              >
                <option value="Monday">Monday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(form.inAppReminders)}
                onChange={(e) =>
                  setForm((p) => ({ ...p, inAppReminders: e.target.checked }))
                }
                className="h-4 w-4 rounded border-[#E4E7EC]"
              />
              <span>Enable in-app renewal &amp; budget threshold alerts</span>
            </label>
          </div>
        </Card>

        <Card
          title="Financial Alert Thresholds"
          subtitle="Used by Insights, Expense Calendar, Cash Flow Forecast, and Simulator"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="set-daily" className="mb-1 block text-xs font-medium">
                High Daily Spend Limit (₹)
              </label>
              <input
                id="set-daily"
                type="number"
                min="0"
                value={form.dailyAlertLimit}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dailyAlertLimit: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="set-large" className="mb-1 block text-xs font-medium">
                Large Expense Alert (₹)
              </label>
              <input
                id="set-large"
                type="number"
                min="0"
                value={form.largeExpenseThreshold}
                onChange={(e) =>
                  setForm((p) => ({ ...p, largeExpenseThreshold: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="set-lowbal" className="mb-1 block text-xs font-medium">
                Safety Balance Buffer (₹)
              </label>
              <input
                id="set-lowbal"
                type="number"
                min="0"
                value={form.lowBalanceWarning}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lowBalanceWarning: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button type="submit">
              <Save size={15} /> Save Preferences
            </Button>
          </div>
        </Card>
      </form>

      <Card
        title="Data Backup, Import & Migration"
        subtitle="Export full JSON snapshots or import CSV transactions with automatic duplicate protection"
      >
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" size="sm" onClick={handleExportBackup}>
            <Download size={14} /> Export JSON Backup
          </Button>

          <input
            ref={jsonInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => jsonInputRef.current?.click()}
          >
            <Upload size={14} /> Import JSON Backup
          </Button>

          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleImportCsv}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => csvInputRef.current?.click()}
          >
            <FileUp size={14} /> Import Transactions CSV
          </Button>
        </div>

        {importStatus && (
          <p className="mt-3 rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-2 text-xs dark:border-[#233040] dark:bg-[#0B1117]">
            {importStatus}
          </p>
        )}
      </Card>

      <Card
        title="Workspace Data & Demo Mode"
        subtitle="Load sample Indian Rupee data to preview features, or clear everything back to ₹0"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-md text-xs text-[#667085] dark:text-[#94A3B8]">
            New workspaces start completely empty at ₹0. You can load sample demo data to explore
            charts and calculators, or wipe all local records for a fresh start.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} /> Load Sample Demo Data
            </Button>
            <Button variant="danger" onClick={() => setConfirmClear(true)}>
              Clear All Data (₹0)
            </Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        title="Load sample demo data?"
        description="Your current LocalStorage records will be replaced with the multi-month Indian Rupee sample dataset."
        confirmLabel="Load Demo Data"
        onConfirm={async () => {
          await resetDemoData();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear all financial data?"
        description="All transactions, accounts, transfers, budgets, goals, debts, and history in LocalStorage will be permanently cleared back to ₹0."
        confirmLabel="Clear Everything"
        onConfirm={async () => {
          await clearAllData();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
