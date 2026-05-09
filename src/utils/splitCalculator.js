/** Split amount equally among all members */
export const splitEqually = (amount, members) => {
  const share = amount / members.length;
  const rounded = parseFloat(share.toFixed(2));
  let remainder = parseFloat((amount - rounded * members.length).toFixed(2));
  return members.map((m, i) => ({
    ...m,
    share: i === 0 ? parseFloat((rounded + remainder).toFixed(2)) : rounded,
  }));
};

/** Split by exact amounts per member */
export const splitUnequally = (amount, membersWithAmounts) => {
  const total = membersWithAmounts.reduce((s, m) => s + (Number(m.share) || 0), 0);
  return { splits: membersWithAmounts, isValid: Math.abs(total - amount) < 0.01, total };
};

/** Split by percentage */
export const splitByPercentage = (amount, membersWithPercent) => {
  const totalPct = membersWithPercent.reduce((s, m) => s + (Number(m.percentage) || 0), 0);
  const splits = membersWithPercent.map(m => ({
    ...m,
    share: parseFloat(((Number(m.percentage) / 100) * amount).toFixed(2)),
  }));
  return { splits, isValid: Math.abs(totalPct - 100) < 0.01, totalPct };
};

/** Split by shares (e.g. 2 shares : 1 share : 1 share) */
export const splitByShares = (amount, membersWithShares) => {
  const totalShares = membersWithShares.reduce((s, m) => s + (Number(m.shares) || 0), 0);
  return membersWithShares.map(m => ({
    ...m,
    share: totalShares ? parseFloat(((Number(m.shares) / totalShares) * amount).toFixed(2)) : 0,
  }));
};

/** Simplify debts: returns minimal transactions to settle all balances */
export const simplifyDebts = (balances) => {
  // balances: { userId: netBalance } (positive = owed to them, negative = they owe)
  const creditors = [], debtors = [];
  for (const [uid, bal] of Object.entries(balances)) {
    if (bal > 0.01) creditors.push({ uid, amount: bal });
    else if (bal < -0.01) debtors.push({ uid, amount: -bal });
  }
  const transactions = [];
  let ci = 0, di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const c = creditors[ci], d = debtors[di];
    const amount = Math.min(c.amount, d.amount);
    transactions.push({ from: d.uid, to: c.uid, amount: parseFloat(amount.toFixed(2)) });
    c.amount -= amount;
    d.amount -= amount;
    if (c.amount < 0.01) ci++;
    if (d.amount < 0.01) di++;
  }
  return transactions;
};

/** Calculate net balances for a group from expense splits */
export const calculateGroupBalances = (expenses, members) => {
  const balances = {};
  members.forEach(m => { balances[m.id] = 0; });
  expenses.forEach(exp => {
    if (!exp.splits) return;
    // Payer gets credit
    balances[exp.paidBy] = (balances[exp.paidBy] || 0) + Number(exp.amount);
    // Each split member owes their share
    exp.splits.forEach(split => {
      balances[split.memberId] = (balances[split.memberId] || 0) - Number(split.share);
    });
  });
  return balances;
};
