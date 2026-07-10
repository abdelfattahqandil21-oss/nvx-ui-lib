import { FormControl, FormGroup, ValidatorFn } from '@angular/forms';
import { signal, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

/** Default validation error messages in Arabic and English. */
const DEFAULT_ERRORS: Record<string, { ar: string; en: string }> = {
  required: { ar: 'هذا الحقل مطلوب', en: 'This field is required' },
  email: { ar: 'صيغة البريد الإلكتروني غير صحيحة', en: 'Invalid email format' },
  minlength: { ar: 'القيمة قصيرة جداً', en: 'Value is too short' },
  maxlength: { ar: 'القيمة طويلة جداً', en: 'Value is too long' },
  pattern: { ar: 'القيمة لا تطابق النمط المطلوب', en: 'Value does not match the required pattern' },
  min: { ar: 'القيمة صغيرة جداً', en: 'Value is too low' },
  max: { ar: 'القيمة كبيرة جداً', en: 'Value is too high' },
};

/** Wrapper around a `FormControl` providing reactive signals for validation state, focus, and error messages. */
export class FormField<V = any> {
  /** The underlying Angular form control. */
  readonly control: FormControl<V>;
  /** Whether the control is currently valid. */
  readonly valid: Signal<boolean>;
  /** Whether the control is currently invalid. */
  readonly invalid: Signal<boolean>;
  /** Whether the control has been touched (blurred or marked). */
  readonly touched: Signal<boolean>;
  /** Whether the control has been modified by the user. */
  readonly dirty: Signal<boolean>;
  /** Whether the control currently has focus. */
  readonly focused: Signal<boolean>;
  /** Whether to display error messages (invalid + touched). */
  readonly showError: Signal<boolean>;
  /** Active error message objects derived from the control's errors. */
  readonly activeErrors: Signal<{ ar: string; en: string }[]>;
  /** Hint text extracted from validators (e.g. min/max length). */
  readonly hint: Signal<{ ar: string; en: string } | null>;

  /** Internal signal tracking whether the field has been touched. */
  private readonly touchedSig = signal(false);
  /** Internal signal tracking whether the field has focus. */
  private readonly focusedSig = signal(false);
  /** Signal derived from the control's `statusChanges` observable. */
  private readonly statusSig: Signal<string>;
  /** Signal derived from the control's `valueChanges` observable — triggers `activeErrors` re-evaluation. */
  private readonly valueSig: Signal<V>;

  /**
   * @param initialValue - The starting value for the form control.
   * @param validators - Single validator or array of validators (or null).
   * @param customMessages - Optional overrides / additions to default error messages keyed by error name.
   */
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

  /** Marks the field as touched (called by the directive on host blur). */
  onBlur(): void {
    this.touchedSig.set(true);
  }

  /** Marks the field as focused (called by the directive on host focus). */
  onFocus(): void {
    this.focusedSig.set(true);
  }

  /** Programmatically marks the field as touched. */
  markAsTouched(): void {
    this.touchedSig.set(true);
  }

  /**
   * Inspects validators and returns an informative hint (e.g. min/max length).
   * @returns A bilingual hint object or null if none can be extracted.
   */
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

/** Tuple describing a single form field's configuration: [initialValue, validators, customMessages?]. */
type FieldConfig<V> = [V, ValidatorFn | ValidatorFn[] | null, Record<string, { ar: string; en: string }>?];
/** Maps each key of T to its corresponding FormField instance. */
type FormFields<T> = { [K in keyof T]: FormField<T[K]> };

/**
 * Creates a typed form group from a configuration object.
 * Each key maps to a tuple of [initialValue, validators, customMessages?].
 * Returns the `FormGroup` plus all fields individually, plus a `submit()` method.
 */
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
    /** Marks all fields as touched. Returns `true` if the group is valid, `false` otherwise. */
    submit(): boolean {
      for (const key of Object.keys(fields) as (keyof T)[]) {
        fields[key].markAsTouched();
      }
      if (group.invalid) return false;
      return true;
    },
  } as { group: FormGroup; submit: () => boolean } & { [K in keyof T]: FormField<T[K]> };
}
