import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { ThemeService } from '../../../core/theme/theme.service';
import { ViewTransitionService } from '../../../core/view-transition/view-transition.service';
import { LucideSun, LucideMoon } from '@lucide/angular';

@Component({
  selector: 'app-theme-toggle',
  imports: [LucideSun, LucideMoon],
  templateUrl: 'theme-toggle.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeToggleComponent {
  readonly theme = inject(ThemeService);
  private readonly viewTransition = inject(ViewTransitionService);

  toggle(event: MouseEvent): void {
    this.viewTransition.start(() => this.theme.toggle(), event.clientX, event.clientY);
  }
}
