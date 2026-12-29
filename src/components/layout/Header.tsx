import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  CalendarDays,
  Eye,
  EyeOff,
  Bell,
  Printer,
  AlertTriangle,
  OctagonAlert,
  Repeat,
  CheckCircle2,
  Search,
  Sun,
  Moon,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { CurrencyCode, NavTab, NotificationItem } from '../../types/finance';
import { getLastNMonths } from '../../utils/formatters';

interface HeaderProps {
  activeTab: NavTab;
  selectedMonthKey: string;
  onSelectMonthKey: (key: string) => void;
  notifications: NotificationItem[];
  onNavigate: (tab: NavTab) => void;
  onPrintReport: () => void;
  onOpenCommandPalette: () => void;
  mobileMenuOpen: boolean;
  onOpenMobileMenu: () => void;
}

const TAB_META: Record<NavTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Genel Bakış',
    subtitle: 'Finansal sağlık skoru, akıllı öngörüler ve aylık grafikler',
  },
  transactions: {
    title: 'İşlemler',
    subtitle: 'Gelir ve gider kayıtlarınızı yönetin, arayın ve filtreleyin',
  },
  subscriptions: {
    title: 'Abonelikler',
    subtitle: 'Düzenli ödemelerinizi ve yenileme tarihlerini takip edin',
  },
  budgets: {
    title: 'Bütçe Hedefleri',
    subtitle: 'Kategori bazlı aylık harcama limitleri ve uyarı durumları',
  },
  savings: {
    title: 'Tasarruf Hedefleri',
    subtitle: 'Kumbara kartları, ilerleme takibi ve aylık hedef hesaplama',
  },
  debts: {
    title: 'Borç / Alacak',
    subtitle: 'Arkadaşlarla hesap bölüşme ve geri ödeme takibi',
  },
  calendar: {
    title: 'Ödeme Takvimi',
    subtitle: 'Gelir, gider ve abonelik yenileme günlerini tek ekranda görün',
  },
  simulator: {
    title: 'Birikim Simülatörü',
    subtitle: 'Bileşik getiri projeksiyonu ve küçük alışkanlık etkisi',
  },
};

const CURRENCIES: { code: CurrencyCode; symbol: string }[] = [
  { code: 'TRY', symbol: '₺' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
];

export function Header({
  activeTab,
  selectedMonthKey,
  onSelectMonthKey,
  notifications,
  onNavigate,
  onPrintReport,
  onOpenCommandPalette,
  mobileMenuOpen,
  onOpenMobileMenu,
}: HeaderProps) {
  const { currency, setCurrency, theme, setTheme, privacyMode, togglePrivacyMode, ratesLive } =
    useDisplayPreferences();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const meta = TAB_META[activeTab];
  const monthOptions = getLastNMonths(6).reverse();

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [notifOpen]);

  return (
    <header className="no-print sticky top-0 z-20 flex flex-nowrap items-center justify-between gap-2 border-b border-slate-800/70 bg-[var(--bg-header)] px-3.5 py-2.5 backdrop-blur-xl sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Menüyü aç"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 transition-colors hover:border-slate-700 hover:text-white lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-base font-extrabold tracking-tight text-white sm:text-2xl">
            {meta.title}
          </h2>
          <p className="hidden truncate text-xs text-slate-400 md:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        {/* Command Palette Trigger */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Hızlı komut paletini aç (Ctrl+K)"
          title="Komut Paleti (⌘K / Ctrl+K)"
          className="hidden h-9 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 text-xs text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-100 lg:flex"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-mono text-[10px] text-slate-500">⌘K</span>
        </button>

        {/* Currency Switcher */}
        <div
          role="group"
          aria-label="Para birimi seçici"
          title={ratesLive ? 'Canlı döviz kuru aktif' : 'Yaklaşık kur kullanılıyor'}
          className="hidden items-center rounded-xl border border-slate-800 bg-slate-900/80 p-0.5 sm:flex"
        >
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurrency(c.code)}
              aria-pressed={currency === c.code}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                currency === c.code
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {c.symbol}
            </button>
          ))}
        </div>

        {/* Desktop Theme Switcher */}
        <div
          role="group"
          aria-label="Tema seçici"
          className="hidden items-center rounded-xl border border-slate-800 bg-slate-900/80 p-0.5 lg:flex"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            aria-label="Açık mod"
            title="Açık Mod"
            className={`flex h-7.5 w-8 items-center justify-center rounded-lg transition-colors ${
              theme === 'light'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            aria-label="Koyu mod"
            title="Koyu Mod"
            className={`flex h-7.5 w-8 items-center justify-center rounded-lg transition-colors ${
              theme === 'dark'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Period Month Selector */}
        <div className="relative hidden items-center md:flex">
          <CalendarDays
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-emerald-400"
            aria-hidden="true"
          />
          <select
            value={selectedMonthKey}
            onChange={(e) => onSelectMonthKey(e.target.value)}
            aria-label="Dönem ayı seç"
            className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/80 py-2 pr-3 pl-8 text-xs font-medium text-slate-200 outline-none transition-colors hover:border-slate-700 focus:border-emerald-500"
          >
            {monthOptions.map((opt) => (
              <option key={opt.key} value={opt.key} className="bg-slate-900 text-slate-100">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Privacy Mode Toggle */}
        <button
          type="button"
          onClick={togglePrivacyMode}
          aria-pressed={privacyMode}
          aria-label={privacyMode ? 'Tutarları göster' : 'Tutarları gizle (Gizlilik modu)'}
          title={privacyMode ? 'Gizlilik Modu Açık' : 'Gizlilik Modu'}
          className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors sm:h-9 sm:w-9 ${
            privacyMode
              ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-white'
          }`}
        >
          {privacyMode ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {/* Notifications Center */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-expanded={notifOpen}
            aria-label="Bildirimler"
            title="Bildirim Merkezi"
            className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition-colors hover:border-slate-700 hover:text-white sm:h-9 sm:w-9"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-bold text-white shadow sm:h-4.5 sm:min-w-[18px] sm:text-[10px]">
                {notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="fixed right-3 left-3 top-[60px] z-40 rounded-2xl border border-slate-700/80 bg-slate-950/96 p-3 shadow-2xl backdrop-blur-xl sm:absolute sm:top-11 sm:right-0 sm:left-auto sm:w-80">
              <div className="mb-2 flex items-center justify-between border-b border-slate-800 px-2 pb-2">
                <span className="text-xs font-bold text-white">Bildirim Merkezi</span>
                <span className="font-mono text-[11px] text-slate-400">
                  {notifications.length} uyarı
                </span>
              </div>
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-1.5 py-6 text-center text-xs text-slate-400">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" aria-hidden="true" />
                  <span>Her şey yolunda! Aktif uyarı yok.</span>
                </div>
              ) : (
                <ul className="max-h-72 space-y-1.5 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(item.targetTab);
                          setNotifOpen(false);
                        }}
                        className="flex w-full items-start gap-2.5 rounded-xl border border-slate-800/80 bg-slate-900/70 p-2.5 text-left transition-colors hover:border-slate-700 hover:bg-slate-800/80"
                      >
                        {item.severity === 'danger' ? (
                          <OctagonAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                        ) : item.severity === 'warning' ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                        ) : (
                          <Repeat className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                        )}
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-slate-100">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {item.description}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* PDF Report Print Button (desktop) */}
        <button
          type="button"
          onClick={onPrintReport}
          aria-label="Aylık PDF raporu yazdır veya indir"
          title="PDF Rapor İndir"
          className="hidden h-9 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/40 hover:bg-sky-500/10 hover:text-sky-200 xl:flex"
        >
          <Printer className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          PDF
        </button>
      </div>
    </header>
  );
}
