import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { FinanceProvider } from '../context/FinanceContext';
import { migrateDatabase, spendwiseApi, STORAGE_KEY } from '../services/mockApi';
import { createSeedDatabase } from '../services/seedData';
import {
  calculateCagr,
  calculateDiscount,
  calculateEmi,
  calculateGst,
  calculateInvestmentReturn,
  calculateLoanAffordability,
  calculateProfitLoss,
  calculateSip,
} from '../utils/calculatorEngine';
import { simulateDebtStrategy } from '../utils/debtEngine';
import { evaluateExpression, evaluateInput } from '../utils/expressionParser';
import { computeSummaryTotals } from '../utils/financeEngine';
import { fromPaise, toPaise } from '../utils/formatters';
import { computeGroupBalances, computeSplitShares } from '../utils/splitEngine';

function renderSpendwise(initialEntries = ['/']) {
  return render(
    <FinanceProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </FinanceProvider>
  );
}

describe('Spendwise 2.0 Mathematical & Financial Engines', () => {
  it('safely evaluates standard and scientific expressions without eval()', () => {
    expect(evaluateExpression('2 + 3 * 4')).toBe(14);
    expect(evaluateExpression('(2 + 3) * 4')).toBe(20);
    expect(evaluateExpression('2^5 + sqrt(16)')).toBe(36);
    expect(evaluateExpression('sin(30)', { angleMode: 'DEG' })).toBeCloseTo(0.5, 6);
    expect(evaluateExpression('fact(5)')).toBe(120);
    expect(() => evaluateExpression('10 / 0')).toThrow(/divide by zero/i);
    expect(() => evaluateExpression('sqrt(-4)')).toThrow(/negative/i);

    const eqRes = evaluateInput('cos(45 + 30) = cos(45) cos(30) - sin(45) sin(30)', {
      angleMode: 'DEG',
    });
    expect(eqRes.kind).toBe('equation');
    expect(eqRes.isEqual).toBe(true);
    expect(eqRes.left).toBeCloseTo(0.258819, 5);
  });

  it('computes accurate GST, Profit/Margin vs Markup, Discount, EMI (incl 0%), SIP, and CAGR', () => {
    const gstExcl = calculateGst({ amount: 1000, rate: 18, mode: 'exclusive', supplyType: 'intrastate' });
    expect(gstExcl.taxableValue).toBe(1000);
    expect(gstExcl.taxAmount).toBe(180);
    expect(gstExcl.cgst).toBe(90);
    expect(gstExcl.totalAmount).toBe(1180);

    const gstIncl = calculateGst({ amount: 1180, rate: 18, mode: 'inclusive' });
    expect(gstIncl.taxableValue).toBeCloseTo(1000, 2);
    expect(gstIncl.taxAmount).toBeCloseTo(180, 2);

    const pl = calculateProfitLoss({ costPrice: 100, sellingPrice: 125 });
    expect(pl.isProfit).toBe(true);
    expect(pl.profitMargin).toBeCloseTo(20, 2); // 25/125
    expect(pl.markup).toBeCloseTo(25, 2); // 25/100

    const disc = calculateDiscount({ originalPrice: 2000, discountPercent: 25 });
    expect(disc.finalPrice).toBe(1500);

    const zeroIntLoan = calculateEmi({ loanAmount: 120000, annualRate: 0, tenureMonths: 12 });
    expect(zeroIntLoan.emi).toBe(10000);
    expect(zeroIntLoan.totalInterest).toBe(0);

    const standardLoan = calculateEmi({ loanAmount: 1000000, annualRate: 10, tenureMonths: 120 });
    expect(Math.round(standardLoan.emi)).toBe(13215);

    const sip = calculateSip({ monthlyInvestment: 10000, expectedAnnualReturn: 12, years: 10 });
    expect(sip.totalInvested).toBe(1200000);
    expect(sip.finalValue).toBeGreaterThan(2200000);

    const cagr = calculateCagr({ initialValue: 100000, finalValue: 200000, years: 5 });
    expect(cagr.cagr).toBeCloseTo(14.87, 1);
  });

  it('compares Debt Avalanche vs Snowball and simplifies group split balances', () => {
    const debts = [
      { id: 'd1', name: 'Card', outstandingBalance: 50000, interestRate: 24, monthlyPayment: 2500 },
      { id: 'd2', name: 'Auto', outstandingBalance: 200000, interestRate: 9, monthlyPayment: 6500 },
    ];
    const avalanche = simulateDebtStrategy({ debts, strategy: 'avalanche', extraMonthlyPayment: 2000 });
    const snowball = simulateDebtStrategy({ debts, strategy: 'snowball', extraMonthlyPayment: 2000 });
    expect(avalanche.monthsToDebtFree).toBeGreaterThan(0);
    expect(avalanche.totalInterestPaid).toBeLessThanOrEqual(snowball.totalInterestPaid);

    const split = computeSplitShares({
      amount: 300,
      participants: ['Aarav', 'Rohan', 'Meera'],
      splitType: 'equal',
    });
    expect(split.isValid).toBe(true);
    expect(split.shares.Aarav).toBe(100);

    const balances = computeGroupBalances({
      participants: ['Aarav', 'Rohan', 'Meera'],
      expenses: [
        {
          id: 'e1',
          amount: 300,
          paidBy: 'Aarav',
          shares: { Aarav: 100, Rohan: 100, Meera: 100 },
        },
      ],
      settlements: [],
    });
    expect(balances.simplifiedTransfers).toHaveLength(2);
  });

  it('migrates legacy v1 LocalStorage databases without losing existing transactions', () => {
    const legacy = {
      transactions: [{ id: 'old-1', title: 'Legacy Coffee', amount: 150, type: 'expense', date: '2026-10-01' }],
    };
    const migrated = migrateDatabase(legacy);
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.transactions).toHaveLength(1);
    expect(migrated.transactions[0].title).toBe('Legacy Coffee');
    expect(migrated.accounts.length).toBeGreaterThan(0);
    expect(migrated.debts.length).toBeGreaterThan(0);
  });
});

describe('Spendwise 2.0 UI, Routing & Hooks Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(createSeedDatabase()));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects root URL to /dashboard, loads mock data via useEffect, and updates document title', async () => {
    renderSpendwise(['/']);
    expect(screen.getByLabelText(/loading financial workspace/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/safe-to-spend daily allowance/i, {}, { timeout: 10000 })
    ).toBeInTheDocument();
    expect(document.title).toContain('Financial Overview');
  }, 15000);

  it('validates transaction form with useRef focus management and persists new entries', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/transactions/new']);

    const titleInput = await screen.findByLabelText(
      /transaction title/i,
      {},
      { timeout: 5000 }
    );
    await waitFor(() => {
      expect(titleInput).toHaveFocus();
    });

    const amountInput = screen.getByLabelText(/amount \(inr\)/i);
    const saveBtn = screen.getByRole('button', { name: /^save transaction$/i });

    amountInput.focus();
    await user.click(saveBtn);
    expect(screen.getByText(/transaction title is required/i)).toBeInTheDocument();
    expect(titleInput).toHaveFocus();

    await user.type(titleInput, 'Metro Smart Card');
    await user.click(saveBtn);
    expect(screen.getByText(/enter a positive amount greater than ₹0/i)).toBeInTheDocument();
    expect(amountInput).toHaveFocus();

    await user.type(amountInput, '500');
    await user.click(saveBtn);

    expect(
      await screen.findByRole('heading', { name: 'Metro Smart Card' }, { timeout: 5000 })
    ).toBeInTheDocument();
    const stored = JSON.parse(window.localStorage.getItem('spendwise_db_v1'));
    expect(stored.transactions.some((t) => t.title === 'Metro Smart Card')).toBe(true);
  });

  it('preserves filters in URL search parameters and renders 404 for unknown routes', async () => {
    renderSpendwise(['/transactions?type=expense&category=Food+%26+Groceries']);
    const matches = await screen.findAllByText(
      /BigBasket Weekly Groceries/i,
      {},
      { timeout: 5000 }
    );
    expect(matches.length).toBeGreaterThan(0);
    expect(screen.queryByText(/Monthly Salary Credit/i)).not.toBeInTheDocument();

    cleanup();
    renderSpendwise(['/non-existent-route']);
    expect(
      await screen.findByText(/error 404/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();
  }, 15000);

  it('renders Calculator Hub, Standard Calculator, Accounts, and Cash Flow Forecast routes cleanly', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/calculators/basic']);

    const exprInput = await screen.findByLabelText(
      /mathematical expression/i,
      {},
      { timeout: 5000 }
    );
    await user.type(exprInput, '(25+15)*2{enter}');
    expect(screen.getByTestId('calc-result')).toHaveTextContent('80');

    cleanup();
    renderSpendwise(['/accounts']);
    expect(
      await screen.findByText(/Liquid Cash & Bank Balances/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    cleanup();
    renderSpendwise(['/analytics/cash-flow']);
    expect(
      await screen.findByText(/Projected 30d Balance/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();
  }, 15000);

  it('opens per-section top navigation dropdowns and navigates across sections', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/dashboard']);
    expect(
      await screen.findByText(/safe-to-spend daily allowance/i, {}, { timeout: 10000 })
    ).toBeInTheDocument();

    const toolsBtn = screen.getByRole('button', { name: /financial tools/i });
    await user.click(toolsBtn);
    const calcHubLink = screen.getByRole('menuitem', { name: /calculator hub/i });
    await user.click(calcHubLink);

    expect(
      await screen.findByText(/Recommended for Your Finances/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    // Clicking anywhere on a calculator card opens that calculator page
    await user.click(
      screen.getByText(/Long-tenure mortgage EMI with down payment/i)
    );
    expect(
      await screen.findByRole('heading', { name: /Home Loan EMI Calculator/i }, { timeout: 5000 })
    ).toBeInTheDocument();
  }, 15000);

  it('provides live grouped autocomplete suggestions in the global ledger search bar', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/dashboard']);
    expect(
      await screen.findByText(/safe-to-spend daily allowance/i, {}, { timeout: 10000 })
    ).toBeInTheDocument();

    const searchBox = screen.getByRole('combobox', {
      name: /global transaction and financial search/i,
    });
    await user.click(searchBox);
    // Shows smart filter options immediately on focus
    expect(screen.getByRole('option', { name: /all expenses/i })).toBeInTheDocument();

    await user.type(searchBox, 'BigBasket');
    const option = await screen.findByRole('option', {
      name: /BigBasket Weekly Groceries/i,
    });
    await user.click(option);

    expect(
      await screen.findByRole('heading', { name: /BigBasket Weekly Groceries/i }, { timeout: 5000 })
    ).toBeInTheDocument();
  });

  it('opens the NotificationCenter with filter tabs and dismiss/clear support', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/dashboard']);
    expect(
      await screen.findByText(/safe-to-spend daily allowance/i, {}, { timeout: 10000 })
    ).toBeInTheDocument();

    const notifBtn = screen.getByRole('button', { name: /notifications/i });
    await user.click(notifBtn);

    const dialog = screen.getByRole('dialog', { name: /notification center/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Housing & Rent at 92%/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /clear all/i }));
    expect(within(dialog).getByText(/you're all caught up/i)).toBeInTheDocument();
  });

  it('prevents overdrawing accounts on transfer and supports recording earned money into accounts', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/accounts']);
    expect(
      await screen.findByText(/Liquid Cash & Bank Balances/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    // 1. Switch to Transfer Funds and attempt to overdraw Cash Wallet (₹3,660)
    await user.click(screen.getByRole('button', { name: /transfer funds/i }));
    const fromSelect = screen.getByLabelText(/from account/i);
    await user.selectOptions(fromSelect, 'Cash Wallet');

    const transferAmtInput = screen.getByLabelText(/amount \(₹\)/i);
    await user.type(transferAmtInput, '50000');

    expect(
      screen.getByText(/insufficient funds in cash wallet/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /record transfer/i })
    ).toBeDisabled();

    // 2. Switch to Add Earned Money and deposit ₹10,000 into Cash Wallet
    await user.click(screen.getByRole('button', { name: /add earned money/i }));
    await user.type(screen.getByLabelText(/source \/ description/i), 'Cash Bonus');
    await user.type(screen.getByLabelText(/amount \(₹\)/i), '10000');
    await user.selectOptions(screen.getByLabelText(/deposit to/i), 'Cash Wallet');
    await user.click(screen.getByRole('button', { name: /record earned money/i }));

    // Cash Wallet balance updates from ₹3,660 to ₹13,660
    expect(
      await screen.findByText('₹13,660', {}, { timeout: 5000 })
    ).toBeInTheDocument();
  }, 15000);

  it('handles mock API error and recovers on retry', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(spendwiseApi, 'fetchAllInitialData')
      .mockRejectedValueOnce(new Error('Mock service temporarily down'));

    renderSpendwise(['/dashboard']);
    expect(await screen.findByText(/unable to load financial data/i)).toBeInTheDocument();

    spy.mockRestore();
    await user.click(screen.getByRole('button', { name: /retry sync/i }));
    expect(await screen.findByText(/safe-to-spend daily allowance/i)).toBeInTheDocument();
  });

  it('prevents IEEE-754 floating-point drift with integer paise math and verifies new calculators', () => {
    expect(fromPaise(toPaise(0.1) + toPaise(0.2))).toBe(0.3);
    const exactSummary = computeSummaryTotals([
      { type: 'income', amount: 1000.1 },
      { type: 'income', amount: 2000.2 },
      { type: 'expense', amount: 500.05 },
      { type: 'expense', amount: 250.25 },
    ]);
    expect(exactSummary.totalIncome).toBe(3000.3);
    expect(exactSummary.totalExpenses).toBe(750.3);
    expect(exactSummary.availableBalance).toBe(2250);

    // Loan affordability at 0% interest: 40% of ₹1,00,000 - ₹10,000 existing = ₹30,000 EMI * 12 months = ₹3,60,000
    const affordZero = calculateLoanAffordability({
      monthlyIncome: 100000,
      existingEmis: 10000,
      maxFoirPercent: 40,
      annualRate: 0,
      tenureYears: 1,
    });
    expect(affordZero.maxAffordableEmi).toBe(30000);
    expect(affordZero.maxLoanAmount).toBe(360000);

    // Investment return: ₹1,00,000 + ₹0/mo at 10% net (11% - 1% expense ratio) for 2 years compounded monthly
    const inv = calculateInvestmentReturn({
      initialInvestment: 100000,
      monthlyContribution: 0,
      annualRate: 11,
      expenseRatio: 1,
      years: 2,
      inflationRate: 0,
    });
    expect(inv.totalInvested).toBe(100000);
    expect(inv.effectiveAnnualRate).toBe(10);
    expect(Math.round(inv.finalValue)).toBe(Math.round(100000 * Math.pow(1 + 0.1 / 12, 24)));
  });

  it('supports Privacy Mode masking and Undo accidental transaction deletion', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/transactions?q=BigBasket']);
    const matches = await screen.findAllByText(
      /BigBasket Weekly Groceries/i,
      {},
      { timeout: 5000 }
    );
    expect(matches.length).toBeGreaterThan(0);

    // Delete a transaction and undo it from the toast action
    const deleteBtns = screen.getAllByRole('button', {
      name: /delete bigbasket weekly groceries/i,
    });
    await user.click(deleteBtns[0]);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(screen.queryAllByText(/BigBasket Weekly Groceries/i)).toHaveLength(0);
    });

    const undoBtn = await screen.findByRole('button', { name: /undo/i });
    await user.click(undoBtn);
    expect(
      (await screen.findAllByText(/BigBasket Weekly Groceries/i, {}, { timeout: 5000 })).length
    ).toBeGreaterThan(0);

    // Toggle Privacy Mode and verify amounts mask to ₹ •••••
    const privacyBtn = screen.getByRole('button', { name: /enable privacy mode/i });
    await user.click(privacyBtn);
    expect((await screen.findAllByText(/₹ •••••/)).length).toBeGreaterThan(0);

    // Disable privacy mode cleanly so module state doesn't leak
    await user.click(screen.getByRole('button', { name: /disable privacy mode/i }));
  }, 15000);

  it('renders Loan Affordability, Investment Return, and schedules Recurring Income', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/calculators/loan-affordability']);
    expect(
      await screen.findByText(/Max Eligible Loan/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    cleanup();
    renderSpendwise(['/calculators/investment-return']);
    const invInputs = await screen.findAllByLabelText(
      /Initial Lumpsum Investment/i,
      {},
      { timeout: 5000 }
    );
    expect(invInputs.length).toBeGreaterThan(0);

    cleanup();
    renderSpendwise(['/recurring']);
    expect(
      await screen.findByRole('button', { name: /recurring income/i }, { timeout: 5000 })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /recurring income/i }));
    await user.type(screen.getByLabelText(/Income Source Name/i), 'Advisory Retainer');
    await user.type(screen.getByLabelText(/Amount \(₹\)/i), '18000');
    await user.click(screen.getByRole('button', { name: /schedule income/i }));

    expect(await screen.findByText('Advisory Retainer')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mark received/i })).toBeInTheDocument();
  }, 15000);

  it('renders elaborate Privacy Policy, Terms & Conditions, Security, Cookie Policy, and Financial Disclaimer pages', async () => {
    renderSpendwise(['/privacy-policy']);
    const dpdpMatches = await screen.findAllByText(/DPDP Act 2023/i, {}, { timeout: 5000 });
    expect(dpdpMatches.length).toBeGreaterThan(0);

    cleanup();
    renderSpendwise(['/terms']);
    expect(
      (await screen.findAllByText(/Acceptance of Terms & Eligibility/i, {}, { timeout: 5000 }))
        .length
    ).toBeGreaterThan(0);

    cleanup();
    renderSpendwise(['/security']);
    expect(
      (
        await screen.findAllByText(
          /Zero-Credential Local-First Architecture/i,
          {},
          { timeout: 5000 }
        )
      ).length
    ).toBeGreaterThan(0);

    cleanup();
    renderSpendwise(['/cookies']);
    expect(
      (
        await screen.findAllByText(
          /Exact Inventory of Browser Storage Keys/i,
          {},
          { timeout: 5000 }
        )
      ).length
    ).toBeGreaterThan(0);

    cleanup();
    renderSpendwise(['/disclaimer']);
    expect(
      (
        await screen.findAllByText(
          /Educational & Informational Purpose Only/i,
          {},
          { timeout: 5000 }
        )
      ).length
    ).toBeGreaterThan(0);
  }, 15000);

  it('persists Cookie & Storage consent preferences in first-party cookie and localStorage', async () => {
    const user = userEvent.setup();
    renderSpendwise(['/dashboard']);
    const region = await screen.findByRole(
      'region',
      { name: /cookie and storage consent/i },
      {},
      { timeout: 10000 }
    );
    expect(region).toBeInTheDocument();

    await user.click(within(region).getByRole('button', { name: /accept all/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole('region', { name: /cookie and storage consent/i })
      ).not.toBeInTheDocument();
    });
    expect(document.cookie).toContain('spendwise_consent=all');
    const savedConsent = JSON.parse(
      window.localStorage.getItem('spendwise_consent_prefs_v1')
    );
    expect(savedConsent.analytics).toBe(true);
    expect(savedConsent.preferences).toBe(true);
  }, 15000);

  it('requires first-time user to create a local ID and starts with zero balances in LocalStorage', async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    renderSpendwise(['/dashboard']);

    expect(
      await screen.findByRole(
        'heading',
        { name: /Create Your Local SpendWise ID/i },
        {},
        { timeout: 10000 }
      )
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), 'Manthan Makwana');
    await user.type(screen.getByLabelText(/Email or Local User ID/i), 'manthan@spendwise.in');
    await user.click(screen.getByRole('button', { name: /Create Local ID & Start/i }));

    expect(
      await screen.findByText(/No transactions in this range/i, {}, { timeout: 10000 })
    ).toBeInTheDocument();
    expect(screen.queryByText('₹1,90,634')).not.toBeInTheDocument();
    expect(screen.getAllByText('₹0').length).toBeGreaterThanOrEqual(4);

    const savedDb = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    expect(savedDb.profile.fullName).toBe('Manthan Makwana');
    expect(savedDb.profile.email).toBe('manthan@spendwise.in');
    expect(savedDb.profile.id).toMatch(/^sw-/);
  }, 15000);
});
