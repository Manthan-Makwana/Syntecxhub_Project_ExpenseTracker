import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Calculator,
  CalendarClock,
  CalendarDays,
  CreditCard,
  Database,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Lightbulb,
  Lock,
  PiggyBank,
  Repeat,
  Scale,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Target,
  TrendingUp,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { getCalculatorByPath } from './calculatorRegistry';

export const SIDEBAR_SECTIONS = [
  {
    id: 'workspace',
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Transactions', to: '/transactions', icon: ArrowLeftRight },
      { label: 'Expense Calendar', to: '/calendar', icon: CalendarDays },
      { label: 'Accounts & Wallets', to: '/accounts', icon: Wallet },
    ],
  },
  {
    id: 'planning',
    title: 'Financial Planning',
    items: [
      { label: 'Budgets', to: '/budgets', icon: PiggyBank },
      { label: 'Savings Goals', to: '/goals', icon: Target },
      { label: 'Recurring Payments', to: '/recurring', icon: Repeat },
      { label: 'Debt Manager', to: '/debts', icon: CreditCard },
      { label: 'Future Expenses', to: '/planning/future-expenses', icon: CalendarClock },
      { label: 'Purchase Simulator', to: '/planning/purchase-simulator', icon: ShoppingBag },
    ],
  },
  {
    id: 'tools',
    title: 'Financial Tools',
    items: [
      { label: 'Calculator Hub', to: '/calculators', icon: Calculator },
      { label: 'Basic Calculators', to: '/calculators/basic', icon: Scale },
      { label: 'Personal Finance Calculators', to: '/calculators/budget', icon: Wallet },
      { label: 'Loan Calculators', to: '/calculators/emi', icon: CreditCard },
      { label: 'Investment Calculators', to: '/calculators/sip', icon: TrendingUp },
      { label: 'Advanced Calculators', to: '/calculators/net-worth', icon: Activity },
      { label: 'Split Expenses', to: '/split-expenses', icon: Users },
    ],
  },
  {
    id: 'analytics',
    title: 'Analytics',
    items: [
      { label: 'Smart Insights', to: '/insights', icon: Lightbulb },
      { label: 'Financial Health', to: '/analytics/health', icon: Activity },
      { label: 'Cash Flow Forecast', to: '/analytics/cash-flow', icon: TrendingUp },
      { label: 'Reports', to: '/reports', icon: BarChart3 },
    ],
  },
  {
    id: 'preferences',
    title: 'Preferences',
    items: [
      { label: 'Categories', to: '/categories', icon: FolderKanban },
      { label: 'Settings', to: '/settings', icon: Settings },
      { label: 'Profile', to: '/profile', icon: User },
      { label: 'Help & Support', to: '/help', icon: HelpCircle },
      { label: 'Privacy Policy', to: '/privacy-policy', icon: ShieldCheck },
      { label: 'Terms & Conditions', to: '/terms', icon: FileText },
      { label: 'Security & Architecture', to: '/security', icon: Lock },
      { label: 'Cookie & Storage Policy', to: '/cookies', icon: Database },
      { label: 'Financial Disclaimer', to: '/disclaimer', icon: AlertTriangle },
    ],
  },
];

export const MOBILE_PRIMARY_NAV = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Ledger', to: '/transactions', icon: ArrowLeftRight },
  { label: 'Accounts', to: '/accounts', icon: Wallet },
  { label: 'Tools', to: '/calculators', icon: Calculator },
];

export function resolveRouteMeta(pathname) {
  if (pathname === '/' || pathname === '/dashboard') {
    return {
      title: 'Financial Overview',
      sectionId: 'workspace',
      breadcrumbs: [{ label: 'Workspace', to: '/dashboard' }, { label: 'Overview' }],
    };
  }
  if (pathname === '/transactions/new') {
    return {
      title: 'Add Transaction',
      sectionId: 'workspace',
      breadcrumbs: [
        { label: 'Overview', to: '/dashboard' },
        { label: 'Transactions', to: '/transactions' },
        { label: 'New Transaction' },
      ],
    };
  }
  if (/^\/transactions\/[^/]+\/edit$/.test(pathname)) {
    const id = pathname.split('/')[2];
    return {
      title: 'Edit Transaction',
      sectionId: 'workspace',
      breadcrumbs: [
        { label: 'Overview', to: '/dashboard' },
        { label: 'Transactions', to: '/transactions' },
        { label: 'Details', to: `/transactions/${id}` },
        { label: 'Edit' },
      ],
    };
  }
  if (/^\/transactions\/[^/]+$/.test(pathname)) {
    return {
      title: 'Transaction Details',
      sectionId: 'workspace',
      breadcrumbs: [
        { label: 'Overview', to: '/dashboard' },
        { label: 'Transactions', to: '/transactions' },
        { label: 'Details' },
      ],
    };
  }
  if (pathname === '/accounts/new') {
    return {
      title: 'Add Account',
      sectionId: 'workspace',
      breadcrumbs: [
        { label: 'Workspace', to: '/dashboard' },
        { label: 'Accounts', to: '/accounts' },
        { label: 'New Account' },
      ],
    };
  }
  if (/^\/accounts\/[^/]+$/.test(pathname)) {
    return {
      title: 'Account Ledger',
      sectionId: 'workspace',
      breadcrumbs: [
        { label: 'Workspace', to: '/dashboard' },
        { label: 'Accounts', to: '/accounts' },
        { label: 'Account Details' },
      ],
    };
  }
  if (/^\/debts\/[^/]+$/.test(pathname)) {
    return {
      title: 'Debt Details',
      sectionId: 'planning',
      breadcrumbs: [
        { label: 'Financial Planning', to: '/budgets' },
        { label: 'Debt Manager', to: '/debts' },
        { label: 'Loan Breakdown' },
      ],
    };
  }
  if (/^\/split-expenses\/[^/]+$/.test(pathname)) {
    return {
      title: 'Split Group Ledger',
      sectionId: 'tools',
      breadcrumbs: [
        { label: 'Financial Tools', to: '/calculators' },
        { label: 'Split Expenses', to: '/split-expenses' },
        { label: 'Group' },
      ],
    };
  }
  if (pathname === '/calculators/history') {
    return {
      title: 'Calculation History',
      sectionId: 'tools',
      breadcrumbs: [
        { label: 'Financial Tools', to: '/calculators' },
        { label: 'Calculator Hub', to: '/calculators' },
        { label: 'History' },
      ],
    };
  }
  if (pathname === '/calculators/favorites') {
    return {
      title: 'Favorite Calculators',
      sectionId: 'tools',
      breadcrumbs: [
        { label: 'Financial Tools', to: '/calculators' },
        { label: 'Calculator Hub', to: '/calculators' },
        { label: 'Favorites' },
      ],
    };
  }

  const calc = getCalculatorByPath(pathname);
  if (calc) {
    return {
      title: calc.name,
      sectionId: 'tools',
      breadcrumbs: [
        { label: 'Financial Tools', to: '/calculators' },
        { label: 'Calculators', to: '/calculators' },
        { label: calc.name },
      ],
    };
  }

  const flat = SIDEBAR_SECTIONS.flatMap((s) =>
    s.items.map((i) => ({ ...i, section: s.title, sectionId: s.id }))
  );
  const match = flat.find((item) => item.to === pathname);
  if (match) {
    return {
      title: match.label,
      sectionId: match.sectionId,
      breadcrumbs: [{ label: match.section, to: '/dashboard' }, { label: match.label }],
    };
  }

  return {
    title: 'Page Not Found',
    sectionId: 'workspace',
    breadcrumbs: [{ label: 'Overview', to: '/dashboard' }, { label: '404' }],
  };
}
