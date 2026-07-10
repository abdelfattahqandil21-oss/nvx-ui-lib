import { Directive, input, OnInit, OnDestroy, Host, Optional } from '@angular/core';
import { InputComponent } from './input/input.component';
import { PhoneInputComponent } from './phone/phone-input.component';
import { NationalIdInputComponent } from './national-id/national-id-input.component';
import { TextareaComponent } from './textarea/textarea.component';
import { ToggleComponent } from './toggle/toggle.component';
import { DateInputComponent } from './date-input/date-input.component';
import { FileInputComponent } from './file-input/file-input.component';
import { FormField } from './field';
import { OutputEmitterRef } from '@angular/core';

/** Bridges a `FormField` instance with a form control host component, wiring blur/focus events. */
@Directive({
  selector: 'app-input[appField], app-phone-input[appField], app-national-id-input[appField], app-textarea[appField], app-toggle[appField], app-date-input[appField], app-file-input[appField]',
  standalone: true,
})
export class FormFieldDirective implements OnInit, OnDestroy {
  /** The `FormField` instance to connect. Provided via the `appField` attribute. */
  readonly field = input<FormField | undefined>(undefined, { alias: 'appField' });
  /** Holds active subscriptions so they can be cleaned up on destroy. */
  private subs: { unsubscribe: () => void }[] = [];

  /** The host component instance (resolved via DI). */
  private host: { blurred: OutputEmitterRef<void>; focusedChange: OutputEmitterRef<boolean> };

  /**
   * Resolves the host component from the available form control components.
   * Exactly one of the optional host parameters should be present.
   */
  constructor(
    @Host() @Optional() input?: InputComponent,
    @Host() @Optional() phoneInput?: PhoneInputComponent,
    @Host() @Optional() nationalIdInput?: NationalIdInputComponent,
    @Host() @Optional() textarea?: TextareaComponent,
    @Host() @Optional() toggle?: ToggleComponent,
    @Host() @Optional() dateInput?: DateInputComponent,
    @Host() @Optional() fileInput?: FileInputComponent,
  ) {
    this.host = (input ?? phoneInput ?? nationalIdInput ?? textarea ?? toggle ?? dateInput ?? fileInput)!;
  }

  /** Subscribes to the host's blur and focus events to update the `FormField`. */
  ngOnInit(): void {
    const f = this.field();
    if (!f || !this.host) return;
    this.subs.push(
      this.host.blurred.subscribe(() => f.onBlur()),
      this.host.focusedChange.subscribe((v) => {
        if (v) f.onFocus();
      }),
    );
  }

  /** Unsubscribes all event bindings. */
  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }
}
