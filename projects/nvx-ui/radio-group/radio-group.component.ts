import { Component, signal, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CvaBase } from 'nvx-ui/core';

@Component({
  selector: 'app-radio-group',
  templateUrl: './radio-group.component.html',
  styleUrl: './radio-group.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RadioGroupComponent), multi: true },
  ],
})
export class RadioGroupComponent extends CvaBase<any> {
  /** Auto-generated unique name for the group, used as the `name` attribute on radio inputs. */
  readonly name = CvaBase.nextId('radio-group');

  /** The currently selected value within the group. */
  readonly value = signal<any>(undefined);

  /**
   * Writes a new value to the control (called by the ControlValueAccessor API).
   * @param v The value to set.
   */
  override writeValue(v: any): void {
    this.value.set(v);
  }

  /**
   * Selects a value: updates the internal signal and propagates the change to the form control.
   * Does nothing when the group is disabled.
   * @param val The value to select.
   */
  select(val: any): void {
    if (this.disabled()) return;
    this.value.set(val);
    this.onChange(val);
  }
}

