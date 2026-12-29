import { useEffect, useId, useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import type { DebtDirection, DebtItem } from '../../types/finance';

interface DebtModalProps {
  open: boolean;
  editingDebt: DebtItem | null;
  onSave: (data: Omit<DebtItem, 'id'>, editingId?: string) => void;
  onClose: () => void;
}

export function DebtModal({ open, editingDebt, onSave, onClose }: DebtModalProps) {
  const formId = useId();
  const [direction, setDirection] = useState<DebtDirection>('owed_to_me');
  const [personName, setPersonName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    if (editingDebt) {
      setDirection(editingDebt.direction);
      setPersonName(editingDebt.personName);
      setDescription(editingDebt.description);
      setAmount(String(editingDebt.amount));
      setDueDate(editingDebt.dueDate ?? '');
    } else {
      setDirection('owed_to_me');
      setPersonName('');
      setDescription('');
      setAmount('');
      setDueDate('');
    }
    setInvalidFields({});
  }, [open, editingDebt]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const nextInvalid: Record<string, boolean> = {};
      Array.from(form.elements).forEach((el) => {
        if (el instanceof HTMLInputElement && !el.validity.valid && el.name) {
          nextInvalid[el.name] = true;
        }
      });
      setInvalidFields(nextInvalid);
      const firstInvalid = form.querySelector(':invalid') as HTMLElement | null;
      firstInvalid?.focus();
      return;
    }

    onSave(
      {
        personName: personName.trim(),
        description: description.trim(),
        amount: Number(Number(amount).toFixed(2)),
        direction,
        dueDate: dueDate || undefined,
        settled: editingDebt ? editingDebt.settled : false,
      },
      editingDebt?.id
    );
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingDebt ? 'Kaydı Düzenle' : 'Yeni Borç / Alacak'}
      subtitle="Arkadaşlarınla ortak harcamaları ve geri ödeme tarihlerini takip et."
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => setDirection('owed_to_me')}
            aria-pressed={direction === 'owed_to_me'}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
              direction === 'owed_to_me'
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            Alacağım Var
          </button>
          <button
            type="button"
            onClick={() => setDirection('i_owe')}
            aria-pressed={direction === 'i_owe'}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
              direction === 'i_owe'
                ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            Borcum Var
          </button>
        </div>

        <div>
          <label htmlFor={`${formId}-person`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Kişi Adı <span className="text-rose-400">*</span>
          </label>
          <input
            id={`${formId}-person`}
            name="personName"
            type="text"
            required
            minLength={2}
            maxLength={50}
            autoFocus
            value={personName}
            onChange={(e) => {
              setPersonName(e.target.value);
              if (invalidFields.personName) setInvalidFields((p) => ({ ...p, personName: false }));
            }}
            onBlur={(e) =>
              setInvalidFields((p) => ({ ...p, personName: !e.target.validity.valid }))
            }
            placeholder="Örn. Ali Yılmaz"
            className={`fin-input validate-green ${invalidFields.personName ? 'user-invalid-fallback' : ''}`}
          />
          <div className="field-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Lütfen kişi adını girin.</span>
          </div>
        </div>

        <div>
          <label htmlFor={`${formId}-desc`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Açıklama <span className="text-rose-400">*</span>
          </label>
          <input
            id={`${formId}-desc`}
            name="description"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (invalidFields.description) setInvalidFields((p) => ({ ...p, description: false }));
            }}
            onBlur={(e) =>
              setInvalidFields((p) => ({ ...p, description: !e.target.validity.valid }))
            }
            placeholder="Örn. Ev interneti, ortak konser bileti"
            className={`fin-input validate-green ${invalidFields.description ? 'user-invalid-fallback' : ''}`}
          />
          <div className="field-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Kısa bir açıklama girin.</span>
          </div>
        </div>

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
                if (invalidFields.amount) setInvalidFields((p) => ({ ...p, amount: false }));
              }}
              onBlur={(e) =>
                setInvalidFields((p) => ({ ...p, amount: !e.target.validity.valid }))
              }
              placeholder="0,00"
              className={`fin-input font-mono tabular-nums validate-green ${
                invalidFields.amount ? 'user-invalid-fallback' : ''
              }`}
            />
            <div className="field-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Geçerli bir tutar girin.</span>
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-due`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Vade Tarihi <span className="font-normal text-slate-500">(opsiyonel)</span>
            </label>
            <input
              id={`${formId}-due`}
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="fin-input font-mono tabular-nums"
            />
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
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all active:scale-[0.98] ${
              direction === 'owed_to_me'
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-rose-500 text-white hover:bg-rose-400'
            }`}
          >
            {editingDebt ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
