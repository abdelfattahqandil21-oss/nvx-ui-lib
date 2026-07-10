import { Directive, input, output, signal, computed, WritableSignal } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

@Directive()
export abstract class CvaBase<T> implements ControlValueAccessor {
  protected static uid = 0;
  protected static nextId(prefix: string): string {
    return `${prefix}-${CvaBase.uid++}`;
  }

  readonly label = input<string>();
  readonly hint = input<string>();
  readonly hostDisabled = input(false, { alias: 'disabled' });
  readonly withError = input(false);
  readonly errorId = input<string>();
  readonly required = input(false);
  readonly blurred = output<void>();
  readonly focusedChange = output<boolean>();

  protected onChange: (v: T) => void = () => {};
  protected onTouched: () => void = () => {};
  protected readonly _cvaDisabled = signal(false);
  readonly disabled = computed(() => this.hostDisabled() || this._cvaDisabled());

  abstract value: WritableSignal<T>;

  writeValue(v: T): void {
    this.value.set(v ?? this.emptyValue());
  }

  protected emptyValue(): T {
    return null as T;
  }

  registerOnChange(fn: (v: T) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this._cvaDisabled.set(isDisabled); }
  onFocus(): void { this.focusedChange.emit(true); }
  onBlur(): void { this.onTouched(); this.blurred.emit(); }
}
