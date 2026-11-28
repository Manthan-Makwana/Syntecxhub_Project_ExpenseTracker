/**
 * Pure, framework-independent financial calculation functions for Spendwise 2.0.
 */

export function calculatePercentage({ mode = 'valueOf', a = 0, b = 0 }) {
  const x = Number(a) || 0;
  const y = Number(b) || 0;

  switch (mode) {
    case 'valueOf': {
      const result = (x / 100) * y;
      return {
        primaryLabel: `${x}% of ${y}`,
        result,
        delta: result,
        detail: `${x}% × ${y} = ${result.toFixed(2)}`,
      };
    }
    case 'increase': {
      const result = x * (1 + y / 100);
      return {
        primaryLabel: `${x} increased by ${y}%`,
        result,
        delta: result - x,
        detail: `Added ${y}% (${(result - x).toFixed(2)})`,
      };
    }
    case 'decrease': {
      const result = x * (1 - y / 100);
      return {
        primaryLabel: `${x} decreased by ${y}%`,
        result,
        delta: x - result,
        detail: `Subtracted ${y}% (${(x - result).toFixed(2)})`,
      };
    }
    case 'difference': {
      const base = (Math.abs(x) + Math.abs(y)) / 2;
      const pctDiff = base === 0 ? 0 : (Math.abs(x - y) / base) * 100;
      const pctChange = x === 0 ? 0 : ((y - x) / Math.abs(x)) * 100;
      return {
        primaryLabel: 'Percentage Difference',
        result: pctDiff,
        delta: pctChange,
        detail: `Directional change from ${x} to ${y}: ${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(2)}%`,
      };
    }
    default:
      return { primaryLabel: 'Result', result: 0, delta: 0, detail: '' };
  }
}

export function calculateDiscount({ originalPrice = 0, discountPercent = 0 }) {
  const price = Math.max(Number(originalPrice) || 0, 0);
  const disc = Math.min(Math.max(Number(discountPercent) || 0, 0), 100);
  const discountAmount = (price * disc) / 100;
  const finalPrice = Math.max(price - discountAmount, 0);
  return {
    originalPrice: price,
    discountPercent: disc,
    discountAmount,
    finalPrice,
    savingsRatio: price > 0 ? (discountAmount / price) * 100 : 0,
  };
}

export function calculateGst({
  amount = 0,
  rate = 18,
  mode = 'exclusive',
  supplyType = 'intrastate',
}) {
  const baseInput = Math.max(Number(amount) || 0, 0);
  const r = Math.max(Number(rate) || 0, 0);

  let taxableValue = 0;
  let taxAmount = 0;
  let totalAmount = 0;

  if (mode === 'inclusive') {
    taxableValue = r === 0 ? baseInput : baseInput / (1 + r / 100);
    taxAmount = baseInput - taxableValue;
    totalAmount = baseInput;
  } else {
    taxableValue = baseInput;
    taxAmount = (baseInput * r) / 100;
    totalAmount = taxableValue + taxAmount;
  }

  return {
    taxableValue,
    taxAmount,
    totalAmount,
    rate: r,
    cgst: supplyType === 'intrastate' ? taxAmount / 2 : 0,
    sgst: supplyType === 'intrastate' ? taxAmount / 2 : 0,
    igst: supplyType === 'interstate' ? taxAmount : 0,
  };
}

export function calculateProfitLoss({ costPrice = 0, sellingPrice = 0 }) {
  const cp = Math.max(Number(costPrice) || 0, 0);
  const sp = Math.max(Number(sellingPrice) || 0, 0);
  const diff = sp - cp;
  const isProfit = diff >= 0;
  const profitMargin = sp > 0 ? (diff / sp) * 100 : 0;
  const markup = cp > 0 ? (diff / cp) * 100 : 0;

  return {
    costPrice: cp,
    sellingPrice: sp,
    amount: Math.abs(diff),
    isProfit,
    profitMargin,
    markup,
  };
}

export function calculateEmi({
  loanAmount = 0,
  downPayment = 0,
  annualRate = 0,
  tenureMonths = 12,
  processingFeePercent = 0,
  monthlyPrepayment = 0,
}) {
  const grossAmount = Math.max(Number(loanAmount) || 0, 0);
  const dp = Math.min(Math.max(Number(downPayment) || 0, 0), grossAmount);
  const principal = Math.max(grossAmount - dp, 0);
  const months = Math.max(Math.round(Number(tenureMonths) || 1), 1);
  const rate = Math.max(Number(annualRate) || 0, 0);
  const monthlyRate = rate / 12 / 100;
  const extraPayment = Math.max(Number(monthlyPrepayment) || 0, 0);
  const processingFee = (principal * Math.max(Number(processingFeePercent) || 0, 0)) / 100;

  let baseEmi = 0;
  if (principal > 0) {
    if (monthlyRate === 0) {
      baseEmi = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      baseEmi = (principal * monthlyRate * factor) / (factor - 1);
    }
  }

  const baselineTotalRepayment = baseEmi * months;
  const baselineTotalInterest = Math.max(baselineTotalRepayment - principal, 0);

  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule = [];

  for (let m = 1; m <= months && balance > 0.01; m += 1) {
    const interest = balance * monthlyRate;
    const scheduledPayment = Math.min(baseEmi + extraPayment, balance + interest);
    const principalPaid = Math.max(scheduledPayment - interest, 0);
    balance = Math.max(balance - principalPaid, 0);

    totalInterest += interest;
    totalPaid += scheduledPayment;

    schedule.push({
      month: m,
      year: Math.ceil(m / 12),
      emiPaid: scheduledPayment,
      principalPaid,
      interestPaid: interest,
      remainingBalance: balance,
    });
  }

  const yearlyMap = new Map();
  for (const row of schedule) {
    const existing = yearlyMap.get(row.year) || {
      year: row.year,
      principalPaid: 0,
      interestPaid: 0,
      totalPaid: 0,
      endingBalance: row.remainingBalance,
    };
    existing.principalPaid += row.principalPaid;
    existing.interestPaid += row.interestPaid;
    existing.totalPaid += row.emiPaid;
    existing.endingBalance = row.remainingBalance;
    yearlyMap.set(row.year, existing);
  }

  const effectiveMonths = schedule.length || months;
  const interestSaved = Math.max(baselineTotalInterest - totalInterest, 0);
  const monthsSaved = Math.max(months - effectiveMonths, 0);

  return {
    principal,
    downPayment: dp,
    processingFee,
    emi: baseEmi,
    totalInterest,
    totalRepayment: totalPaid,
    effectiveMonths,
    monthsSaved,
    interestSaved,
    schedule,
    yearlySummary: Array.from(yearlyMap.values()),
  };
}

export function calculateSip({
  monthlyInvestment = 0,
  expectedAnnualReturn = 12,
  years = 10,
  stepUpPercent = 0,
  inflationRate = 0,
}) {
  const baseMonthly = Math.max(Number(monthlyInvestment) || 0, 0);
  const r = Math.max(Number(expectedAnnualReturn) || 0, 0) / 12 / 100;
  const totalYears = Math.max(Math.round(Number(years) || 1), 1);
  const stepUp = Math.max(Number(stepUpPercent) || 0, 0) / 100;
  const inf = Math.max(Number(inflationRate) || 0, 0) / 100;

  let totalInvested = 0;
  let balance = 0;
  let currentMonthly = baseMonthly;
  const yearlyBreakdown = [];

  for (let yr = 1; yr <= totalYears; yr += 1) {
    for (let m = 1; m <= 12; m += 1) {
      balance = (balance + currentMonthly) * (1 + r);
      totalInvested += currentMonthly;
    }

    const inflationAdjusted =
      inf > 0 ? balance / Math.pow(1 + inf, yr) : balance;

    yearlyBreakdown.push({
      year: yr,
      invested: Math.round(totalInvested),
      value: Math.round(balance),
      returns: Math.round(Math.max(balance - totalInvested, 0)),
      inflationAdjusted: Math.round(inflationAdjusted),
    });

    currentMonthly *= 1 + stepUp;
  }

  const estReturns = Math.max(balance - totalInvested, 0);
  const inflationAdjustedValue =
    inf > 0 ? balance / Math.pow(1 + inf, totalYears) : balance;

  return {
    totalInvested,
    estReturns,
    finalValue: balance,
    inflationAdjustedValue,
    yearlyBreakdown,
  };
}

export function calculateLumpsum({
  principal = 0,
  annualRate = 12,
  years = 10,
  compoundingPerYear = 1,
  inflationRate = 0,
}) {
  const p = Math.max(Number(principal) || 0, 0);
  const r = Math.max(Number(annualRate) || 0, 0) / 100;
  const t = Math.max(Math.round(Number(years) || 1), 1);
  const n = Math.max(Number(compoundingPerYear) || 1, 1);
  const inf = Math.max(Number(inflationRate) || 0, 0) / 100;

  const yearlyBreakdown = [];
  for (let yr = 1; yr <= t; yr += 1) {
    const val = p * Math.pow(1 + r / n, n * yr);
    const adj = inf > 0 ? val / Math.pow(1 + inf, yr) : val;
    yearlyBreakdown.push({
      year: yr,
      invested: Math.round(p),
      value: Math.round(val),
      returns: Math.round(Math.max(val - p, 0)),
      inflationAdjusted: Math.round(adj),
    });
  }

  const finalValue = yearlyBreakdown[yearlyBreakdown.length - 1]?.value ?? p;
  const estReturns = Math.max(finalValue - p, 0);
  const inflationAdjustedValue =
    inf > 0 ? finalValue / Math.pow(1 + inf, t) : finalValue;

  return {
    totalInvested: p,
    estReturns,
    finalValue,
    inflationAdjustedValue,
    yearlyBreakdown,
  };
}

export function calculateSimpleInterest({ principal = 0, annualRate = 7, years = 5 }) {
  const p = Math.max(Number(principal) || 0, 0);
  const r = Math.max(Number(annualRate) || 0, 0) / 100;
  const t = Math.max(Number(years) || 0, 0);

  const interest = p * r * t;
  const finalValue = p + interest;

  const yearlyBreakdown = [];
  const wholeYears = Math.max(Math.ceil(t), 1);
  for (let yr = 1; yr <= wholeYears; yr += 1) {
    const span = Math.min(yr, t);
    const val = p + p * r * span;
    yearlyBreakdown.push({
      year: yr,
      invested: Math.round(p),
      value: Math.round(val),
      returns: Math.round(val - p),
    });
  }

  return { totalInvested: p, interest, finalValue, yearlyBreakdown };
}

export function calculateRecurringDeposit({
  monthlyDeposit = 0,
  annualRate = 7,
  months = 24,
}) {
  const mDep = Math.max(Number(monthlyDeposit) || 0, 0);
  const r = Math.max(Number(annualRate) || 0, 0) / 100;
  const n = Math.max(Math.round(Number(months) || 1), 1);

  let maturity = 0;
  for (let i = 0; i < n; i += 1) {
    const remainingQuarters = ((n - i) / 12) * 4;
    maturity += mDep * Math.pow(1 + r / 4, remainingQuarters);
  }
  const totalInvested = mDep * n;
  const estReturns = Math.max(maturity - totalInvested, 0);

  const yearlyBreakdown = [];
  const totalYears = Math.max(Math.ceil(n / 12), 1);
  for (let yr = 1; yr <= totalYears; yr += 1) {
    const mLimit = Math.min(yr * 12, n);
    let yrVal = 0;
    for (let i = 0; i < mLimit; i += 1) {
      yrVal += mDep * Math.pow(1 + r / 4, ((mLimit - i) / 12) * 4);
    }
    yearlyBreakdown.push({
      year: yr,
      invested: Math.round(mDep * mLimit),
      value: Math.round(yrVal),
      returns: Math.round(Math.max(yrVal - mDep * mLimit, 0)),
    });
  }

  return { totalInvested, estReturns, finalValue: maturity, yearlyBreakdown };
}

export function calculateCagr({ initialValue = 0, finalValue = 0, years = 1 }) {
  const start = Math.max(Number(initialValue) || 0, 0);
  const end = Math.max(Number(finalValue) || 0, 0);
  const t = Math.max(Number(years) || 1, 0.1);
  const cagr = start > 0 && end > 0 ? (Math.pow(end / start, 1 / t) - 1) * 100 : 0;
  const absoluteReturn = end - start;
  const absoluteReturnPct = start > 0 ? (absoluteReturn / start) * 100 : 0;

  return {
    cagr,
    absoluteReturn,
    absoluteReturnPct,
  };
}

export function calculateInflation({ presentAmount = 0, annualInflation = 6, years = 10 }) {
  const amt = Math.max(Number(presentAmount) || 0, 0);
  const inf = Math.max(Number(annualInflation) || 0, 0) / 100;
  const t = Math.max(Math.round(Number(years) || 1), 1);

  const yearlyBreakdown = [];
  for (let yr = 1; yr <= t; yr += 1) {
    const futureCost = amt * Math.pow(1 + inf, yr);
    const purchasingPower = amt / Math.pow(1 + inf, yr);
    yearlyBreakdown.push({
      year: yr,
      futureCost: Math.round(futureCost),
      purchasingPower: Math.round(purchasingPower),
    });
  }

  const futureCost = amt * Math.pow(1 + inf, t);
  const purchasingPowerToday = amt / Math.pow(1 + inf, t);
  return { futureCost, purchasingPowerToday, inflationLoss: futureCost - amt, yearlyBreakdown };
}

export function calculateRetirement({
  currentAge = 28,
  retirementAge = 58,
  monthlyExpenseToday = 45000,
  inflationRate = 6,
  preRetirementReturn = 12,
  postRetirementReturn = 7,
  lifeExpectancy = 85,
  existingCorpus = 200000,
}) {
  const yearsToRetire = Math.max(Math.round(retirementAge - currentAge), 1);
  const yearsInRetirement = Math.max(Math.round(lifeExpectancy - retirementAge), 1);
  const inf = Math.max(Number(inflationRate) || 0, 0) / 100;
  const preR = Math.max(Number(preRetirementReturn) || 0, 0) / 100;
  const postR = Math.max(Number(postRetirementReturn) || 0, 0) / 100;

  const monthlyExpenseAtRetirement = monthlyExpenseToday * Math.pow(1 + inf, yearsToRetire);
  const annualExpenseAtRetirement = monthlyExpenseAtRetirement * 12;

  const realRate = (1 + postR) / (1 + inf) - 1;
  let requiredCorpus = 0;
  if (Math.abs(realRate) < 1e-6) {
    requiredCorpus = annualExpenseAtRetirement * yearsInRetirement;
  } else {
    requiredCorpus =
      annualExpenseAtRetirement *
      ((1 - Math.pow(1 + realRate, -yearsInRetirement)) / realRate);
  }

  const futureValueOfExisting = existingCorpus * Math.pow(1 + preR, yearsToRetire);
  const netCorpusNeeded = Math.max(requiredCorpus - futureValueOfExisting, 0);

  const monthlyRate = preR / 12;
  const totalMonths = yearsToRetire * 12;
  let monthlySipNeeded = 0;
  if (netCorpusNeeded > 0) {
    if (monthlyRate === 0) {
      monthlySipNeeded = netCorpusNeeded / totalMonths;
    } else {
      monthlySipNeeded =
        netCorpusNeeded /
        (((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate));
    }
  }

  return {
    yearsToRetire,
    yearsInRetirement,
    monthlyExpenseAtRetirement,
    requiredCorpus,
    futureValueOfExisting,
    netCorpusNeeded,
    monthlySipNeeded,
  };
}

export function calculateEmergencyFund({
  monthlyEssentials = 40000,
  coverageMonths = 6,
  currentSavings = 150000,
}) {
  const essentials = Math.max(Number(monthlyEssentials) || 0, 0);
  const months = Math.max(Number(coverageMonths) || 1, 1);
  const saved = Math.max(Number(currentSavings) || 0, 0);
  const targetAmount = essentials * months;
  const remainingAmount = Math.max(targetAmount - saved, 0);
  const coverageAchievedMonths = essentials > 0 ? saved / essentials : 0;
  const progressPercent = targetAmount > 0 ? Math.min((saved / targetAmount) * 100, 100) : 100;

  return {
    targetAmount,
    saved,
    remainingAmount,
    coverageAchievedMonths,
    progressPercent,
  };
}

export function calculateFinancialFreedom({
  desiredMonthlyExpenses = 60000,
  withdrawalRate = 4,
  inflationRate = 6,
  yearsToGoal = 10,
  expectedReturn = 11,
  currentInvested = 400000,
}) {
  const swr = Math.max(Number(withdrawalRate) || 1, 0.5) / 100;
  const inf = Math.max(Number(inflationRate) || 0, 0) / 100;
  const t = Math.max(Math.round(Number(yearsToGoal) || 1), 1);
  const r = Math.max(Number(expectedReturn) || 0, 0) / 100;

  const futureMonthlyExpense = desiredMonthlyExpenses * Math.pow(1 + inf, t);
  const futureAnnualExpense = futureMonthlyExpense * 12;
  const targetCorpus = futureAnnualExpense / swr;
  const currentProjected = currentInvested * Math.pow(1 + r, t);
  const shortfall = Math.max(targetCorpus - currentProjected, 0);

  const mr = r / 12;
  const months = t * 12;
  const requiredMonthlySip =
    shortfall <= 0
      ? 0
      : mr === 0
        ? shortfall / months
        : shortfall / (((Math.pow(1 + mr, months) - 1) / mr) * (1 + mr));

  return {
    futureMonthlyExpense,
    futureAnnualExpense,
    targetCorpus,
    currentProjected,
    shortfall,
    requiredMonthlySip,
  };
}

export function calculateOpportunityCost({
  purchaseAmount = 0,
  years = 10,
  primaryReturn = 12,
  comparisonReturn = 7,
}) {
  const p = Math.max(Number(purchaseAmount) || 0, 0);
  const t = Math.max(Math.round(Number(years) || 1), 1);
  const r1 = Math.max(Number(primaryReturn) || 0, 0) / 100;
  const r2 = Math.max(Number(comparisonReturn) || 0, 0) / 100;

  const chartData = [];
  for (let yr = 1; yr <= t; yr += 1) {
    chartData.push({
      year: yr,
      equityValue: Math.round(p * Math.pow(1 + r1, yr)),
      conservativeValue: Math.round(p * Math.pow(1 + r2, yr)),
      cashSpent: Math.round(p),
    });
  }

  const futureValuePrimary = p * Math.pow(1 + r1, t);
  const futureValueComparison = p * Math.pow(1 + r2, t);
  return {
    purchaseAmount: p,
    futureValuePrimary,
    futureValueComparison,
    forgoneGain: Math.max(futureValuePrimary - p, 0),
    chartData,
  };
}

/**
 * Loan Affordability Calculator (FOIR-based borrowing power):
 * Calculates max affordable EMI from net monthly income minus existing obligations,
 * then applies inverse reducing-balance EMI formula to find eligible principal.
 */
export function calculateLoanAffordability({
  monthlyIncome = 0,
  existingEmis = 0,
  maxFoirPercent = 40,
  annualRate = 9,
  tenureYears = 15,
}) {
  const income = Math.max(Number(monthlyIncome) || 0, 0);
  const existing = Math.max(Number(existingEmis) || 0, 0);
  const foirRatio = Math.min(Math.max(Number(maxFoirPercent) || 40, 10), 75) / 100;
  const r = Math.max(Number(annualRate) || 0, 0) / 100 / 12;
  const years = Math.max(Math.round(Number(tenureYears) || 1), 1);
  const n = years * 12;

  const totalDebtCapacity = income * foirRatio;
  const maxAffordableEmi = Math.max(totalDebtCapacity - existing, 0);

  const solvePrincipal = (emi, months) => {
    if (emi <= 0 || months <= 0) return 0;
    if (r === 0) return emi * months;
    return (emi * (1 - Math.pow(1 + r, -months))) / r;
  };

  const maxLoanAmount = solvePrincipal(maxAffordableEmi, n);
  const totalPayment = maxAffordableEmi * n;
  const totalInterest = Math.max(totalPayment - maxLoanAmount, 0);
  const disposableAfterEmis = Math.max(income - existing - maxAffordableEmi, 0);
  const actualFoirPercent =
    income > 0 ? ((existing + maxAffordableEmi) / income) * 100 : 0;

  const tenureScenarios = [5, 10, 15, 20, 25].map((yr) => ({
    tenure: `${yr}Y`,
    maxLoan: Math.round(solvePrincipal(maxAffordableEmi, yr * 12)),
  }));

  return {
    maxAffordableEmi,
    maxLoanAmount,
    totalPayment,
    totalInterest,
    disposableAfterEmis,
    actualFoirPercent,
    tenureScenarios,
  };
}

/**
 * Investment Return Calculator:
 * Combines optional initial lump sum + recurring monthly contributions,
 * net of annual expense ratio drag, plus real inflation-adjusted purchasing power.
 */
export function calculateInvestmentReturn({
  initialInvestment = 0,
  monthlyContribution = 0,
  annualRate = 12,
  years = 10,
  inflationRate = 6,
  expenseRatio = 0,
}) {
  const init = Math.max(Number(initialInvestment) || 0, 0);
  const sip = Math.max(Number(monthlyContribution) || 0, 0);
  const nominalPct = Math.max(Number(annualRate) || 0, 0);
  const feePct = Math.min(Math.max(Number(expenseRatio) || 0, 0), nominalPct);
  const effectiveAnnualRate = Math.max(nominalPct - feePct, 0);
  const monthlyRate = effectiveAnnualRate / 100 / 12;
  const inf = Math.max(Number(inflationRate) || 0, 0) / 100;
  const totalYears = Math.max(Math.round(Number(years) || 1), 1);

  let balance = init;
  let totalInvested = init;
  const yearlyBreakdown = [];

  for (let yr = 1; yr <= totalYears; yr += 1) {
    for (let m = 1; m <= 12; m += 1) {
      balance = (balance + sip) * (1 + monthlyRate);
      totalInvested += sip;
    }
    const inflationAdjusted = inf > 0 ? balance / Math.pow(1 + inf, yr) : balance;
    yearlyBreakdown.push({
      year: yr,
      invested: Math.round(totalInvested),
      value: Math.round(balance),
      returns: Math.round(Math.max(balance - totalInvested, 0)),
      inflationAdjusted: Math.round(inflationAdjusted),
    });
  }

  const netProfit = Math.max(balance - totalInvested, 0);
  const absoluteReturnPct = totalInvested > 0 ? (netProfit / totalInvested) * 100 : 0;
  const inflationAdjustedValue =
    inf > 0 ? balance / Math.pow(1 + inf, totalYears) : balance;

  return {
    totalInvested,
    estReturns: netProfit,
    finalValue: balance,
    absoluteReturnPct,
    effectiveAnnualRate,
    inflationAdjustedValue,
    yearlyBreakdown,
  };
}
