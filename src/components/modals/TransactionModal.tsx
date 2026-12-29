import { useEffect, useId, useState, type FormEvent } from 'react';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Category,
  type Transaction,
  type TransactionType,
} from '../../types/finance';
import { toISODate } from '../../utils/formatters';

interface TransactionModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  defaultDate?: string;
  onSave: (data: Omit<Transaction, 'id'>, editingId?: string) => void;
  onClose: () => void;
}

export function TransactionModal({
  open,
  editingTransaction,
  defaultDate,
  onSave,
  onClose,
}: TransactionModalProps) {
  const formId = useId();
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Yemek');
  const [date, setDate] = useState(() => toISODate(new Date()));
  const [note, setNote] = useState('');
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note ?? '');
    } else {
      setType('expense');
      setTitle('');
      setAmount('');
      setCategory('Yemek');
      setDate(defaultDate || toISODate(new Date()));
      setNote('');
    }
    setInvalidFields({});
  }, [open, editingTransaction, defaultDate]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextList: Category[] =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(category)) {
      setCategory(nextList[0]);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const nextInvalid: Record<string, boolean> = {};
      Array.from(form.elements).forEach((el) => {
        if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
          if (!el.validity.valid && el.name) {
            nextInvalid[el.name] = true;
          }
        }
      });
      setInvalidFields(nextInvalid);
      const firstInvalid = form.querySelector(':invalid') as HTMLElement | null;
      firstInvalid?.focus();
      return;
    }

    const parsedAmount = Number(amount.replace(',', '.'));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return;

    onSave(
      {
        title: title.trim(),
        amount: Number(parsedAmount.toFixed(2)),
        type,
        category,
        date,
        note: note.trim() || undefined,
      },
      editingTransaction?.id
    );
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingTransaction ? 'İşlemi Düzenle' : 'Yeni İşlem Ekle'}
      subtitle="Gelir veya gider kaydınızı girerek bütçenizi güncel tutun."
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="space-y-4">
        {/* Income / Expense Toggle */}
        <div
          role="group"
          aria-label="İşlem türü"
          className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-1"
        >
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            aria-pressed={type === 'expense'}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
              type === 'expense'
                ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingDown className="h-4 w-4" aria-hidden="true" />
            Gider
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            aria-pressed={type === 'income'}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
              type === 'income'
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            Gelir
          </button>
        </div>

        {/* Title */}
        <div>
          <label htmlFor={`${formId}-title`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Açıklama <span className="text-rose-400">*</span>
          </label>
          <input
            id={`${formId}-title`}
            name="title"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (invalidFields.title) {
                setInvalidFields((prev) => ({ ...prev, title: false }));
              }
            }}
            onBlur={(e) =>
              setInvalidFields((prev) => ({ ...prev, title: !e.target.validity.valid }))
            }
            aria-invalid={invalidFields.title ? 'true' : 'false'}
            placeholder={
              type === 'income' ? 'Örn. KYK Bursu, Freelance Ödeme' : 'Örn. Kampüs Kahve, Migros'
            }
            className={`fin-input validate-green ${invalidFields.title ? 'user-invalid-fallback' : ''}`}
          />
          <div className="field-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Lütfen en az 2 karakterlik bir açıklama girin.</span>
          </div>
        </div>

        {/* Amount & Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-amount`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Tutar (₺) <span className="text-rose-400">*</span>
            </label>
            <input
              id={`${formId}-amount`}
              name="amount"
              type="number"
              inputMode="decimal"
              required
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (invalidFields.amount) {
                  setInvalidFields((prev) => ({ ...prev, amount: false }));
                }
              }}
              onBlur={(e) =>
                setInvalidFields((prev) => ({ ...prev, amount: !e.target.validity.valid }))
              }
              aria-invalid={invalidFields.amount ? 'true' : 'false'}
              placeholder="0,00"
              className={`fin-input font-mono tabular-nums validate-green ${
                invalidFields.amount ? 'user-invalid-fallback' : ''
              }`}
            />
            <div className="field-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>0&apos;dan büyük geçerli bir tutar girin.</span>
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-date`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Tarih <span className="text-rose-400">*</span>
            </label>
            <input
              id={`${formId}-date`}
              name="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="fin-input font-mono tabular-nums"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label htmlFor={`${formId}-category`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Kategori
          </label>
          <select
            id={`${formId}-category`}
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="fin-input cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-slate-900 text-slate-100">
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Note */}
        <div>
          <label htmlFor={`${formId}-note`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Not <span className="font-normal text-slate-500">(isteğe bağlı)</span>
          </label>
          <input
            id={`${formId}-note`}
            name="note"
            type="text"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Kısa bir hatırlatma notu ekleyin..."
            className="fin-input"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all active:scale-[0.98] ${
              type === 'income'
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-rose-500 text-white hover:bg-rose-400'
            }`}
          >
            {editingTransaction ? 'Değişiklikleri Kaydet' : type === 'income' ? 'Gelir Ekle' : 'Gider Ekle'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
