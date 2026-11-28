import {
  formatINR,
  fromPaise,
  getMonthKey,
  getMonthLabel,
  getRemainingDaysInMonth,
  getTodayIso,
  toPaise,
} from './formatters';

export function filterTransactionsByPeriod(
  transactions,
  period,
  customRange = {},
  referenceDate = new Date()
) {
  const todayIso = getTodayIso(referenceDate);
  const currentMonthKey = todayIso.slice(0, 7);
  const currentYear = String(referenceDate.getFullYear());

  if (period === 'all') return transactions;

  if (period === 'week') {
    const start = new Date(referenceDate);
    const dayOfWeek = start.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    start.setDate(start.getDate() - diffToMonday);
    const startIso = getTodayIso(start);
    return transactions.filter((t) => t.date >= startIso && t.date <= todayIso);
  }

  if (period === 'month') {
    return transactions.filter((t) => getMonthKey(t.date) === currentMonthKey);
  }

  if (period === 'last_month') {
    const lastMonthDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - 1, 1);
    const lastMonthKey = getTodayIso(lastMonthDate).slice(0, 7);
    return transactions.filter((t) => getMonthKey(t.date) === lastMonthKey);
  }

  if (period === 'year') {
    return transactions.filter((t) => t.date.startsWith(currentYear));
  }

  if (period === 'custom') {
    return transactions.filter((t) => {
      if (customRange.start && t.date < customRange.start) return false;
      if (customRange.end && t.date > customRange.end) return false;
      return true;
    });
  }

  return transactions;
}

export function computeSummaryTotals(transactions) {
  let incomePaise = 0;
  let expensePaise = 0;

  for (const txn of transactions) {
    const amtPaise = toPaise(txn.amount);
    if (txn.type === 'income') {
      incomePaise += amtPaise;
    } else {
      expensePaise += amtPaise;
    }
  }

  const totalIncome = fromPaise(incomePaise);
  const totalExpenses = fromPaise(expensePaise);
  const netSavings = fromPaise(Math.max(incomePaise - expensePaise, 0));
  const availableBalance = fromPaise(incomePaise - expensePaise);
  const savingsRate = incomePaise > 0 ? ((incomePaise - expensePaise) / incomePaise) * 100 : 0;

  return {
    totalIncome,
    totalExpenses,
    netSavings,
    availableBalance,
    savingsRate,
  };
}

export function computeBudgetStatuses(budgets, transactions, referenceDate = new Date()) {
  const todayIso = getTodayIso(referenceDate);

  return budgets.map((budget) => {
    const spentPaise = transactions
      .filter(
        (t) =>
          t.type === 'expense' &&
          t.category === budget.category &&
          t.date >= budget.startDate &&
          t.date <= budget.endDate
      )
      .reduce((sum, t) => sum + toPaise(t.amount), 0);

    const limitPaise = toPaise(budget.amount);
    const spent = fromPaise(spentPaise);
    const limit = fromPaise(limitPaise);
    const remaining = fromPaise(Math.max(limitPaise - spentPaise, 0));
    const overage = fromPaise(Math.max(spentPaise - limitPaise, 0));
    const percentage = limitPaise > 0 ? (spentPaise / limitPaise) * 100 : 0;

    const endParts = budget.endDate.split('-').map(Number);
    const endObj = new Date(endParts[0], endParts[1] - 1, endParts[2]);
    const refStart = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
    const diffDays = Math.ceil((endObj - refStart) / (1000 * 60 * 60 * 24)) + 1;
    const daysRemaining = budget.endDate >= todayIso ? Math.max(diffDays, 0) : 0;

    const threshold = Number(budget.alertThreshold) || 80;
    let status = 'healthy';
    if (spent > limit) {
      status = 'exceeded';
    } else if (percentage >= threshold) {
      status = 'warning';
    }

    return {
      ...budget,
      spent,
      remaining,
      overage,
      percentage,
      daysRemaining,
      status,
    };
  });
}

export function getMonthlyRecurringMultiplier(frequency) {
  switch (frequency) {
    case 'weekly':
      return 4.33;
    case 'quarterly':
      return 1 / 3;
    case 'yearly':
      return 1 / 12;
    case 'monthly':
    default:
      return 1;
  }
}

export function computeSafeToSpend({
  transactions,
  budgets,
  recurring,
  goals,
  referenceDate = new Date(),
}) {
  const todayIso = getTodayIso(referenceDate);
  const currentMonthKey = todayIso.slice(0, 7);
  const monthEndIso = getTodayIso(
    new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0)
  );
  const remainingDays = getRemainingDaysInMonth(referenceDate);

  const { availableBalance } = computeSummaryTotals(transactions);

  const currentMonthTxns = transactions.filter(
    (t) => getMonthKey(t.date) === currentMonthKey
  );
  const currentMonthExpenses = fromPaise(
    currentMonthTxns
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + toPaise(t.amount), 0)
  );

  // Active budgets covering today
  const activeBudgets = budgets.filter(
    (b) => b.startDate <= todayIso && b.endDate >= todayIso
  );
  const activeBudgetStatuses = computeBudgetStatuses(activeBudgets, transactions, referenceDate);
  const allocatedBudgetPool = fromPaise(
    activeBudgetStatuses.reduce((sum, b) => sum + toPaise(b.amount), 0)
  );
  const remainingMonthlyBudget = fromPaise(
    activeBudgetStatuses.reduce((sum, b) => sum + toPaise(b.remaining), 0)
  );

  // Upcoming recurring bills due between today and end of month (expenses only, avoiding paid)
  const upcomingRecurringThisMonth = fromPaise(
    recurring
      .filter(
        (r) =>
          r.type !== 'income' &&
          r.nextPaymentDate >= todayIso &&
          r.nextPaymentDate <= monthEndIso &&
          r.lastPaidDate !== r.nextPaymentDate
      )
      .reduce((sum, r) => sum + toPaise(r.amount), 0)
  );

  // Planned monthly savings contributions not yet allocated this month
  const plannedSavingsReserve = fromPaise(
    goals.reduce((sum, g) => {
      const remainingTargetPaise = Math.max(toPaise(g.targetAmount) - toPaise(g.savedAmount), 0);
      if (remainingTargetPaise === 0) return sum;
      const contributedThisMonthPaise =
        g.lastContributionMonth === currentMonthKey
          ? toPaise(g.contributedThisMonth)
          : 0;
      const remainingContributionPaise = Math.max(
        toPaise(g.monthlyContribution) - contributedThisMonthPaise,
        0
      );
      return sum + Math.min(remainingContributionPaise, remainingTargetPaise);
    }, 0)
  );

  const balanceAfterReserves = fromPaise(
    Math.max(
      toPaise(availableBalance) -
        toPaise(upcomingRecurringThisMonth) -
        toPaise(plannedSavingsReserve),
      0
    )
  );

  const remainingBudgetAfterCommitments = fromPaise(
    Math.max(toPaise(remainingMonthlyBudget) - toPaise(upcomingRecurringThisMonth), 0)
  );

  const safePool =
    activeBudgets.length > 0
      ? Math.min(balanceAfterReserves, remainingBudgetAfterCommitments)
      : balanceAfterReserves;

  const dailySafeToSpend = Math.max(Math.floor(safePool / remainingDays), 0);

  return {
    availableBalance,
    currentMonthExpenses,
    allocatedBudgetPool,
    remainingMonthlyBudget,
    upcomingRecurringThisMonth,
    plannedSavingsReserve,
    balanceAfterReserves,
    safePool,
    remainingDays,
    dailySafeToSpend,
  };
}

export function generateSpendingInsights({
  transactions,
  budgets,
  recurring,
  referenceDate = new Date(),
}) {
  const insights = [];
  const todayIso = getTodayIso(referenceDate);
  const currentMonthKey = todayIso.slice(0, 7);
  const lastMonthDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth() - 1,
    1
  );
  const lastMonthKey = getTodayIso(lastMonthDate).slice(0, 7);

  const currentExpenses = transactions.filter(
    (t) => t.type === 'expense' && getMonthKey(t.date) === currentMonthKey
  );
  const lastMonthExpenses = transactions.filter(
    (t) => t.type === 'expense' && getMonthKey(t.date) === lastMonthKey
  );

  const currentTotal = currentExpenses.reduce((s, t) => s + t.amount, 0);

  if (currentExpenses.length === 0) {
    insights.push({
      id: 'ins-empty',
      severity: 'info',
      title: 'Insufficient current-month spending data',
      description:
        'Record expenses for this month to unlock category trend comparisons, anomaly alerts, and spending velocity insights.',
      metric: '0 entries',
    });
    return insights;
  }

  // 1. Highest spending category
  const byCategory = new Map();
  for (const t of currentExpenses) {
    byCategory.set(t.category, (byCategory.get(t.category) || 0) + t.amount);
  }
  const sortedCategories = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]);
  if (sortedCategories.length > 0) {
    const [topCat, topAmount] = sortedCategories[0];
    const share = currentTotal > 0 ? Math.round((topAmount / currentTotal) * 100) : 0;
    insights.push({
      id: 'ins-top-cat',
      severity: 'info',
      title: `${topCat} leads your monthly outflow`,
      description: `${topCat} accounts for ${share}% (${formatINR(topAmount)}) of your spending in ${getMonthLabel(currentMonthKey)}.`,
      metric: `${share}% share`,
    });
  }

  // 2. Month-over-month category comparison
  if (lastMonthExpenses.length === 0) {
    insights.push({
      id: 'ins-no-history',
      severity: 'info',
      title: 'Month-over-month baseline pending',
      description: `No expenses were recorded in ${getMonthLabel(lastMonthKey)} for comparison yet.`,
      metric: 'Baseline needed',
    });
  } else {
    const lastByCategory = new Map();
    for (const t of lastMonthExpenses) {
      lastByCategory.set(t.category, (lastByCategory.get(t.category) || 0) + t.amount);
    }

    for (const [cat, curAmt] of sortedCategories) {
      const prevAmt = lastByCategory.get(cat);
      if (prevAmt && prevAmt > 0) {
        const deltaPct = Math.round(((curAmt - prevAmt) / prevAmt) * 100);
        if (deltaPct >= 15) {
          insights.push({
            id: `ins-mom-${cat}`,
            severity: 'warning',
            title: `${cat} spending increased by ${deltaPct}%`,
            description: `You spent ${formatINR(curAmt)} this month versus ${formatINR(prevAmt)} in ${getMonthLabel(lastMonthKey)}.`,
            metric: `+${deltaPct}% MoM`,
          });
          break;
        }
      }
    }
  }

  // 3. Budget overspending / near-threshold alerts
  const budgetStatuses = computeBudgetStatuses(budgets, transactions, referenceDate);
  for (const b of budgetStatuses) {
    if (b.status === 'exceeded') {
      insights.push({
        id: `ins-bud-over-${b.id}`,
        severity: 'danger',
        title: `${b.name} budget exceeded`,
        description: `Spending reached ${formatINR(b.spent)} against a ${formatINR(b.amount)} limit (${Math.round(b.percentage)}%).`,
        metric: `${Math.round(b.percentage)}% used`,
      });
    } else if (b.status === 'warning') {
      insights.push({
        id: `ins-bud-warn-${b.id}`,
        severity: 'warning',
        title: `You have spent ${Math.round(b.percentage)}% of your ${b.name} budget`,
        description: `Only ${formatINR(b.remaining)} remains with ${b.daysRemaining} day(s) left in this cycle.`,
        metric: `${formatINR(b.remaining)} left`,
      });
    }
  }

  // 4. Frequent small purchases (under ₹1,000)
  const smallPurchases = currentExpenses.filter((t) => t.amount > 0 && t.amount < 1000);
  if (smallPurchases.length >= 3) {
    const smallTotal = smallPurchases.reduce((s, t) => s + t.amount, 0);
    insights.push({
      id: 'ins-small-freq',
      severity: 'info',
      title: `${smallPurchases.length} micro-spends under ₹1,000 detected`,
      description: `Frequent small transactions totaled ${formatINR(smallTotal)} this month. Consolidating discretionary UPI runs can curb leakage.`,
      metric: formatINR(smallTotal),
    });
  }

  // 5. Unusual / outlier discretionary expenses (> 2x average excluding rent)
  const nonHousing = currentExpenses.filter((t) => t.category !== 'Housing & Rent');
  if (nonHousing.length >= 4) {
    const avg = nonHousing.reduce((s, t) => s + t.amount, 0) / nonHousing.length;
    const outlier = nonHousing.find((t) => t.amount > avg * 2.2 && t.amount >= 3000);
    if (outlier) {
      insights.push({
        id: `ins-outlier-${outlier.id}`,
        severity: 'warning',
        title: `Unusual expense: ${outlier.title}`,
        description: `${formatINR(outlier.amount)} on ${outlier.date} is ${(outlier.amount / avg).toFixed(1)}x your typical non-housing transaction (${formatINR(Math.round(avg))}).`,
        metric: formatINR(outlier.amount),
      });
    }
  }

  // 6. Upcoming recurring commitments this month
  const monthEndIso = getTodayIso(
    new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0)
  );
  const dueThisMonth = recurring.filter(
    (r) => r.nextPaymentDate >= todayIso && r.nextPaymentDate <= monthEndIso
  );
  const monthlyRecurringTotal = recurring.reduce(
    (s, r) => s + r.amount * getMonthlyRecurringMultiplier(r.frequency),
    0
  );
  if (dueThisMonth.length > 0 || monthlyRecurringTotal > 0) {
    const dueTotal = dueThisMonth.reduce((s, r) => s + r.amount, 0);
    insights.push({
      id: 'ins-recurring',
      severity: 'info',
      title: `Recurring commitments average ${formatINR(Math.round(monthlyRecurringTotal))}/mo`,
      description:
        dueThisMonth.length > 0
          ? `${dueThisMonth.length} scheduled renewal(s) totaling ${formatINR(dueTotal)} remain due before month end.`
          : 'No more scheduled recurring payments are due for the remainder of this month.',
      metric: formatINR(dueTotal),
    });
  }

  return insights;
}

export function computeFinancialHealthScore({
  transactions,
  budgets,
  recurring,
  referenceDate = new Date(),
}) {
  const todayIso = getTodayIso(referenceDate);
  const currentMonthKey = todayIso.slice(0, 7);
  const monthTxns = transactions.filter((t) => getMonthKey(t.date) === currentMonthKey);
  const { totalIncome: monthIncome, totalExpenses: monthExpenses, savingsRate } =
    computeSummaryTotals(monthTxns);
  const { availableBalance } = computeSummaryTotals(transactions);

  // 1. Budget discipline (25 pts)
  const budgetStatuses = computeBudgetStatuses(budgets, transactions, referenceDate);
  let budgetScore = 20;
  if (budgetStatuses.length > 0) {
    const perBudgetPoints = budgetStatuses.map((b) => {
      if (b.percentage <= 85) return 25;
      if (b.percentage <= 100) return 20;
      const penalty = Math.min((b.percentage - 100) * 0.5, 20);
      return Math.max(20 - penalty, 0);
    });
    budgetScore = Math.round(
      perBudgetPoints.reduce((s, p) => s + p, 0) / perBudgetPoints.length
    );
  }

  // 2. Savings rate (25 pts — 30% savings rate earns full 25 pts)
  const clampedSavings = Math.max(savingsRate, 0);
  const savingsScore =
    monthIncome > 0 ? Math.min(Math.round((clampedSavings / 30) * 25), 25) : 0;

  // 3. Expense-to-income ratio (25 pts — <= 55% earns 25 pts, >= 100% earns 0)
  let ratioScore = 0;
  const expenseRatio = monthIncome > 0 ? (monthExpenses / monthIncome) * 100 : 100;
  if (monthIncome > 0) {
    if (expenseRatio <= 55) ratioScore = 25;
    else if (expenseRatio >= 100) ratioScore = 0;
    else ratioScore = Math.round(((100 - expenseRatio) / 45) * 25);
  }

  // 4. Recurring payment coverage (25 pts — >= 3x monthly recurring obligations covered by balance)
  const monthlyRecurring = recurring.reduce(
    (sum, r) => sum + r.amount * getMonthlyRecurringMultiplier(r.frequency),
    0
  );
  let coverageScore = 25;
  if (monthlyRecurring > 0) {
    const coverageMultiple = Math.max(availableBalance, 0) / monthlyRecurring;
    coverageScore = Math.min(Math.round((coverageMultiple / 3) * 25), 25);
  }

  const overallScore = Math.max(
    0,
    Math.min(100, budgetScore + savingsScore + ratioScore + coverageScore)
  );

  let rating = 'Needs Attention';
  if (overallScore >= 80) rating = 'Excellent';
  else if (overallScore >= 65) rating = 'Good';
  else if (overallScore >= 45) rating = 'Fair';

  const components = [
    {
      key: 'budget',
      label: 'Budget Discipline',
      score: budgetScore,
      maxScore: 25,
      detail:
        budgetStatuses.length > 0
          ? `${budgetStatuses.filter((b) => b.status !== 'exceeded').length}/${budgetStatuses.length} budgets within limit`
          : 'No active budgets configured',
    },
    {
      key: 'savings',
      label: 'Savings Rate',
      score: savingsScore,
      maxScore: 25,
      detail: `${Math.max(0, Math.round(savingsRate))}% saved this month (30% target)`,
    },
    {
      key: 'ratio',
      label: 'Expense-to-Income Ratio',
      score: ratioScore,
      maxScore: 25,
      detail:
        monthIncome > 0
          ? `${Math.round(expenseRatio)}% of monthly income spent`
          : 'No monthly income recorded',
    },
    {
      key: 'coverage',
      label: 'Recurring Coverage',
      score: coverageScore,
      maxScore: 25,
      detail: `${formatINR(Math.max(availableBalance, 0))} liquid vs ${formatINR(Math.round(monthlyRecurring))}/mo commitments`,
    },
  ];

  const suggestions = [];
  if (budgetScore < 20) {
    suggestions.push('Trim discretionary spending in categories exceeding 85% budget utilization.');
  }
  if (savingsScore < 20) {
    suggestions.push('Automate a transfer after payday to lift your monthly savings rate toward 30%.');
  }
  if (ratioScore < 20) {
    suggestions.push('Keep core monthly outflows below 65% of income to build stronger cashflow resilience.');
  }
  if (coverageScore < 22) {
    suggestions.push('Maintain at least 3x your monthly recurring commitments in your available balance.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Your cashflow discipline is well balanced—consider accelerating high-priority savings goals.');
  }

  return {
    overallScore,
    rating,
    components,
    suggestions,
    formulaSummary:
      'Score = Budget Discipline (25) + Savings Rate vs 30% Target (25) + Expense-to-Income Ratio (25) + 3x Recurring Coverage (25).',
  };
}

export function simulatePurchase({
  purchaseAmount,
  category,
  safeToSpend,
  budgets,
  transactions,
  goals,
  settings,
  referenceDate = new Date(),
}) {
  const amount = Math.max(Number(purchaseAmount) || 0, 0);
  const remainingBalanceAfter = safeToSpend.availableBalance - amount;
  const updatedSafePool = Math.max(safeToSpend.safePool - amount, 0);
  const updatedDailyAllowance = Math.max(
    Math.floor(updatedSafePool / safeToSpend.remainingDays),
    0
  );

  const matchingBudget = computeBudgetStatuses(budgets, transactions, referenceDate).find(
    (b) => b.category === category
  );

  const budgetImpact = matchingBudget
    ? {
        budgetName: matchingBudget.name,
        limit: matchingBudget.amount,
        currentSpent: matchingBudget.spent,
        projectedSpent: matchingBudget.spent + amount,
        projectedPercentage:
          matchingBudget.amount > 0
            ? ((matchingBudget.spent + amount) / matchingBudget.amount) * 100
            : 0,
        willExceed: matchingBudget.spent + amount > matchingBudget.amount,
      }
    : null;

  const primaryGoal = goals.find((g) => g.savedAmount < g.targetAmount) || goals[0] || null;
  const goalDelayMonths =
    primaryGoal && primaryGoal.monthlyContribution > 0
      ? Number((amount / primaryGoal.monthlyContribution).toFixed(1))
      : 0;

  const warnings = [];
  if (remainingBalanceAfter < (settings?.lowBalanceWarning || 0)) {
    warnings.push(
      `Available balance drops below your ${formatINR(settings?.lowBalanceWarning || 0)} safety buffer.`
    );
  }
  if (budgetImpact?.willExceed) {
    warnings.push(
      `Exceeds your ${budgetImpact.budgetName} budget by ${formatINR(budgetImpact.projectedSpent - budgetImpact.limit)}.`
    );
  }
  if (amount > safeToSpend.dailySafeToSpend && amount > (settings?.dailyAlertLimit || 0)) {
    warnings.push(
      `Exceeds both today's safe allowance (${formatINR(safeToSpend.dailySafeToSpend)}) and your ${formatINR(settings?.dailyAlertLimit || 0)} daily limit.`
    );
  }

  return {
    amount,
    remainingBalanceAfter,
    updatedDailyAllowance,
    allowanceDrop: Math.max(safeToSpend.dailySafeToSpend - updatedDailyAllowance, 0),
    budgetImpact,
    primaryGoal,
    goalDelayMonths,
    exceedsLimits: warnings.length > 0,
    warnings,
  };
}
