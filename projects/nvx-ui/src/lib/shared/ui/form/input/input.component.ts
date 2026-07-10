import { Component, input, signal, computed, forwardRef, ChangeDetectionStrategy, booleanAttribute } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { CvaBase } from '../cva-base';

@Component({
  selector: 'app-input',
  imports: [LucideEye, LucideEyeOff],
  templateUrl: './input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
/** Text input component supporting text/password types, with optional password visibility toggle. */
export class InputComponent extends CvaBase<string> {
  /** Input type — `'text'` or `'password'`. */
  readonly type = input<'text' | 'password'>('text');
  /** Placeholder text shown when the input is empty. */
  readonly placeholder = input<string>();
  /** Custom CSS classes forwarded to the container div (via `class` attribute). */
  readonly userClass = input<string>('', { alias: 'class' });
  /** Whether to show a toggle button for password visibility. */
  readonly showPasswordToggle = input(false, { transform: booleanAttribute });
  /** Autocomplete attribute value for the input element. */
  readonly autocomplete = input('on');
  /** Unique element ID generated from a shared counter. */
  readonly inputId = CvaBase.nextId('input');

  /** Current input value. */
  readonly value = signal<string>('');
  /** Whether the input has been blurred at least once. */
  readonly touched = signal(false);
  /** Whether the input currently has focus. */
  readonly focused = signal(false);
  /** Whether the password is currently visible (only used when `type` is `'password'`). */
  readonly passwordVisible = signal(false);
  /** Rolling log of recent interaction events (keeps last 50). */
  readonly logs = signal<{ time: string; label: string; value: string; extra: string }[]>([]);

  /** Resolved input type — returns `'text'` when password visibility is toggled on. */
  readonly effectiveType = computed(() =>
    this.type() === 'password' && this.passwordVisible() ? 'text' : this.type(),
  );

  /** Returns empty string as the default value. */
  protected override emptyValue(): string { return ''; }

  /** Pushes a log entry and optionally writes to the console. */
  private pushLog(label: string, extra = ''): void {
    const entry = { time: new Date().toISOString(), label, value: this.value(), extra };
    if (typeof console !== 'undefined') {
      console.log(`[Input] ${label}${extra ? ` (${extra})` : ''} | value="${this.value()}"`);
    }
    this.logs.update((l) => [...l.slice(-49), entry]);
  }

  /** Writes a value from the forms API and logs the event. */
  override writeValue(v: string): void {
    super.writeValue(v);
    this.pushLog('writeValue');
  }

  /** Handles user input — updates the value signal and propagates the change. */
  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.onChange(val);
    this.pushLog('input');
  }

  /** Handles focus — updates internal state and emits focus change. */
  override onFocus(): void {
    this.focused.set(true);
    super.onFocus();
    this.pushLog('focus');
  }

  /** Handles blur — updates internal state, marks touched, emits blur. */
  override onBlur(): void {
    this.focused.set(false);
    this.touched.set(true);
    super.onBlur();
    this.focusedChange.emit(false);
    this.pushLog('blur');
  }

  /** Toggles password visibility and prevents the click from propagating. */
  togglePassword(event: MouseEvent): void {
    event.stopPropagation();
    this.passwordVisible.update((v) => !v);
    this.pushLog('togglePassword', this.passwordVisible() ? 'visible' : 'hidden');
  }
}
