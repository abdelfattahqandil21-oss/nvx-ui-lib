import { Component, input, signal, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucidePhone } from '@lucide/angular';
import { CvaBase } from 'nvx-ui/core';

@Component({
  selector: 'app-phone-input',
  imports: [LucidePhone],
  templateUrl: './phone-input.component.html',
  styleUrl: './phone-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PhoneInputComponent), multi: true },
  ],
})
/** Phone number input component with automatic digit-only cleaning and 11-character max length. */
export class PhoneInputComponent extends CvaBase<string> {
  /** Placeholder text for the phone input. */
  readonly placeholder = input('01xxxxxxxxx');
  /** Unique element ID generated from a shared counter. */
  readonly inputId = CvaBase.nextId('phone');
  /** Current phone number value (digits only, max 11). */
  readonly value = signal<string>('');
  /** Whether the input currently has focus. */
  readonly focused = signal(false);

  /** Returns empty string as the default value. */
  protected override emptyValue(): string { return ''; }

  /** Handles input — strips non-digit characters and limits to 11 characters. */
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/\D/g, '').slice(0, 11);
    input.value = cleaned;
    this.value.set(cleaned);
    this.onChange(cleaned);
  }

  /** Handles focus — updates the focused signal and delegates to the base class. */
  override onFocus(): void {
    this.focused.set(true);
    super.onFocus();
  }

  /** Handles blur — updates the focused signal and delegates to the base class. */
  override onBlur(): void {
    this.focused.set(false);
    super.onBlur();
  }
}

