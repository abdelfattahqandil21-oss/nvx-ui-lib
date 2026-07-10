import { Directive, input, output, signal, computed, WritableSignal } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

/** Abstract base class implementing ControlValueAccessor for all form controls. */
@Directive()
export abstract class CvaBase<T> implements ControlValueAccessor {
  /** Auto-incrementing counter for generating unique IDs. */
  protected static uid = 0;
  /** Generates a unique element ID with the given prefix. */
  protected static nextId(prefix: string): string {
    return `${prefix}-${CvaBase.uid++}`;
  }

  /** Visible label text for the control. */
  readonly label = input<string>();
  /** Helper hint text displayed below the control. */
  readonly hint = input<string>();
  /** Whether the control is disabled. Alias for `disabled`. */
  readonly hostDisabled = input(false, { alias: 'disabled' });
  /** Whether to show an error visual state (red border, ring). */
  readonly withError = input(false);
  /** Emitted when the control loses focus. */
  readonly blurred = output<void>();
  /** Emitted when focus state changes — `true` on focus, `false` on blur. */
  readonly focusedChange = output<boolean>();

  /** Callback invoked by Angular forms on value change. */
  protected onChange: (v: T) => void = () => {};
  /** Callback invoked by Angular forms on touch/blur. */
  protected onTouched: () => void = () => {};
  /** Internal disabled state set by Angular via `setDisabledState`. */
  protected readonly _cvaDisabled = signal(false);
  /** Derived disabled state combining the host input and CVA-disabled signal. */
  readonly disabled = computed(() => this.hostDisabled() || this._cvaDisabled());

  /** Writable signal holding the current value. Each subclass must provide its own. */
  abstract value: WritableSignal<T>;

  /** Writes a new value from the forms API into the control. */
  writeValue(v: T): void {
    this.value.set(v ?? this.emptyValue());
  }

  /** Returns the empty/default value for type `T`. Override in subclasses. */
  protected emptyValue(): T {
    return null as T;
  }

  /** Registers the change callback from Angular forms. */
  registerOnChange(fn: (v: T) => void): void { this.onChange = fn; }
  /** Registers the touched callback from Angular forms. */
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  /** Called by Angular forms to enable/disable the control. */
  setDisabledState(isDisabled: boolean): void { this._cvaDisabled.set(isDisabled); }
  /** Handles focus event — emits `true` on `focusedChange`. */
  onFocus(): void { this.focusedChange.emit(true); }
  /** Handles blur event — marks touched and emits `blurred`. */
  onBlur(): void { this.onTouched(); this.blurred.emit(); }
}
