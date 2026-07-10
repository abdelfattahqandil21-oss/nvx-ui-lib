import { ApplicationRef, inject, Injectable, signal } from '@angular/core';
import { VIEW_TRANSITION_CONFIG } from './view-transition.tokens';

/** Root-scoped service that orchestrates the View Transition API with a circle-reveal effect. */
@Injectable({ providedIn: 'root' })
export class ViewTransitionService {
  /** Reference to the Angular application root, used to trigger change detection inside the transition. */
  private readonly appRef = inject(ApplicationRef);
  /** Injected view-transition configuration (e.g. the `disabled` flag). */
  private readonly config = inject(VIEW_TRANSITION_CONFIG);
  /** Internal signal that tracks whether a transition is currently in progress. */
  private readonly _isTransitioning = signal(false);
  /** Read-only signal indicating whether a view transition is active. */
  readonly isTransitioning = this._isTransitioning.asReadonly();

  /** Monotonically increasing id used to discard stale transitions. */
  private transitionId = 0;

  /**
   * Starts a view transition with an optional circle-reveal origin.
   * Falls back to calling the callback directly when the API is unavailable, disabled, or reduced motion is preferred.
   * @param callback - The DOM-update callback to run inside the transition.
   * @param x - Optional x-coordinate of the circle-reveal origin (defaults to viewport center).
   * @param y - Optional y-coordinate of the circle-reveal origin (defaults to viewport center).
   */
  start(callback: () => void, x?: number, y?: number): void {
    if (!document.startViewTransition || this.config.disabled) {
      callback();
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      callback();
      return;
    }

    const id = ++this.transitionId;
    const cx = x ?? window.innerWidth / 2;
    const cy = y ?? window.innerHeight / 2;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const radius = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));

    const root = document.documentElement;
    root.style.setProperty('--x', `${cx}px`);
    root.style.setProperty('--y', `${cy}px`);
    root.style.setProperty('--radius', `${radius}px`);

    this._isTransitioning.set(true);

    const transition = document.startViewTransition(() => {
      callback();
      this.appRef.tick();
    });

    transition.finished.finally(() => {
      this._isTransitioning.set(false);
      if (id === this.transitionId) {
        root.style.removeProperty('--x');
        root.style.removeProperty('--y');
        root.style.removeProperty('--radius');
      }
    });
  }
}