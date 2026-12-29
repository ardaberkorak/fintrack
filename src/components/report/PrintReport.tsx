import type {
  BudgetStatusItem,
  CategoryBreakdownPoint,
} from '../../hooks/useFinanceStore';
import type { FinancialHealthScore, SavingsGoal, Subscription, Transaction } from '../../types/finance';
import { formatDateTR, formatTRY, getMonthlyEquivalent } from '../../utils/formatters';

interface PrintReportProps {
  userName: string;
  userEmail: string;
  monthLabel: string;
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
  healthScore: FinancialHealthScore;
  categoryBreakdown: CategoryBreakdownPoint[];
  budgetStatuses: BudgetStatusItem[];
  subscriptions: Subscription[];
  savingsGoals: SavingsGoal[];
  transactions: Transaction[];
}

export function PrintReport({
  userName,
  userEmail,
  monthLabel,
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  monthlyNet,
  healthScore,
  categoryBreakdown,
  budgetStatuses,
  subscriptions,
  savingsGoals,
  transactions,
}: PrintReportProps) {
  const activeSubs = subscriptions.filter((s) => s.active);
  const monthlySubTotal = activeSubs.reduce(
    (sum, s) => sum + getMonthlyEquivalent(s.amount, s.cycle),
    0
  );
  const sortedTx = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="print-only bg-white p-6 text-slate-900">
      {/* Header */}
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            FinTrack — Aylık Finans Raporu
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Dönem: <strong>{monthLabel}</strong> · Oluşturulma:{' '}
            {new Date().toLocaleDateString('tr-TR')}
          </p>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p className="font-bold text-slate-900">{userName}</p>
          <p>{userEmail}</p>
          <p className="mt-1 font-semibold text-emerald-700">
            Sağlık Skoru: {healthScore.total}/100 ({healthScore.label})
          </p>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="mt-5 grid grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-300 p-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase">Toplam Bakiye</p>
          <p className="mt-1 font-mono text-base font-bold text-slate-900">
            {formatTRY(totalBalance)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 p-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase">Dönem Geliri</p>
          <p className="mt-1 font-mono text-base font-bold text-emerald-700">
            {formatTRY(monthlyIncome)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 p-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase">Dönem Gideri</p>
          <p className="mt-1 font-mono text-base font-bold text-rose-700">
            {formatTRY(monthlyExpense)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 p-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase">Net Nakit Akışı</p>
          <p
            className={`mt-1 font-mono text-base font-bold ${
              monthlyNet >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {monthlyNet >= 0 ? '+' : ''}
            {formatTRY(monthlyNet)}
          </p>
        </div>
      </div>

      {/* Category & Budget Tables */}
      <div className="mt-6 grid grid-cols-2 gap-6">
        <div>
          <h2 className="mb-2 text-sm font-bold text-slate-900">Kategoriye Göre Harcamalar</h2>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-left text-slate-600">
                <th className="py-1.5">Kategori</th>
                <th className="py-1.5 text-right">Tutar</th>
                <th className="py-1.5 text-right">Pay</th>
              </tr>
            </thead>
            <tbody>
              {categoryBreakdown.map((c) => (
                <tr key={c.name} className="border-b border-slate-200">
                  <td className="py-1.5">{c.name}</td>
                  <td className="py-1.5 text-right font-mono">{formatTRY(c.value)}</td>
                  <td className="py-1.5 text-right font-mono">%{c.percentage.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-bold text-slate-900">Bütçe Hedefleri Durumu</h2>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-left text-slate-600">
                <th className="py-1.5">Kategori</th>
                <th className="py-1.5 text-right">Harcanan / Limit</th>
                <th className="py-1.5 text-right">Durum</th>
              </tr>
            </thead>
            <tbody>
              {budgetStatuses.map((b) => (
                <tr key={b.category} className="border-b border-slate-200">
                  <td className="py-1.5">{b.category}</td>
                  <td className="py-1.5 text-right font-mono">
                    {formatTRY(b.spent, true)} / {formatTRY(b.limit, true)}
                  </td>
                  <td className="py-1.5 text-right font-semibold">
                    {b.status === 'exceeded'
                      ? 'Aşıldı'
                      : b.status === 'warning'
                        ? 'Uyarı'
                        : 'Güvende'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subscriptions & Savings */}
      <div className="mt-6 grid grid-cols-2 gap-6">
        <div>
          <h2 className="mb-2 text-sm font-bold text-slate-900">
            Aktif Abonelikler ({formatTRY(monthlySubTotal)}/ay)
          </h2>
          <table className="w-full border-collapse text-xs">
            <tbody>
              {activeSubs.map((s) => (
                <tr key={s.id} className="border-b border-slate-200">
                  <td className="py-1">{s.name}</td>
                  <td className="py-1 text-slate-500">Her ayın {s.billingDay}&apos;i</td>
                  <td className="py-1 text-right font-mono">
                    {formatTRY(s.amount)}/{s.cycle === 'monthly' ? 'ay' : 'yıl'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-bold text-slate-900">Tasarruf Hedefleri</h2>
          <table className="w-full border-collapse text-xs">
            <tbody>
              {savingsGoals.map((g) => (
                <tr key={g.id} className="border-b border-slate-200">
                  <td className="py-1">{g.title}</td>
                  <td className="py-1 text-right font-mono">
                    {formatTRY(g.currentAmount, true)} / {formatTRY(g.targetAmount, true)}
                  </td>
                  <td className="py-1 text-right font-mono">
                    %{Math.round((g.currentAmount / Math.max(1, g.targetAmount)) * 100)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Period Transactions */}
      <div className="mt-6">
        <h2 className="mb-2 text-sm font-bold text-slate-900">
          {monthLabel} İşlem Listesi ({sortedTx.length} kayıt)
        </h2>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-400 text-left text-slate-600">
              <th className="py-1.5">Tarih</th>
              <th className="py-1.5">Açıklama</th>
              <th className="py-1.5">Kategori</th>
              <th className="py-1.5">Tür</th>
              <th className="py-1.5 text-right">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {sortedTx.map((t) => (
              <tr key={t.id} className="border-b border-slate-200">
                <td className="py-1 font-mono">{formatDateTR(t.date)}</td>
                <td className="py-1">{t.title}</td>
                <td className="py-1">{t.category}</td>
                <td className="py-1">{t.type === 'income' ? 'Gelir' : 'Gider'}</td>
                <td
                  className={`py-1 text-right font-mono font-semibold ${
                    t.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatTRY(t.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
