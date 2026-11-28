/**
 * Smart Receipt Entry helpers: merchant category suggestions, duplicate checks,
 * frequent merchant templates, and validated CSV import.
 */

const MERCHANT_CATEGORY_RULES = [
  { keywords: ['bigbasket', 'zepto', 'blinkit', 'swiggy', 'zomato', 'dmart', 'coffee', 'tiffin', 'bakery', 'restaurant'], category: 'Food & Groceries' },
  { keywords: ['bescom', 'airtel', 'jio', 'act', 'electricity', 'water', 'broadband', 'gas', 'icloud'], category: 'Utilities & Bills' },
  { keywords: ['uber', 'ola', 'metro', 'shell', 'indianoil', 'petrol', 'diesel', 'fastag', 'irctc'], category: 'Transport & Fuel' },
  { keywords: ['apollo', 'medplus', 'pharmeasy', 'cult', 'clinic', 'hospital', 'pharmacy'], category: 'Health & Medical' },
  { keywords: ['netflix', 'spotify', 'bookmyshow', 'pvr', 'prime', 'hotstar'], category: 'Entertainment & Subscriptions' },
  { keywords: ['amazon', 'flipkart', 'myntra', 'fabindia', 'asics', 'nike', 'croma'], category: 'Shopping & Lifestyle' },
  { keywords: ['rent', 'maintenance', 'residency', 'nobroker'], category: 'Housing & Rent' },
  { keywords: ['udemy', 'coursera', 'book', 'blossoms', 'frontend'], category: 'Education & Learning' },
];

export function suggestCategoryFromText(text, categories = []) {
  const normalized = String(text || '').toLowerCase();
  if (!normalized) return null;

  for (const rule of MERCHANT_CATEGORY_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      const exists = categories.find((c) => c.name === rule.category);
      if (exists) return exists.name;
      return rule.category;
    }
  }
  return null;
}

export function findPossibleDuplicateTransactions(candidate, existingTransactions = []) {
  const amt = Number(candidate.amount) || 0;
  if (amt <= 0 || !candidate.date) return [];

  const candTitle = String(candidate.title || '').trim().toLowerCase();
  const candMerchant = String(candidate.merchant || '').trim().toLowerCase();

  return existingTransactions.filter((t) => {
    if (candidate.id && t.id === candidate.id) return false;
    if (t.type !== (candidate.type || 'expense')) return false;
    if (Math.abs((Number(t.amount) || 0) - amt) > 0.01) return false;

    const sameDay = t.date === candidate.date;
    const tTitle = String(t.title || '').toLowerCase();
    const tMerchant = String(t.merchant || '').toLowerCase();

    const textMatches =
      (candTitle && tTitle.includes(candTitle)) ||
      (candMerchant && tMerchant && tMerchant === candMerchant);

    return sameDay || textMatches;
  });
}

export function extractFrequentMerchantsAndTemplates(transactions = []) {
  const counts = new Map();
  for (const t of transactions) {
    const key = (t.merchant || t.title || '').trim();
    if (!key) continue;
    const prev = counts.get(key) || { count: 0, sample: t };
    counts.set(key, { count: prev.count + 1, sample: t });
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 6)
    .map(([merchant, info]) => ({
      merchant,
      count: info.count,
      title: info.sample.title,
      amount: info.sample.amount,
      category: info.sample.category,
      type: info.sample.type,
      paymentMethod: info.sample.paymentMethod,
      account: info.sample.account,
    }));
}

export function parseReceiptTextHints(rawText = '') {
  const text = String(rawText || '').trim();
  if (!text) return null;

  const amountMatch = text.match(/(?:₹|rs\.?|inr|total[:\s]*)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
  const dateMatch = text.match(/(\d{4}-\d{2}-\d{2})/);

  const parsedAmount = amountMatch ? Number(amountMatch[1].replaceAll(',', '')) : null;
  const firstLine = text.split(/\r?\n/)[0]?.trim().slice(0, 50) || '';

  return {
    amount: Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : null,
    date: dateMatch ? dateMatch[1] : null,
    merchantHint: firstLine,
  };
}

export function parseTransactionsCsv(csvText, existingTransactions = []) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      validRows: [],
      skippedDuplicates: 0,
      errors: ['CSV must include a header row and at least one transaction row.'],
    };
  }

  const splitCsvLine = (line) => {
    const cells = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = {
    date: headers.findIndex((h) => h.includes('date')),
    type: headers.findIndex((h) => h.includes('type')),
    title: headers.findIndex((h) => h.includes('title') || h.includes('description')),
    category: headers.findIndex((h) => h.includes('category')),
    amount: headers.findIndex((h) => h.includes('amount')),
    method: headers.findIndex((h) => h.includes('method')),
    account: headers.findIndex((h) => h.includes('account')),
    merchant: headers.findIndex((h) => h.includes('merchant')),
    notes: headers.findIndex((h) => h.includes('notes')),
  };

  if (idx.title === -1 || idx.amount === -1 || idx.date === -1) {
    return {
      validRows: [],
      skippedDuplicates: 0,
      errors: ['CSV headers must contain at least Date, Title, and Amount columns.'],
    };
  }

  const validRows = [];
  const errors = [];
  let skippedDuplicates = 0;

  for (let rowNum = 1; rowNum < lines.length; rowNum += 1) {
    const cols = splitCsvLine(lines[rowNum]);
    const date = cols[idx.date] || '';
    const title = cols[idx.title] || '';
    const amount = Number(String(cols[idx.amount] || '').replaceAll(',', ''));
    const rawType = (cols[idx.type] || 'expense').toLowerCase();
    const type = rawType === 'income' ? 'income' : 'expense';
    const category =
      cols[idx.category] || (type === 'income' ? 'Salary & Income' : 'Food & Groceries');

    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(amount) || amount <= 0) {
      errors.push(`Row ${rowNum + 1}: invalid title, YYYY-MM-DD date, or positive amount.`);
      continue;
    }

    const candidate = {
      type,
      title,
      amount,
      category,
      date,
      paymentMethod: cols[idx.method] || 'UPI',
      account: cols[idx.account] || 'HDFC Savings',
      merchant: cols[idx.merchant] || '',
      notes: cols[idx.notes] || '',
      referenceNumber: '',
      tags: ['imported'],
      isRecurring: false,
      receiptName: '',
    };

    const dupes = findPossibleDuplicateTransactions(candidate, [
      ...existingTransactions,
      ...validRows,
    ]);
    if (dupes.length > 0) {
      skippedDuplicates += 1;
      continue;
    }

    validRows.push(candidate);
  }

  return { validRows, skippedDuplicates, errors };
}
