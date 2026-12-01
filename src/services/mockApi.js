import { createEmptyDatabase, createSeedDatabase } from './seedData';

export const STORAGE_KEY = 'spendwise_db_v1';

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The request was aborted.', 'AbortError'));
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('The request was aborted.', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Backward-compatible migration: preserves existing user transactions, categories,
 * budgets, goals, recurring, settings, and profile while hydrating any new v2 tables.
 */
export function migrateDatabase(parsed) {
  const fallback = createSeedDatabase();
  if (!parsed || typeof parsed !== 'object') {
    return fallback;
  }

  return {
    schemaVersion: 2,
    transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
    categories: Array.isArray(parsed.categories) ? parsed.categories : fallback.categories,
    budgets: Array.isArray(parsed.budgets) ? parsed.budgets : fallback.budgets,
    goals: Array.isArray(parsed.goals) ? parsed.goals : fallback.goals,
    recurring: Array.isArray(parsed.recurring) ? parsed.recurring : fallback.recurring,
    accounts: Array.isArray(parsed.accounts) ? parsed.accounts : fallback.accounts,
    transfers: Array.isArray(parsed.transfers) ? parsed.transfers : fallback.transfers,
    debts: Array.isArray(parsed.debts) ? parsed.debts : fallback.debts,
    splitGroups: Array.isArray(parsed.splitGroups) ? parsed.splitGroups : fallback.splitGroups,
    futureExpenses: Array.isArray(parsed.futureExpenses)
      ? parsed.futureExpenses
      : fallback.futureExpenses,
    calcHistory: Array.isArray(parsed.calcHistory) ? parsed.calcHistory : fallback.calcHistory,
    calcFavorites: Array.isArray(parsed.calcFavorites)
      ? parsed.calcFavorites
      : fallback.calcFavorites,
    settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
    profile:
      parsed.profile === null
        ? null
        : parsed.profile
          ? { ...fallback.profile, ...parsed.profile }
          : fallback.profile,
  };
}

function readDatabase() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const emptyDb = createEmptyDatabase();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(emptyDb));
      return emptyDb;
    }
    const parsed = JSON.parse(raw);
    const migrated = migrateDatabase(parsed);
    if (parsed.schemaVersion !== 2) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }
    return migrated;
  } catch {
    return createEmptyDatabase();
  }
}

function writeDatabase(db) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

const ARRAY_COLLECTIONS = [
  'transactions',
  'categories',
  'budgets',
  'goals',
  'recurring',
  'accounts',
  'transfers',
  'debts',
  'splitGroups',
  'futureExpenses',
  'calcHistory',
];

export async function mockApiRequest(
  method,
  endpoint,
  { body = null, signal = undefined, latencyMs = 120, simulateError = false } = {}
) {
  await delay(latencyMs, signal);

  if (simulateError) {
    throw new Error(`Mock API error on ${method} ${endpoint}. Please retry.`);
  }

  const db = readDatabase();
  const cleanPath = endpoint.replace(/\/+$/, '');
  const parts = cleanPath.split('/').filter(Boolean);
  const resource = parts[0];
  const id = parts[1];

  if (method === 'POST' && resource === 'reset') {
    const fresh = createSeedDatabase();
    writeDatabase(fresh);
    return fresh;
  }

  if (method === 'POST' && resource === 'clear') {
    const emptyDb = createEmptyDatabase();
    writeDatabase(emptyDb);
    return emptyDb;
  }

  if (method === 'POST' && resource === 'import-backup') {
    const imported = migrateDatabase(body);
    writeDatabase(imported);
    return imported;
  }

  if (resource === 'settings') {
    if (method === 'GET') return { ...db.settings };
    if (method === 'PATCH') {
      db.settings = { ...db.settings, ...body };
      writeDatabase(db);
      return { ...db.settings };
    }
  }

  if (resource === 'profile') {
    if (method === 'GET') return db.profile ? { ...db.profile } : null;
    if (method === 'PATCH') {
      db.profile = body === null ? null : { ...(db.profile || {}), ...body };
      writeDatabase(db);
      return db.profile ? { ...db.profile } : null;
    }
  }

  if (resource === 'calcFavorites') {
    if (method === 'GET') return [...db.calcFavorites];
    if (method === 'PUT') {
      db.calcFavorites = Array.isArray(body) ? [...body] : db.calcFavorites;
      writeDatabase(db);
      return [...db.calcFavorites];
    }
  }

  if (!ARRAY_COLLECTIONS.includes(resource)) {
    throw new Error(`Unknown endpoint: ${method} ${endpoint}`);
  }

  if (method === 'GET' && !id) {
    return db[resource].map((item) => ({ ...item }));
  }

  if (method === 'GET' && id) {
    const found = db[resource].find((item) => item.id === id);
    if (!found) throw new Error(`Record not found at ${endpoint}`);
    return { ...found };
  }

  if (method === 'POST' && !id) {
    const prefix = resource.slice(0, 3);
    const created = { ...body, id: body?.id || generateId(prefix) };
    db[resource] = [created, ...db[resource]];
    writeDatabase(db);
    return { ...created };
  }

  if (method === 'PATCH' && id) {
    const index = db[resource].findIndex((item) => item.id === id);
    if (index === -1) throw new Error(`Record not found at ${endpoint}`);
    const updated = { ...db[resource][index], ...body, id };
    db[resource][index] = updated;
    writeDatabase(db);
    return { ...updated };
  }

  if (method === 'DELETE' && id) {
    db[resource] = db[resource].filter((item) => item.id !== id);
    writeDatabase(db);
    return { deleted: true, id };
  }

  throw new Error(`Unsupported operation: ${method} ${endpoint}`);
}

export const spendwiseApi = {
  fetchAllInitialData: async (options = {}) => {
    const { signal, simulateError = false, latencyMs = 180 } = options;
    await delay(latencyMs, signal);
    if (simulateError) {
      throw new Error('Unable to connect to Spendwise financial service.');
    }
    return readDatabase();
  },

  exportFullBackup: () => readDatabase(),
  importFullBackup: (payload, opts) =>
    mockApiRequest('POST', '/import-backup', { ...opts, body: payload }),

  // Transactions
  getTransactions: (opts) => mockApiRequest('GET', '/transactions', opts),
  createTransaction: (data, opts) =>
    mockApiRequest('POST', '/transactions', { ...opts, body: data }),
  updateTransaction: (id, data, opts) =>
    mockApiRequest('PATCH', `/transactions/${id}`, { ...opts, body: data }),
  deleteTransaction: (id, opts) =>
    mockApiRequest('DELETE', `/transactions/${id}`, opts),

  // Categories
  getCategories: (opts) => mockApiRequest('GET', '/categories', opts),
  createCategory: (data, opts) =>
    mockApiRequest('POST', '/categories', { ...opts, body: data }),
  updateCategory: (id, data, opts) =>
    mockApiRequest('PATCH', `/categories/${id}`, { ...opts, body: data }),
  deleteCategory: (id, opts) =>
    mockApiRequest('DELETE', `/categories/${id}`, opts),

  // Budgets
  getBudgets: (opts) => mockApiRequest('GET', '/budgets', opts),
  createBudget: (data, opts) =>
    mockApiRequest('POST', '/budgets', { ...opts, body: data }),
  updateBudget: (id, data, opts) =>
    mockApiRequest('PATCH', `/budgets/${id}`, { ...opts, body: data }),
  deleteBudget: (id, opts) =>
    mockApiRequest('DELETE', `/budgets/${id}`, opts),

  // Goals
  getGoals: (opts) => mockApiRequest('GET', '/goals', opts),
  createGoal: (data, opts) =>
    mockApiRequest('POST', '/goals', { ...opts, body: data }),
  updateGoal: (id, data, opts) =>
    mockApiRequest('PATCH', `/goals/${id}`, { ...opts, body: data }),
  deleteGoal: (id, opts) =>
    mockApiRequest('DELETE', `/goals/${id}`, opts),

  // Recurring
  getRecurring: (opts) => mockApiRequest('GET', '/recurring', opts),
  createRecurring: (data, opts) =>
    mockApiRequest('POST', '/recurring', { ...opts, body: data }),
  updateRecurring: (id, data, opts) =>
    mockApiRequest('PATCH', `/recurring/${id}`, { ...opts, body: data }),
  deleteRecurring: (id, opts) =>
    mockApiRequest('DELETE', `/recurring/${id}`, opts),

  // Accounts & Transfers
  createAccount: (data, opts) =>
    mockApiRequest('POST', '/accounts', { ...opts, body: data }),
  updateAccount: (id, data, opts) =>
    mockApiRequest('PATCH', `/accounts/${id}`, { ...opts, body: data }),
  deleteAccount: (id, opts) =>
    mockApiRequest('DELETE', `/accounts/${id}`, opts),
  createTransfer: (data, opts) =>
    mockApiRequest('POST', '/transfers', { ...opts, body: data }),
  deleteTransfer: (id, opts) =>
    mockApiRequest('DELETE', `/transfers/${id}`, opts),

  // Debts
  createDebt: (data, opts) =>
    mockApiRequest('POST', '/debts', { ...opts, body: data }),
  updateDebt: (id, data, opts) =>
    mockApiRequest('PATCH', `/debts/${id}`, { ...opts, body: data }),
  deleteDebt: (id, opts) =>
    mockApiRequest('DELETE', `/debts/${id}`, opts),

  // Split Expenses
  createSplitGroup: (data, opts) =>
    mockApiRequest('POST', '/splitGroups', { ...opts, body: data }),
  updateSplitGroup: (id, data, opts) =>
    mockApiRequest('PATCH', `/splitGroups/${id}`, { ...opts, body: data }),
  deleteSplitGroup: (id, opts) =>
    mockApiRequest('DELETE', `/splitGroups/${id}`, opts),

  // Future Expenses
  createFutureExpense: (data, opts) =>
    mockApiRequest('POST', '/futureExpenses', { ...opts, body: data }),
  deleteFutureExpense: (id, opts) =>
    mockApiRequest('DELETE', `/futureExpenses/${id}`, opts),

  // Calculators History & Favorites
  createCalcHistory: (data, opts) =>
    mockApiRequest('POST', '/calcHistory', { ...opts, body: data }),
  updateCalcHistory: (id, data, opts) =>
    mockApiRequest('PATCH', `/calcHistory/${id}`, { ...opts, body: data }),
  deleteCalcHistory: (id, opts) =>
    mockApiRequest('DELETE', `/calcHistory/${id}`, opts),
  saveCalcFavorites: (favorites, opts) =>
    mockApiRequest('PUT', '/calcFavorites', { ...opts, body: favorites }),

  // Settings & Profile
  updateSettings: (data, opts) =>
    mockApiRequest('PATCH', '/settings', { ...opts, body: data }),
  updateProfile: (data, opts) =>
    mockApiRequest('PATCH', '/profile', { ...opts, body: data }),
  resetDemoData: (opts) => mockApiRequest('POST', '/reset', opts),
  clearAllData: (opts) => mockApiRequest('POST', '/clear', opts),
};
