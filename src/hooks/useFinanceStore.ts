import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { createMockData } from '../data/mockData';
import { supabase } from '../lib/supabase';
import type {
  BudgetGoal,
  Category,
  ExpenseCategory,
  Subscription,
  SubscriptionCycle,
  Transaction,
  TransactionType,
} from '../types/finance';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../types/finance';
import {
  getCurrentMonthKey,
  getDaysUntilBillingDay,
  getLastNMonths,
  getMonthKey,
  getMonthlyEquivalent,
} from '../utils/formatters';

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

const DEFAULT_BUDGET_LIMITS: Record<ExpenseCategory, number> = {
  Yemek: 4500,
  Ulaşım: 1750,
  Abonelik: 1000,
  Eğitim: 1500,
  Eğlence: 1600,
  Diğer: 2000,
};

interface DbTransactionRow {
  id: string;
  title: string;
  amount: number | string;
  type: string;
  category: string;
  date: string;
  note: string | null;
}

interface DbSubscriptionRow {
  id: string;
  name: string;
  amount: number | string;
  cycle: string;
  billing_day: number;
  category: string;
  color: string;
  active: boolean;
}

interface DbBudgetRow {
  category: string;
  monthly_limit: number | string;
}

function mapTransactionRow(row: DbTransactionRow): Transaction {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    type: row.type as TransactionType,
    category: row.category as Category,
    date: row.date,
    note: row.note ?? undefined,
  };
}

function mapSubscriptionRow(row: DbSubscriptionRow): Subscription {
  return {
    id: row.id,
    name: row.name,
    amount: Number(row.amount),
    cycle: row.cycle as SubscriptionCycle,
    billingDay: Number(row.billing_day),
    category: row.category,
    color: row.color,
    active: Boolean(row.active),
  };
}

export function useFinanceStore(user: User | null) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [budgets, setBudgets] = useState<BudgetGoal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id ?? null;

  const fetchAll = useCallback(async (uid: string) => {
    setLoading(true);
    setError(null);

    const [txRes, subRes, budRes] = await Promise.all([
      supabase
        .from('transactions')
        .select('id, title, amount, type, category, date, note')
        .eq('user_id', uid)
        .order('date', { ascending: false }),
      supabase
        .from('subscriptions')
        .select('id, name, amount, cycle, billing_day, category, color, active')
        .eq('user_id', uid)
        .order('billing_day', { ascending: true }),
      supabase
        .from('budgets')
        .select('category, monthly_limit')
        .eq('user_id', uid),
    ]);

    if (txRes.error || subRes.error || budRes.error) {
      setError(
        txRes.error?.message ||
          subRes.error?.message ||
          budRes.error?.message ||
          'Veriler yüklenirken bir hata oluştu.'
      );
    } else {
      setTransactions((txRes.data as DbTransactionRow[]).map(mapTransactionRow));
      setSubscriptions((subRes.data as DbSubscriptionRow[]).map(mapSubscriptionRow));
      setBudgets(
        (budRes.data as DbBudgetRow[]).map((b) => ({
          category: b.category as ExpenseCategory,
          limit: Number(b.monthly_limit),
        }))
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (!userId) {
      setTransactions([]);
      setSubscriptions([]);
      setBudgets([]);
      setLoading(false);
      return;
    }
    void fetchAll(userId);
  }, [userId, fetchAll]);

  // Transaction CRUD
  const addTransaction = useCallback(
    async (input: Omit<Transaction, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          title: input.title,
          amount: input.amount,
          type: input.type,
          category: input.category,
          date: input.date,
          note: input.note ?? null,
        })
        .select('id, title, amount, type, category, date, note')
        .single();

      if (err) throw err;
      setTransactions((prev) => [mapTransactionRow(data as DbTransactionRow), ...prev]);
    },
    [userId]
  );

  const updateTransaction = useCallback(
    async (id: string, input: Omit<Transaction, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('transactions')
        .update({
          title: input.title,
          amount: input.amount,
          type: input.type,
          category: input.category,
          date: input.date,
          note: input.note ?? null,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('id, title, amount, type, category, date, note')
        .single();

      if (err) throw err;
      const updated = mapTransactionRow(data as DbTransactionRow);
      setTransactions((prev) => prev.map((tx) => (tx.id === id ? updated : tx)));
    },
    [userId]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (!userId) return;
      const { error: err } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (err) throw err;
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    },
    [userId]
  );

  // Subscription CRUD
  const addSubscription = useCallback(
    async (input: Omit<Subscription, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('subscriptions')
        .insert({
          user_id: userId,
          name: input.name,
          amount: input.amount,
          cycle: input.cycle,
          billing_day: input.billingDay,
          category: input.category,
          color: input.color,
          active: input.active,
        })
        .select('id, name, amount, cycle, billing_day, category, color, active')
        .single();

      if (err) throw err;
      setSubscriptions((prev) => [mapSubscriptionRow(data as DbSubscriptionRow), ...prev]);
    },
    [userId]
  );

  const updateSubscription = useCallback(
    async (id: string, input: Omit<Subscription, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('subscriptions')
        .update({
          name: input.name,
          amount: input.amount,
          cycle: input.cycle,
          billing_day: input.billingDay,
          category: input.category,
          color: input.color,
          active: input.active,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('id, name, amount, cycle, billing_day, category, color, active')
        .single();

      if (err) throw err;
      const updated = mapSubscriptionRow(data as DbSubscriptionRow);
      setSubscriptions((prev) => prev.map((sub) => (sub.id === id ? updated : sub)));
    },
    [userId]
  );

  const toggleSubscriptionActive = useCallback(
    async (id: string) => {
      if (!userId) return;
      const target = subscriptions.find((s) => s.id === id);
      if (!target) return;
      const nextActive = !target.active;

      const { error: err } = await supabase
        .from('subscriptions')
        .update({ active: nextActive })
        .eq('id', id)
        .eq('user_id', userId);

      if (err) throw err;
      setSubscriptions((prev) =>
        prev.map((sub) => (sub.id === id ? { ...sub, active: nextActive } : sub))
      );
    },
    [userId, subscriptions]
  );

  const deleteSubscription = useCallback(
    async (id: string) => {
      if (!userId) return;
      const { error: err } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (err) throw err;
      setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
    },
    [userId]
  );

  // Budget updates
  const updateBudgetLimit = useCallback(
    async (category: ExpenseCategory, limit: number) => {
      if (!userId) return;
      const { error: err } = await supabase.from('budgets').upsert(
        {
          user_id: userId,
          category,
          monthly_limit: limit,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,category' }
      );

      if (err) throw err;
      setBudgets((prev) => {
        const exists = prev.some((b) => b.category === category);
        if (exists) {
          return prev.map((b) => (b.category === category ? { ...b, limit } : b));
        }
        return [...prev, { category, limit }];
      });
    },
    [userId]
  );

  // Reset current user's database records to fresh Turkish mock data
  const resetToMockData = useCallback(async () => {
    if (!userId) return;
    const mock = createMockData();

    await Promise.all([
      supabase.from('transactions').delete().eq('user_id', userId),
      supabase.from('subscriptions').delete().eq('user_id', userId),
      supabase.from('budgets').delete().eq('user_id', userId),
    ]);

    const [txIns, subIns, budIns] = await Promise.all([
      supabase
        .from('transactions')
        .insert(
          mock.transactions.map((t) => ({
            user_id: userId,
            title: t.title,
            amount: t.amount,
            type: t.type,
            category: t.category,
            date: t.date,
            note: t.note ?? null,
          }))
        )
        .select('id, title, amount, type, category, date, note'),
      supabase
        .from('subscriptions')
        .insert(
          mock.subscriptions.map((s) => ({
            user_id: userId,
            name: s.name,
            amount: s.amount,
            cycle: s.cycle,
            billing_day: s.billingDay,
            category: s.category,
            color: s.color,
            active: s.active,
          }))
        )
        .select('id, name, amount, cycle, billing_day, category, color, active'),
      supabase
        .from('budgets')
        .insert(
          mock.budgets.map((b) => ({
            user_id: userId,
            category: b.category,
            monthly_limit: b.limit,
          }))
        )
        .select('category, monthly_limit'),
    ]);

    if (txIns.error || subIns.error || budIns.error) {
      throw txIns.error || subIns.error || budIns.error;
    }

    setTransactions((txIns.data as DbTransactionRow[]).map(mapTransactionRow));
    setSubscriptions((subIns.data as DbSubscriptionRow[]).map(mapSubscriptionRow));
    setBudgets(
      (budIns.data as DbBudgetRow[]).map((b) => ({
        category: b.category as ExpenseCategory,
        limit: Number(b.monthly_limit),
      }))
    );
  }, [userId]);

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
      const limit = found?.limit ?? DEFAULT_BUDGET_LIMITS[category];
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
    loading,
    error,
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
