import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Camera,
  Loader2,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import { supabase } from '../../lib/supabase';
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
  autoTriggerScan?: boolean;
  onSave: (data: Omit<Transaction, 'id'>, editingId?: string) => void;
  onClose: () => void;
}

function resizeImageToJpegBase64(file: File, maxDim = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Görsel işlenemedi.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1] ?? '';
        resolve(base64);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function TransactionModal({
  open,
  editingTransaction,
  defaultDate,
  autoTriggerScan,
  onSave,
  onClose,
}: TransactionModalProps) {
  const formId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Yemek');
  const [date, setDate] = useState(() => toISODate(new Date()));
  const [note, setNote] = useState('');
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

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
    setScanStatus(null);
    setScanning(false);

    if (autoTriggerScan && !editingTransaction) {
      window.setTimeout(() => fileInputRef.current?.click(), 180);
    }
  }, [open, editingTransaction, defaultDate, autoTriggerScan]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextList: Category[] =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(category)) {
      setCategory(nextList[0]);
    }
  };

  const handleReceiptSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setScanning(true);
    setScanStatus(null);

    try {
      const imageBase64 = await resizeImageToJpegBase64(file);
      const { data, error } = await supabase.functions.invoke('fin-ai', {
        body: {
          mode: 'scan_receipt',
          imageBase64,
          mimeType: 'image/jpeg',
        },
      });

      if (error || !data?.ok || !data?.receipt) {
        setScanStatus({
          tone: 'error',
          text: data?.error || error?.message || 'Fiş okunamadı. Lütfen daha net bir fotoğraf deneyin.',
        });
        return;
      }

      const r = data.receipt as {
        title: string;
        amount: number;
        date: string;
        category: Category;
        note: string;
      };

      setType('expense');
      setTitle(r.title || 'Fiş Harcaması');
      setAmount(String(r.amount));
      setDate(r.date || toISODate(new Date()));
      setCategory(
        EXPENSE_CATEGORIES.includes(r.category as (typeof EXPENSE_CATEGORIES)[number])
          ? r.category
          : 'Diğer'
      );
      setNote(r.note || 'AI fiş taraması ile okundu');
      setInvalidFields({});
      setScanStatus({
        tone: 'success',
        text: `Fiş okundu! Bilgiler dolduruldu — kontrol edip kaydedebilirsiniz.`,
      });
    } catch {
      setScanStatus({
        tone: 'error',
        text: 'Görsel işlenirken bir hata oluştu.',
      });
    } finally {
      setScanning(false);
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
      subtitle="Gelir veya gider girin ya da fiş fotoğrafı taratarak otomatik doldurun."
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-4">
        {/* AI Receipt Scanner */}
        {!editingTransaction && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleReceiptSelected(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={scanning}
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-dashed border-emerald-500/40 bg-emerald-500/8 px-3 py-2 text-left transition-colors hover:border-emerald-400/70 hover:bg-emerald-500/14 disabled:opacity-60 sm:gap-3 sm:px-4 sm:py-3"
            >
              <span className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 sm:h-9 sm:w-9">
                  {scanning ? (
                    <Loader2 className="h-4 w-4 animate-spin sm:h-4.5 sm:w-4.5" aria-hidden="true" />
                  ) : (
                    <Camera className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 truncate text-xs font-bold text-emerald-200">
                    {scanning ? 'Fiş okunuyor...' : 'Fiş Tara (AI)'}
                    <Sparkles className="h-3 w-3 shrink-0 text-emerald-300" aria-hidden="true" />
                  </span>
                  <span className="hidden text-[11px] text-slate-400 sm:block">
                    Tutar, tarih ve kategoriyi otomatik çıkarır
                  </span>
                </span>
              </span>
              <span className="shrink-0 rounded-md bg-emerald-500/20 px-2 py-1 text-[10px] font-semibold text-emerald-200 sm:px-2.5 sm:text-[11px]">
                {scanning ? 'Bekle' : 'Seç'}
              </span>
            </button>

            {scanStatus && (
              <div
                className={`mt-2 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                  scanStatus.tone === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                }`}
              >
                {scanStatus.tone === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                )}
                <span>{scanStatus.text}</span>
              </div>
            )}
          </div>
        )}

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
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all sm:gap-2 sm:py-2.5 sm:text-sm ${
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
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all sm:gap-2 sm:py-2.5 sm:text-sm ${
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
          <label htmlFor={`${formId}-title`} className="mb-1 block text-[11px] font-semibold text-slate-300 sm:mb-1.5 sm:text-xs">
            Açıklama <span className="text-rose-400">*</span>
          </label>
          <input
            id={`${formId}-title`}
            name="title"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoFocus={!autoTriggerScan}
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
        <div className="grid grid-cols-2 items-start gap-2.5 sm:gap-4">
          <div className="min-w-0">
            <label htmlFor={`${formId}-amount`} className="mb-1 block text-[11px] font-semibold text-slate-300 sm:mb-1.5 sm:text-xs">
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

          <div className="min-w-0">
            <label htmlFor={`${formId}-date`} className="mb-1 block text-[11px] font-semibold text-slate-300 sm:mb-1.5 sm:text-xs">
              Tarih <span className="text-rose-400">*</span>
            </label>
            <input
              id={`${formId}-date`}
              name="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="fin-input tabular-nums"
            />
          </div>
        </div>

        {/* Category & Note (side-by-side on mobile to avoid vertical scrolling) */}
        <div className="grid grid-cols-2 items-start gap-2.5 sm:grid-cols-1 sm:gap-4">
          <div className="min-w-0">
            <label htmlFor={`${formId}-category`} className="mb-1 block text-[11px] font-semibold text-slate-300 sm:mb-1.5 sm:text-xs">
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

          <div className="min-w-0">
            <label htmlFor={`${formId}-note`} className="mb-1 block text-[11px] font-semibold text-slate-300 sm:mb-1.5 sm:text-xs">
              Not <span className="hidden font-normal text-slate-500 sm:inline">(isteğe bağlı)</span>
            </label>
            <input
              id={`${formId}-note`}
              name="note"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="İsteğe bağlı..."
              className="fin-input"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-3 sm:gap-2.5 sm:pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-[0.98] sm:px-5 sm:py-2.5 sm:text-sm ${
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
