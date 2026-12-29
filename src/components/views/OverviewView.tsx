import { useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Repeat,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Activity,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type {
  BudgetStatusItem,
  CategoryBreakdownPoint,
  MonthlyChartPoint,
} from '../../hooks/useFinanceStore';
import type { NavTab, Subscription, Transaction } from '../../types/finance';
import { CATEGORY_BG_CLASSES } from '../../types/finance';
import {
  formatCompactTRY,
  formatCountdownLabel,
  formatDateTR,
  formatTRY,
} from '../../utils/formatters';

interface OverviewViewProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
  incomeChangePct: number | null;
  expenseChangePct: number | null;
  monthlySeries: MonthlyChartPoint[];
  categoryBreakdown: CategoryBreakdownPoint[];
  monthlySubscriptionCost: number;
  activeSubscriptionsCount: number;
  nextSubscription: (Subscription & { daysRemaining: number; nextDateLabel: string }) | null;
  recentTransactions: Transaction[];
  budgetStatuses: BudgetStatusItem[];
  onNavigate: (tab: NavTab) => void;
}

function DeltaBadge({ pct, invertColors = false }: { pct: number | null; invertColors?: boolean }) {
  if (pct === null || !Number.isFinite(pct)) {
    return <span className="text-xs text-slate-500">Önceki ay verisi yok</span>;
  }
  const positive = pct >= 0;
  const isGood = invertColors ? !positive : positive;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
        isGood ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
      }`}
    >
      {positive ? (
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      ) : (
        <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
      )}
      {positive ? '+' : ''}
      {pct.toFixed(1)}%
    </span>
  );
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: MonthlyChartPoint;
}

function MonthlyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/95 p-3.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="mb-2 font-bold text-slate-100">{row.fullLabel}</p>
      <div className="space-y-1.5 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Gelir
          </span>
          <span className="font-semibold text-emerald-300">{formatTRY(row.gelir)}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            Gider
          </span>
          <span className="font-semibold text-rose-300">{formatTRY(row.gider)}</span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-6 border-t border-slate-800 pt-1.5">
          <span className="text-slate-400">Net</span>
          <span className={`font-semibold ${row.net >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            {row.net >= 0 ? '+' : ''}
            {formatTRY(row.net)}
          </span>
        </div>
      </div>
    </div>
  );
}

function CategoryTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload?: CategoryBreakdownPoint }[];
}) {
  if (!active || !payload?.[0]?.payload) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span className="font-bold text-slate-100">{item.name}</span>
      </div>
      <p className="mt-1 font-mono font-semibold text-slate-200 tabular-nums">
        {formatTRY(item.value)}{' '}
        <span className="font-normal text-slate-400">(%{item.percentage.toFixed(1)})</span>
      </p>
    </div>
  );
}

export function OverviewView({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  monthlyNet,
  incomeChangePct,
  expenseChangePct,
  monthlySeries,
  categoryBreakdown,
  monthlySubscriptionCost,
  activeSubscriptionsCount,
  nextSubscription,
  recentTransactions,
  budgetStatuses,
  onNavigate,
}: OverviewViewProps) {
  const [chartMode, setChartMode] = useState<'bar' | 'area'>('bar');

  const topBudgets = [...budgetStatuses]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Summary Cards */}
      <section aria-label="Özet metrikler" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Toplam Bakiye */}
        <article className="fin-card fin-card-interactive animate-reveal reveal-delay-1 relative overflow-hidden rounded-2xl p-5">
          <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Toplam Bakiye
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
              <Wallet className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatTRY(totalBalance)}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Bu ay net</span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                monthlyNet >= 0
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {monthlyNet >= 0 ? '+' : ''}
              {formatTRY(monthlyNet, true)}
            </span>
          </div>
        </article>

        {/* Aylık Gelir */}
        <article className="fin-card fin-card-interactive animate-reveal reveal-delay-2 relative overflow-hidden rounded-2xl p-5">
          <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Aylık Gelir
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
              <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-emerald-300 tabular-nums">
            {formatTRY(monthlyIncome)}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Geçen aya göre</span>
            <DeltaBadge pct={incomeChangePct} />
          </div>
        </article>

        {/* Aylık Gider */}
        <article className="fin-card fin-card-interactive animate-reveal reveal-delay-3 relative overflow-hidden rounded-2xl p-5">
          <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-rose-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Aylık Gider
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/12 text-rose-400">
              <TrendingDown className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-rose-300 tabular-nums">
            {formatTRY(monthlyExpense)}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Geçen aya göre</span>
            <DeltaBadge pct={expenseChangePct} invertColors />
          </div>
        </article>

        {/* Yaklaşan Abonelikler */}
        <article
          onClick={() => onNavigate('subscriptions')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('subscriptions');
            }
          }}
          className="fin-card fin-card-interactive animate-reveal reveal-delay-4 relative cursor-pointer overflow-hidden rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
        >
          <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-sky-500/10 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Yaklaşan Abonelikler
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/12 text-sky-400">
              <Repeat className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatTRY(monthlySubscriptionCost)}
            <span className="ml-1 font-sans text-xs font-medium text-slate-400">/ay</span>
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            {nextSubscription ? (
              <>
                <span className="truncate text-xs text-slate-400">
                  Sıradaki: <strong className="text-slate-200">{nextSubscription.name}</strong>
                </span>
                <span className="shrink-0 rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
                  {formatCountdownLabel(nextSubscription.daysRemaining)}
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-500">
                {activeSubscriptionsCount === 0 ? 'Aktif abonelik yok' : `${activeSubscriptionsCount} aktif`}
              </span>
            )}
          </div>
        </article>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Monthly Income / Expense Chart */}
        <div className="fin-card animate-reveal reveal-delay-3 rounded-2xl p-5 sm:p-6 xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Aylık Gelir / Gider Karşılaştırması
              </h3>
              <p className="text-xs text-slate-400">Son 6 ayın nakit akışı özeti</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-3 text-xs text-slate-400 sm:flex">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                  Gelir
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
                  Gider
                </span>
              </div>
              <div
                role="group"
                aria-label="Grafik görünümü"
                className="flex rounded-lg border border-slate-700/70 bg-slate-950/70 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setChartMode('bar')}
                  aria-pressed={chartMode === 'bar'}
                  title="Çubuk grafik"
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    chartMode === 'bar'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Çubuk
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('area')}
                  aria-pressed={chartMode === 'area'}
                  title="Alan grafik"
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    chartMode === 'area'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  Alan
                </button>
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'bar' ? (
                <BarChart data={monthlySeries} margin={{ top: 8, right: 6, left: -12, bottom: 0 }} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="#64748b"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatCompactTRY(Number(v))}
                  />
                  <Tooltip content={<MonthlyTooltip />} cursor={{ fill: 'rgba(148,163,184,0.06)' }} />
                  <Bar dataKey="gelir" name="Gelir" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="gider" name="Gider" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={28} />
                </BarChart>
              ) : (
                <AreaChart data={monthlySeries} margin={{ top: 8, right: 6, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="#64748b"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatCompactTRY(Number(v))}
                  />
                  <Tooltip content={<MonthlyTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="gelir"
                    name="Gelir"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="gider"
                    name="Gider"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut Chart */}
        <div className="fin-card animate-reveal reveal-delay-4 flex flex-col rounded-2xl p-5 sm:p-6 xl:col-span-5">
          <div className="mb-3">
            <h3 className="text-base font-bold text-white">
              Kategoriye Göre Harcama Dağılımı
            </h3>
            <p className="text-xs text-slate-400">Bu ayki giderlerin kategorik payı</p>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-slate-400">
              Bu ay henüz gider kaydı bulunmuyor.
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="relative h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={3}
                      stroke="rgba(9,14,26,0.9)"
                      strokeWidth={2}
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CategoryTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-medium text-slate-400">Toplam Gider</span>
                  <span className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
                    {formatTRY(monthlyExpense, true)}
                  </span>
                </div>
              </div>

              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {categoryBreakdown.map((cat) => (
                  <li
                    key={cat.name}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/70 bg-slate-900/50 px-2.5 py-1.5 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate font-medium text-slate-200">{cat.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-300 tabular-nums">
                      %{cat.percentage.toFixed(0)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Insights Row: Recent Transactions + Budget Pulse */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Transactions */}
        <div className="fin-card animate-reveal reveal-delay-4 rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Son İşlemler</h3>
              <p className="text-xs text-slate-400">En güncel 5 gelir/gider hareketi</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/10"
            >
              Tümünü Gör
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-semibold text-slate-300">Henüz işlem eklenmedi</p>
              <p className="mt-1 text-xs text-slate-500">
                İlk gelir veya giderinizi ekleyerek kişisel finans takibine başlayın.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-800/70">
            {recentTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const badgeCls =
                CATEGORY_BG_CLASSES[tx.category] ??
                'bg-slate-500/15 text-slate-300 border-slate-500/25';
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        isIncome
                          ? 'border-emerald-500/25 bg-emerald-500/12 text-emerald-400'
                          : 'border-rose-500/25 bg-rose-500/12 text-rose-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-100">{tx.title}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${badgeCls}`}>
                          {tx.category}
                        </span>
                        <span className="text-[11px] text-slate-500">{formatDateTR(tx.date)}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 font-mono text-sm font-bold tabular-nums ${
                      isIncome ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatTRY(tx.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
          )}
        </div>

        {/* Budget Pulse */}
        <div className="fin-card animate-reveal reveal-delay-5 rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Bütçe Nabzı</h3>
              <p className="text-xs text-slate-400">Limitine en yakın kategoriler</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('budgets')}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/10"
            >
              Yönet
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4">
            {topBudgets.map((b) => {
              const barColor =
                b.status === 'exceeded'
                  ? 'bg-rose-500'
                  : b.status === 'warning'
                    ? 'bg-amber-400'
                    : 'bg-emerald-500';
              const pctColor =
                b.status === 'exceeded'
                  ? 'text-rose-300'
                  : b.status === 'warning'
                    ? 'text-amber-300'
                    : 'text-emerald-300';
              return (
                <div key={b.category}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                      {b.category}
                      {b.status !== 'safe' && (
                        <AlertTriangle
                          className={`h-3.5 w-3.5 ${
                            b.status === 'exceeded' ? 'text-rose-400' : 'text-amber-400'
                          }`}
                          aria-label={
                            b.status === 'exceeded' ? 'Limit aşıldı' : 'Limite yaklaşıldı'
                          }
                        />
                      )}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      <span className="text-slate-200">{formatTRY(b.spent, true)}</span> /{' '}
                      {formatTRY(b.limit, true)}{' '}
                      <span className={`ml-1 font-semibold ${pctColor}`}>
                        (%{Math.round(b.percentage)})
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
