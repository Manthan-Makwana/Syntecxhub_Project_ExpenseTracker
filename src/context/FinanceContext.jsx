import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { spendwiseApi } from '../services/mockApi';
import {
  computeBudgetStatuses,
  computeFinancialHealthScore,
  computeSafeToSpend,
  computeSummaryTotals,
  generateSpendingInsights,
} from '../utils/financeEngine';
import {
  addFrequencyToDate,
  fromPaise,
  getTodayIso,
  setPrivacyModeEnabled,
  toPaise,
} from '../utils/formatters';

export const FinanceContext = createContext(null);

const NAV_PREFS_KEY = 'spendwise_nav_prefs_v1';

function readNavPrefs() {
  try {
    const raw = window.localStorage.getItem(NAV_PREFS_KEY);
    if (!raw) return { recentPages: ['/dashboard'], favoriteRoutes: ['/dashboard', '/transactions', '/calculators'] };
    const parsed = JSON.parse(raw);
    return {
      recentPages: Array.isArray(parsed.recentPages) ? parsed.recentPages : ['/dashboard'],
      favoriteRoutes: Array.isArray(parsed.favoriteRoutes)
        ? parsed.favoriteRoutes
        : ['/dashboard', '/transactions', '/calculators'],
    };
  } catch {
    return { recentPages: ['/dashboard'], favoriteRoutes: ['/dashboard', '/transactions', '/calculators'] };
  }
}

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [debts, setDebts] = useState([]);
  const [splitGroups, setSplitGroups] = useState([]);
  const [futureExpenses, setFutureExpenses] = useState([]);
  const [calcHistory, setCalcHistory] = useState([]);
  const [calcFavorites, setCalcFavorites] = useState([]);

  const [navPrefs, setNavPrefs] = useState(readNavPrefs);

  const [settings, setSettings] = useState({
    currency: 'INR',
    theme: 'light',
    dailyAlertLimit: 2500,
    largeExpenseThreshold: 5000,
    lowBalanceWarning: 15000,
    weekStartsOn: 'Monday',
    compactNumbers: false,
    inAppReminders: true,
    privacyMode: false,
  });
  const [profile, setProfile] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [toasts, setToasts] = useState([]);
  const lastDeletedRef = useRef([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', options = {}) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const duration = options.duration ?? (options.onAction ? 6500 : 3600);
    setToasts((prev) => [
      ...prev,
      {
        id,
        message,
        type,
        actionLabel: options.actionLabel || null,
        onAction: options.onAction || null,
      },
    ]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadAll = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await spendwiseApi.fetchAllInitialData({
          signal: controller.signal,
        });
        if (!active) return;
        setTransactions(data.transactions);
        setCategories(data.categories);
        setBudgets(data.budgets);
        setGoals(data.goals);
        setRecurring(data.recurring);
        setAccounts(data.accounts || []);
        setTransfers(data.transfers || []);
        setDebts(data.debts || []);
        setSplitGroups(data.splitGroups || []);
        setFutureExpenses(data.futureExpenses || []);
        setCalcHistory(data.calcHistory || []);
        setCalcFavorites(data.calcFavorites || []);
        setSettings(data.settings);
        setProfile(data.profile);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load Spendwise data.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadAll();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadNonce]);

  useEffect(() => {
    const isDark = settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [settings.theme]);

  useEffect(() => {
    setPrivacyModeEnabled(Boolean(settings.privacyMode));
  }, [settings.privacyMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NAV_PREFS_KEY, JSON.stringify(navPrefs));
    } catch {
      // Ignore storage errors
    }
  }, [navPrefs]);

  const retryLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  // Navigation preferences (recent pages & favorite routes)
  const recordPageVisit = useCallback((path) => {
    if (!path || path === '/') return;
    setNavPrefs((prev) => {
      const nextRecent = [path, ...prev.recentPages.filter((p) => p !== path)].slice(0, 6);
      return { ...prev, recentPages: nextRecent };
    });
  }, []);

  const toggleFavoriteRoute = useCallback((path) => {
    setNavPrefs((prev) => {
      const exists = prev.favoriteRoutes.includes(path);
      const nextFavs = exists
        ? prev.favoriteRoutes.filter((p) => p !== path)
        : [path, ...prev.favoriteRoutes].slice(0, 8);
      return { ...prev, favoriteRoutes: nextFavs };
    });
  }, []);

  // Transactions CRUD
  const addTransaction = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createTransaction(payload);
      setTransactions((prev) => [created, ...prev]);
      showToast(`${created.type === 'income' ? 'Income' : 'Expense'} "${created.title}" saved.`);
      return created;
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateTransaction(id, payload);
      setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
      showToast(`Transaction "${updated.title}" updated.`);
      return updated;
    },
    [showToast]
  );

  const restoreDeletedTransactions = useCallback(
    async (itemsToRestore) => {
      const targetList = Array.isArray(itemsToRestore) ? itemsToRestore : lastDeletedRef.current;
      if (!targetList || targetList.length === 0) return;

      const restored = [];
      for (const item of targetList) {
        const { id: _oldId, ...payload } = item;
        const created = await spendwiseApi.createTransaction(payload, { latencyMs: 10 });
        restored.push(created);
      }
      lastDeletedRef.current = [];
      setTransactions((prev) => [...restored, ...prev]);
      showToast(`Restored ${restored.length} deleted transaction(s).`, 'success');
    },
    [showToast]
  );

  const undoLastDelete = useCallback(async () => {
    await restoreDeletedTransactions(lastDeletedRef.current);
  }, [restoreDeletedTransactions]);

  const deleteTransaction = useCallback(
    async (id) => {
      const target = transactions.find((t) => t.id === id);
      await spendwiseApi.deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      if (target) {
        lastDeletedRef.current = [target];
        showToast('Transaction deleted.', 'info', {
          actionLabel: 'Undo',
          onAction: () => restoreDeletedTransactions([target]),
        });
      } else {
        showToast('Transaction deleted.', 'info');
      }
    },
    [transactions, showToast, restoreDeletedTransactions]
  );

  const bulkDeleteTransactions = useCallback(
    async (ids) => {
      const idSet = new Set(ids);
      const targets = transactions.filter((t) => idSet.has(t.id));
      await Promise.all(ids.map((id) => spendwiseApi.deleteTransaction(id, { latencyMs: 40 })));
      setTransactions((prev) => prev.filter((t) => !idSet.has(t.id)));
      if (targets.length > 0) {
        lastDeletedRef.current = targets;
        showToast(`Deleted ${ids.length} selected transaction(s).`, 'info', {
          actionLabel: 'Undo',
          onAction: () => restoreDeletedTransactions(targets),
        });
      } else {
        showToast(`Deleted ${ids.length} selected transaction(s).`, 'info');
      }
    },
    [transactions, showToast, restoreDeletedTransactions]
  );

  const importTransactionsBatch = useCallback(
    async (rows) => {
      const createdList = [];
      for (const row of rows) {
        const created = await spendwiseApi.createTransaction(row, { latencyMs: 10 });
        createdList.push(created);
      }
      setTransactions((prev) => [...createdList, ...prev]);
      showToast(`Imported ${createdList.length} transaction(s).`);
      return createdList;
    },
    [showToast]
  );

  // Categories CRUD
  const addCategory = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createCategory(payload);
      setCategories((prev) => [created, ...prev]);
      showToast(`Category "${created.name}" created.`);
      return created;
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateCategory(id, payload);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showToast(`Category "${updated.name}" updated.`);
      return updated;
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (id) => {
      await spendwiseApi.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category deleted.', 'info');
    },
    [showToast]
  );

  // Budgets CRUD
  const addBudget = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createBudget(payload);
      setBudgets((prev) => [created, ...prev]);
      showToast(`Budget "${created.name}" created.`);
      return created;
    },
    [showToast]
  );

  const updateBudget = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateBudget(id, payload);
      setBudgets((prev) => prev.map((b) => (b.id === id ? updated : b)));
      showToast(`Budget "${updated.name}" updated.`);
      return updated;
    },
    [showToast]
  );

  const deleteBudget = useCallback(
    async (id) => {
      await spendwiseApi.deleteBudget(id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      showToast('Budget removed.', 'info');
    },
    [showToast]
  );

  // Savings Goals CRUD & Contributions
  const addGoal = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createGoal(payload);
      setGoals((prev) => [created, ...prev]);
      showToast(`Goal "${created.name}" added.`);
      return created;
    },
    [showToast]
  );

  const updateGoal = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateGoal(id, payload);
      setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
      showToast(`Goal "${updated.name}" updated.`);
      return updated;
    },
    [showToast]
  );

  const contributeToGoal = useCallback(
    async (id, amount) => {
      const existing = goals.find((g) => g.id === id);
      if (!existing) return null;
      const numericAmount = Math.max(Number(amount) || 0, 0);
      const currentMonthKey = getTodayIso().slice(0, 7);
      const previousMonthContrib =
        existing.lastContributionMonth === currentMonthKey
          ? Number(existing.contributedThisMonth || 0)
          : 0;

      const updated = await spendwiseApi.updateGoal(id, {
        savedAmount: Math.min(
          existing.targetAmount,
          (Number(existing.savedAmount) || 0) + numericAmount
        ),
        lastContributionMonth: currentMonthKey,
        contributedThisMonth: previousMonthContrib + numericAmount,
      });

      setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
      showToast(`Added contribution to "${updated.name}".`);
      return updated;
    },
    [goals, showToast]
  );

  const deleteGoal = useCallback(
    async (id) => {
      await spendwiseApi.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      showToast('Savings goal deleted.', 'info');
    },
    [showToast]
  );

  // Recurring Payments CRUD & Mark Paid
  const addRecurring = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createRecurring(payload);
      setRecurring((prev) => [created, ...prev]);
      showToast(`Recurring payment "${created.name}" scheduled.`);
      return created;
    },
    [showToast]
  );

  const updateRecurring = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateRecurring(id, payload);
      setRecurring((prev) => prev.map((r) => (r.id === id ? updated : r)));
      showToast(`Recurring payment "${updated.name}" updated.`);
      return updated;
    },
    [showToast]
  );

  const deleteRecurring = useCallback(
    async (id) => {
      await spendwiseApi.deleteRecurring(id);
      setRecurring((prev) => prev.filter((r) => r.id !== id));
      showToast('Recurring payment removed.', 'info');
    },
    [showToast]
  );

  const markRecurringPaid = useCallback(
    async (item) => {
      const dueDate = item.nextPaymentDate;
      const duplicateExists = transactions.some(
        (t) => t.recurringId === item.id && t.date === dueDate
      );

      if (duplicateExists || item.lastPaidDate === dueDate) {
        showToast(`"${item.name}" is already recorded for ${dueDate}.`, 'warning');
        return;
      }

      const itemType = item.type === 'income' ? 'income' : 'expense';
      const txn = await spendwiseApi.createTransaction({
        type: itemType,
        title: item.name,
        amount: Number(item.amount),
        category: item.category,
        date: dueDate,
        paymentMethod: item.paymentMethod,
        account: 'HDFC Savings',
        merchant: item.name,
        notes: `Recurring (${item.frequency}) ${itemType === 'income' ? 'credit' : 'payment'}`,
        tags: ['recurring'],
        isRecurring: true,
        recurringId: item.id,
      });

      const nextDate = addFrequencyToDate(dueDate, item.frequency);
      const updatedRecurring = await spendwiseApi.updateRecurring(item.id, {
        lastPaidDate: dueDate,
        nextPaymentDate: nextDate,
      });

      setTransactions((prev) => [txn, ...prev]);
      setRecurring((prev) =>
        prev.map((r) => (r.id === item.id ? updatedRecurring : r))
      );
      showToast(`Recorded "${item.name}" and scheduled next renewal for ${nextDate}.`);
    },
    [transactions, showToast]
  );

  // Accounts & Internal Transfers (do not alter overall income/expenses)
  const addAccount = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createAccount(payload);
      setAccounts((prev) => [...prev, created]);
      showToast(`Account "${created.name}" created.`);
      return created;
    },
    [showToast]
  );

  const updateAccount = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateAccount(id, payload);
      setAccounts((prev) => prev.map((a) => (a.id === id ? updated : a)));
      showToast(`Account "${updated.name}" updated.`);
      return updated;
    },
    [showToast]
  );

  const deleteAccount = useCallback(
    async (id) => {
      await spendwiseApi.deleteAccount(id);
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      showToast('Account removed.', 'info');
    },
    [showToast]
  );

  // Derived Account Balances (separating Credit Card liabilities from liquid cash, integer paise math)
  const accountSummaries = useMemo(() => {
    return accounts.map((acc) => {
      const accountTxns = transactions.filter((t) => t.account === acc.name);
      const totalInflowsPaise = accountTxns
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + toPaise(t.amount), 0);
      const totalOutflowsPaise = accountTxns
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + toPaise(t.amount), 0);

      const transferInPaise = transfers
        .filter((tr) => tr.toAccount === acc.name)
        .reduce((s, tr) => s + toPaise(tr.amount), 0);
      const transferOutPaise = transfers
        .filter((tr) => tr.fromAccount === acc.name)
        .reduce((s, tr) => s + toPaise(tr.amount), 0);

      const openingPaise = toPaise(acc.openingBalance);
      const netFlowPaise =
        totalInflowsPaise - totalOutflowsPaise + transferInPaise - transferOutPaise;
      const currentBalancePaise =
        acc.type === 'credit_card'
          ? Math.max(
              totalOutflowsPaise - totalInflowsPaise - transferInPaise + transferOutPaise,
              0
            )
          : openingPaise + netFlowPaise;

      return {
        ...acc,
        totalInflows: fromPaise(totalInflowsPaise),
        totalOutflows: fromPaise(totalOutflowsPaise),
        transferIn: fromPaise(transferInPaise),
        transferOut: fromPaise(transferOutPaise),
        currentBalance: fromPaise(currentBalancePaise),
        transactionCount: accountTxns.length,
      };
    });
  }, [accounts, transactions, transfers]);

  const transferBetweenAccounts = useCallback(
    async (payload) => {
      const amt = Number(payload.amount);
      if (!amt || Number.isNaN(amt) || amt <= 0) {
        throw new Error('Transfer amount must be greater than ₹0.');
      }
      if (payload.fromAccount === payload.toAccount) {
        throw new Error('Source and destination accounts must be different.');
      }

      const fromAcc = accountSummaries.find((a) => a.name === payload.fromAccount);
      const toAcc = accountSummaries.find((a) => a.name === payload.toAccount);

      if (!fromAcc || !toAcc) {
        throw new Error('Selected source or destination account was not found.');
      }
      if (fromAcc.type === 'credit_card') {
        throw new Error('Credit cards cannot be used as a liquid cash transfer source.');
      }
      if (amt > fromAcc.currentBalance) {
        throw new Error(
          `Insufficient funds in ${fromAcc.name}. Available balance is ₹${fromAcc.currentBalance.toLocaleString('en-IN')}.`
        );
      }
      if (toAcc.type === 'credit_card' && amt > toAcc.currentBalance) {
        throw new Error(
          `Payment exceeds ${toAcc.name} outstanding liability (₹${toAcc.currentBalance.toLocaleString('en-IN')}).`
        );
      }

      const created = await spendwiseApi.createTransfer({
        ...payload,
        amount: Math.round(amt * 100) / 100,
      });
      setTransfers((prev) => [created, ...prev]);
      showToast(
        `Transferred ₹${created.amount.toLocaleString('en-IN')} from ${created.fromAccount} to ${created.toAccount}.`
      );
      return created;
    },
    [accountSummaries, showToast]
  );

  const deleteTransfer = useCallback(
    async (id) => {
      await spendwiseApi.deleteTransfer(id);
      setTransfers((prev) => prev.filter((tr) => tr.id !== id));
      showToast('Internal transfer reversed.', 'info');
    },
    [showToast]
  );

  // Debt Manager CRUD
  const addDebt = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createDebt(payload);
      setDebts((prev) => [created, ...prev]);
      showToast(`Debt "${created.name}" added.`);
      return created;
    },
    [showToast]
  );

  const updateDebt = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateDebt(id, payload);
      setDebts((prev) => prev.map((d) => (d.id === id ? updated : d)));
      showToast(`Debt "${updated.name}" updated.`);
      return updated;
    },
    [showToast]
  );

  const deleteDebt = useCallback(
    async (id) => {
      await spendwiseApi.deleteDebt(id);
      setDebts((prev) => prev.filter((d) => d.id !== id));
      showToast('Debt record removed.', 'info');
    },
    [showToast]
  );

  // Split Expenses Groups CRUD
  const addSplitGroup = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createSplitGroup({
        ...payload,
        expenses: payload.expenses || [],
        settlements: payload.settlements || [],
      });
      setSplitGroups((prev) => [created, ...prev]);
      showToast(`Split group "${created.name}" created.`);
      return created;
    },
    [showToast]
  );

  const updateSplitGroup = useCallback(
    async (id, payload) => {
      const updated = await spendwiseApi.updateSplitGroup(id, payload);
      setSplitGroups((prev) => prev.map((g) => (g.id === id ? updated : g)));
      return updated;
    },
    []
  );

  const deleteSplitGroup = useCallback(
    async (id) => {
      await spendwiseApi.deleteSplitGroup(id);
      setSplitGroups((prev) => prev.filter((g) => g.id !== id));
      showToast('Split group deleted.', 'info');
    },
    [showToast]
  );

  // Future Expense Planner
  const addFutureExpense = useCallback(
    async (payload) => {
      const created = await spendwiseApi.createFutureExpense(payload);
      setFutureExpenses((prev) => [created, ...prev]);
      showToast(`Planned expense "${created.name}" saved.`);
      return created;
    },
    [showToast]
  );

  const deleteFutureExpense = useCallback(
    async (id) => {
      await spendwiseApi.deleteFutureExpense(id);
      setFutureExpenses((prev) => prev.filter((f) => f.id !== id));
      showToast('Planned expense removed.', 'info');
    },
    [showToast]
  );

  // Calculator History & Favorites
  const saveCalculation = useCallback(
    async (entry) => {
      const created = await spendwiseApi.createCalcHistory({
        ...entry,
        createdAt: entry.createdAt || new Date().toISOString(),
      });
      setCalcHistory((prev) => [created, ...prev]);
      showToast(`Saved "${created.customName || created.calculatorName}" to history.`);
      return created;
    },
    [showToast]
  );

  const renameCalculation = useCallback(
    async (id, customName) => {
      const updated = await spendwiseApi.updateCalcHistory(id, { customName });
      setCalcHistory((prev) => prev.map((h) => (h.id === id ? updated : h)));
      showToast('Calculation renamed.');
      return updated;
    },
    [showToast]
  );

  const deleteCalculation = useCallback(
    async (id) => {
      await spendwiseApi.deleteCalcHistory(id);
      setCalcHistory((prev) => prev.filter((h) => h.id !== id));
      showToast('Calculation removed from history.', 'info');
    },
    [showToast]
  );

  const toggleCalcFavorite = useCallback(
    async (calculatorId) => {
      const exists = calcFavorites.includes(calculatorId);
      const next = exists
        ? calcFavorites.filter((c) => c !== calculatorId)
        : [...calcFavorites, calculatorId];
      await spendwiseApi.saveCalcFavorites(next);
      setCalcFavorites(next);
    },
    [calcFavorites]
  );

  // Settings, Profile & Full Backup Import/Reset
  const updateSettings = useCallback(
    async (payload) => {
      const updated = await spendwiseApi.updateSettings(payload);
      setSettings(updated);
      showToast('Settings saved.');
      return updated;
    },
    [showToast]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    const updated = await spendwiseApi.updateSettings({ theme: nextTheme });
    setSettings(updated);
  }, [settings.theme]);

  const togglePrivacyMode = useCallback(async () => {
    const nextPrivacy = !settings.privacyMode;
    setPrivacyModeEnabled(nextPrivacy);
    const updated = await spendwiseApi.updateSettings({ privacyMode: nextPrivacy });
    setSettings(updated);
    showToast(
      nextPrivacy
        ? 'Privacy mode enabled — balances hidden.'
        : 'Privacy mode disabled — amounts visible.',
      'info'
    );
  }, [settings.privacyMode, showToast]);

  const updateProfile = useCallback(
    async (payload) => {
      if (payload === null) {
        await spendwiseApi.updateProfile(null);
        setProfile(null);
        showToast('Signed out of local ID.', 'info');
        return null;
      }
      const enriched = {
        ...payload,
        id: payload.id || `sw-${Date.now().toString(36)}`,
        memberSince: payload.memberSince || new Date().toISOString().slice(0, 10),
        avatarPreset: payload.avatarPreset || 'initials',
        avatarDataUrl: payload.avatarDataUrl || '',
      };
      const updated = await spendwiseApi.updateProfile(enriched);
      setProfile(updated);
      showToast(payload.id ? 'Profile updated.' : 'Local SpendWise ID created.');
      return updated;
    },
    [showToast]
  );

  const importFullBackup = useCallback(
    async (backupData) => {
      const migrated = await spendwiseApi.importFullBackup(backupData);
      setTransactions(migrated.transactions);
      setCategories(migrated.categories);
      setBudgets(migrated.budgets);
      setGoals(migrated.goals);
      setRecurring(migrated.recurring);
      setAccounts(migrated.accounts);
      setTransfers(migrated.transfers);
      setDebts(migrated.debts);
      setSplitGroups(migrated.splitGroups);
      setFutureExpenses(migrated.futureExpenses);
      setCalcHistory(migrated.calcHistory);
      setCalcFavorites(migrated.calcFavorites);
      setSettings(migrated.settings);
      setProfile(migrated.profile);
      showToast('Backup restored successfully.');
    },
    [showToast]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = await spendwiseApi.resetDemoData();
    setTransactions(fresh.transactions);
    setCategories(fresh.categories);
    setBudgets(fresh.budgets);
    setGoals(fresh.goals);
    setRecurring(fresh.recurring);
    setAccounts(fresh.accounts);
    setTransfers(fresh.transfers);
    setDebts(fresh.debts);
    setSplitGroups(fresh.splitGroups);
    setFutureExpenses(fresh.futureExpenses);
    setCalcHistory(fresh.calcHistory);
    setCalcFavorites(fresh.calcFavorites);
    setSettings(fresh.settings);
    setProfile(fresh.profile);
    showToast('Demo financial data restored.', 'info');
  }, [showToast]);

  const clearAllData = useCallback(async () => {
    const emptyDb = await spendwiseApi.clearAllData();
    setTransactions(emptyDb.transactions);
    setCategories(emptyDb.categories);
    setBudgets(emptyDb.budgets);
    setGoals(emptyDb.goals);
    setRecurring(emptyDb.recurring);
    setAccounts(emptyDb.accounts);
    setTransfers(emptyDb.transfers);
    setDebts(emptyDb.debts);
    setSplitGroups(emptyDb.splitGroups);
    setFutureExpenses(emptyDb.futureExpenses);
    setCalcHistory(emptyDb.calcHistory);
    setCalcFavorites(emptyDb.calcFavorites);
    setSettings(emptyDb.settings);
    setProfile(emptyDb.profile);
    showToast('All data cleared. Workspace reset to ₹0.', 'info');
  }, [showToast]);

  const liquidCashTotal = useMemo(
    () =>
      fromPaise(
        accountSummaries
          .filter((a) => a.type !== 'credit_card')
          .reduce((s, a) => s + toPaise(a.currentBalance), 0)
      ),
    [accountSummaries]
  );

  const creditCardLiabilityTotal = useMemo(
    () =>
      fromPaise(
        accountSummaries
          .filter((a) => a.type === 'credit_card')
          .reduce((s, a) => s + toPaise(a.currentBalance), 0)
      ),
    [accountSummaries]
  );

  // Existing derived analytics
  const summaryTotals = useMemo(
    () => computeSummaryTotals(transactions),
    [transactions]
  );

  const budgetStatuses = useMemo(
    () => computeBudgetStatuses(budgets, transactions),
    [budgets, transactions]
  );

  const safeToSpend = useMemo(
    () =>
      computeSafeToSpend({
        transactions,
        budgets,
        recurring,
        goals,
      }),
    [transactions, budgets, recurring, goals]
  );

  setPrivacyModeEnabled(Boolean(settings.privacyMode));

  const insights = useMemo(
    () =>
      generateSpendingInsights({
        transactions,
        budgets,
        recurring,
      }),
    [transactions, budgets, recurring, settings.privacyMode]
  );

  const healthScore = useMemo(
    () =>
      computeFinancialHealthScore({
        transactions,
        budgets,
        recurring,
      }),
    [transactions, budgets, recurring]
  );

  const upcomingReminders = useMemo(() => {
    const todayIso = getTodayIso();
    const inSevenDays = getTodayIso(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
    const dueSoon = recurring.filter(
      (r) =>
        r.reminderEnabled &&
        r.nextPaymentDate >= todayIso &&
        r.nextPaymentDate <= inSevenDays
    );
    const overBudgets = budgetStatuses.filter((b) => b.status !== 'healthy');
    return {
      dueSoon,
      overBudgets,
      totalCount: dueSoon.length + overBudgets.length,
    };
  }, [recurring, budgetStatuses]);

  const value = useMemo(
    () => ({
      transactions,
      categories,
      budgets,
      goals,
      recurring,
      accounts,
      accountSummaries,
      liquidCashTotal,
      creditCardLiabilityTotal,
      transfers,
      debts,
      splitGroups,
      futureExpenses,
      calcHistory,
      calcFavorites,
      recentPages: navPrefs.recentPages,
      favoriteRoutes: navPrefs.favoriteRoutes,
      settings,
      profile,
      isLoading,
      error,
      toasts,
      summaryTotals,
      budgetStatuses,
      safeToSpend,
      insights,
      healthScore,
      upcomingReminders,
      retryLoad,
      showToast,
      dismissToast,
      recordPageVisit,
      toggleFavoriteRoute,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      bulkDeleteTransactions,
      undoLastDelete,
      importTransactionsBatch,
      addCategory,
      updateCategory,
      deleteCategory,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      contributeToGoal,
      deleteGoal,
      addRecurring,
      updateRecurring,
      deleteRecurring,
      markRecurringPaid,
      addAccount,
      updateAccount,
      deleteAccount,
      transferBetweenAccounts,
      deleteTransfer,
      addDebt,
      updateDebt,
      deleteDebt,
      addSplitGroup,
      updateSplitGroup,
      deleteSplitGroup,
      addFutureExpense,
      deleteFutureExpense,
      saveCalculation,
      renameCalculation,
      deleteCalculation,
      toggleCalcFavorite,
      updateSettings,
      toggleTheme,
      togglePrivacyMode,
      updateProfile,
      importFullBackup,
      resetDemoData,
      clearAllData,
    }),
    [
      transactions,
      categories,
      budgets,
      goals,
      recurring,
      accounts,
      accountSummaries,
      liquidCashTotal,
      creditCardLiabilityTotal,
      transfers,
      debts,
      splitGroups,
      futureExpenses,
      calcHistory,
      calcFavorites,
      navPrefs.recentPages,
      navPrefs.favoriteRoutes,
      settings,
      profile,
      isLoading,
      error,
      toasts,
      summaryTotals,
      budgetStatuses,
      safeToSpend,
      insights,
      healthScore,
      upcomingReminders,
      retryLoad,
      showToast,
      dismissToast,
      recordPageVisit,
      toggleFavoriteRoute,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      bulkDeleteTransactions,
      undoLastDelete,
      importTransactionsBatch,
      addCategory,
      updateCategory,
      deleteCategory,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      contributeToGoal,
      deleteGoal,
      addRecurring,
      updateRecurring,
      deleteRecurring,
      markRecurringPaid,
      addAccount,
      updateAccount,
      deleteAccount,
      transferBetweenAccounts,
      deleteTransfer,
      addDebt,
      updateDebt,
      deleteDebt,
      addSplitGroup,
      updateSplitGroup,
      deleteSplitGroup,
      addFutureExpense,
      deleteFutureExpense,
      saveCalculation,
      renameCalculation,
      deleteCalculation,
      toggleCalcFavorite,
      updateSettings,
      toggleTheme,
      togglePrivacyMode,
      updateProfile,
      importFullBackup,
      resetDemoData,
      clearAllData,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
