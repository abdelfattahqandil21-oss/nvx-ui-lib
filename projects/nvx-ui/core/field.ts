import { FormControl, FormGroup, ValidatorFn } from '@angular/forms';
import { signal, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

const DEFAULT_ERRORS: Record<string, { ar: string; en: string }> = {
  required: { ar: 'هذا الحقل مطلوب', en: 'This field is required' },
  email: { ar: 'صيغة البريد الإلكتروني غير صحيحة', en: 'Invalid email format' },
  minlength: { ar: 'القيمة قصيرة جداً', en: 'Value is too short' },
  maxlength: { ar: 'القيمة طويلة جداً', en: 'Value is too long' },
  pattern: { ar: 'القيمة لا تطابق النمط المطلوب', en: 'Value does not match the required pattern' },
  min: { ar: 'القيمة صغيرة جداً', en: 'Value is too low' },
  max: { ar: 'القيمة كبيرة جداً', en: 'Value is too high' },
};

export class FormField<V = any> {
  readonly control: FormControl<V>;
  readonly valid: Signal<boolean>;
  readonly invalid: Signal<boolean>;
  readonly touched: Signal<boolean>;
  readonly dirty: Signal<boolean>;
  readonly focused: Signal<boolean>;
  readonly showError: Signal<boolean>;
  readonly activeErrors: Signal<{ ar: string; en: string }[]>;
  readonly hint: Signal<{ ar: string; en: string } | null>;

  private readonly touchedSig = signal(false);
  private readonly focusedSig = signal(false);
  private readonly statusSig: Signal<string>;
  private readonly valueSig: Signal<V>;

  constructor(
    initialValue: V,
    validators: ValidatorFn | ValidatorFn[] | null,
    customMessages?: Record<string, { ar: string; en: string }>,
  ) {
    this.hint = signal(FormField.extractHint(validators)).asReadonly();
    this.control = new FormControl(initialValue, validators) as FormControl<V>;
    this.statusSig = toSignal(this.control.statusChanges, { initialValue: this.control.status });
    this.valueSig = toSignal(this.control.valueChanges, { initialValue: this.control.value as V });

    const allMessages = { ...DEFAULT_ERRORS, ...customMessages };

    this.valid = computed(() => this.control.valid);
    this.invalid = computed(() => this.statusSig() === 'INVALID');
    this.touched = computed(() => this.control.touched || this.touchedSig());
    this.dirty = computed(() => this.control.dirty);
    this.focused = this.focusedSig.asReadonly();
    this.showError = computed(() => this.invalid() && this.touched());

    this.activeErrors = computed(() => {
      this.valueSig();
      const result: { ar: string; en: string }[] = [];
      if (this.control.errors) {
        for (const key of Object.keys(this.control.errors)) {
          const msg = allMessages[key];
          if (msg) {
            result.push(msg);
          } else {
            result.push({ ar: `قيمة غير صالحة (${key})`, en: `Invalid value (${key})` });
          }
        }
      }
      return result;
    });
  }

  onBlur(): void {
    this.touchedSig.set(true);
  }

  onFocus(): void {
    this.focusedSig.set(true);
  }

  markAsTouched(): void {
    this.touchedSig.set(true);
  }

  private static extractHint(validators: ValidatorFn | ValidatorFn[] | null): { ar: string; en: string } | null {
    const list = validators ? (Array.isArray(validators) ? validators : [validators]) : [];
    for (const v of list) {
      try {
        const err = v({ value: '' } as any);
        if (err?.['minlength']?.requiredLength) {
          const n = err['minlength'].requiredLength;
          return { ar: `على الأقل ${n} أحرف`, en: `At least ${n} characters` };
        }
        if (err?.['maxlength']?.requiredLength) {
          const n = err['maxlength'].requiredLength;
          return { ar: `على الأكثر ${n} أحرف`, en: `At most ${n} characters` };
        }
      } catch { /* skip */ }
    }
    return null;
  }
}

type FieldConfig<V> = [V, ValidatorFn | ValidatorFn[] | null, Record<string, { ar: string; en: string }>?];
type FormFields<T> = { [K in keyof T]: FormField<T[K]> };

export function createForm<T extends Record<string, any>>(
  config: { [K in keyof T]: FieldConfig<T[K]> },
) {
  const fields = {} as FormFields<T>;
  const controls: { [K in keyof T]: FormControl<T[K]> } = {} as any;

  for (const key of Object.keys(config) as (keyof T)[]) {
    const [initialValue, validators, customMessages] = config[key];
    const field = new FormField(initialValue, validators, customMessages);
    fields[key] = field;
    controls[key] = field.control;
  }

  const group = new FormGroup(controls);

  return {
    group,
    ...fields,
    submit(): boolean {
      for (const key of Object.keys(fields) as (keyof T)[]) {
        fields[key].markAsTouched();
      }
      if (group.invalid) return false;
      return true;
    },
  } as { group: FormGroup; submit: () => boolean } & { [K in keyof T]: FormField<T[K]> };
}
