import { Component, input, signal, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CvaBase } from 'nvx-ui/core';

@Component({
  selector: 'app-textarea',
  standalone: true,
  templateUrl: './textarea.component.html',
  styleUrl: './textarea.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextareaComponent), multi: true },
  ],
})
/** Textarea form control with configurable rows and resize behaviour. */
export class TextareaComponent extends CvaBase<string> {
  /** Placeholder text shown when the textarea is empty. */
  readonly placeholder = input<string>();
  /** Number of visible text rows. */
  readonly rows = input(4);
  /** CSS resize direction. */
  readonly resize = input<'none' | 'vertical' | 'horizontal' | 'both'>('vertical');
  /** Unique element ID generated from a shared counter. */
  readonly inputId = CvaBase.nextId('textarea');
  /** Current textarea value. */
  readonly value = signal<string>('');

  /** Returns empty string as the default value. */
  protected override emptyValue(): string { return ''; }

  /** Handles user input — updates the value signal and propagates the change. */
  onInput(event: Event): void {
    const val = (event.target as HTMLTextAreaElement).value;
    this.value.set(val);
    this.onChange(val);
  }
}

