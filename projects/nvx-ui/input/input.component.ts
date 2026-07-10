import { Component, input, signal, computed, forwardRef, ChangeDetectionStrategy, booleanAttribute, viewChild, ElementRef, inject } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideEye, LucideEyeOff, LucideX } from '@lucide/angular';
import { CvaBase, TranslationService } from 'nvx-ui/core';

@Component({
  selector: 'app-input',
  imports: [LucideEye, LucideEyeOff, LucideX],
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
export class InputComponent extends CvaBase<string> {
  protected readonly t = inject(TranslationService);

  readonly type = input<'text' | 'password'>('text');
  readonly placeholder = input<string>();
  readonly userClass = input<string>('', { alias: 'class' });
  readonly showPasswordToggle = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly autocomplete = input('on');
  readonly inputId = CvaBase.nextId('input');
  readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  readonly value = signal<string>('');
  readonly touched = signal(false);
  readonly focused = signal(false);
  readonly passwordVisible = signal(false);
  readonly logs = signal<{ time: string; label: string; value: string; extra: string }[]>([]);

  readonly effectiveType = computed(() =>
    this.type() === 'password' && this.passwordVisible() ? 'text' : this.type(),
  );

  protected override emptyValue(): string { return ''; }

  private pushLog(label: string, extra = ''): void {
    const entry = { time: new Date().toISOString(), label, value: this.value(), extra };
    if (typeof console !== 'undefined') {
      console.log(`[Input] ${label}${extra ? ` (${extra})` : ''} | value="${this.value()}"`);
    }
    this.logs.update((l) => [...l.slice(-49), entry]);
  }

  override writeValue(v: string): void {
    super.writeValue(v);
    this.pushLog('writeValue');
  }

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.onChange(val);
    this.pushLog('input');
  }

  override onFocus(): void {
    this.focused.set(true);
    super.onFocus();
    this.pushLog('focus');
  }

  override onBlur(): void {
    this.focused.set(false);
    this.touched.set(true);
    super.onBlur();
    this.focusedChange.emit(false);
    this.pushLog('blur');
  }

  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set('');
    this.onChange('');
    this.inputEl()?.nativeElement.focus();
  }

  togglePassword(event: MouseEvent): void {
    event.stopPropagation();
    this.passwordVisible.update((v) => !v);
    this.pushLog('togglePassword', this.passwordVisible() ? 'visible' : 'hidden');
  }
}
