import { Component, input, signal, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CvaBase } from 'nvx-ui/core';

@Component({
  selector: 'app-toggle',
  standalone: true,
  templateUrl: './toggle.component.html',
  styleUrl: './toggle.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ToggleComponent), multi: true },
  ],
})
/** Toggle switch (boolean) form control. */
export class ToggleComponent extends CvaBase<boolean> {
  /** Unique element ID generated from a shared counter. */
  readonly inputId = CvaBase.nextId('toggle');
  /** Current toggle state. */
  readonly value = signal(false);

  /** Returns `false` as the default value. */
  protected override emptyValue(): boolean { return false; }

  /** Toggles the value — no-op when disabled. */
  toggle(): void {
    if (this.disabled()) return;
    const next = !this.value();
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }
}

