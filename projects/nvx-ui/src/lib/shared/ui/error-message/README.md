# Error Message Component (`app-error-message`)

Displays translated validation error messages with enter/leave animation.

## Usage

```html
<app-error-message [errors]="nameField.activeErrors()" [visible]="nameField.showError()" />
```

## Inputs

| Input     | Type                    | Default | Description |
|-----------|-------------------------|---------|-------------|
| `errors`  | `{ar: string, en: string}[]` | `[]` | Array of bilingual error objects |
| `visible` | `boolean`               | `false` | Whether to show the error container |

## Notes

- Uses `TranslationService` internally to render the correct language
- Each error is rendered in the current locale (Arabic or English)
- Animates in/out when `visible` changes
