# Form System (`createForm` + `FormField` + `appField`)

A reactive form helper that builds a typed form group with per-field validation signals and auto-wired blur/focus events.

## Usage

```typescript
import { createForm } from '@shared/ui/form/field';

fields = createForm({
  name: ['', Validators.required],
  email: ['', [Validators.required, Validators.email]],
  age: [0, [Validators.min(18), Validators.max(99)]],
});
```

### Template

```html
<form [formGroup]="fields.group" (ngSubmit)="onSubmit()">
  <app-input formControlName="name" appField="fields.name" />
  <app-error-message [errors]="fields.name.activeErrors()" />
  <app-input formControlName="email" appField="fields.email" />
  <app-input formControlName="age" type="number" appField="fields.age" />
  <button type="submit">Submit</button>
</form>
```

### Submit

```typescript
onSubmit(): void {
  if (!fields.submit()) return;
  // fields.group.value is valid here
}
```

## API

### `createForm(config)`

| Param    | Type | Description |
|----------|------|-------------|
| `config` | `{ [key]: [initialValue, validators?, customMessages?] }` | Field definitions |

Returns `{ group: FormGroup, submit(): boolean } & { [K in keyof T]: FormField<T[K]> }`

### `FormField<V>`

| Signal / Method         | Returns                     | Description |
|-------------------------|-----------------------------|-------------|
| `.value`                | `Signal<V>`                 | Current control value |
| `.valid`                | `Signal<boolean>`           | Control is valid |
| `.invalid`              | `Signal<boolean>`           | Control is invalid |
| `.touched`              | `Signal<boolean>`           | Control has been touched |
| `.dirty`                | `Signal<boolean>`           | Control has been modified |
| `.focused`              | `Signal<boolean>`           | Control has focus |
| `.showError`            | `Signal<boolean>`           | Should display errors (invalid + touched) |
| `.activeErrors()`       | `Signal<{ar, en}[]>`        | Active error messages |
| `.hint()`               | `Signal<{ar, en} \| null>`  | Hint from validators (e.g. minlength) |
| `.onBlur()`             | —                           | Mark as touched (called by directive) |
| `.onFocus()`            | —                           | Mark as focused (called by directive) |
| `.markAsTouched()`      | —                           | Programmatically mark as touched |

### `appField` Directive

Applied as an attribute on form control components (`app-input`, `app-phone-input`, `app-national-id-input`, `app-textarea`, `app-toggle`, `app-date-input`, `app-file-input`). Accepts a `FormField` instance and auto-wires `blur`/`focus` events.

```html
<app-input appField="fields.name" />
```

Can also reference a standalone `FormField`:

```typescript
myField = new FormField('', Validators.required);
```

```html
<app-input [appField]="myField" />
```

## Custom Error Messages

Override default messages per field:

```typescript
fields = createForm({
  phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)], {
    required: { ar: 'رقم الهاتف مطلوب', en: 'Phone is required' },
    pattern: { ar: 'يجب أن يكون 10 أرقام', en: 'Must be 10 digits' },
  }],
});
```

## Supported Host Components

- `app-input`
- `app-phone-input`
- `app-national-id-input`
- `app-textarea`
- `app-toggle`
- `app-date-input`
- `app-file-input`
