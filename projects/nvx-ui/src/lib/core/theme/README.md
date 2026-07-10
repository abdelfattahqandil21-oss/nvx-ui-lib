# ThemeService

Manages application color theme (dark/light mode). Toggles the `.dark` class on `<html>`, persists the preference to `localStorage`, and respects the system `prefers-color-scheme` setting on first load.

## Usage

Inject the service and use it in any component:

```typescript
import { ThemeService } from '@core/theme';

@Component({ ... })
export class MyComponent {
  private theme = inject(ThemeService);
}
```

## API

### Signals (reactive, use in templates with `()`)

| Signal          | Type               | Description                         |
| --------------- | ------------------ | ----------------------------------- |
| `currentTheme`  | `Signal<'light' \| 'dark'>` | Current theme              |
| `isDark`        | `Signal<boolean>`  | `true` when dark mode is active      |

### Methods

| Method                        | Description                    |
| ----------------------------- | ------------------------------ |
| `toggle()`                    | Switch between light and dark  |
| `setTheme(theme: 'light' \| 'dark')` | Set a specific theme    |

## Toggle Example

```typescript
this.theme.toggle();
```

## Notes

- Theme is persisted in `localStorage` under the key `nvx_theme`.
- Adds or removes the `.dark` class on `document.documentElement` — use it to scope your Tailwind or CSS dark-mode styles.
- Defaults to system preference (`prefers-color-scheme: dark`) when no stored value exists.
