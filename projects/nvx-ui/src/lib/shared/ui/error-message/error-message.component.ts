import { Component, input, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslationService } from '../../../core/i18n/i18n.service';

@Component({
  selector: 'app-error-message',
  templateUrl: './error-message.component.html',
  styleUrl: './error-message.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Displays a list of translated validation error messages with enter/leave animation. */
export class ErrorMessageComponent {
  /** Injected translation service for converting bilingual messages. */
  private readonly t = inject(TranslationService);

  /** Array of error message objects with Arabic and English text. */
  readonly errors = input<{ ar: string; en: string }[]>([]);
  /** Whether the error container is visible. */
  readonly visible = input(false);

  /** Translated error messages in the current locale. */
  protected readonly messages = computed(() =>
    this.errors().map((e) => this.t.translate(e.ar, e.en)),
  );
}
