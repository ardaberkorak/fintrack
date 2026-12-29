import { useId, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  RotateCcw,
} from 'lucide-react';
import {
  CATEGORY_BG_CLASSES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction,
} from '../../types/finance';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import { formatDateTR } from '../../utils/formatters';

interface TransactionsViewProps {
  transactions: Transaction[];
  onAdd: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onExportCSV: () => void;
}

const ALL_CATEGORY_FILTERS = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

export function TransactionsView({
  transactions,
  onAdd,
  onEdit,
  onDelete,
  onExportCSV,
}: TransactionsViewProps) {
  const { formatMoney } = useDisplayPreferences();
  const captionId = useId();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (!q) return true;
        const haystack = `${tx.title} ${tx.category} ${tx.note ?? ''}`.toLocaleLowerCase('tr-TR');
        return haystack.includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [transactions, searchQuery, typeFilter, categoryFilter]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || typeFilter !== 'all' || categoryFilter !== 'all';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Toolbar */}
      <section className="fin-card animate-reveal rounded-2xl p-3.5 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="İşlemlerde ara"
                placeholder="Açıklama, kategori veya not ara..."
                className="fin-input !pl-10"
              />
            </div>

            {/* Type segmented filter */}
            <div
              role="group"
              aria-label="Tür filtresi"
              className="flex shrink-0 rounded-xl border border-slate-700/70 bg-slate-950/70 p-1"
            >
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'income', label: 'Gelir' },
                  { id: 'expense', label: 'Gider' },
                ] as const
              ).map((tab) => {
                const active = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTypeFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? tab.id === 'income'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : tab.id === 'expense'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Category filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Kategori filtresi"
              className="fin-input cursor-pointer sm:!w-48"
            >
              <option value="all" className="bg-slate-900">Tüm Kategoriler</option>
              {ALL_CATEGORY_FILTERS.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('all');
                  setCategoryFilter('all');
                }}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Temizle
              </button>
            )}
            <button
              type="button"
              onClick={onExportCSV}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/40 hover:bg-sky-500/10 hover:text-sky-200 sm:px-3.5"
            >
              <Download className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span className="sm:hidden">CSV</span>
              <span className="hidden sm:inline">CSV İndir</span>
            </button>
            <button
              type="button"
              onClick={onAdd}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              Yeni İşlem
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5 text-xs">
          <span className="text-slate-400">
            Gösterilen kayıt:{' '}
            <strong className="font-mono text-slate-100 tabular-nums">
              {filteredTransactions.length}
            </strong>
            {filteredTransactions.length !== transactions.length && (
              <span className="text-slate-500"> / {transactions.length}</span>
            )}
          </span>

          <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
            <span className="text-slate-400">
              Gelir: <strong className="text-emerald-400">+{formatMoney(summary.income)}</strong>
            </span>
            <span className="text-slate-400">
              Gider: <strong className="text-rose-400">-{formatMoney(summary.expense)}</strong>
            </span>
            <span className="text-slate-400">
              Net:{' '}
              <strong className={summary.net >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                {summary.net >= 0 ? '+' : ''}
                {formatMoney(summary.net)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Responsive Table */}
      <section className="fin-card animate-reveal reveal-delay-2 overflow-hidden rounded-2xl">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Search className="mb-3 h-10 w-10 text-slate-600" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-200">
              Filtreye uygun işlem bulunamadı
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Arama terimini değiştirin veya yeni bir işlem ekleyin.
            </p>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby={captionId}
            className="table-wrapper"
          >
            <table className="tx-table">
              <caption id={captionId} className="visually-hidden">
                Gelir ve gider işlemleri listesi
              </caption>
              <thead>
                <tr>
                  <th scope="col">İşlem</th>
                  <th scope="col">Kategori</th>
                  <th scope="col">Tarih</th>
                  <th scope="col">Tür</th>
                  <th scope="col" className="!text-right">Tutar</th>
                  <th scope="col" className="!text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const badgeCls =
                    CATEGORY_BG_CLASSES[tx.category] ??
                    'bg-slate-500/15 text-slate-300 border-slate-500/25';

                  return (
                    <tr key={tx.id}>
                      <th scope="row">
                        <div className="min-w-0">
                          <span className="block font-semibold text-slate-100">{tx.title}</span>
                          {tx.note && (
                            <span className="mt-0.5 block text-xs font-normal text-slate-400">
                              {tx.note}
                            </span>
                          )}
                        </div>
                      </th>
                      <td>
                        <span className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${badgeCls}`}>
                          {tx.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap font-mono text-xs text-slate-400 tabular-nums">
                        {formatDateTR(tx.date)}
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isIncome
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {isIncome ? 'Gelir' : 'Gider'}
                        </span>
                      </td>
                      <td className="text-right font-mono font-bold whitespace-nowrap tabular-nums">
                        <span className={isIncome ? 'text-emerald-400' : 'text-rose-400'}>
                          {isIncome ? '+' : '-'}
                          {formatMoney(tx.amount)}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            aria-label={`${tx.title} işlemini düzenle`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-sky-500/40 hover:bg-sky-500/10 hover:text-sky-300"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(tx)}
                            aria-label={`${tx.title} işlemini sil`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
