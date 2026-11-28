import { addFrequencyToDate, getTodayIso } from './formatters';

/**
 * Forward-looking 30 / 60 / 90 day cash flow projection engine.
 * Clearly separates projected commitments from recorded history.
 */
export function computeCashFlowForecast({
  horizonDays = 30,
  startingLiquidCash = 0,
  expectedMonthlyIncome = 95000,
  recurring = [],
  debts = [],
  goals = [],
  futureExpenses = [],
  lowBalanceThreshold = 15000,
  referenceDate = new Date(),
}) {
  const days = Math.max(Number(horizonDays) || 30, 1);
  const startDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + days);
  const startIso = getTodayIso(startDate);
  const endIso = getTodayIso(endDate);

  const scheduledEvents = [];

  // 1. Expected monthly salary inflows on the 1st of upcoming months
  for (let mOffset = 0; mOffset <= 4; mOffset += 1) {
    const payDate = new Date(startDate.getFullYear(), startDate.getMonth() + mOffset, 1);
    const payIso = getTodayIso(payDate);
    if (payIso > startIso && payIso <= endIso && expectedMonthlyIncome > 0) {
      scheduledEvents.push({
        id: `proj-inc-${payIso}`,
        date: payIso,
        title: 'Expected Monthly Income',
        type: 'inflow',
        source: 'Income Benchmark',
        amount: Number(expectedMonthlyIncome),
      });
    }
  }

  // 2. Recurring expenses expanded across forecast window
  for (const r of recurring) {
    let cursor = r.nextPaymentDate;
    let safety = 0;
    while (cursor && cursor <= endIso && safety < 24) {
      if (cursor >= startIso) {
        scheduledEvents.push({
          id: `proj-rec-${r.id}-${cursor}`,
          date: cursor,
          title: r.name,
          type: 'outflow',
          source: 'Recurring Bill',
          amount: Number(r.amount) || 0,
        });
      }
      cursor = addFrequencyToDate(cursor, r.frequency);
      safety += 1;
    }
  }

  // 3. Debt monthly payments
  for (const d of debts) {
    if (Number(d.outstandingBalance) <= 0) continue;
    let cursor = d.nextPaymentDate;
    let safety = 0;
    while (cursor && cursor <= endIso && safety < 6) {
      if (cursor >= startIso) {
        scheduledEvents.push({
          id: `proj-debt-${d.id}-${cursor}`,
          date: cursor,
          title: `EMI: ${d.name}`,
          type: 'outflow',
          source: 'Debt Payment',
          amount: Math.min(Number(d.monthlyPayment) || 0, Number(d.outstandingBalance) || 0),
        });
      }
      cursor = addFrequencyToDate(cursor, 'monthly');
      safety += 1;
    }
  }

  // 4. Planned goal allocations (on 5th of upcoming months)
  const monthlyGoalAllocation = goals.reduce(
    (sum, g) =>
      g.savedAmount < g.targetAmount ? sum + (Number(g.monthlyContribution) || 0) : sum,
    0
  );
  if (monthlyGoalAllocation > 0) {
    for (let mOffset = 0; mOffset <= 4; mOffset += 1) {
      const allocDate = new Date(startDate.getFullYear(), startDate.getMonth() + mOffset, 5);
      const allocIso = getTodayIso(allocDate);
      if (allocIso > startIso && allocIso <= endIso) {
        scheduledEvents.push({
          id: `proj-goal-${allocIso}`,
          date: allocIso,
          title: 'Planned Savings Goal Transfers',
          type: 'outflow',
          source: 'Goal Contribution',
          amount: monthlyGoalAllocation,
        });
      }
    }
  }

  // 5. Planned future purchases falling within window (remaining unallocated cost)
  for (const f of futureExpenses) {
    const remainingCost = Math.max(
      (Number(f.estimatedCost) || 0) - (Number(f.availableSavings) || 0),
      0
    );
    if (
      remainingCost > 0 &&
      f.targetDate >= startIso &&
      f.targetDate <= endIso
    ) {
      scheduledEvents.push({
        id: `proj-future-${f.id}`,
        date: f.targetDate,
        title: `Planned Purchase: ${f.name}`,
        type: 'outflow',
        source: 'Future Expense',
        amount: remainingCost,
      });
    }
  }

  scheduledEvents.sort((a, b) => a.date.localeCompare(b.date));

  const eventsByDate = new Map();
  for (const ev of scheduledEvents) {
    const list = eventsByDate.get(ev.date) || [];
    list.push(ev);
    eventsByDate.set(ev.date, list);
  }

  let runningCash = Number(startingLiquidCash) || 0;
  let totalProjectedInflows = 0;
  let totalProjectedOutflows = 0;
  let lowestBalance = runningCash;
  let lowestBalanceDate = startIso;
  const lowBalanceDates = [];
  const dailySeries = [];

  for (let offset = 0; offset <= days; offset += 1) {
    const dt = new Date(startDate);
    dt.setDate(dt.getDate() + offset);
    const iso = getTodayIso(dt);
    const dayEvents = eventsByDate.get(iso) || [];

    let dayIn = 0;
    let dayOut = 0;
    for (const ev of dayEvents) {
      if (ev.type === 'inflow') dayIn += ev.amount;
      else dayOut += ev.amount;
    }

    runningCash = runningCash + dayIn - dayOut;
    totalProjectedInflows += dayIn;
    totalProjectedOutflows += dayOut;

    if (runningCash < lowestBalance) {
      lowestBalance = runningCash;
      lowestBalanceDate = iso;
    }

    if (runningCash < lowBalanceThreshold) {
      lowBalanceDates.push({ date: iso, projectedBalance: Math.round(runningCash) });
    }

    dailySeries.push({
      date: iso,
      label: iso.slice(5),
      projectedBalance: Math.round(runningCash),
      inflows: Math.round(dayIn),
      outflows: Math.round(dayOut),
    });
  }

  return {
    horizonDays: days,
    startingLiquidCash: Math.round(startingLiquidCash),
    endingProjectedBalance: Math.round(runningCash),
    totalProjectedInflows: Math.round(totalProjectedInflows),
    totalProjectedOutflows: Math.round(totalProjectedOutflows),
    lowestBalance: Math.round(lowestBalance),
    lowestBalanceDate,
    lowBalanceDates,
    upcomingCommitments: scheduledEvents.filter((e) => e.type === 'outflow'),
    allEvents: scheduledEvents,
    dailySeries,
  };
}
