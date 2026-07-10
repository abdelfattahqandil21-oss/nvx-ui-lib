import { Component, input, signal, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideMinus } from '@lucide/angular';
import { CvaBase } from 'nvx-ui/core';

@Component({
  selector: 'app-checkbox',
  imports: [LucideCheck, LucideMinus],
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CheckboxComponent), multi: true },
  ],
})
/** Checkbox form control supporting checked/unchecked and indeterminate visual states. */
export class CheckboxComponent extends CvaBase<boolean> {
  /** Whether the checkbox shows an indeterminate (minus) visual state. */
  readonly indeterminate = input(false);
  /** Unique element ID generated from a shared counter. */
  readonly inputId = CvaBase.nextId('checkbox');
  /** Current checked state. */
  readonly value = signal(false);

  /** Returns `false` as the default value. */
  protected override emptyValue(): boolean { return false; }

  /** Writes a value from the forms API — coerces to boolean. */
  override writeValue(v: boolean): void {
    this.value.set(!!v);
  }

  /** Toggles the checked state — no-op when disabled. */
  onToggle(): void {
    if (this.disabled()) return;
    const next = !this.value();
    this.value.set(next);
    this.onChange(next);
  }
}

