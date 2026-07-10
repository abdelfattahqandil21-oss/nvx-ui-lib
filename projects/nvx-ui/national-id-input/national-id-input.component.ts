import { Component, input, signal, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideIdCard } from '@lucide/angular';
import { CvaBase } from 'nvx-ui/core';

@Component({
  selector: 'app-national-id-input',
  imports: [LucideIdCard],
  templateUrl: './national-id-input.component.html',
  styleUrl: './national-id-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NationalIdInputComponent), multi: true },
  ],
})
/** National ID input component with automatic digit-only cleaning and 14-character max length. */
export class NationalIdInputComponent extends CvaBase<string> {
  /** Placeholder text for the national ID input. */
  readonly placeholder = input('xxxxxxxxxxxxxxxx');
  /** Unique element ID generated from a shared counter. */
  readonly inputId = CvaBase.nextId('national-id');
  /** Current national ID value (digits only, max 14). */
  readonly value = signal<string>('');

  /** Returns empty string as the default value. */
  protected override emptyValue(): string { return ''; }

  /** Handles input — strips non-digit characters and limits to 14 characters. */
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/\D/g, '').slice(0, 14);
    input.value = cleaned;
    this.value.set(cleaned);
    this.onChange(cleaned);
  }
}

