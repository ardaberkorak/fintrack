export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Yemek'
  | 'Ulaşım'
  | 'Abonelik'
  | 'Eğitim'
  | 'Eğlence'
  | 'Diğer';

export type IncomeCategory =
  | 'Burs / KYK'
  | 'Harçlık / Aile'
  | 'Freelance'
  | 'Diğer';

export type Category = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
  note?: string;
}

export type SubscriptionCycle = 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  cycle: SubscriptionCycle;
  billingDay: number; // 1 - 31
  category: string;
  color: string;
  active: boolean;
}

export interface BudgetGoal {
  category: ExpenseCategory;
  limit: number;
}

export type SavingsGoalIcon =
  | 'laptop'
  | 'shield'
  | 'plane'
  | 'graduation'
  | 'bike'
  | 'sparkles';

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string; // YYYY-MM-DD
  color: string;
  icon: SavingsGoalIcon;
}

export type DebtDirection = 'owed_to_me' | 'i_owe';

export interface DebtItem {
  id: string;
  personName: string;
  description: string;
  amount: number;
  direction: DebtDirection;
  dueDate?: string; // YYYY-MM-DD
  settled: boolean;
}

export type NavTab =
  | 'overview'
  | 'transactions'
  | 'subscriptions'
  | 'budgets'
  | 'savings'
  | 'debts'
  | 'calendar'
  | 'simulator';

export type CurrencyCode = 'TRY' | 'USD' | 'EUR';

export type ThemeMode = 'dark' | 'light';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  severity: 'danger' | 'warning' | 'info';
  targetTab: NavTab;
}

export interface SmartInsight {
  id: string;
  title: string;
  description: string;
  tone: 'positive' | 'warning' | 'danger' | 'info';
}

export interface FinancialHealthScore {
  total: number;
  label: string;
  tone: 'emerald' | 'sky' | 'amber' | 'rose';
  savingsRatePct: number;
  savingsScore: number; // max 40
  budgetScore: number; // max 35
  subscriptionScore: number; // max 15
  goalsScore: number; // max 10
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Yemek',
  'Ulaşım',
  'Abonelik',
  'Eğitim',
  'Eğlence',
  'Diğer',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Burs / KYK',
  'Harçlık / Aile',
  'Freelance',
  'Diğer',
];

export const CATEGORY_COLORS: Record<string, string> = {
  Yemek: '#fb7185',
  Ulaşım: '#38bdf8',
  Abonelik: '#a78bfa',
  Eğitim: '#fbbf24',
  Eğlence: '#f472b6',
  Diğer: '#94a3b8',
  'Burs / KYK': '#10b981',
  'Harçlık / Aile': '#34d399',
  Freelance: '#2dd4bf',
};

export const CATEGORY_BG_CLASSES: Record<string, string> = {
  Yemek: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  Ulaşım: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
  Abonelik: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
  Eğitim: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  Eğlence: 'bg-pink-500/15 text-pink-300 border-pink-500/25',
  Diğer: 'bg-slate-500/15 text-slate-300 border-slate-500/25',
  'Burs / KYK': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  'Harçlık / Aile': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  Freelance: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
};

export const SUBSCRIPTION_COLOR_PRESETS = [
  { label: 'Zümrüt', value: '#10b981' },
  { label: 'Mercan', value: '#f43f5e' },
  { label: 'Gökyüzü', value: '#38bdf8' },
  { label: 'Menekşe', value: '#8b5cf6' },
  { label: 'Kehribar', value: '#f59e0b' },
  { label: 'Pembe', value: '#ec4899' },
  { label: 'Turkuaz', value: '#14b8a6' },
];
