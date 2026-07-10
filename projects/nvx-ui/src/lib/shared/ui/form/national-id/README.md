# National ID Input

Egyptian national ID input. Accepts digits only (max 14), auto-strips non-digit characters.

## Usage

```html
<app-national-id-input formControlName="nationalId" label="National ID" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input        | Type      | Default           | Description                           |
| ------------ | --------- | ----------------- | ------------------------------------- |
| `label`      | `string`  | —                 | Visible label                         |
| `placeholder`| `string`  | `'xxxxxxxxxxxxxx'`| Placeholder text                      |
| `hint`       | `string`  | —                 | Helper text below the control         |
| `disabled`   | `boolean` | `false`           | Disable the control                   |
| `withError`  | `boolean` | `false`           | Show error visual state (red border)  |

## Validation

The expected pattern is `/^[23]\d{13}$/` (starts with 2 or 3, exactly 14 digits).

## Notes

- `type="tel"`, `inputmode="numeric"`, `maxlength="14"`
- Non-digit characters are removed automatically on input
