# ViewTransitionService

Wraps the [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API) with a circle-reveal (3D page-flip) effect. Runs a callback containing DOM changes inside a smooth animated transition. Falls back to calling the callback directly when the API is unavailable, disabled, or the user prefers reduced motion.

## Usage

Inject the service and wrap any navigation or state change:

```typescript
import { ViewTransitionService } from '@core/view-transition';

@Component({ ... })
export class MyComponent {
  private viewTransition = inject(ViewTransitionService);

  navigate() {
    this.viewTransition.start(() => {
      // perform DOM changes here (e.g. update a signal, navigate a route)
      this.page.set('next');
    });
  }
}
```

## API

### Signals

| Signal             | Type               | Description                          |
| ------------------ | ------------------ | ------------------------------------ |
| `isTransitioning`  | `Signal<boolean>`  | `true` while a transition is active  |

### Methods

| Method                                       | Description                                    |
| -------------------------------------------- | ---------------------------------------------- |
| `start(fn: () => void, x?: number, y?: number)` | Run DOM updates inside the view transition. Optional `x`, `y` set the circle-reveal origin (defaults to viewport center). |

## Customization

Opt out of transitions entirely by providing a `VIEW_TRANSITION_CONFIG` token:

```typescript
import { VIEW_TRANSITION_CONFIG } from '@core/view-transition/view-transition.tokens';

bootstrapApplication(App, {
  providers: [
    { provide: VIEW_TRANSITION_CONFIG, useValue: { disabled: true } },
  ],
});
```

## Notes

- Uses CSS custom properties `--x`, `--y`, `--radius` to drive the circle-reveal clip animation — define these in your global styles.
- Transition origin defaults to the viewport center when `x`/`y` are not supplied.
- Automatically respects `prefers-reduced-motion: reduce` — no animation runs in that case.
