# Textarea

Multi-line text input with configurable rows and resize behavior.

## Usage

```html
<app-textarea formControlName="bio" label="Bio" rows="4" />
<app-textarea formControlName="notes" resize="none" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input        | Type                                               | Default      | Description                           |
| ------------ | -------------------------------------------------- | ------------ | ------------------------------------- |
| `label`      | `string`                                           | —            | Visible label                         |
| `placeholder`| `string`                                           | —            | Placeholder text                      |
| `rows`       | `number`                                           | `4`          | Number of visible text rows           |
| `resize`     | `'none' \| 'vertical' \| 'horizontal' \| 'both'`   | `'vertical'` | CSS resize direction                  |
| `hint`       | `string`                                           | —            | Helper text below the control         |
| `disabled`   | `boolean`                                          | `false`      | Disable the control                   |
| `withError`  | `boolean`                                          | `false`      | Show error visual state (red border)  |
