import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Laptop,
  Shield,
  Plane,
  GraduationCap,
  Bike,
  Sparkles,
} from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import {
  SUBSCRIPTION_COLOR_PRESETS,
  type SavingsGoal,
  type SavingsGoalIcon,
} from '../../types/finance';

interface SavingsModalProps {
  open: boolean;
  editingGoal: SavingsGoal | null;
  onSave: (data: Omit<SavingsGoal, 'id'>, editingId?: string) => void;
  onClose: () => void;
}

const ICON_OPTIONS: { id: SavingsGoalIcon; label: string; icon: typeof Sparkles }[] = [
  { id: 'laptop', label: 'Teknoloji', icon: Laptop },
  { id: 'shield', label: 'Güvence', icon: Shield },
  { id: 'plane', label: 'Tatil', icon: Plane },
  { id: 'graduation', label: 'Eğitim', icon: GraduationCap },
  { id: 'bike', label: 'Ulaşım', icon: Bike },
  { id: 'sparkles', label: 'Diğer', icon: Sparkles },
];

export function SavingsModal({ open, editingGoal, onSave, onClose }: SavingsModalProps) {
  const formId = useId();
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [deadline, setDeadline] = useState('');
  const [icon, setIcon] = useState<SavingsGoalIcon>('sparkles');
  const [color, setColor] = useState(SUBSCRIPTION_COLOR_PRESETS[0].value);
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    if (editingGoal) {
      setTitle(editingGoal.title);
      setTargetAmount(String(editingGoal.targetAmount));
      setCurrentAmount(String(editingGoal.currentAmount));
      setDeadline(editingGoal.deadline ?? '');
      setIcon(editingGoal.icon);
      setColor(editingGoal.color);
    } else {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
      setIcon('sparkles');
      setColor(SUBSCRIPTION_COLOR_PRESETS[2].value);
    }
    setInvalidFields({});
  }, [open, editingGoal]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const nextInvalid: Record<string, boolean> = {};
      Array.from(form.elements).forEach((el) => {
        if (el instanceof HTMLInputElement) {
          if (!el.validity.valid && el.name) nextInvalid[el.name] = true;
        }
      });
      setInvalidFields(nextInvalid);
      const firstInvalid = form.querySelector(':invalid') as HTMLElement | null;
      firstInvalid?.focus();
      return;
    }

    onSave(
      {
        title: title.trim(),
        targetAmount: Number(Number(targetAmount).toFixed(2)),
        currentAmount: Number(Math.max(0, Number(currentAmount || 0)).toFixed(2)),
        deadline: deadline || undefined,
        icon,
        color,
      },
      editingGoal?.id
    );
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingGoal ? 'Hedefi Düzenle' : 'Yeni Tasarruf Hedefi'}
      subtitle="Hayalinizdeki hedef için kumbara oluşturun ve ilerlemenizi takip edin."
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor={`${formId}-title`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Hedef Adı <span className="text-rose-400">*</span>
          </label>
          <input
            id={`${formId}-title`}
            name="title"
            type="text"
            required
            minLength={2}
            maxLength={60}
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (invalidFields.title) setInvalidFields((p) => ({ ...p, title: false }));
            }}
            onBlur={(e) => setInvalidFields((p) => ({ ...p, title: !e.target.validity.valid }))}
            aria-invalid={invalidFields.title ? 'true' : 'false'}
            placeholder="Örn. MacBook Air, Yaz Tatili, Acil Durum Fonu"
            className={`fin-input validate-green ${invalidFields.title ? 'user-invalid-fallback' : ''}`}
          />
          <div className="field-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Lütfen en az 2 karakterlik bir hedef adı girin.</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-target`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Hedef Tutar (₺) <span className="text-rose-400">*</span>
            </label>
            <input
              id={`${formId}-target`}
              name="targetAmount"
              type="number"
              inputMode="decimal"
              required
              min="1"
              step="0.01"
              value={targetAmount}
              onChange={(e) => {
                setTargetAmount(e.target.value);
                if (invalidFields.targetAmount) {
                  setInvalidFields((p) => ({ ...p, targetAmount: false }));
                }
              }}
              onBlur={(e) =>
                setInvalidFields((p) => ({ ...p, targetAmount: !e.target.validity.valid }))
              }
              aria-invalid={invalidFields.targetAmount ? 'true' : 'false'}
              placeholder="25000"
              className={`fin-input font-mono tabular-nums validate-green ${
                invalidFields.targetAmount ? 'user-invalid-fallback' : ''
              }`}
            />
            <div className="field-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Geçerli bir hedef tutar girin.</span>
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-current`} className="mb-1.5 block text-xs font-semibold text-slate-300">
              Mevcut Birikim (₺)
            </label>
            <input
              id={`${formId}-current`}
              name="currentAmount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={currentAmount}
              onChange={(e) => setCurrentAmount(e.target.value)}
              className="fin-input font-mono tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor={`${formId}-deadline`} className="mb-1.5 block text-xs font-semibold text-slate-300">
            Hedef Tarihi <span className="font-normal text-slate-500">(isteğe bağlı)</span>
          </label>
          <input
            id={`${formId}-deadline`}
            name="deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="fin-input font-mono tabular-nums"
          />
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-slate-300">Simge</span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {ICON_OPTIONS.map(({ id, label, icon: Icon }) => {
              const selected = icon === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setIcon(id)}
                  aria-pressed={selected}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-medium transition-all ${
                    selected
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-slate-300">Kart Rengi</span>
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
            {editingGoal ? 'Güncelle' : 'Hedef Oluştur'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
