# File Input

File upload with drag-and-drop zone, image preview, file name/size display, and remove button.

## Usage

```html
<app-file-input formControlName="avatar" label="Upload Avatar" accept="image/*" />
<app-file-input formControlName="document" accept=".pdf,.doc" />
```

Works with `formControlName`, `createForm`, and `appField`.

## Options

| Input       | Type      | Default | Description                              |
| ----------- | --------- | ------- | ---------------------------------------- |
| `label`     | `string`  | —       | Visible label                            |
| `accept`    | `string`  | —       | File type filter (e.g. `'image/*'`)      |
| `hint`      | `string`  | —       | Helper text below the control            |
| `disabled`  | `boolean` | `false` | Disable the control                      |
| `withError` | `boolean` | `false` | Show error visual state (red border)     |

## Notes

- Single file only (`File | null`)
- Drag-and-drop or click to browse
- Shows image preview for files with an image MIME type
- Displays file name and human-readable size (B / KB / MB)
- Remove button appears after a file is selected
