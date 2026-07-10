# Dropdown Component (`app-dropdown`)

Searchable select dropdown with keyboard navigation, CDK overlay, and i18n labels.

## Usage

```html
<app-dropdown [data]="countries" [transform]="toOption" placeholder="Select country" />
```

Where `toOption` maps your data to `DropdownOption`:

```typescript
type DropdownOption = { value: any; labelAr: string; labelEn: string; disabled?: boolean };

toOption = (country: Country): DropdownOption => ({
  value: country.code,
  labelAr: country.nameAr,
  labelEn: country.nameEn,
});
```

Or pass `options` directly:

```html
<app-dropdown [options]="myOptions" />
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
| `disabled`          | `boolean`                         | Disables the dropdown |

## Outputs

| Output         | Type              | Description |
|----------------|-------------------|-------------|
| `valueChange`  | `EventEmitter<any>` | Emits selected value |
| `openedChange` | `EventEmitter<boolean>` | Emits open/close state |

## Configuration

Provide global defaults via `DROPDOWN_CONFIG` token:

```typescript
providers: [
  { provide: DROPDOWN_CONFIG, useValue: { debounceTime: 200 } },
]
```

## Features

- Keyboard navigation (ArrowUp/Down, Enter, Escape, Tab)
- Filter-as-you-type search (matches Arabic & English labels)
- CDK overlay panel with backdrop
- Disabled options support
