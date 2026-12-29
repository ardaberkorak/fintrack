import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Loader2, Wallet } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { AuthPage } from './components/auth/AuthPage';
import { OverviewView } from './components/views/OverviewView';
import { TransactionsView } from './components/views/TransactionsView';
import { SubscriptionsView } from './components/views/SubscriptionsView';
import { BudgetsView } from './components/views/BudgetsView';
import { SavingsView } from './components/views/SavingsView';
import { CalendarView } from './components/views/CalendarView';
import { TransactionModal } from './components/modals/TransactionModal';
import { SubscriptionModal } from './components/modals/SubscriptionModal';
import { SavingsModal } from './components/modals/SavingsModal';
import { PrintReport } from './components/report/PrintReport';
import { FinAIAssistant } from './components/ai/FinAIAssistant';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { useFinanceStore } from './hooks/useFinanceStore';
import { supabase } from './lib/supabase';
import type {
  ExpenseCategory,
  NavTab,
  SavingsGoal,
  Subscription,
  Transaction,
} from './types/finance';
import { exportTransactionsToCSV } from './utils/csvExport';
import { getCurrentMonthKey, getLastNMonths } from './utils/formatters';

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'danger' | 'warning';
  onConfirm: () => void | Promise<void>;
}

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedMonthKey, setSelectedMonthKey] = useState(() => getCurrentMonthKey());

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;

  const {
    transactions,
    subscriptions,
    savingsGoals,
    loading: dataLoading,
    error: dataError,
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
    resetToMockData,
  } = useFinanceStore(user, selectedMonthKey);

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txDefaultDate, setTxDefaultDate] = useState<string | undefined>(undefined);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);

  const [savingsModalOpen, setSavingsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (dataError) {
      showToast(dataError, 'danger');
    }
  }, [dataError, showToast]);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    setActiveTab('overview');
  }, []);

  const handleOpenNewTx = useCallback(() => {
    setEditingTx(null);
    setTxDefaultDate(undefined);
    setTxModalOpen(true);
  }, []);

  const handleAddTxOnDate = useCallback((isoDate: string) => {
    setEditingTx(null);
    setTxDefaultDate(isoDate);
    setTxModalOpen(true);
  }, []);

  const handleEditTx = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setTxDefaultDate(undefined);
    setTxModalOpen(true);
  }, []);

  const handleSaveTx = useCallback(
    async (data: Omit<Transaction, 'id'>, editingId?: string) => {
      try {
        if (editingId) {
          await updateTransaction(editingId, data);
          showToast('İşlem başarıyla güncellendi.', 'success');
        } else {
          await addTransaction(data);
          showToast(
            data.type === 'income' ? 'Yeni gelir eklendi.' : 'Yeni gider eklendi.',
            'success'
          );
        }
      } catch {
        showToast('İşlem kaydedilemedi. Lütfen tekrar deneyin.', 'danger');
      }
    },
    [addTransaction, updateTransaction, showToast]
  );

  const handleRequestDeleteTx = useCallback(
    (tx: Transaction) => {
      setConfirmState({
        title: 'İşlemi sil?',
        description: `"${tx.title}" kaydı kalıcı olarak silinecek. Bu işlem geri alınamaz.`,
        confirmLabel: 'Sil',
        tone: 'danger',
        onConfirm: async () => {
          try {
            await deleteTransaction(tx.id);
            showToast('İşlem silindi.', 'info');
          } catch {
            showToast('İşlem silinirken hata oluştu.', 'danger');
          }
        },
      });
    },
    [deleteTransaction, showToast]
  );

  const handleOpenNewSub = useCallback(() => {
    setEditingSub(null);
    setSubModalOpen(true);
  }, []);

  const handleEditSub = useCallback((sub: Subscription) => {
    setEditingSub(sub);
    setSubModalOpen(true);
  }, []);

  const handleSaveSub = useCallback(
    async (data: Omit<Subscription, 'id'>, editingId?: string) => {
      try {
        if (editingId) {
          await updateSubscription(editingId, data);
          showToast('Abonelik güncellendi.', 'success');
        } else {
          await addSubscription(data);
          showToast('Yeni abonelik eklendi.', 'success');
        }
      } catch {
        showToast('Abonelik kaydedilemedi.', 'danger');
      }
    },
    [addSubscription, updateSubscription, showToast]
  );

  const handleToggleSub = useCallback(
    async (sub: Subscription) => {
      try {
        await toggleSubscriptionActive(sub.id);
        showToast(
          sub.active
            ? `"${sub.name}" aboneliği iptal edildi.`
            : `"${sub.name}" aboneliği yeniden aktif edildi.`,
          sub.active ? 'info' : 'success'
        );
      } catch {
        showToast('Abonelik durumu güncellenemedi.', 'danger');
      }
    },
    [toggleSubscriptionActive, showToast]
  );

  const handleLogSubPayment = useCallback(
    async (sub: Subscription) => {
      try {
        await logSubscriptionPayment(sub);
        showToast(`"${sub.name}" ödemesi gider olarak işlendi.`, 'success');
      } catch {
        showToast('Ödeme kaydedilirken hata oluştu.', 'danger');
      }
    },
    [logSubscriptionPayment, showToast]
  );

  const handleRequestDeleteSub = useCallback(
    (sub: Subscription) => {
      setConfirmState({
        title: 'Aboneliği sil?',
        description: `"${sub.name}" aboneliği listeden tamamen kaldırılacak.`,
        confirmLabel: 'Sil',
        tone: 'danger',
        onConfirm: async () => {
          try {
            await deleteSubscription(sub.id);
            showToast('Abonelik silindi.', 'info');
          } catch {
            showToast('Abonelik silinirken hata oluştu.', 'danger');
          }
        },
      });
    },
    [deleteSubscription, showToast]
  );

  const handleUpdateBudget = useCallback(
    async (category: ExpenseCategory, limit: number) => {
      try {
        await updateBudgetLimit(category, limit);
        showToast(`${category} bütçe limiti güncellendi.`, 'success');
      } catch {
        showToast('Bütçe limiti güncellenemedi.', 'danger');
      }
    },
    [updateBudgetLimit, showToast]
  );

  // Savings handlers
  const handleOpenNewGoal = useCallback(() => {
    setEditingGoal(null);
    setSavingsModalOpen(true);
  }, []);

  const handleEditGoal = useCallback((goal: SavingsGoal) => {
    setEditingGoal(goal);
    setSavingsModalOpen(true);
  }, []);

  const handleSaveGoal = useCallback(
    async (data: Omit<SavingsGoal, 'id'>, editingId?: string) => {
      try {
        if (editingId) {
          await updateSavingsGoal(editingId, data);
          showToast('Tasarruf hedefi güncellendi.', 'success');
        } else {
          await addSavingsGoal(data);
          showToast('Yeni tasarruf hedefi oluşturuldu.', 'success');
        }
      } catch {
        showToast('Hedef kaydedilemedi. Lütfen tekrar deneyin.', 'danger');
      }
    },
    [addSavingsGoal, updateSavingsGoal, showToast]
  );

  const handleContributeGoal = useCallback(
    async (goal: SavingsGoal, amount: number) => {
      try {
        await contributeToSavingsGoal(goal.id, amount);
        showToast(`"${goal.title}" kumbarasına +₺${amount.toLocaleString('tr-TR')} eklendi!`, 'success');
      } catch {
        showToast('Birikim eklenirken hata oluştu.', 'danger');
      }
    },
    [contributeToSavingsGoal, showToast]
  );

  const handleRequestDeleteGoal = useCallback(
    (goal: SavingsGoal) => {
      setConfirmState({
        title: 'Hedefi sil?',
        description: `"${goal.title}" tasarruf hedefi kalıcı olarak silinecek.`,
        confirmLabel: 'Sil',
        tone: 'danger',
        onConfirm: async () => {
          try {
            await deleteSavingsGoal(goal.id);
            showToast('Tasarruf hedefi silindi.', 'info');
          } catch {
            showToast('Hedef silinirken hata oluştu.', 'danger');
          }
        },
      });
    },
    [deleteSavingsGoal, showToast]
  );

  const handleExportCSV = useCallback(() => {
    if (transactions.length === 0) {
      showToast('Dışa aktarılacak işlem bulunamadı.', 'danger');
      return;
    }
    exportTransactionsToCSV(transactions);
    showToast(`${transactions.length} işlem CSV olarak indirildi.`, 'info');
  }, [transactions, showToast]);

  const handlePrintReport = useCallback(() => {
    window.print();
  }, []);

  const handleRequestReset = useCallback(() => {
    setConfirmState({
      title: 'Örnek verileri yükle?',
      description:
        'Bu hesabınızdaki mevcut tüm gelir, gider, abonelik, bütçe ve tasarruf kayıtları sıfırlanacak ve Türkçe örnek veriler yüklenecektir.',
      confirmLabel: 'Örnek Verileri Yükle',
      tone: 'warning',
      onConfirm: async () => {
        try {
          await resetToMockData();
          showToast('Örnek veriler veritabanına yüklendi.', 'success');
        } catch {
          showToast('Örnek veriler yüklenirken hata oluştu.', 'danger');
        }
      },
    });
  }, [resetToMockData, showToast]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
          <Wallet className="h-6 w-6 text-slate-950" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-400" aria-hidden="true" />
          Oturum kontrol ediliyor...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const budgetAlertCount = analytics.exceededBudgetCount + analytics.warningBudgetCount;
  const userEmail = user.email ?? '';
  const userName =
    (user.user_metadata?.full_name as string | undefined) ||
    userEmail.split('@')[0] ||
    'Kullanıcı';
  const isAdmin =
    user.app_metadata?.role === 'admin' || userEmail.toLowerCase() === 'admin@fintrack.app';

  const selectedMonthLabel =
    getLastNMonths(6).find((m) => m.key === selectedMonthKey)?.label ?? selectedMonthKey;

  return (
    <>
      <div className="no-print flex min-h-screen w-full">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          transactionCount={transactions.length}
          activeSubCount={analytics.activeSubscriptionsCount}
          savingsGoalCount={savingsGoals.length}
          budgetAlertCount={budgetAlertCount}
          hasExceededBudget={analytics.exceededBudgetCount > 0}
          userEmail={userEmail}
          userName={userName}
          isAdmin={isAdmin}
          onSignOut={handleSignOut}
          onNewTransaction={handleOpenNewTx}
          onExportCSV={handleExportCSV}
          onPrintReport={handlePrintReport}
          onRequestReset={handleRequestReset}
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            activeTab={activeTab}
            selectedMonthKey={selectedMonthKey}
            onSelectMonthKey={setSelectedMonthKey}
            notifications={analytics.notifications}
            onNavigate={setActiveTab}
            onPrintReport={handlePrintReport}
            mobileMenuOpen={mobileMenuOpen}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNewTransaction={handleOpenNewTx}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {dataLoading ? (
              <div className="flex flex-col items-center justify-center py-28 text-slate-400">
                <Loader2 className="mb-3 h-7 w-7 animate-spin text-emerald-400" aria-hidden="true" />
                <p className="text-sm font-medium">Finans verileriniz yükleniyor...</p>
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <OverviewView
                    totalBalance={analytics.totalBalance}
                    monthlyIncome={analytics.monthlyIncome}
                    monthlyExpense={analytics.monthlyExpense}
                    monthlyNet={analytics.monthlyNet}
                    incomeChangePct={analytics.incomeChangePct}
                    expenseChangePct={analytics.expenseChangePct}
                    monthlySeries={analytics.monthlySeries}
                    categoryBreakdown={analytics.categoryBreakdown}
                    monthlySubscriptionCost={analytics.monthlySubscriptionCost}
                    activeSubscriptionsCount={analytics.activeSubscriptionsCount}
                    nextSubscription={analytics.nextSubscription}
                    recentTransactions={analytics.recentTransactions}
                    budgetStatuses={analytics.budgetStatuses}
                    healthScore={analytics.healthScore}
                    smartInsights={analytics.smartInsights}
                    onNavigate={setActiveTab}
                  />
                )}

                {activeTab === 'transactions' && (
                  <TransactionsView
                    transactions={transactions}
                    onAdd={handleOpenNewTx}
                    onEdit={handleEditTx}
                    onDelete={handleRequestDeleteTx}
                    onExportCSV={handleExportCSV}
                  />
                )}

                {activeTab === 'subscriptions' && (
                  <SubscriptionsView
                    subscriptions={subscriptions}
                    monthlySubscriptionCost={analytics.monthlySubscriptionCost}
                    yearlySubscriptionCost={analytics.yearlySubscriptionCost}
                    activeSubscriptionsCount={analytics.activeSubscriptionsCount}
                    paidSubscriptionIdsThisMonth={analytics.paidSubscriptionIdsThisMonth}
                    nextSubscription={analytics.nextSubscription}
                    onAdd={handleOpenNewSub}
                    onEdit={handleEditSub}
                    onToggleActive={handleToggleSub}
                    onLogPayment={handleLogSubPayment}
                    onDelete={handleRequestDeleteSub}
                  />
                )}

                {activeTab === 'budgets' && (
                  <BudgetsView
                    budgetStatuses={analytics.budgetStatuses}
                    totalBudgetLimit={analytics.totalBudgetLimit}
                    totalBudgetSpent={analytics.totalBudgetSpent}
                    exceededBudgetCount={analytics.exceededBudgetCount}
                    warningBudgetCount={analytics.warningBudgetCount}
                    onUpdateLimit={handleUpdateBudget}
                  />
                )}

                {activeTab === 'savings' && (
                  <SavingsView
                    goals={savingsGoals}
                    totalSaved={analytics.totalSaved}
                    totalTarget={analytics.totalSavingsTarget}
                    completedCount={analytics.completedGoalsCount}
                    onAdd={handleOpenNewGoal}
                    onEdit={handleEditGoal}
                    onContribute={handleContributeGoal}
                    onDelete={handleRequestDeleteGoal}
                  />
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    transactions={transactions}
                    subscriptions={subscriptions}
                    onAddTransactionOnDate={handleAddTxOnDate}
                  />
                )}
              </>
            )}
          </main>
        </div>

        {/* Modals */}
        <TransactionModal
          open={txModalOpen}
          editingTransaction={editingTx}
          defaultDate={txDefaultDate}
          onSave={handleSaveTx}
          onClose={() => setTxModalOpen(false)}
        />

        <SubscriptionModal
          open={subModalOpen}
          editingSubscription={editingSub}
          onSave={handleSaveSub}
          onClose={() => setSubModalOpen(false)}
        />

        <SavingsModal
          open={savingsModalOpen}
          editingGoal={editingGoal}
          onSave={handleSaveGoal}
          onClose={() => setSavingsModalOpen(false)}
        />

        <ConfirmDialog
          open={confirmState !== null}
          title={confirmState?.title ?? ''}
          description={confirmState?.description ?? ''}
          confirmLabel={confirmState?.confirmLabel ?? 'Onayla'}
          tone={confirmState?.tone ?? 'danger'}
          onConfirm={() => {
            void confirmState?.onConfirm();
          }}
          onClose={() => setConfirmState(null)}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />

        <FinAIAssistant
          userName={userName}
          onDataMutated={() => {
            void refreshData();
            showToast('FinAI işlemi veritabanına ekledi!', 'success');
          }}
        />
      </div>

      {/* Printable A4 PDF Report */}
      <PrintReport
        userName={userName}
        userEmail={userEmail}
        monthLabel={selectedMonthLabel}
        totalBalance={analytics.totalBalance}
        monthlyIncome={analytics.monthlyIncome}
        monthlyExpense={analytics.monthlyExpense}
        monthlyNet={analytics.monthlyNet}
        healthScore={analytics.healthScore}
        categoryBreakdown={analytics.categoryBreakdown}
        budgetStatuses={analytics.budgetStatuses}
        subscriptions={subscriptions}
        savingsGoals={savingsGoals}
        transactions={analytics.selectedMonthTransactions}
      />
    </>
  );
}

export default App;
