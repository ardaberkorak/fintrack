import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CurrencyCode, ThemeMode } from '../types/finance';

interface ExchangeRates {
  TRY: number;
  USD: number;
  EUR: number;
}

const FALLBACK_RATES: ExchangeRates = {
  TRY: 1,
  USD: 1 / 36.5,
  EUR: 1 / 39.2,
};

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
};

interface DisplayPreferencesContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  rates: ExchangeRates;
  ratesLive: boolean;
  convertFromTRY: (amountTRY: number) => number;
  formatMoney: (amountTRY: number, hideDecimals?: boolean) => string;
  formatCompactMoney: (amountTRY: number) => string;
  currencySymbol: string;
}

const DisplayPreferencesContext = createContext<DisplayPreferencesContextValue | null>(null);

const PREF_CURRENCY_KEY = 'fintrack_pref_currency';
const PREF_PRIVACY_KEY = 'fintrack_pref_privacy';
const PREF_THEME_KEY = 'fintrack_pref_theme';

function applyThemeToDocument(next: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle('dark', next === 'dark');
  root.classList.toggle('light', next === 'light');
  const csMeta = document.querySelector('meta[name="color-scheme"]');
  if (csMeta) csMeta.setAttribute('content', next);
  const tcMeta = document.querySelector('meta[name="theme-color"]');
  if (tcMeta) tcMeta.setAttribute('content', next === 'light' ? '#f4f7fb' : '#090e1a');
}

export function DisplayPreferencesProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = window.localStorage.getItem(PREF_CURRENCY_KEY);
      if (saved === 'TRY' || saved === 'USD' || saved === 'EUR') return saved;
    } catch {
      // ignore
    }
    return 'TRY';
  });

  const [privacyMode, setPrivacyMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(PREF_PRIVACY_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(PREF_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === PREF_THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setThemeState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const [rates, setRates] = useState<ExchangeRates>(FALLBACK_RATES);
  const [ratesLive, setRatesLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('https://open.er-api.com/v6/latest/TRY')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.rates?.USD || !data?.rates?.EUR) return;
        setRates({
          TRY: 1,
          USD: Number(data.rates.USD),
          EUR: Number(data.rates.EUR),
        });
        setRatesLive(true);
      })
      .catch(() => {
        // Keep realistic fallback rates silently
      });
    return () => {
      active = false;
    };
  }, []);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(PREF_CURRENCY_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(PREF_THEME_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(PREF_THEME_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const togglePrivacyMode = useCallback(() => {
    setPrivacyMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PREF_PRIVACY_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const convertFromTRY = useCallback(
    (amountTRY: number) => amountTRY * rates[currency],
    [rates, currency]
  );

  const formatMoney = useCallback(
    (amountTRY: number, hideDecimals = false) => {
      const symbol = CURRENCY_SYMBOLS[currency];
      if (privacyMode) {
        return `${symbol} •••••`;
      }
      const converted = amountTRY * rates[currency];
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency,
        minimumFractionDigits: hideDecimals ? 0 : 2,
        maximumFractionDigits: hideDecimals ? 0 : 2,
      }).format(converted);
    },
    [currency, privacyMode, rates]
  );

  const formatCompactMoney = useCallback(
    (amountTRY: number) => {
      const symbol = CURRENCY_SYMBOLS[currency];
      if (privacyMode) return `${symbol}••`;
      const converted = amountTRY * rates[currency];
      const abs = Math.abs(converted);
      const sign = converted < 0 ? '-' : '';
      if (abs >= 1000) {
        const k = abs / 1000;
        const formatted = Number.isInteger(k) ? k.toString() : k.toFixed(1).replace('.', ',');
        return `${sign}${symbol}${formatted}B`;
      }
      return `${sign}${symbol}${Math.round(abs)}`;
    },
    [currency, privacyMode, rates]
  );

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      theme,
      setTheme,
      toggleTheme,
      privacyMode,
      togglePrivacyMode,
      rates,
      ratesLive,
      convertFromTRY,
      formatMoney,
      formatCompactMoney,
      currencySymbol: CURRENCY_SYMBOLS[currency],
    }),
    [
      currency,
      setCurrency,
      theme,
      setTheme,
      toggleTheme,
      privacyMode,
      togglePrivacyMode,
      rates,
      ratesLive,
      convertFromTRY,
      formatMoney,
      formatCompactMoney,
    ]
  );

  return (
    <DisplayPreferencesContext.Provider value={value}>
      {children}
    </DisplayPreferencesContext.Provider>
  );
}

export function useDisplayPreferences() {
  const ctx = useContext(DisplayPreferencesContext);
  if (!ctx) {
    throw new Error('useDisplayPreferences must be used within DisplayPreferencesProvider');
  }
  return ctx;
}
