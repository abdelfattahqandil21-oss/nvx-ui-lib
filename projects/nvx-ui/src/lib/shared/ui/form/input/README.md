# Input

Text/password input with prefix/suffix slots and optional password visibility toggle.

## Usage

```html
<app-input formControlName="name" label="Full Name" placeholder="Enter name" />
<app-input type="password" formControlName="pass" label="Password" [showPasswordToggle]="true" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input              | Type                        | Default  | Description                              |
| ------------------ | --------------------------- | -------- | ---------------------------------------- |
| `type`             | `'text' \| 'password'`      | `'text'` | Input type                               |
| `label`            | `string`                    | —        | Visible label                            |
| `placeholder`      | `string`                    | —        | Placeholder text                         |
| `hint`             | `string`                    | —        | Helper text below the control            |
| `disabled`         | `boolean`                   | `false`  | Disable the control                      |
| `autocomplete`     | `string`                    | `'on'`   | `autocomplete` attribute value           |
| `showPasswordToggle` | `boolean`                | `false`  | Show eye toggle button for password type |
| `withError`        | `boolean`                   | `false`  | Show error visual state (red border)     |

## Slots

- `slot="prefix"` — content before the input
- `slot="suffix"` — content after the input (but before the eye toggle for passwords)
