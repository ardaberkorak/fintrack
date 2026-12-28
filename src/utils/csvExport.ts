import type { Transaction } from '../types/finance';
import { toISODate } from './formatters';

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCSV(transactions: Transaction[]): void {
  const headers = ['Tarih', 'Tür', 'Açıklama', 'Kategori', 'Tutar (TRY)', 'Not'];
  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  const rows = sorted.map((t) => [
    escapeCsvCell(t.date),
    escapeCsvCell(t.type === 'income' ? 'Gelir' : 'Gider'),
    escapeCsvCell(t.title),
    escapeCsvCell(t.category),
    escapeCsvCell(t.amount.toFixed(2)),
    escapeCsvCell(t.note ?? ''),
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `fintrack-islemler-${toISODate(new Date())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
