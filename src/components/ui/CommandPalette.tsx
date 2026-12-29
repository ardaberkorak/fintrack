import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Camera,
  Sparkles,
  Eye,
  EyeOff,
  Download,
  Printer,
  LayoutDashboard,
  ArrowLeftRight,
  Repeat,
  Target,
  PiggyBank,
  Handshake,
  CalendarDays,
  SlidersHorizontal,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { NavTab, Transaction } from '../../types/finance';

interface CommandAction {
  id: string;
  group: 'Aksiyonlar' | 'Sayfalar' | 'İşlemler';
  label: string;
  hint?: string;
  icon: typeof Search;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  transactions: Transaction[];
  onNavigate: (tab: NavTab) => void;
  onNewTransaction: () => void;
  onScanReceipt: () => void;
  onNewSubscription: () => void;
  onNewGoal: () => void;
  onNewDebt: () => void;
  onOpenAI: () => void;
  onExportCSV: () => void;
  onPrintReport: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export function CommandPalette({
  open,
  onClose,
  transactions,
  onNavigate,
  onNewTransaction,
  onScanReceipt,
  onNewSubscription,
  onNewGoal,
  onNewDebt,
  onOpenAI,
  onExportCSV,
  onPrintReport,
  onEditTransaction,
}: CommandPaletteProps) {
  const { privacyMode, togglePrivacyMode, setCurrency, formatMoney, theme, toggleTheme } =
    useDisplayPreferences();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setActiveIdx(0);
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    const handleClick = (e: MouseEvent) => {
      const r = dialog.getBoundingClientRect();
      const outside =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside) onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleClick);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleClick);
    };
  }, [onClose]);

  const items = useMemo<CommandAction[]>(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');

    const actions: CommandAction[] = [
      { id: 'act-tx', group: 'Aksiyonlar', label: 'Yeni İşlem Ekle', hint: 'Gelir/Gider', icon: Plus, run: onNewTransaction },
      { id: 'act-scan', group: 'Aksiyonlar', label: 'Fiş Fotoğrafı Tara (AI)', hint: 'Gemini Vision', icon: Camera, run: onScanReceipt },
      { id: 'act-ai', group: 'Aksiyonlar', label: 'FinAI Asistanını Aç', hint: 'Sohbet', icon: Sparkles, run: onOpenAI },
      { id: 'act-sub', group: 'Aksiyonlar', label: 'Yeni Abonelik Ekle', icon: Repeat, run: onNewSubscription },
      { id: 'act-goal', group: 'Aksiyonlar', label: 'Yeni Tasarruf Hedefi', icon: PiggyBank, run: onNewGoal },
      { id: 'act-debt', group: 'Aksiyonlar', label: 'Yeni Borç / Alacak Ekle', icon: Handshake, run: onNewDebt },
      { id: 'act-priv', group: 'Aksiyonlar', label: privacyMode ? 'Gizlilik Modunu Kapat' : 'Gizlilik Modunu Aç', hint: 'Tutarları maskele', icon: privacyMode ? Eye : EyeOff, run: togglePrivacyMode },
      { id: 'act-theme', group: 'Aksiyonlar', label: theme === 'dark' ? 'Açık Moda Geç' : 'Koyu Moda Geç', hint: 'Görünüm', icon: theme === 'dark' ? Sun : Moon, run: toggleTheme },
      { id: 'act-try', group: 'Aksiyonlar', label: 'Para Birimi: Türk Lirası (₺)', icon: SlidersHorizontal, run: () => setCurrency('TRY') },
      { id: 'act-usd', group: 'Aksiyonlar', label: 'Para Birimi: ABD Doları ($)', icon: SlidersHorizontal, run: () => setCurrency('USD') },
      { id: 'act-eur', group: 'Aksiyonlar', label: 'Para Birimi: Euro (€)', icon: SlidersHorizontal, run: () => setCurrency('EUR') },
      { id: 'act-pdf', group: 'Aksiyonlar', label: 'Aylık PDF Raporu İndir', icon: Printer, run: onPrintReport },
      { id: 'act-csv', group: 'Aksiyonlar', label: 'İşlemleri CSV Dışa Aktar', icon: Download, run: onExportCSV },
    ];

    const pages: CommandAction[] = [
      { id: 'pg-ov', group: 'Sayfalar', label: 'Genel Bakış', icon: LayoutDashboard, run: () => onNavigate('overview') },
      { id: 'pg-tx', group: 'Sayfalar', label: 'İşlemler', icon: ArrowLeftRight, run: () => onNavigate('transactions') },
      { id: 'pg-sub', group: 'Sayfalar', label: 'Abonelikler', icon: Repeat, run: () => onNavigate('subscriptions') },
      { id: 'pg-bud', group: 'Sayfalar', label: 'Bütçe Hedefleri', icon: Target, run: () => onNavigate('budgets') },
      { id: 'pg-sav', group: 'Sayfalar', label: 'Tasarruf Hedefleri', icon: PiggyBank, run: () => onNavigate('savings') },
      { id: 'pg-deb', group: 'Sayfalar', label: 'Borç / Alacak', icon: Handshake, run: () => onNavigate('debts') },
      { id: 'pg-cal', group: 'Sayfalar', label: 'Ödeme Takvimi', icon: CalendarDays, run: () => onNavigate('calendar') },
      { id: 'pg-sim', group: 'Sayfalar', label: 'Yatırım & Birikim Simülatörü', icon: SlidersHorizontal, run: () => onNavigate('simulator') },
    ];

    const txMatches: CommandAction[] = q
      ? transactions
          .filter((t) =>
            `${t.title} ${t.category} ${t.note ?? ''}`.toLocaleLowerCase('tr-TR').includes(q)
          )
          .slice(0, 6)
          .map((t) => ({
            id: `tx-${t.id}`,
            group: 'İşlemler',
            label: t.title,
            hint: `${t.type === 'income' ? '+' : '-'}${formatMoney(t.amount)}`,
            icon: ArrowLeftRight,
            run: () => onEditTransaction(t),
          }))
      : [];

    const combined = [...actions, ...pages];
    const filtered = q
      ? combined.filter((item) =>
          `${item.label} ${item.hint ?? ''}`.toLocaleLowerCase('tr-TR').includes(q)
        )
      : combined.slice(0, 12);

    return [...filtered, ...txMatches];
  }, [
    query,
    transactions,
    privacyMode,
    togglePrivacyMode,
    theme,
    toggleTheme,
    setCurrency,
    formatMoney,
    onNavigate,
    onNewTransaction,
    onScanReceipt,
    onNewSubscription,
    onNewGoal,
    onNewDebt,
    onOpenAI,
    onExportCSV,
    onPrintReport,
    onEditTransaction,
  ]);

  const execute = (item: CommandAction) => {
    onClose();
    item.run();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Hızlı komut paleti"
      className="fin-dialog !w-[min(560px,calc(100vw-2rem))]"
    >
      <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-950/90 px-4 py-3.5">
        <Search className="h-4.5 w-4.5 shrink-0 text-emerald-400" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((i) => Math.min(items.length - 1, i + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((i) => Math.max(0, i - 1));
            } else if (e.key === 'Enter' && items[activeIdx]) {
              e.preventDefault();
              execute(items[activeIdx]);
            }
          }}
          placeholder="Sayfa, işlem veya hızlı aksiyon ara..."
          className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[380px] overflow-y-auto p-2">
        {items.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-500">Eşleşen sonuç bulunamadı.</p>
        ) : (
          <ul className="space-y-1">
            {items.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIdx;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => execute(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-semibold">{item.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {item.hint && (
                        <span className="font-mono text-[11px] text-slate-400">{item.hint}</span>
                      )}
                      <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {item.group}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/70 px-4 py-2 text-[11px] text-slate-500">
        <span>↑↓ gezin · Enter seç · Esc kapat</span>
        <span className="font-mono">⌘K / Ctrl+K</span>
      </div>
    </dialog>
  );
}
