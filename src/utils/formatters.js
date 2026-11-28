const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const inrCompactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const mediumDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
});

let privacyModeActive = false;

export function setPrivacyModeEnabled(enabled) {
  privacyModeActive = Boolean(enabled);
}

export function isPrivacyModeEnabled() {
  return privacyModeActive;
}

/**
 * Converts a rupee amount into integer paise (minor currency units)
 * to eliminate IEEE-754 floating-point summation drift.
 */
export function toPaise(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

/**
 * Converts integer paise back into exact rupee numbers (rounded to 2 decimals).
 */
export function fromPaise(paise) {
  const intVal = Math.round(Number(paise) || 0);
  return Math.round(intVal) / 100;
}

export function formatINR(amount, compact = false, options = {}) {
  if (privacyModeActive && !options?.bypassPrivacy) {
    return '₹ •••••';
  }
  const numeric = Number(amount) || 0;
  return compact ? inrCompactFormatter.format(numeric) : inrFormatter.format(numeric);
}

export function formatDate(isoDate, variant = 'medium') {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return variant === 'short'
    ? shortDateFormatter.format(dateObj)
    : mediumDateFormatter.format(dateObj);
}

export function getTodayIso(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMonthKey(isoDate) {
  return isoDate ? isoDate.slice(0, 7) : '';
}

export function getMonthLabel(monthKey) {
  if (!monthKey || monthKey.length < 7) return monthKey;
  const [year, month] = monthKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1));
}

export function getRemainingDaysInMonth(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  return Math.max(lastDay - referenceDate.getDate() + 1, 1);
}

export function addFrequencyToDate(isoDate, frequency) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  switch (frequency) {
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'quarterly':
      date.setMonth(date.getMonth() + 3);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
    case 'monthly':
    default:
      date.setMonth(date.getMonth() + 1);
      break;
  }

  return getTodayIso(date);
}

export function exportTransactionsCsv(transactions, filename = 'spendwise-transactions.csv') {
  const headers = [
    'ID',
    'Date',
    'Type',
    'Title',
    'Category',
    'Amount (INR)',
    'Payment Method',
    'Account',
    'Merchant',
    'Reference Number',
    'Notes',
    'Tags',
  ];

  const escapeCell = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };

  const rows = transactions.map((t) =>
    [
      t.id,
      t.date,
      t.type,
      t.title,
      t.category,
      t.amount,
      t.paymentMethod,
      t.account || '',
      t.merchant || '',
      t.referenceNumber || '',
      t.notes || '',
      Array.isArray(t.tags) ? t.tags.join('; ') : '',
    ]
      .map(escapeCell)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTransactionsExcel(
  transactions,
  filename = 'spendwise-transactions.xls'
) {
  const headers = [
    'ID',
    'Date',
    'Type',
    'Title',
    'Category',
    'Amount (INR)',
    'Payment Method',
    'Account',
    'Merchant',
    'Reference Number',
    'Notes',
    'Tags',
  ];

  const escapeHtml = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');

  const headerCells = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const bodyRows = transactions
    .map((t) => {
      const cells = [
        t.id,
        t.date,
        t.type,
        t.title,
        t.category,
        fromPaise(toPaise(t.amount)).toFixed(2),
        t.paymentMethod,
        t.account || '',
        t.merchant || '',
        t.referenceNumber || '',
        t.notes || '',
        Array.isArray(t.tags) ? t.tags.join('; ') : '',
      ];
      return `<tr>${cells.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`;
    })
    .join('');

  const workbookHtml = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /></head>
<body>
<table>
<thead><tr>${headerCells}</tr></thead>
<tbody>${bodyRows}</tbody>
</table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + workbookHtml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
