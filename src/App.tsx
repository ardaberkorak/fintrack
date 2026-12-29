import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { AuthPage } from './components/auth/AuthPage';
import { LandingPage } from './components/landing/LandingPage';
import { OverviewView } from './components/views/OverviewView';
import { TransactionsView } from './components/views/TransactionsView';
import { SubscriptionsView } from './components/views/SubscriptionsView';
import { BudgetsView } from './components/views/BudgetsView';
import { SavingsView } from './components/views/SavingsView';
import { DebtsView } from './components/views/DebtsView';
import { CalendarView } from './components/views/CalendarView';
import { SimulatorView } from './components/views/SimulatorView';
import { TransactionModal } from './components/modals/TransactionModal';
import { SubscriptionModal } from './components/modals/SubscriptionModal';
import { SavingsModal } from './components/modals/SavingsModal';
import { DebtModal } from './components/modals/DebtModal';
import { PrintReport } from './components/report/PrintReport';
import { FinAIAssistant } from './components/ai/FinAIAssistant';
import { CommandPalette } from './components/ui/CommandPalette';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { useFinanceStore } from './hooks/useFinanceStore';
import { supabase } from './lib/supabase';
import type {
  DebtItem,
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
  const [unauthView, setUnauthView] = useState<'landing' | 'login' | 'register'>('landing');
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
    debts,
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
    addDebt,
    updateDebt,
    settleDebt,
    reopenDebt,
    deleteDebt,
    resetToMockData,
  } = useFinanceStore(user, selectedMonthKey);

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txDefaultDate, setTxDefaultDate] = useState<string | undefined>(undefined);
  const [txAutoScan, setTxAutoScan] = useState(false);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);

  const [savingsModalOpen, setSavingsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<DebtItem | null>(null);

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

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user]);

  useEffect(() => {
    if (dataError) {
      showToast(dataError, 'danger');
    }
  }, [dataError, showToast]);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    setActiveTab('overview');
    setUnauthView('landing');
  }, []);

  const handleOpenNewTx = useCallback(() => {
    setEditingTx(null);
    setTxDefaultDate(undefined);
    setTxAutoScan(false);
    setTxModalOpen(true);
  }, []);

  const handleOpenScanReceipt = useCallback(() => {
    setEditingTx(null);
    setTxDefaultDate(undefined);
    setTxAutoScan(true);
    setTxModalOpen(true);
  }, []);

  const handleAddTxOnDate = useCallback((isoDate: string) => {
    setEditingTx(null);
    setTxDefaultDate(isoDate);
    setTxAutoScan(false);
    setTxModalOpen(true);
  }, []);

  const handleEditTx = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setTxDefaultDate(undefined);
    setTxAutoScan(false);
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

  // Debts handlers
  const handleOpenNewDebt = useCallback(() => {
    setEditingDebt(null);
    setDebtModalOpen(true);
  }, []);

  const handleEditDebt = useCallback((debt: DebtItem) => {
    setEditingDebt(debt);
    setDebtModalOpen(true);
  }, []);

  const handleSaveDebt = useCallback(
    async (data: Omit<DebtItem, 'id'>, editingId?: string) => {
      try {
        if (editingId) {
          await updateDebt(editingId, data);
          showToast('Kayıt güncellendi.', 'success');
        } else {
          await addDebt(data);
          showToast('Borç / alacak kaydı eklendi.', 'success');
        }
      } catch {
        showToast('Kayıt kaydedilemedi.', 'danger');
      }
    },
    [addDebt, updateDebt, showToast]
  );

  const handleSettleDebt = useCallback(
    async (debt: DebtItem, alsoLogTransaction: boolean) => {
      try {
        await settleDebt(debt, alsoLogTransaction);
        showToast(
          alsoLogTransaction
            ? `${debt.personName} kaydı kapatıldı ve işlemlere eklendi.`
            : `${debt.personName} kaydı kapatıldı.`,
          'success'
        );
      } catch {
        showToast('Kayıt güncellenemedi.', 'danger');
      }
    },
    [settleDebt, showToast]
  );

  const handleReopenDebt = useCallback(
    async (debt: DebtItem) => {
      try {
        await reopenDebt(debt.id);
        showToast(`${debt.personName} kaydı yeniden açıldı.`, 'info');
      } catch {
        showToast('Kayıt açılamadı.', 'danger');
      }
    },
    [reopenDebt, showToast]
  );

  const handleRequestDeleteDebt = useCallback(
    (debt: DebtItem) => {
      setConfirmState({
        title: 'Kaydı sil?',
        description: `"${debt.personName} — ${debt.description}" kaydı kalıcı olarak silinecek.`,
        confirmLabel: 'Sil',
        tone: 'danger',
        onConfirm: async () => {
          try {
            await deleteDebt(debt.id);
            showToast('Kayıt silindi.', 'info');
          } catch {
            showToast('Kayıt silinirken hata oluştu.', 'danger');
          }
        },
      });
    },
    [deleteDebt, showToast]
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
        'Bu hesabınızdaki mevcut tüm gelir, gider, abonelik, bütçe, tasarruf ve borç/alacak kayıtları sıfırlanacak ve Türkçe örnek veriler yüklenecektir.',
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
        <img
          src="./icon-192.png"
          alt="FinTrack logosu"
          className="h-14 w-14 rounded-2xl border border-emerald-500/25 object-cover shadow-lg"
        />
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-400" aria-hidden="true" />
          Oturum kontrol ediliyor...
        </div>
      </div>
    );
  }

  if (!user) {
    if (unauthView === 'landing') {
      return (
        <LandingPage
          onOpenLogin={() => setUnauthView('login')}
          onOpenRegister={() => setUnauthView('register')}
        />
      );
    }
    return (
      <AuthPage
        initialMode={unauthView}
        onBackToLanding={() => setUnauthView('landing')}
      />
    );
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
          selectedMonthKey={selectedMonthKey}
          onSelectMonthKey={setSelectedMonthKey}
          transactionCount={transactions.length}
          activeSubCount={analytics.activeSubscriptionsCount}
          savingsGoalCount={savingsGoals.length}
          openDebtsCount={analytics.openDebtsCount}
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
            onOpenCommandPalette={() => setCommandOpen(true)}
            mobileMenuOpen={mobileMenuOpen}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-6">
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

                {activeTab === 'debts' && (
                  <DebtsView
                    debts={debts}
                    totalOwedToMe={analytics.totalOwedToMe}
                    totalIOwe={analytics.totalIOwe}
                    onAdd={handleOpenNewDebt}
                    onEdit={handleEditDebt}
                    onSettle={handleSettleDebt}
                    onReopen={handleReopenDebt}
                    onDelete={handleRequestDeleteDebt}
                  />
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    transactions={transactions}
                    subscriptions={subscriptions}
                    onAddTransactionOnDate={handleAddTxOnDate}
                  />
                )}

                {activeTab === 'simulator' && (
                  <SimulatorView
                    initialSavingsHint={analytics.totalSaved}
                    savingsGoals={savingsGoals}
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
          autoTriggerScan={txAutoScan}
          onSave={handleSaveTx}
          onClose={() => {
            setTxModalOpen(false);
            setTxAutoScan(false);
          }}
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

        <DebtModal
          open={debtModalOpen}
          editingDebt={editingDebt}
          onSave={handleSaveDebt}
          onClose={() => setDebtModalOpen(false)}
        />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          transactions={transactions}
          onNavigate={setActiveTab}
          onNewTransaction={handleOpenNewTx}
          onScanReceipt={handleOpenScanReceipt}
          onNewSubscription={handleOpenNewSub}
          onNewGoal={handleOpenNewGoal}
          onNewDebt={handleOpenNewDebt}
          onOpenAI={() => setAiOpen(true)}
          onExportCSV={handleExportCSV}
          onPrintReport={handlePrintReport}
          onEditTransaction={handleEditTx}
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

        <MobileBottomNav
          activeTab={activeTab}
          budgetAlertCount={budgetAlertCount}
          hasExceededBudget={analytics.exceededBudgetCount > 0}
          onSelectTab={setActiveTab}
          onNewTransaction={handleOpenNewTx}
          onOpenMore={() => setMobileMenuOpen(true)}
        />

        <FinAIAssistant
          userName={userName}
          open={aiOpen}
          onOpenChange={setAiOpen}
          onDataMutated={(summary) => {
            void refreshData();
            showToast(
              summary ? `FinAI güncelledi: ${summary}` : 'FinAI işlemi tamamladı!',
              'success'
            );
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
