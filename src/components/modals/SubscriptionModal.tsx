import { useEffect, useId, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import {
  SUBSCRIPTION_COLOR_PRESETS,
  type Subscription,
  type SubscriptionCycle,
} from '../../types/finance';

interface SubscriptionModalProps {
  open: boolean;
  editingSubscription: Subscription | null;
  onSave: (data: Omit<Subscription, 'id'>, editingId?: string) => void;
  onClose: () => void;
}

export function SubscriptionModal({
  open,
  editingSubscription,
  onSave,
  onClose,
}: SubscriptionModalProps) {
  const formId = useId();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycle, setCycle] = useState<SubscriptionCycle>('monthly');
  const [billingDay, setBillingDay] = useState('15');
  const [category, setCategory] = useState('Eğlence');
  const [color, setColor] = useState(SUBSCRIPTION_COLOR_PRESETS[0].value);
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    if (editingSubscription) {
      setName(editingSubscription.name);
      setAmount(String(editingSubscription.amount));
      setCycle(editingSubscription.cycle);
      setBillingDay(String(editingSubscription.billingDay));
      setCategory(editingSubscription.category);
      setColor(editingSubscription.color);
    } else {
      setName('');
      setAmount('');
      setCycle('monthly');
      setBillingDay(String(Math.min(28, new Date().getDate())));
      setCategory('Dijital Servis');
      setColor(SUBSCRIPTION_COLOR_PRESETS[0].value);
    }
    setInvalidFields({});
  }, [open, editingSubscription]);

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

    onSave(
      {
        name: name.trim(),
        amount: Number(Number(amount).toFixed(2)),
        cycle,
        billingDay: Math.max(1, Math.min(31, Number(billingDay))),
        category: category.trim() || 'Dijital Servis',
        color,
        active: editingSubscription ? editingSubscription.active : true,
      },
      editingSubscription?.id
    );
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingSubscription ? 'Aboneliği Düzenle' : 'Yeni Abonelik Ekle'}
      subtitle="Aylık veya yıllık düzenli aboneliklerinizi buradan yönetin."
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor={`${formId}-name`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Abonelik Adı <span className="text-rose-400">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={50}
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (invalidFields.name) setInvalidFields((p) => ({ ...p, name: false }));
            }}
            onBlur={(e) =>
              setInvalidFields((p) => ({ ...p, name: !e.target.validity.valid }))
            }
            aria-invalid={invalidFields.name ? 'true' : 'false'}
            placeholder="Örn. Spotify, YouTube Premium, iCloud+"
            className={`fin-input validate-green ${invalidFields.name ? 'user-invalid-fallback' : ''}`}
          />
          <div className="field-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Lütfen abonelik adını girin.</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-amount`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Ücret (₺) <span className="text-rose-400">*</span>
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
                if (invalidFields.amount) setInvalidFields((p) => ({ ...p, amount: false }));
              }}
              onBlur={(e) =>
                setInvalidFields((p) => ({ ...p, amount: !e.target.validity.valid }))
              }
              aria-invalid={invalidFields.amount ? 'true' : 'false'}
              placeholder="59,99"
              className={`fin-input font-mono tabular-nums validate-green ${
                invalidFields.amount ? 'user-invalid-fallback' : ''
              }`}
            />
            <div className="field-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Geçerli bir ücret girin.</span>
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-cycle`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Ödeme Dönemi
            </label>
            <select
              id={`${formId}-cycle`}
              name="cycle"
              value={cycle}
              onChange={(e) => setCycle(e.target.value as SubscriptionCycle)}
              className="fin-input cursor-pointer"
            >
              <option value="monthly" className="bg-slate-900">Aylık</option>
              <option value="yearly" className="bg-slate-900">Yıllık</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-day`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Yenileme Günü (1–31) <span className="text-rose-400">*</span>
            </label>
            <input
              id={`${formId}-day`}
              name="billingDay"
              type="number"
              required
              min="1"
              max="31"
              value={billingDay}
              onChange={(e) => {
                setBillingDay(e.target.value);
                if (invalidFields.billingDay) setInvalidFields((p) => ({ ...p, billingDay: false }));
              }}
              onBlur={(e) =>
                setInvalidFields((p) => ({ ...p, billingDay: !e.target.validity.valid }))
              }
              aria-invalid={invalidFields.billingDay ? 'true' : 'false'}
              className={`fin-input font-mono tabular-nums ${
                invalidFields.billingDay ? 'user-invalid-fallback' : ''
              }`}
            />
            <div className="field-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>1 ile 31 arasında bir gün girin.</span>
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-cat`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Kategori / Etiket
            </label>
            <input
              id={`${formId}-cat`}
              name="category"
              type="text"
              maxLength={32}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Örn. Müzik, Bulut, Oyun"
              className="fin-input"
            />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-slate-300">
            Kart Rengi
          </span>
          <div className="flex flex-wrap gap-2.5">
            {SUBSCRIPTION_COLOR_PRESETS.map((preset) => {
              const selected = color === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  aria-label={preset.label}
                  aria-pressed={selected}
                  onClick={() => setColor(preset.value)}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    selected
                      ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                      : 'opacity-80 hover:scale-105 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: preset.value }}
                />
              );
            })}
          </div>
        </div>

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
            className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98]"
          >
            {editingSubscription ? 'Güncelle' : 'Abonelik Ekle'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
