import { useCallback, useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { OverviewView } from './components/views/OverviewView';
import { TransactionsView } from './components/views/TransactionsView';
import { SubscriptionsView } from './components/views/SubscriptionsView';
import { BudgetsView } from './components/views/BudgetsView';
import { TransactionModal } from './components/modals/TransactionModal';
import { SubscriptionModal } from './components/modals/SubscriptionModal';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { useFinanceStore } from './hooks/useFinanceStore';
import type { ExpenseCategory, NavTab, Subscription, Transaction } from './types/finance';
import { exportTransactionsToCSV } from './utils/csvExport';

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'danger' | 'warning';
  onConfirm: () => void;
}

export function App() {
  const {
    transactions,
    subscriptions,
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
  } = useFinanceStore();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);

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

  const handleOpenNewTx = useCallback(() => {
    setEditingTx(null);
    setTxModalOpen(true);
  }, []);

  const handleEditTx = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  }, []);

  const handleSaveTx = useCallback(
    (data: Omit<Transaction, 'id'>, editingId?: string) => {
      if (editingId) {
        updateTransaction(editingId, data);
        showToast('İşlem başarıyla güncellendi.', 'success');
      } else {
        addTransaction(data);
        showToast(
          data.type === 'income' ? 'Yeni gelir eklendi.' : 'Yeni gider eklendi.',
          'success'
        );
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
        onConfirm: () => {
          deleteTransaction(tx.id);
          showToast('İşlem silindi.', 'info');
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
    (data: Omit<Subscription, 'id'>, editingId?: string) => {
      if (editingId) {
        updateSubscription(editingId, data);
        showToast('Abonelik güncellendi.', 'success');
      } else {
        addSubscription(data);
        showToast('Yeni abonelik eklendi.', 'success');
      }
    },
    [addSubscription, updateSubscription, showToast]
  );

  const handleToggleSub = useCallback(
    (sub: Subscription) => {
      toggleSubscriptionActive(sub.id);
      showToast(
        sub.active
          ? `"${sub.name}" aboneliği iptal edildi.`
          : `"${sub.name}" aboneliği yeniden aktif edildi.`,
        sub.active ? 'info' : 'success'
      );
    },
    [toggleSubscriptionActive, showToast]
  );

  const handleRequestDeleteSub = useCallback(
    (sub: Subscription) => {
      setConfirmState({
        title: 'Aboneliği sil?',
        description: `"${sub.name}" aboneliği listeden tamamen kaldırılacak.`,
        confirmLabel: 'Sil',
        tone: 'danger',
        onConfirm: () => {
          deleteSubscription(sub.id);
          showToast('Abonelik silindi.', 'info');
        },
      });
    },
    [deleteSubscription, showToast]
  );

  const handleUpdateBudget = useCallback(
    (category: ExpenseCategory, limit: number) => {
      updateBudgetLimit(category, limit);
      showToast(`${category} bütçe limiti güncellendi.`, 'success');
    },
    [updateBudgetLimit, showToast]
  );

  const handleExportCSV = useCallback(() => {
    if (transactions.length === 0) {
      showToast('Dışa aktarılacak işlem bulunamadı.', 'danger');
      return;
    }
    exportTransactionsToCSV(transactions);
    showToast(`${transactions.length} işlem CSV olarak indirildi.`, 'info');
  }, [transactions, showToast]);

  const handleRequestReset = useCallback(() => {
    setConfirmState({
      title: 'Örnek verileri yükle?',
      description:
        'Mevcut tüm gelir, gider, abonelik ve bütçe kayıtlarınız sıfırlanacak ve başlangıçtaki Türkçe örnek veriler geri yüklenecek.',
      confirmLabel: 'Örnek Verileri Yükle',
      tone: 'warning',
      onConfirm: () => {
        resetToMockData();
        showToast('Örnek veriler başarıyla geri yüklendi.', 'success');
      },
    });
  }, [resetToMockData, showToast]);

  const budgetAlertCount = analytics.exceededBudgetCount + analytics.warningBudgetCount;

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        transactionCount={transactions.length}
        activeSubCount={analytics.activeSubscriptionsCount}
        budgetAlertCount={budgetAlertCount}
        hasExceededBudget={analytics.exceededBudgetCount > 0}
        onNewTransaction={handleOpenNewTx}
        onExportCSV={handleExportCSV}
        onRequestReset={handleRequestReset}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          mobileMenuOpen={mobileMenuOpen}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewTransaction={handleOpenNewTx}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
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
              nextSubscription={analytics.nextSubscription}
              onAdd={handleOpenNewSub}
              onEdit={handleEditSub}
              onToggleActive={handleToggleSub}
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
        </main>
      </div>

      {/* Modals */}
      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        onSave={handleSaveTx}
        onClose={() => setTxModalOpen(false)}
      />

      <SubscriptionModal
        open={subModalOpen}
        editingSubscription={editingSub}
        onSave={handleSaveSub}
        onClose={() => setSubModalOpen(false)}
      />

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Onayla'}
        tone={confirmState?.tone ?? 'danger'}
        onConfirm={() => confirmState?.onConfirm()}
        onClose={() => setConfirmState(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
