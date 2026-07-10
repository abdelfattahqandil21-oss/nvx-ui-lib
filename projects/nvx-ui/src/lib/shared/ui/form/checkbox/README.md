# Checkbox

Checkbox with optional indeterminate visual state.

## Usage

```html
<app-checkbox formControlName="agree" label="I agree" />
<app-checkbox formControlName="selectAll" label="Select all" [indeterminate]="true" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input           | Type      | Default | Description                               |
| --------------- | --------- | ------- | ----------------------------------------- |
| `label`         | `string`  | —       | Visible label                             |
| `indeterminate` | `boolean` | `false` | Show minus icon instead of check (visual) |
| `disabled`      | `boolean` | `false` | Disable the control                       |
| `withError`     | `boolean` | `false` | Show error visual state (red border)      |
