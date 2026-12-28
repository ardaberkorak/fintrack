const tryFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const tryIntegerFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatTRY(amount: number, hideDecimals = false): string {
  return hideDecimals ? tryIntegerFormatter.format(amount) : tryFormatter.format(amount);
}

export function formatCompactTRY(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1000) {
    const k = abs / 1000;
    const formatted = Number.isInteger(k) ? k.toString() : k.toFixed(1).replace('.', ',');
    return `${sign}₺${formatted}B`;
  }
  return `${sign}₺${Math.round(abs)}`;
}

const TURKISH_MONTHS_SHORT = [
  'Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz',
  'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara',
];

const TURKISH_MONTHS_FULL = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

export function formatDateTR(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return isoDate;
  return `${day} ${TURKISH_MONTHS_SHORT[monthIdx]} ${year}`;
}

export function formatMonthYearTR(date: Date = new Date()): string {
  return `${TURKISH_MONTHS_FULL[date.getMonth()]} ${date.getFullYear()}`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export interface MonthDescriptor {
  key: string;
  label: string;
  shortLabel: string;
}

export function getLastNMonths(count = 6): MonthDescriptor[] {
  const result: MonthDescriptor[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const shortLabel = TURKISH_MONTHS_SHORT[d.getMonth()];
    const label = `${TURKISH_MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
    result.push({ key, label, shortLabel });
  }
  return result;
}

export function getDaysUntilBillingDay(billingDay: number): {
  daysRemaining: number;
  nextDateLabel: string;
} {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const safeDayForMonth = (year: number, month: number, desired: number) => {
    const lastDay = new Date(year, month + 1, 0).getDate();
    return Math.min(desired, lastDay);
  };

  const thisMonthDay = safeDayForMonth(
    startOfToday.getFullYear(),
    startOfToday.getMonth(),
    billingDay
  );
  let target = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), thisMonthDay);

  if (target < startOfToday) {
    const nextMonth = startOfToday.getMonth() + 1;
    const nextYear = startOfToday.getFullYear() + Math.floor(nextMonth / 12);
    const normalizedMonth = nextMonth % 12;
    const nextMonthDay = safeDayForMonth(nextYear, normalizedMonth, billingDay);
    target = new Date(nextYear, normalizedMonth, nextMonthDay);
  }

  const diffMs = target.getTime() - startOfToday.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const nextDateLabel = `${target.getDate()} ${TURKISH_MONTHS_SHORT[target.getMonth()]}`;

  return { daysRemaining, nextDateLabel };
}

export function formatCountdownLabel(daysRemaining: number): string {
  if (daysRemaining === 0) return 'Bugün';
  if (daysRemaining === 1) return 'Yarın';
  return `${daysRemaining} gün kaldı`;
}

export function getMonthlyEquivalent(amount: number, cycle: 'monthly' | 'yearly'): number {
  return cycle === 'yearly' ? amount / 12 : amount;
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
