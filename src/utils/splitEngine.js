/**
 * Group expense splitting & minimum-transfer settlement simplification engine.
 */

export function computeSplitShares({
  amount = 0,
  participants = [],
  splitType = 'equal',
  customValues = {},
}) {
  const total = Math.max(Number(amount) || 0, 0);
  if (participants.length === 0) {
    return { shares: {}, isValid: false, error: 'Add at least one participant.' };
  }

  const shares = {};

  if (splitType === 'equal') {
    const base = Math.floor((total / participants.length) * 100) / 100;
    let remainder = Math.round((total - base * participants.length) * 100) / 100;
    participants.forEach((p) => {
      const extra = remainder >= 0.01 ? 0.01 : 0;
      shares[p] = Math.round((base + extra) * 100) / 100;
      remainder = Math.max(0, Math.round((remainder - extra) * 100) / 100);
    });
    return { shares, isValid: total > 0, error: total <= 0 ? 'Amount must be positive.' : '' };
  }

  if (splitType === 'percentage') {
    let pctSum = 0;
    participants.forEach((p) => {
      const pct = Math.max(Number(customValues[p]) || 0, 0);
      pctSum += pct;
      shares[p] = Math.round(((total * pct) / 100) * 100) / 100;
    });
    const isValid = Math.abs(pctSum - 100) < 0.05 && total > 0;
    return {
      shares,
      isValid,
      error: isValid ? '' : `Percentages must sum to 100% (currently ${pctSum.toFixed(1)}%).`,
    };
  }

  if (splitType === 'custom') {
    let sum = 0;
    participants.forEach((p) => {
      const val = Math.max(Number(customValues[p]) || 0, 0);
      sum += val;
      shares[p] = Math.round(val * 100) / 100;
    });
    const isValid = Math.abs(sum - total) < 0.5 && total > 0;
    return {
      shares,
      isValid,
      error: isValid
        ? ''
        : `Custom amounts (${sum.toFixed(2)}) must equal total (${total.toFixed(2)}).`,
    };
  }

  if (splitType === 'shares') {
    let totalUnits = 0;
    participants.forEach((p) => {
      totalUnits += Math.max(Number(customValues[p]) || 0, 0);
    });
    if (totalUnits <= 0) {
      return { shares: {}, isValid: false, error: 'Total shares must be greater than 0.' };
    }
    participants.forEach((p) => {
      const units = Math.max(Number(customValues[p]) || 0, 0);
      shares[p] = Math.round(((total * units) / totalUnits) * 100) / 100;
    });
    return { shares, isValid: total > 0, error: total <= 0 ? 'Amount must be positive.' : '' };
  }

  return { shares, isValid: false, error: 'Unsupported split type.' };
}

export function computeGroupBalances(group) {
  const net = {};
  (group.participants || []).forEach((p) => {
    net[p] = 0;
  });

  (group.expenses || []).forEach((exp) => {
    const paidBy = exp.paidBy;
    if (!(paidBy in net)) net[paidBy] = 0;
    net[paidBy] += Number(exp.amount) || 0;

    Object.entries(exp.shares || {}).forEach(([person, share]) => {
      if (!(person in net)) net[person] = 0;
      net[person] -= Number(share) || 0;
    });
  });

  // Apply completed settlement records
  (group.settlements || []).forEach((s) => {
    if (!(s.from in net)) net[s.from] = 0;
    if (!(s.to in net)) net[s.to] = 0;
    net[s.from] += Number(s.amount) || 0;
    net[s.to] -= Number(s.amount) || 0;
  });

  const balances = Object.entries(net).map(([person, balance]) => ({
    person,
    balance: Math.round(balance * 100) / 100,
  }));

  // Greedy minimum-transfer simplification
  const debtors = balances
    .filter((b) => b.balance < -0.5)
    .map((b) => ({ person: b.person, amount: Math.abs(b.balance) }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = balances
    .filter((b) => b.balance > 0.5)
    .map((b) => ({ person: b.person, amount: b.balance }))
    .sort((a, b) => b.amount - a.amount);

  const simplifiedTransfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const settleAmt = Math.min(debtor.amount, creditor.amount);

    simplifiedTransfers.push({
      id: `${debtor.person}->${creditor.person}`,
      from: debtor.person,
      to: creditor.person,
      amount: Math.round(settleAmt * 100) / 100,
    });

    debtor.amount -= settleAmt;
    creditor.amount -= settleAmt;
    if (debtor.amount <= 0.5) i += 1;
    if (creditor.amount <= 0.5) j += 1;
  }

  const totalGroupSpend = (group.expenses || []).reduce(
    (sum, e) => sum + (Number(e.amount) || 0),
    0
  );

  return {
    balances,
    simplifiedTransfers,
    totalGroupSpend,
  };
}
