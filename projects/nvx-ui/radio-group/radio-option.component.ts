import { Component, input, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { RadioGroupComponent } from './radio-group.component';

@Component({
  selector: 'app-radio-option',
  templateUrl: './radio-option.component.html',
  styleUrl: './radio-option.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioOptionComponent {
  /** The parent radio group instance injected from the DOM tree. */
  protected readonly group = inject(RadioGroupComponent);

  /** The value this option represents. */
  readonly value = input<any>();

  /** The display label shown next to the radio circle. */
  readonly label = input<string>();

  /** Whether this option is disabled. */
  readonly disabled = input(false);

  /** Whether this option matches the group's currently selected value. */
  readonly checked = computed(() => this.group.value() === this.value());

  /** Called when the user selects this option. Delegates to the parent group's `select` method if not disabled. */
  onSelect(): void {
    if (this.disabled()) return;
    this.group.select(this.value());
  }
}

