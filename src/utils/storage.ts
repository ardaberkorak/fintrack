import type { BudgetGoal, Subscription, Transaction } from '../types/finance';

export const STORAGE_KEYS = {
  transactions: 'fintrack_v1_transactions',
  subscriptions: 'fintrack_v1_subscriptions',
  budgets: 'fintrack_v1_budgets',
} as const;

export function readStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function clearStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.transactions);
    window.localStorage.removeItem(STORAGE_KEYS.subscriptions);
    window.localStorage.removeItem(STORAGE_KEYS.budgets);
  } catch {
    // Ignore
  }
}

export interface PersistedFinanceData {
  transactions: Transaction[];
  subscriptions: Subscription[];
  budgets: BudgetGoal[];
}

export function loadPersistedData(): PersistedFinanceData | null {
  const transactions = readStorage<Transaction[]>(STORAGE_KEYS.transactions);
  const subscriptions = readStorage<Subscription[]>(STORAGE_KEYS.subscriptions);
  const budgets = readStorage<BudgetGoal[]>(STORAGE_KEYS.budgets);

  if (!Array.isArray(transactions) || !Array.isArray(subscriptions) || !Array.isArray(budgets)) {
    return null;
  }

  return { transactions, subscriptions, budgets };
}
