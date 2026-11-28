/**
 * Debt Snowball & Debt Avalanche payoff simulation engine.
 */

export function simulateDebtStrategy({
  debts = [],
  strategy = 'avalanche',
  extraMonthlyPayment = 0,
}) {
  if (!debts || debts.length === 0) {
    return {
      strategy,
      monthsToDebtFree: 0,
      debtFreeDateLabel: 'Debt-free',
      totalInterestPaid: 0,
      totalPaid: 0,
      payoffOrder: [],
      debtsDetail: [],
      timeline: [],
    };
  }

  const extra = Math.max(Number(extraMonthlyPayment) || 0, 0);

  const active = debts
    .filter((d) => Number(d.outstandingBalance) > 0)
    .map((d) => ({
      id: d.id,
      name: d.name,
      balance: Number(d.outstandingBalance) || 0,
      rate: Math.max(Number(d.interestRate) || 0, 0),
      minPayment: Math.max(Number(d.monthlyPayment) || 0, 100),
      paidOffMonth: null,
    }));

  if (active.length === 0) {
    return {
      strategy,
      monthsToDebtFree: 0,
      debtFreeDateLabel: 'Debt-free',
      totalInterestPaid: 0,
      totalPaid: 0,
      payoffOrder: [],
      debtsDetail: [],
      timeline: [],
    };
  }

  const sortOrder = (list) =>
    [...list].sort((a, b) =>
      strategy === 'snowball' ? a.balance - b.balance : b.rate - a.rate
    );

  const orderedNames = sortOrder(active).map((d) => d.name);

  let month = 0;
  let totalInterestPaid = 0;
  let totalPaid = 0;
  const timeline = [];
  const MAX_MONTHS = 360;

  while (active.some((d) => d.balance > 0.01) && month < MAX_MONTHS) {
    month += 1;

    for (const d of active) {
      if (d.balance <= 0) continue;
      const interest = (d.balance * d.rate) / 12 / 100;
      d.balance += interest;
      totalInterestPaid += interest;
    }

    let snowballPool = extra;
    for (const d of active) {
      if (d.balance <= 0) {
        snowballPool += d.minPayment;
        continue;
      }
      const pay = Math.min(d.minPayment, d.balance);
      d.balance -= pay;
      totalPaid += pay;
      if (d.balance <= 0.01) {
        d.balance = 0;
        if (!d.paidOffMonth) d.paidOffMonth = month;
        snowballPool += d.minPayment - pay;
      }
    }

    const prioritized = sortOrder(active.filter((d) => d.balance > 0));
    for (const target of prioritized) {
      if (snowballPool <= 0) break;
      const pay = Math.min(snowballPool, target.balance);
      target.balance -= pay;
      totalPaid += pay;
      snowballPool -= pay;
      if (target.balance <= 0.01) {
        target.balance = 0;
        if (!target.paidOffMonth) target.paidOffMonth = month;
      }
    }

    const totalRemaining = active.reduce((s, d) => s + d.balance, 0);
    timeline.push({
      month,
      remainingBalance: Math.round(totalRemaining),
    });
  }

  const now = new Date();
  const debtFreeDate = new Date(now.getFullYear(), now.getMonth() + month, 1);
  const debtFreeDateLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
  }).format(debtFreeDate);

  return {
    strategy,
    monthsToDebtFree: month,
    debtFreeDateLabel,
    totalInterestPaid: Math.round(totalInterestPaid),
    totalPaid: Math.round(totalPaid),
    payoffOrder: orderedNames,
    debtsDetail: active,
    timeline,
  };
}
