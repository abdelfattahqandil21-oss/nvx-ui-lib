# TranslationService

Manages application language (Arabic/English) and text direction. Automatically sets `lang` and `dir` attributes on `<html>`, persists the choice to `localStorage`, and provides reactive signals for Angular templates.

## Usage

Inject the service and use it in any component:

```typescript
import { TranslationService } from '@core/i18n';

@Component({ ... })
export class MyComponent {
  private i18n = inject(TranslationService);

  label = this.i18n.translate('مرحبا', 'Hello');
}
```

## API

### Signals (reactive, use in templates with `()`)

| Signal         | Type              | Description                        |
| -------------- | ----------------- | ---------------------------------- |
| `currentLang`  | `Signal<'ar' \| 'en'>` | Current language               |
| `dir`          | `Signal<'rtl' \| 'ltr'>` | Text direction               |
| `isRtl`        | `Signal<boolean>` | `true` when language is Arabic     |

### Methods

| Method                              | Description                                |
| ----------------------------------- | ------------------------------------------ |
| `toggle()`                          | Switch between Arabic and English          |
| `setLang(lang: 'ar' \| 'en')`       | Set a specific language                    |
| `translate(ar: string, en: string): string` | Returns the matching translated string based on current language |

## Toggle Example

```typescript
this.i18n.toggle();
```

## Customization

Provide a custom configuration token to change the storage key or default language:

```typescript
import { I18N_CONFIG } from '@core/i18n/i18n.tokens';

bootstrapApplication(App, {
  providers: [
    { provide: I18N_CONFIG, useValue: { storageKey: 'my_lang', defaultLang: 'en' } },
  ],
});
```

## Notes

- Language is persisted in `localStorage` under the configured storage key.
- Sets `document.documentElement.lang` and `document.documentElement.dir` on every change.
- All form and dropdown components are RTL-aware — no extra configuration needed.
