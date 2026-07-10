# Toggle

Boolean on/off switch control.

## Usage

```html
<app-toggle formControlName="agree" label="Accept terms" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input       | Type      | Default | Description                           |
| ----------- | --------- | ------- | ------------------------------------- |
| `label`     | `string`  | —       | Visible label                         |
| `disabled`  | `boolean` | `false` | Disable the control                   |
| `withError` | `boolean` | `false` | Show error visual state (red ring)    |

## Notes

- Uses flexbox `justify-start` / `justify-end` for thumb positioning (no CSS transforms)
