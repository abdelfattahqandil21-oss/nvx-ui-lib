# Phone Input

Egyptian phone number input. Accepts digits only (max 11), auto-strips non-digit characters.

## Usage

```html
<app-phone-input formControlName="phone" label="Phone" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input        | Type      | Default           | Description                           |
| ------------ | --------- | ----------------- | ------------------------------------- |
| `label`      | `string`  | —                 | Visible label                         |
| `placeholder`| `string`  | `'01xxxxxxxxx'`   | Placeholder text                      |
| `hint`       | `string`  | —                 | Helper text below the control         |
| `disabled`   | `boolean` | `false`           | Disable the control                   |
| `withError`  | `boolean` | `false`           | Show error visual state (red border)  |

## Validation

The expected pattern is `/^01[0125]\d{8}$/` (Egyptian mobile numbers starting with 010, 011, 012, or 015).

## Notes

- `type="tel"`, `inputmode="numeric"`, `maxlength="11"`
- Non-digit characters are removed automatically on input
