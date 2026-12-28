import { useCallback, useEffect, useMemo, useState } from 'react';
import { createMockData } from '../data/mockData';
import type {
  BudgetGoal,
  ExpenseCategory,
  Subscription,
  Transaction,
} from '../types/finance';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../types/finance';
import {
  createId,
  getCurrentMonthKey,
  getDaysUntilBillingDay,
  getLastNMonths,
  getMonthKey,
  getMonthlyEquivalent,
} from '../utils/formatters';
import {
  clearStorage,
  loadPersistedData,
  STORAGE_KEYS,
  writeStorage,
} from '../utils/storage';

export interface MonthlyChartPoint {
  key: string;
  month: string;
  fullLabel: string;
  gelir: number;
  gider: number;
  net: number;
}

export interface CategoryBreakdownPoint {
  name: ExpenseCategory;
  value: number;
  percentage: number;
  color: string;
}

export interface BudgetStatusItem {
  category: ExpenseCategory;
  limit: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'safe' | 'warning' | 'exceeded';
  color: string;
}

function getInitialData() {
  const persisted = loadPersistedData();
  if (persisted) return persisted;
  const mock = createMockData();
  writeStorage(STORAGE_KEYS.transactions, mock.transactions);
  writeStorage(STORAGE_KEYS.subscriptions, mock.subscriptions);
  writeStorage(STORAGE_KEYS.budgets, mock.budgets);
  return mock;
}

export function useFinanceStore() {
  const [initial] = useState(getInitialData);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(initial.subscriptions);
  const [budgets, setBudgets] = useState<BudgetGoal[]>(initial.budgets);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.transactions, transactions);
  }, [transactions]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.subscriptions, subscriptions);
  }, [subscriptions]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.budgets, budgets);
  }, [budgets]);

  // Transaction CRUD
  const addTransaction = useCallback((input: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...input, id: createId('tx') };
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  }, []);

  const updateTransaction = useCallback((id: string, input: Omit<Transaction, 'id'>) => {
    setTransactions((prev) => prev.map((tx) => (tx.id === id ? { ...input, id } : tx)));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  // Subscription CRUD
  const addSubscription = useCallback((input: Omit<Subscription, 'id'>) => {
    const newSub: Subscription = { ...input, id: createId('sub') };
    setSubscriptions((prev) => [newSub, ...prev]);
    return newSub;
  }, []);

  const updateSubscription = useCallback((id: string, input: Omit<Subscription, 'id'>) => {
    setSubscriptions((prev) => prev.map((sub) => (sub.id === id ? { ...input, id } : sub)));
  }, []);

  const toggleSubscriptionActive = useCallback((id: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, active: !sub.active } : sub))
    );
  }, []);

  const deleteSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
  }, []);

  // Budget updates
  const updateBudgetLimit = useCallback((category: ExpenseCategory, limit: number) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.category === category);
      if (exists) {
        return prev.map((b) => (b.category === category ? { ...b, limit } : b));
      }
      return [...prev, { category, limit }];
    });
  }, []);

  // Reset to mock data
  const resetToMockData = useCallback(() => {
    clearStorage();
    const mock = createMockData();
    setTransactions(mock.transactions);
    setSubscriptions(mock.subscriptions);
    setBudgets(mock.budgets);
  }, []);

  // Derived analytics
  const analytics = useMemo(() => {
    const currentMonthKey = getCurrentMonthKey();
    const last6Months = getLastNMonths(6);
    const prevMonthKey = last6Months.length >= 2 ? last6Months[last6Months.length - 2].key : '';

    let totalIncomeAllTime = 0;
    let totalExpenseAllTime = 0;
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    let prevMonthIncome = 0;
    let prevMonthExpense = 0;

    const categoryTotals: Record<string, number> = {};
    const monthlyMap = new Map<string, { gelir: number; gider: number }>();

    for (const m of last6Months) {
      monthlyMap.set(m.key, { gelir: 0, gider: 0 });
    }

    for (const tx of transactions) {
      const key = getMonthKey(tx.date);
      const bucket = monthlyMap.get(key);

      if (tx.type === 'income') {
        totalIncomeAllTime += tx.amount;
        if (key === currentMonthKey) monthlyIncome += tx.amount;
        if (key === prevMonthKey) prevMonthIncome += tx.amount;
        if (bucket) bucket.gelir += tx.amount;
      } else {
        totalExpenseAllTime += tx.amount;
        if (key === currentMonthKey) {
          monthlyExpense += tx.amount;
          categoryTotals[tx.category] = (categoryTotals[tx.category] ?? 0) + tx.amount;
        }
        if (key === prevMonthKey) prevMonthExpense += tx.amount;
        if (bucket) bucket.gider += tx.amount;
      }
    }

    const totalBalance = totalIncomeAllTime - totalExpenseAllTime;
    const monthlyNet = monthlyIncome - monthlyExpense;

    const incomeChangePct =
      prevMonthIncome > 0 ? ((monthlyIncome - prevMonthIncome) / prevMonthIncome) * 100 : null;
    const expenseChangePct =
      prevMonthExpense > 0 ? ((monthlyExpense - prevMonthExpense) / prevMonthExpense) * 100 : null;

    const monthlySeries: MonthlyChartPoint[] = last6Months.map((m) => {
      const vals = monthlyMap.get(m.key) ?? { gelir: 0, gider: 0 };
      const gelir = Number(vals.gelir.toFixed(2));
      const gider = Number(vals.gider.toFixed(2));
      return {
        key: m.key,
        month: m.shortLabel,
        fullLabel: m.label,
        gelir,
        gider,
        net: Number((gelir - gider).toFixed(2)),
      };
    });

    const categoryBreakdown: CategoryBreakdownPoint[] = EXPENSE_CATEGORIES.map((cat) => {
      const value = Number((categoryTotals[cat] ?? 0).toFixed(2));
      return {
        name: cat,
        value,
        percentage: monthlyExpense > 0 ? (value / monthlyExpense) * 100 : 0,
        color: CATEGORY_COLORS[cat] ?? '#94a3b8',
      };
    })
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    const activeSubscriptions = subscriptions.filter((s) => s.active);
    const monthlySubscriptionCost = activeSubscriptions.reduce(
      (sum, sub) => sum + getMonthlyEquivalent(sub.amount, sub.cycle),
      0
    );
    const yearlySubscriptionCost = monthlySubscriptionCost * 12;

    const upcomingSubscriptions = [...activeSubscriptions]
      .map((sub) => ({
        ...sub,
        ...getDaysUntilBillingDay(sub.billingDay),
      }))
      .sort((a, b) => a.daysRemaining - b.daysRemaining);

    const nextSubscription = upcomingSubscriptions[0] ?? null;

    const budgetStatuses: BudgetStatusItem[] = EXPENSE_CATEGORIES.map((category) => {
      const found = budgets.find((b) => b.category === category);
      const limit = found?.limit ?? 1500;
      const spent = Number((categoryTotals[category] ?? 0).toFixed(2));
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;
      const status: BudgetStatusItem['status'] =
        percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'safe';

      return {
        category,
        limit,
        spent,
        remaining: limit - spent,
        percentage,
        status,
        color: CATEGORY_COLORS[category] ?? '#94a3b8',
      };
    });

    const exceededBudgetCount = budgetStatuses.filter((b) => b.status === 'exceeded').length;
    const warningBudgetCount = budgetStatuses.filter((b) => b.status === 'warning').length;
    const totalBudgetLimit = budgetStatuses.reduce((sum, b) => sum + b.limit, 0);
    const totalBudgetSpent = budgetStatuses.reduce((sum, b) => sum + b.spent, 0);

    const recentTransactions = [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
      .slice(0, 5);

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      monthlyNet,
      incomeChangePct,
      expenseChangePct,
      monthlySeries,
      categoryBreakdown,
      activeSubscriptionsCount: activeSubscriptions.length,
      monthlySubscriptionCost,
      yearlySubscriptionCost,
      nextSubscription,
      upcomingSubscriptions,
      budgetStatuses,
      exceededBudgetCount,
      warningBudgetCount,
      totalBudgetLimit,
      totalBudgetSpent,
      recentTransactions,
    };
  }, [transactions, subscriptions, budgets]);

  return {
    transactions,
    subscriptions,
    budgets,
    analytics,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addSubscription,
    updateSubscription,
    toggleSubscriptionActive,
    deleteSubscription,
    updateBudgetLimit,
    resetToMockData,
  };
}
