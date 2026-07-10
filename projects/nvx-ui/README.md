# nvx-ui

Angular component library — Arabic/English, Tailwind v4, i18n, dark mode, RTL, reactive forms, CDK Overlay.

## Install

```bash
npm install nvx-ui
npm install tailwindcss @tailwindcss/postcss postcss
```

## Setup

```css
/* src/styles.css */
@import "nvx-ui/index.css";
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
@theme {
  --color-surface: oklch(100% 0 0);
  --color-text: oklch(14.48% 0 0);
  --color-border: oklch(87% 0 0);
  --color-primary: oklch(0.62 0.24 30);
  --color-danger: oklch(0.64 0.28 210);
}
```

## Usage (recommended — tree-shakeable)

Import only what you need from individual entry points:

```typescript
import { InputComponent } from 'nvx-ui/input';
import { ToggleComponent } from 'nvx-ui/toggle';
import { CheckboxComponent } from 'nvx-ui/checkbox';
import { TextareaComponent } from 'nvx-ui/textarea';
import { PhoneInputComponent } from 'nvx-ui/phone-input';
import { NationalIdInputComponent } from 'nvx-ui/national-id-input';
import { RadioGroupComponent, RadioOptionComponent } from 'nvx-ui/radio-group';
import { FileInputComponent } from 'nvx-ui/file-input';
import { ErrorMessageComponent } from 'nvx-ui/error-message';
import { LangToggleComponent } from 'nvx-ui/lang-toggle';
import { ThemeToggleComponent } from 'nvx-ui/theme-toggle';
import { createForm } from 'nvx-ui/forms';

// Components that need @angular/cdk:
import { DropdownComponent } from 'nvx-ui/dropdown';
import { DateInputComponent } from 'nvx-ui/date-input';
import { MultiselectComponent } from 'nvx-ui/multiselect';
```

## Usage (quick — all components)

```typescript
import {
  createForm, InputComponent, PhoneInputComponent, NationalIdInputComponent,
  TextareaComponent, ToggleComponent, CheckboxComponent,
  RadioGroupComponent, RadioOptionComponent, DateInputComponent,
  FileInputComponent, DropdownComponent, MultiselectComponent,
  ErrorMessageComponent, FormFieldDirective,
  LangToggleComponent, ThemeToggleComponent,
  TranslationService, ThemeService, ViewTransitionService,
} from 'nvx-ui';
```

## Entry points

| Import | CDK | Size |
|--------|-----|------|
| `nvx-ui` (barrel) | ✅ | 157 KB |
| `nvx-ui/input` | ❌ | 15 KB |
| `nvx-ui/toggle` | ❌ | 9 KB |
| `nvx-ui/checkbox` | ❌ | 9 KB |
| `nvx-ui/textarea` | ❌ | 9 KB |
| `nvx-ui/phone-input` | ❌ | 10 KB |
| `nvx-ui/national-id-input` | ❌ | 9 KB |
| `nvx-ui/radio-group` | ❌ | 11 KB |
| `nvx-ui/file-input` | ❌ | 15 KB |
| `nvx-ui/error-message` | ❌ | 6 KB |
| `nvx-ui/lang-toggle` | ❌ | 9 KB |
| `nvx-ui/theme-toggle` | ❌ | 8 KB |
| `nvx-ui/forms` | ❌ | 10 KB |
| `nvx-ui/dropdown` | ✅ | 25 KB |
| `nvx-ui/date-input` | ✅ | 41 KB |
| `nvx-ui/multiselect` | ✅ | 26 KB |

## API

| Component | Selector | Form Value |
|-----------|----------|-----------|
| InputComponent | `app-input` | `string` |
| PhoneInputComponent | `app-phone-input` | `string` |
| NationalIdInputComponent | `app-national-id-input` | `string` |
| TextareaComponent | `app-textarea` | `string` |
| ToggleComponent | `app-toggle` | `boolean` |
| CheckboxComponent | `app-checkbox` | `boolean` |
| RadioGroupComponent | `app-radio-group` | `any` |
| DateInputComponent | `app-date-input` | `string` (ISO) |
| FileInputComponent | `app-file-input` | `File \| null` |
| DropdownComponent | `app-dropdown` | — |
| MultiselectComponent | `app-multiselect` | — |
| ErrorMessageComponent | `app-error-message` | — |
| LangToggleComponent | `app-lang-toggle` | — |
| ThemeToggleComponent | `app-theme-toggle` | — |

| Directive | Selector |
|-----------|----------|
| FormFieldDirective | `[appField]` |

| Service | Provided In | Purpose |
|---------|-------------|---------|
| TranslationService | `root` | ar/en i18n |
| ThemeService | `root` | dark/light |
| ViewTransitionService | `root` | page-flip animation |
