import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslationService, ViewTransitionService } from 'nvx-ui/core';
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
