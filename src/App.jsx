import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FinanceProvider } from './context/FinanceContext';
import { AppLayout } from './layouts/AppLayout';

// Lazy-loaded page components for route-level code splitting
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const TransactionsPage = lazy(() =>
  import('./pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage }))
);
const AddTransactionPage = lazy(() =>
  import('./pages/AddTransactionPage').then((m) => ({ default: m.AddTransactionPage }))
);
const TransactionDetailsPage = lazy(() =>
  import('./pages/TransactionDetailsPage').then((m) => ({
    default: m.TransactionDetailsPage,
  }))
);
const EditTransactionPage = lazy(() =>
  import('./pages/EditTransactionPage').then((m) => ({ default: m.EditTransactionPage }))
);
const BudgetsPage = lazy(() =>
  import('./pages/BudgetsPage').then((m) => ({ default: m.BudgetsPage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const GoalsPage = lazy(() =>
  import('./pages/GoalsPage').then((m) => ({ default: m.GoalsPage }))
);
const RecurringPage = lazy(() =>
  import('./pages/RecurringPage').then((m) => ({ default: m.RecurringPage }))
);
const InsightsPage = lazy(() =>
  import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage }))
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Spendwise 2.0 Pages
const AccountsPage = lazy(() =>
  import('./pages/AccountsPage').then((m) => ({ default: m.AccountsPage }))
);
const AddAccountPage = lazy(() =>
  import('./pages/AddAccountPage').then((m) => ({ default: m.AddAccountPage }))
);
const AccountDetailsPage = lazy(() =>
  import('./pages/AccountDetailsPage').then((m) => ({ default: m.AccountDetailsPage }))
);
const DebtsPage = lazy(() =>
  import('./pages/DebtsPage').then((m) => ({ default: m.DebtsPage }))
);
const DebtDetailsPage = lazy(() =>
  import('./pages/DebtDetailsPage').then((m) => ({ default: m.DebtDetailsPage }))
);
const SplitExpensesPage = lazy(() =>
  import('./pages/SplitExpensesPage').then((m) => ({ default: m.SplitExpensesPage }))
);
const SplitGroupDetailsPage = lazy(() =>
  import('./pages/SplitGroupDetailsPage').then((m) => ({
    default: m.SplitGroupDetailsPage,
  }))
);
const CashFlowForecastPage = lazy(() =>
  import('./pages/CashFlowForecastPage').then((m) => ({
    default: m.CashFlowForecastPage,
  }))
);
const FutureExpensesPage = lazy(() =>
  import('./pages/FutureExpensesPage').then((m) => ({ default: m.FutureExpensesPage }))
);
const FinancialHealthPage = lazy(() =>
  import('./pages/FinancialHealthPage').then((m) => ({
    default: m.FinancialHealthPage,
  }))
);
const HelpPage = lazy(() =>
  import('./pages/HelpPage').then((m) => ({ default: m.HelpPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const SecurityPage = lazy(() =>
  import('./pages/SecurityPage').then((m) => ({ default: m.SecurityPage }))
);
const CookiePolicyPage = lazy(() =>
  import('./pages/CookiePolicyPage').then((m) => ({ default: m.CookiePolicyPage }))
);
const FinancialDisclaimerPage = lazy(() =>
  import('./pages/FinancialDisclaimerPage').then((m) => ({
    default: m.FinancialDisclaimerPage,
  }))
);

// Spendwise 2.0 Calculator Suite
const CalculatorHubPage = lazy(() =>
  import('./pages/calculators/CalculatorHubPage').then((m) => ({
    default: m.CalculatorHubPage,
  }))
);
const StandardScientificCalcPage = lazy(() =>
  import('./pages/calculators/StandardScientificCalcPage').then((m) => ({
    default: m.StandardScientificCalcPage,
  }))
);
const BasicFinancialCalculatorsPage = lazy(() =>
  import('./pages/calculators/BasicFinancialCalculatorsPage').then((m) => ({
    default: m.BasicFinancialCalculatorsPage,
  }))
);
const LoanCalculatorsPage = lazy(() =>
  import('./pages/calculators/LoanCalculatorsPage').then((m) => ({
    default: m.LoanCalculatorsPage,
  }))
);
const InvestmentCalculatorsPage = lazy(() =>
  import('./pages/calculators/InvestmentCalculatorsPage').then((m) => ({
    default: m.InvestmentCalculatorsPage,
  }))
);
const AdvancedPlanningCalculatorsPage = lazy(() =>
  import('./pages/calculators/AdvancedPlanningCalculatorsPage').then((m) => ({
    default: m.AdvancedPlanningCalculatorsPage,
  }))
);
const CalcHistoryFavoritesPage = lazy(() =>
  import('./pages/calculators/CalcHistoryFavoritesPage').then((m) => ({
    default: m.CalcHistoryFavoritesPage,
  }))
);

export function AppRoutes() {
  return (
    <ErrorBoundary>
      <Routes>
      <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Transactions */}
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/transactions/new" element={<AddTransactionPage />} />
          <Route path="/transactions/:id" element={<TransactionDetailsPage />} />
          <Route path="/transactions/:id/edit" element={<EditTransactionPage />} />

          {/* Accounts & Wallets */}
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/accounts/new" element={<AddAccountPage />} />
          <Route path="/accounts/:id" element={<AccountDetailsPage />} />

          {/* Planning & Debt */}
          <Route path="/budgets" element={<BudgetsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/recurring" element={<RecurringPage />} />
          <Route path="/debts" element={<DebtsPage />} />
          <Route path="/debts/:id" element={<DebtDetailsPage />} />
          <Route path="/planning/purchase-simulator" element={<InsightsPage />} />
          <Route path="/planning/future-expenses" element={<FutureExpensesPage />} />

          {/* Split Expenses */}
          <Route path="/split-expenses" element={<SplitExpensesPage />} />
          <Route path="/split-expenses/:id" element={<SplitGroupDetailsPage />} />

          {/* Analytics & Insights */}
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/analytics/health" element={<FinancialHealthPage />} />
          <Route path="/analytics/cash-flow" element={<CashFlowForecastPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/reports" element={<ReportsPage />} />

          {/* Calculators */}
          <Route path="/calculators" element={<CalculatorHubPage />} />
          <Route
            path="/calculators/basic"
            element={<StandardScientificCalcPage initialMode="standard" />}
          />
          <Route
            path="/calculators/scientific"
            element={<StandardScientificCalcPage initialMode="scientific" />}
          />
          <Route
            path="/calculators/percentage"
            element={<BasicFinancialCalculatorsPage tool="percentage" />}
          />
          <Route
            path="/calculators/discount"
            element={<BasicFinancialCalculatorsPage tool="discount" />}
          />
          <Route
            path="/calculators/gst"
            element={<BasicFinancialCalculatorsPage tool="gst" />}
          />
          <Route
            path="/calculators/profit-loss"
            element={<BasicFinancialCalculatorsPage tool="profit-loss" />}
          />
          <Route
            path="/calculators/split"
            element={<BasicFinancialCalculatorsPage tool="split" />}
          />

          <Route
            path="/calculators/budget"
            element={<AdvancedPlanningCalculatorsPage tool="budget" />}
          />
          <Route
            path="/calculators/emergency-fund"
            element={<AdvancedPlanningCalculatorsPage tool="emergency-fund" />}
          />
          <Route
            path="/calculators/savings"
            element={<AdvancedPlanningCalculatorsPage tool="savings" />}
          />
          <Route
            path="/calculators/debt-payoff"
            element={<AdvancedPlanningCalculatorsPage tool="debt-payoff" />}
          />
          <Route
            path="/calculators/net-worth"
            element={<AdvancedPlanningCalculatorsPage tool="net-worth" />}
          />
          <Route
            path="/calculators/financial-freedom"
            element={<AdvancedPlanningCalculatorsPage tool="financial-freedom" />}
          />
          <Route
            path="/calculators/opportunity-cost"
            element={<AdvancedPlanningCalculatorsPage tool="opportunity-cost" />}
          />

          <Route
            path="/calculators/emi"
            element={<LoanCalculatorsPage presetKey="emi" />}
          />
          <Route
            path="/calculators/home-loan"
            element={<LoanCalculatorsPage presetKey="home-loan" />}
          />
          <Route
            path="/calculators/personal-loan"
            element={<LoanCalculatorsPage presetKey="personal-loan" />}
          />
          <Route
            path="/calculators/car-loan"
            element={<LoanCalculatorsPage presetKey="car-loan" />}
          />
          <Route
            path="/calculators/education-loan"
            element={<LoanCalculatorsPage presetKey="education-loan" />}
          />
          <Route
            path="/calculators/loan-comparison"
            element={<LoanCalculatorsPage presetKey="loan-comparison" />}
          />
          <Route
            path="/calculators/loan-affordability"
            element={<LoanCalculatorsPage presetKey="loan-affordability" />}
          />
          <Route
            path="/calculators/loan-prepayment"
            element={<LoanCalculatorsPage presetKey="loan-prepayment" />}
          />

          <Route
            path="/calculators/sip"
            element={<InvestmentCalculatorsPage tool="sip" />}
          />
          <Route
            path="/calculators/lumpsum"
            element={<InvestmentCalculatorsPage tool="lumpsum" />}
          />
          <Route
            path="/calculators/compound-interest"
            element={<InvestmentCalculatorsPage tool="compound-interest" />}
          />
          <Route
            path="/calculators/simple-interest"
            element={<InvestmentCalculatorsPage tool="simple-interest" />}
          />
          <Route
            path="/calculators/fd"
            element={<InvestmentCalculatorsPage tool="fd" />}
          />
          <Route
            path="/calculators/rd"
            element={<InvestmentCalculatorsPage tool="rd" />}
          />
          <Route
            path="/calculators/inflation"
            element={<InvestmentCalculatorsPage tool="inflation" />}
          />
          <Route
            path="/calculators/cagr"
            element={<InvestmentCalculatorsPage tool="cagr" />}
          />
          <Route
            path="/calculators/investment-return"
            element={<InvestmentCalculatorsPage tool="investment-return" />}
          />
          <Route
            path="/calculators/retirement"
            element={<InvestmentCalculatorsPage tool="retirement" />}
          />

          <Route
            path="/calculators/history"
            element={<CalcHistoryFavoritesPage mode="history" />}
          />
          <Route
            path="/calculators/favorites"
            element={<CalcHistoryFavoritesPage mode="favorites" />}
          />

          {/* Preferences & Legal */}
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/cookies" element={<CookiePolicyPage />} />
          <Route path="/disclaimer" element={<FinancialDisclaimerPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </FinanceProvider>
  );
}
