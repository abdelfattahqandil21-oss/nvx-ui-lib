# Radio Group

Radio button group with individual options.

## Usage

```html
<app-radio-group formControlName="gender" label="Gender">
  <app-radio-option value="male" label="Male" />
  <app-radio-option value="female" label="Female" />
  <app-radio-option value="other" label="Other" disabled />
</app-radio-group>
```

Works with `formControlName`, `createForm`, and `appField`.

## RadioGroup Options

| Input       | Type      | Default | Description                           |
| ----------- | --------- | ------- | ------------------------------------- |
| `label`     | `string`  | —       | Visible label                         |
| `disabled`  | `boolean` | `false` | Disable all options                   |
| `withError` | `boolean` | `false` | Show error visual state (red border)  |

## RadioOption Options

| Input      | Type      | Default | Description                   |
| ---------- | --------- | ------- | ----------------------------- |
| `value`    | `any`     | —       | Value when selected           |
| `label`    | `string`  | —       | Display label                 |
| `disabled` | `boolean` | `false` | Disable this specific option  |

## Notes

- Options are laid out vertically
- `disabled` on the group disables all options; `disabled` on an option disables only that one
