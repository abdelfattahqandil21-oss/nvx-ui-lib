# Date Input

Date picker with a custom CDK overlay calendar. Supports keyboard navigation, month/year panels, and a Today button.

## Usage

```html
<app-date-input formControlName="dob" label="Date of Birth" />
<app-date-input formControlName="arrival" [disabledDate]="isPast" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input          | Type                        | Default | Description                           |
| -------------- | --------------------------- | ------- | ------------------------------------- |
| `label`        | `string`                    | —       | Visible label                         |
| `placeholder`  | `string`                    | —       | Placeholder text                      |
| `hint`         | `string`                    | —       | Helper text below the control         |
| `disabled`     | `boolean`                   | `false` | Disable the control                   |
| `withError`    | `boolean`                   | `false` | Show error visual state (red border)  |
| `disabledDate` | `(date: Date) => boolean`   | —       | Callback to disable specific dates    |

## Keyboard Navigation

| Key          | Action                          |
| ------------ | ------------------------------- |
| Arrow keys   | Navigate between days (RTL-aware)|
| Enter        | Select active date              |
| Escape       | Close the picker                |

## Notes

- Auto-focuses the day grid when the panel opens
- Month and year header labels are localized (Arabic / English)
- The Today button selects the current date
