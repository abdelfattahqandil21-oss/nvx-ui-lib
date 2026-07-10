import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslationService } from '../../../core/i18n/i18n.service';
import { ViewTransitionService } from '../../../core/view-transition/view-transition.service';
import { LucideLanguages } from '@lucide/angular';

@Component({
  selector: 'app-lang-toggle',
  imports: [LucideLanguages],
  templateUrl: 'lang-toggle.component.html',
  changeDetection : ChangeDetectionStrategy.OnPush
})
export class LangToggleComponent {
  readonly t = inject(TranslationService);
  private readonly viewTransition = inject(ViewTransitionService);

  toggle(event: MouseEvent): void {
    this.viewTransition.start(() => this.t.toggle(), event.clientX, event.clientY);
  }
}