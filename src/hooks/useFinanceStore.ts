import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { createMockData } from '../data/mockData';
import { supabase } from '../lib/supabase';
import type {
  BudgetGoal,
  Category,
  DebtDirection,
  DebtItem,
  ExpenseCategory,
  FinancialHealthScore,
  NotificationItem,
  SavingsGoal,
  SavingsGoalIcon,
  SmartInsight,
  Subscription,
  SubscriptionCycle,
  Transaction,
  TransactionType,
} from '../types/finance';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../types/finance';
import {
  formatCountdownLabel,
  formatTRY,
  getCurrentMonthKey,
  getDaysUntilBillingDay,
  getLastNMonths,
  getMonthKey,
  getMonthlyEquivalent,
  toISODate,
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

interface DbSavingsGoalRow {
  id: string;
  title: string;
  target_amount: number | string;
  current_amount: number | string;
  deadline: string | null;
  color: string;
  icon: string;
}

interface DbDebtRow {
  id: string;
  person_name: string;
  description: string;
  amount: number | string;
  direction: string;
  due_date: string | null;
  settled: boolean;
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

function mapSavingsGoalRow(row: DbSavingsGoalRow): SavingsGoal {
  return {
    id: row.id,
    title: row.title,
    targetAmount: Number(row.target_amount),
    currentAmount: Number(row.current_amount),
    deadline: row.deadline ?? undefined,
    color: row.color,
    icon: (row.icon as SavingsGoalIcon) || 'sparkles',
  };
}

function mapDebtRow(row: DbDebtRow): DebtItem {
  return {
    id: row.id,
    personName: row.person_name,
    description: row.description,
    amount: Number(row.amount),
    direction: row.direction as DebtDirection,
    dueDate: row.due_date ?? undefined,
    settled: Boolean(row.settled),
  };
}

function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return '';
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function useFinanceStore(user: User | null, selectedMonthKey: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [budgets, setBudgets] = useState<BudgetGoal[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id ?? null;

  const fetchAll = useCallback(async (uid: string) => {
    setLoading(true);
    setError(null);

    const [txRes, subRes, budRes, goalRes, debtRes] = await Promise.all([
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
      supabase
        .from('savings_goals')
        .select('id, title, target_amount, current_amount, deadline, color, icon')
        .eq('user_id', uid)
        .order('created_at', { ascending: true }),
      supabase
        .from('debts')
        .select('id, person_name, description, amount, direction, due_date, settled')
        .eq('user_id', uid)
        .order('settled', { ascending: true })
        .order('created_at', { ascending: false }),
    ]);

    if (txRes.error || subRes.error || budRes.error || goalRes.error || debtRes.error) {
      setError(
        txRes.error?.message ||
          subRes.error?.message ||
          budRes.error?.message ||
          goalRes.error?.message ||
          debtRes.error?.message ||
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
      setSavingsGoals((goalRes.data as DbSavingsGoalRow[]).map(mapSavingsGoalRow));
      setDebts((debtRes.data as DbDebtRow[]).map(mapDebtRow));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (!userId) {
      setTransactions([]);
      setSubscriptions([]);
      setBudgets([]);
      setSavingsGoals([]);
      setDebts([]);
      setLoading(false);
      return;
    }
    void fetchAll(userId);
  }, [userId, fetchAll]);

  const refreshData = useCallback(async () => {
    if (!userId) return;
    await fetchAll(userId);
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

  const logSubscriptionPayment = useCallback(
    async (sub: Subscription) => {
      await addTransaction({
        title: `${sub.name} Abonelik Ödemesi`,
        amount: Number(getMonthlyEquivalent(sub.amount, sub.cycle).toFixed(2)),
        type: 'expense',
        category: 'Abonelik',
        date: toISODate(new Date()),
        note:
          sub.cycle === 'yearly'
            ? `Yıllık plan aylık payı (${formatTRY(sub.amount)}/yıl)`
            : 'Abonelik sekmesinden kaydedildi',
      });
    },
    [addTransaction]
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

  // Savings Goals CRUD
  const addSavingsGoal = useCallback(
    async (input: Omit<SavingsGoal, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('savings_goals')
        .insert({
          user_id: userId,
          title: input.title,
          target_amount: input.targetAmount,
          current_amount: input.currentAmount,
          deadline: input.deadline || null,
          color: input.color,
          icon: input.icon,
        })
        .select('id, title, target_amount, current_amount, deadline, color, icon')
        .single();

      if (err) throw err;
      setSavingsGoals((prev) => [...prev, mapSavingsGoalRow(data as DbSavingsGoalRow)]);
    },
    [userId]
  );

  const updateSavingsGoal = useCallback(
    async (id: string, input: Omit<SavingsGoal, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('savings_goals')
        .update({
          title: input.title,
          target_amount: input.targetAmount,
          current_amount: input.currentAmount,
          deadline: input.deadline || null,
          color: input.color,
          icon: input.icon,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('id, title, target_amount, current_amount, deadline, color, icon')
        .single();

      if (err) throw err;
      const updated = mapSavingsGoalRow(data as DbSavingsGoalRow);
      setSavingsGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
    },
    [userId]
  );

  const contributeToSavingsGoal = useCallback(
    async (id: string, deltaAmount: number) => {
      if (!userId) return;
      const target = savingsGoals.find((g) => g.id === id);
      if (!target) return;
      const nextCurrent = Number(Math.max(0, target.currentAmount + deltaAmount).toFixed(2));

      const { data, error: err } = await supabase
        .from('savings_goals')
        .update({ current_amount: nextCurrent })
        .eq('id', id)
        .eq('user_id', userId)
        .select('id, title, target_amount, current_amount, deadline, color, icon')
        .single();

      if (err) throw err;
      const updated = mapSavingsGoalRow(data as DbSavingsGoalRow);
      setSavingsGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
    },
    [userId, savingsGoals]
  );

  const deleteSavingsGoal = useCallback(
    async (id: string) => {
      if (!userId) return;
      const { error: err } = await supabase
        .from('savings_goals')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (err) throw err;
      setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
    },
    [userId]
  );

  // Debts CRUD
  const addDebt = useCallback(
    async (input: Omit<DebtItem, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('debts')
        .insert({
          user_id: userId,
          person_name: input.personName,
          description: input.description,
          amount: input.amount,
          direction: input.direction,
          due_date: input.dueDate || null,
          settled: input.settled,
        })
        .select('id, person_name, description, amount, direction, due_date, settled')
        .single();

      if (err) throw err;
      setDebts((prev) => [mapDebtRow(data as DbDebtRow), ...prev]);
    },
    [userId]
  );

  const updateDebt = useCallback(
    async (id: string, input: Omit<DebtItem, 'id'>) => {
      if (!userId) return;
      const { data, error: err } = await supabase
        .from('debts')
        .update({
          person_name: input.personName,
          description: input.description,
          amount: input.amount,
          direction: input.direction,
          due_date: input.dueDate || null,
          settled: input.settled,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('id, person_name, description, amount, direction, due_date, settled')
        .single();

      if (err) throw err;
      const updated = mapDebtRow(data as DbDebtRow);
      setDebts((prev) => prev.map((d) => (d.id === id ? updated : d)));
    },
    [userId]
  );

  const settleDebt = useCallback(
    async (debt: DebtItem, alsoLogTransaction: boolean) => {
      if (!userId) return;
      const { error: err } = await supabase
        .from('debts')
        .update({ settled: true })
        .eq('id', debt.id)
        .eq('user_id', userId);

      if (err) throw err;
      setDebts((prev) =>
        prev.map((d) => (d.id === debt.id ? { ...d, settled: true } : d))
      );

      if (alsoLogTransaction) {
        await addTransaction({
          title:
            debt.direction === 'owed_to_me'
              ? `${debt.personName} Tahsilatı (${debt.description})`
              : `${debt.personName} Borç Ödemesi (${debt.description})`,
          amount: debt.amount,
          type: debt.direction === 'owed_to_me' ? 'income' : 'expense',
          category: 'Diğer',
          date: toISODate(new Date()),
          note: 'Borç / Alacak sekmesinden kapatıldı',
        });
      }
    },
    [userId, addTransaction]
  );

  const reopenDebt = useCallback(
    async (id: string) => {
      if (!userId) return;
      const { error: err } = await supabase
        .from('debts')
        .update({ settled: false })
        .eq('id', id)
        .eq('user_id', userId);

      if (err) throw err;
      setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, settled: false } : d)));
    },
    [userId]
  );

  const deleteDebt = useCallback(
    async (id: string) => {
      if (!userId) return;
      const { error: err } = await supabase
        .from('debts')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (err) throw err;
      setDebts((prev) => prev.filter((d) => d.id !== id));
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
      supabase.from('savings_goals').delete().eq('user_id', userId),
      supabase.from('debts').delete().eq('user_id', userId),
    ]);

    const [txIns, subIns, budIns, goalIns, debtIns] = await Promise.all([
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
      supabase
        .from('savings_goals')
        .insert(
          mock.savingsGoals.map((g) => ({
            user_id: userId,
            title: g.title,
            target_amount: g.targetAmount,
            current_amount: g.currentAmount,
            deadline: g.deadline ?? null,
            color: g.color,
            icon: g.icon,
          }))
        )
        .select('id, title, target_amount, current_amount, deadline, color, icon'),
      supabase
        .from('debts')
        .insert(
          mock.debts.map((d) => ({
            user_id: userId,
            person_name: d.personName,
            description: d.description,
            amount: d.amount,
            direction: d.direction,
            due_date: d.dueDate ?? null,
            settled: d.settled,
          }))
        )
        .select('id, person_name, description, amount, direction, due_date, settled'),
    ]);

    if (txIns.error || subIns.error || budIns.error || goalIns.error || debtIns.error) {
      throw txIns.error || subIns.error || budIns.error || goalIns.error || debtIns.error;
    }

    setTransactions((txIns.data as DbTransactionRow[]).map(mapTransactionRow));
    setSubscriptions((subIns.data as DbSubscriptionRow[]).map(mapSubscriptionRow));
    setBudgets(
      (budIns.data as DbBudgetRow[]).map((b) => ({
        category: b.category as ExpenseCategory,
        limit: Number(b.monthly_limit),
      }))
    );
    setSavingsGoals((goalIns.data as DbSavingsGoalRow[]).map(mapSavingsGoalRow));
    setDebts((debtIns.data as DbDebtRow[]).map(mapDebtRow));
  }, [userId]);

  // Derived analytics (reacting to selectedMonthKey)
  const analytics = useMemo(() => {
    const activeMonthKey = selectedMonthKey || getCurrentMonthKey();
    const prevMonthKey = getPreviousMonthKey(activeMonthKey);
    const last6Months = getLastNMonths(6);
    const currentMonthKey = getCurrentMonthKey();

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

    const selectedMonthTransactions: Transaction[] = [];

    for (const tx of transactions) {
      const key = getMonthKey(tx.date);
      const bucket = monthlyMap.get(key);

      if (key === activeMonthKey) {
        selectedMonthTransactions.push(tx);
      }

      if (tx.type === 'income') {
        totalIncomeAllTime += tx.amount;
        if (key === activeMonthKey) monthlyIncome += tx.amount;
        if (key === prevMonthKey) prevMonthIncome += tx.amount;
        if (bucket) bucket.gelir += tx.amount;
      } else {
        totalExpenseAllTime += tx.amount;
        if (key === activeMonthKey) {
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

    const paidSubscriptionIdsThisMonth = new Set<string>();
    const currentMonthTxTitles = transactions
      .filter((t) => t.type === 'expense' && getMonthKey(t.date) === currentMonthKey)
      .map((t) => t.title.toLocaleLowerCase('tr-TR'));

    for (const sub of subscriptions) {
      const subName = sub.name.toLocaleLowerCase('tr-TR');
      if (currentMonthTxTitles.some((title) => title.includes(subName))) {
        paidSubscriptionIdsThisMonth.add(sub.id);
      }
    }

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

    const totalSaved = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);
    const totalSavingsTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0);
    const completedGoalsCount = savingsGoals.filter(
      (g) => g.currentAmount >= g.targetAmount
    ).length;

    const openDebts = debts.filter((d) => !d.settled);
    const totalOwedToMe = openDebts
      .filter((d) => d.direction === 'owed_to_me')
      .reduce((sum, d) => sum + d.amount, 0);
    const totalIOwe = openDebts
      .filter((d) => d.direction === 'i_owe')
      .reduce((sum, d) => sum + d.amount, 0);
    const openDebtsCount = openDebts.length;

    // Financial Health Score (0 - 100)
    const savingsRatePct =
      monthlyIncome > 0
        ? Math.max(-100, ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
        : 0;
    const savingsScore =
      monthlyIncome > 0
        ? Math.round(Math.max(0, Math.min(40, (savingsRatePct / 30) * 40)))
        : 0;

    const healthyBudgets = budgetStatuses.filter((b) => b.status === 'safe').length;
    const warningBudgets = budgetStatuses.filter((b) => b.status === 'warning').length;
    const budgetScore = Math.round(
      ((healthyBudgets * 1 + warningBudgets * 0.55) / Math.max(1, budgetStatuses.length)) * 35
    );

    const subRatio = monthlyIncome > 0 ? monthlySubscriptionCost / monthlyIncome : 0;
    const subscriptionScore =
      monthlyIncome > 0
        ? Math.round(Math.max(0, Math.min(15, (1 - Math.max(0, subRatio - 0.05) / 0.2) * 15)))
        : activeSubscriptions.length === 0
          ? 15
          : 8;

    const goalsProgress =
      totalSavingsTarget > 0 ? Math.min(1, totalSaved / totalSavingsTarget) : 0.5;
    const goalsScore = Math.round(goalsProgress * 10);

    const hasAnyActivity = monthlyIncome > 0 || monthlyExpense > 0 || savingsGoals.length > 0;
    const totalScore = hasAnyActivity
      ? Math.max(0, Math.min(100, savingsScore + budgetScore + subscriptionScore + goalsScore))
      : 0;

    const healthScore: FinancialHealthScore = {
      total: totalScore,
      label: !hasAnyActivity
        ? 'Veri Bekleniyor'
        : totalScore >= 80
          ? 'Mükemmel'
          : totalScore >= 65
            ? 'Dengeli'
            : totalScore >= 45
              ? 'Dikkat Gerekli'
              : 'Riskli',
      tone: !hasAnyActivity
        ? 'sky'
        : totalScore >= 80
          ? 'emerald'
          : totalScore >= 65
            ? 'sky'
            : totalScore >= 45
              ? 'amber'
              : 'rose',
      savingsRatePct,
      savingsScore,
      budgetScore,
      subscriptionScore,
      goalsScore,
    };

    // Smart Insights
    const smartInsights: SmartInsight[] = [];

    if (monthlyIncome > 0) {
      if (savingsRatePct >= 20) {
        smartInsights.push({
          id: 'ins-savings-good',
          title: `Gelirinin %${Math.round(savingsRatePct)}'ini tasarruf ettin`,
          description: `Bu dönemde ${formatTRY(monthlyNet)} net artı bakiye oluşturdun. Hedef kumbarana aktarabilirsin.`,
          tone: 'positive',
        });
      } else if (savingsRatePct >= 0) {
        smartInsights.push({
          id: 'ins-savings-mid',
          title: `Tasarruf oranın %${Math.round(savingsRatePct)} seviyesinde`,
          description: `İdeal %20 hedefine ulaşmak için giderlerini ${formatTRY(
            Math.max(0, monthlyIncome * 0.2 - monthlyNet)
          )} azaltabilirsin.`,
          tone: 'warning',
        });
      } else {
        smartInsights.push({
          id: 'ins-savings-neg',
          title: 'Giderlerin gelirini aştı',
          description: `Bu dönemde ${formatTRY(
            Math.abs(monthlyNet)
          )} açık oluştu. En yüksek harcama kategorini gözden geçir.`,
          tone: 'danger',
        });
      }
    }

    const worstBudget = [...budgetStatuses].sort((a, b) => b.percentage - a.percentage)[0];
    if (worstBudget && worstBudget.status === 'exceeded') {
      smartInsights.push({
        id: 'ins-budget-exceeded',
        title: `${worstBudget.category} bütçesi %${Math.round(worstBudget.percentage)} doldu`,
        description: `Belirlediğin limiti ${formatTRY(
          Math.abs(worstBudget.remaining)
        )} aştın. Kalan günlerde kontrollü harcama önerilir.`,
        tone: 'danger',
      });
    } else if (worstBudget && worstBudget.status === 'warning') {
      smartInsights.push({
        id: 'ins-budget-warn',
        title: `${worstBudget.category} limiti %${Math.round(worstBudget.percentage)} seviyesinde`,
        description: `Bu kategoride sadece ${formatTRY(worstBudget.remaining)} bütçe payın kaldı.`,
        tone: 'warning',
      });
    }

    const next7DaysSubs = upcomingSubscriptions.filter((s) => s.daysRemaining <= 7);
    if (next7DaysSubs.length > 0) {
      const next7Total = next7DaysSubs.reduce((sum, s) => sum + s.amount, 0);
      smartInsights.push({
        id: 'ins-subs-upcoming',
        title: `Önümüzdeki 7 günde ${next7DaysSubs.length} abonelik yenilenecek`,
        description: `${next7DaysSubs.map((s) => s.name).join(', ')} için toplam ${formatTRY(
          next7Total
        )} ödeme bekleniyor.`,
        tone: 'info',
      });
    }

    if (categoryBreakdown[0] && smartInsights.length < 4) {
      smartInsights.push({
        id: 'ins-top-cat',
        title: `En büyük harcama kalemin: ${categoryBreakdown[0].name}`,
        description: `Toplam harcamanın %${categoryBreakdown[0].percentage.toFixed(1)}'ini (${formatTRY(
          categoryBreakdown[0].value
        )}) oluşturuyor.`,
        tone: 'info',
      });
    }

    // Notifications Center
    const notifications: NotificationItem[] = [];
    for (const b of budgetStatuses) {
      if (b.status === 'exceeded') {
        notifications.push({
          id: `notif-bud-${b.category}`,
          title: `${b.category} bütçe limiti aşıldı (%${Math.round(b.percentage)})`,
          description: `${formatTRY(Math.abs(b.remaining))} limit fazlası oluştu.`,
          severity: 'danger',
          targetTab: 'budgets',
        });
      } else if (b.status === 'warning') {
        notifications.push({
          id: `notif-bud-${b.category}`,
          title: `${b.category} bütçesi %80 sınırını geçti`,
          description: `Kalan limit: ${formatTRY(b.remaining)} (%${Math.round(b.percentage)}).`,
          severity: 'warning',
          targetTab: 'budgets',
        });
      }
    }

    for (const sub of next7DaysSubs) {
      notifications.push({
        id: `notif-sub-${sub.id}`,
        title: `${sub.name} yaklaşıyor (${formatCountdownLabel(sub.daysRemaining)})`,
        description: `${sub.nextDateLabel} tarihinde ${formatTRY(sub.amount)} yenileme ödemesi.`,
        severity: 'info',
        targetTab: 'subscriptions',
      });
    }

    const recentTransactions = [...selectedMonthTransactions]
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
      paidSubscriptionIdsThisMonth,
      budgetStatuses,
      exceededBudgetCount,
      warningBudgetCount,
      totalBudgetLimit,
      totalBudgetSpent,
      totalSaved,
      totalSavingsTarget,
      completedGoalsCount,
      totalOwedToMe,
      totalIOwe,
      openDebtsCount,
      healthScore,
      smartInsights,
      notifications,
      recentTransactions,
      selectedMonthTransactions,
    };
  }, [transactions, subscriptions, budgets, savingsGoals, debts, selectedMonthKey]);

  return {
    transactions,
    subscriptions,
    budgets,
    savingsGoals,
    debts,
    loading,
    error,
    analytics,
    refreshData,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addSubscription,
    updateSubscription,
    toggleSubscriptionActive,
    deleteSubscription,
    logSubscriptionPayment,
    updateBudgetLimit,
    addSavingsGoal,
    updateSavingsGoal,
    contributeToSavingsGoal,
    deleteSavingsGoal,
    addDebt,
    updateDebt,
    settleDebt,
    reopenDebt,
    deleteDebt,
    resetToMockData,
  };
}
