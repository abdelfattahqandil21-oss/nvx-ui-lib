# Multiselect Component (`app-multiselect`)

Multi-select with checkbox options, chips display, overflow count, search, and keyboard navigation.

## Usage

```html
<app-multiselect [data]="roles" [transform]="toOption" placeholder="Select roles" />
```

Where `toOption` maps your data to `DropdownOption`:

```typescript
type DropdownOption = { value: any; labelAr: string; labelEn: string; disabled?: boolean };

toOption = (role: Role): DropdownOption => ({
  value: role.id,
  labelAr: role.nameAr,
  labelEn: role.nameEn,
});
```

Or pass `options` directly:

```html
<app-multiselect [options]="myOptions" />
```

## Inputs

| Input               | Type                              | Description |
|---------------------|-----------------------------------|-------------|
| `data`              | `any[] \| null`                   | Raw data array |
| `transform`         | `(item) => DropdownOption \| null`| Maps data items to options |
| `options`           | `DropdownOption[]`                | Static options (used when no data/transform) |
| `placeholder`       | `string`                          | Trigger button placeholder |
| `searchPlaceholder` | `string`                          | Search input placeholder (i18n fallback) |
| `notFoundText`      | `string`                          | Text when no search results (i18n fallback) |
| `disabled`          | `boolean`                         | Disables the multiselect |

## Outputs

| Output         | Type                 | Description |
|----------------|----------------------|-------------|
| `valueChange`  | `EventEmitter<any[]>` | Emits array of selected values |
| `openedChange` | `EventEmitter<boolean>` | Emits open/close state |

## Configuration

Provide global defaults via `MULTISELECT_CONFIG` token:

```typescript
providers: [
  { provide: MULTISELECT_CONFIG, useValue: { maxDisplayItems: 3, debounceTime: 200 } },
]
```

| Config Option     | Default | Description |
|-------------------|---------|-------------|
| `maxDisplayItems` | `2`     | Max chips shown before "+N more" |
| `debounceTime`    | `150`   | Search debounce in ms |

## Features

- Checkbox toggling per option
- Selected items shown as removable chips with "+N" overflow
- Keyboard navigation (ArrowUp/Down, Enter to toggle, Escape, Tab)
- Filter-as-you-type search (matches Arabic & English labels)
- CDK overlay panel with backdrop
- Disabled options support
