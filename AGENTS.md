## Goal
- Build a fully tree-shakeable Angular component library `nvx-ui` with secondary entry points so each component is importable without pulling CDK or unused dependencies; create a demo showcasing all components, error handling, translation, and dark mode.

## Constraints & Preferences
- `input()` signal function, never `@Input()` decorator.
- `withError` boolean + separate `ErrorMessageComponent` instead of built-in error logic inside form controls.
- CDK Overlay + `ActiveDescendantKeyManager` for dropdown/multiselect and date-input panels.
- Tailwind utilities for layout; component CSS only for keyframes and active class.
- `createForm` + `FormField` class wraps `FormControl` + error state + hint extraction from validators.
- `appField` directive auto-wires `blurred`/`focusedChange` from supported components → `FormField`.
- i18n via `TranslationService` with `{ ar, en }` message pairs.
- Phone/national-id inputs: `inputmode="numeric"`, `type="tel"`, strip non-digits, enforce maxlength (11/14).
- Date-input uses fully custom CDK Overlay calendar (no native `<input type="date">`).
- Toggle uses flex `justify-start`/`justify-end` with `p-0.5` instead of CSS transforms for thumb positioning.
- Angular `animate.enter`/`animate.leave` compiler-based animation for panel open/close and error show/hide.
- RTL-aware arrow navigation in datepicker (ArrowRight decrements in RTL, ArrowLeft increments).
- `@source` directive embedded inside the library's own `index.css` so consumers don't write it manually.
- Component styles use Tailwind classes (`text-text`, `bg-surface`, `border`, `border-primary`) that rely on `--color-text`, `--color-surface`, `--color-border`, `--color-primary` from `@theme`.
- `class` attribute on components auto-forwards to internal container/button via `input('', { alias: 'class' })`.
- **Main barrel (`nvx-ui`) and individual secondary entry points cannot be mixed in the same app** — component ID collision (NG0912) occurs.
- Services (`TranslationService`, `ThemeService`) must be imported from `nvx-ui/core` (new entry) to avoid duplicate instances; each secondary entry previously copied these files locally causing multiple `providedIn:'root'` instances.

## Progress
### Done
- All original components and services implemented in the library workspace.
- 12 documentation `.md` files created (`docs/ar/` + `docs/en/`, 6 topics each).
- Root `README.md` rewritten with full usage docs, simplified setup, complete demo section, and entry-point size table.
- Library published as `nvx-ui@0.1.0` (unscoped) on npm.
- npm token (redacted) with all-packages read/write + bypass 2FA.
- `index.css` entry point created at library root with `@source "./"; @import "./src/lib/styles/nvx-ui-theme.css"`.
- Consumer setup simplified: `@import "nvx-ui/index.css"; @import "tailwindcss";`
- All component bugs fixed (textarea `placeholder() ?? ''`, dropdown scroll strategy `reposition()`, keyManager sync init).
- Demo project (`D:\nvm-packges\demo`) updated to import all components from individual secondary entry points — builds successfully.
- Sales-agent project (`D:\transIt Project\refactor\sales-agent-train-bus`) branch `refactor/nvx-ui` created; `nvx-ui` installed; `styles.css` updated; `ThemeService` patched for `.dark` class compatibility.
- Login page form inputs replaced with `<app-input>` (username + password with `showPasswordToggle`).
- Booking report page (`SuperJetReports/booking`) updated: `<app-date-input>` + `<app-dropdown>` with `[(value)]`.
- **Secondary entry point `nvx-ui/input`** (0.4.0): 15 KB FESM, no CDK.
- **All 15 secondary entry points created** (0.5.0): checkbox, date-input, dropdown, error-message, file-input, forms, input, lang-toggle, multiselect, national-id-input, phone-input, radio-group, textarea, theme-toggle, toggle — each self-contained with copied shared code.
- CDK isolated to only 3 entries: `nvx-ui/dropdown`, `nvx-ui/date-input`, `nvx-ui/multiselect`.
- Production bundle demo (all components imported via individual entries): **≈400 KB (95 KB gzipped)**.
- Library published as `nvx-ui@0.5.0`, `0.5.1`, `0.5.2`, **`0.5.3`**.
- NG0912 collision errors fixed: removed `TranslationService`/`ThemeService` imports from main barrel in demo; all imports now from individual entry points.
- **Dark mode fixed for demo**: added `bg-surface text-text` to wrapper div, moved body/app-root background styles to global `styles.css` (not scoped app.css). The `@custom-variant dark (&:where(.dark, .dark *))` has 0 specificity so `dark:*` utilities never override base classes — solution is to use CSS variables instead (`.dark { --color-surface: ... }`).
- **Demo page redesigned** with organized sections (Personal Info, Details, Preferences, Extras, Form Value), translated labels, error messages per field.
- **Validation added**: phone (required + 11 digits + Egyptian prefix 010/011/012/015), national ID (required + 14 digits + starts with 2/3 + birth date validity including February leap year).
- **`activeErrors` computed reactivity fixed**: added `valueSig` (from `control.valueChanges`) as a dependency so error messages update on each keystroke instead of showing stale required error.
- **`TranslationService` now exported** from `nvx-ui/lang-toggle` and `nvx-ui/core` public-api.
- **`I18N_CONFIG`, `I18nConfig`, `DEFAULT_I18N_CONFIG`, `VIEW_TRANSITION_CONFIG`, `ViewTransitionConfig`, `DEFAULT_VIEW_TRANSITION_CONFIG` exported** from `nvx-ui/core`, `nvx-ui/lang-toggle`, and `nvx-ui/theme-toggle`.
- **`nvx-ui/core` entry point created** (0.5.3) as single source of truth for shared services (`TranslationService`, `ThemeService`) and tokens (`I18N_CONFIG`, `VIEW_TRANSITION_CONFIG`) — all secondary entries now import from it instead of duplicating code, eliminating duplicate `providedIn:'root'` instances.
- **Demo `app.config.ts` updated** with providers for `I18N_CONFIG` (`{defaultLang:'ar',storageKey:'demo_lang'}`), `VIEW_TRANSITION_CONFIG` (`{disabled:true}`), `MULTISELECT_CONFIG` (`{maxDisplayItems:3}`), `DROPDOWN_CONFIG` (`{searchPlaceholder:'ابحث...'}`).
- Demo now uses `nvx-ui@0.5.3` from npm.
- Previous local copies of `i18n.service.ts`, `i18n.tokens.ts`, `i18n.types.ts`, `theme.service.ts`, `view-transition.service.ts`, `view-transition.tokens.ts` **deleted from all secondary entries** (date-input, dropdown, error-message, lang-toggle, multiselect, theme-toggle) — only `nvx-ui/core` has them.

### In Progress
- *(none)*

### Blocked
- *(none)*

## Key Decisions
- Package name changed from `@abdelfattahqandil21/nvx-ui` to `nvx-ui` for brevity.
- `@source` moved from consumer CSS into the library's `index.css` — Tailwind scans the package directory automatically.
- Project `ThemeService` patched to also set `.dark` class (nvx-ui uses `.dark`; project uses `[data-theme="dark"]`).
- Instead of `@Input('class')` decorator (which conflicts with Angular host binding), use `input('', { alias: 'class' })` to forward the `class` attribute from host to internal elements.
- Dropdown uses `effect()` to sync `value` input → `selected` signal, not `ControlValueAccessor`.
- `cdr.detectChanges()` + synchronous `setupKeyManager()` + `focus()` replaces `setTimeout` to ensure `viewChildren` queries populate before keyManager initialization.
- `scrollStrategies.reposition()` replaces `close()` to prevent overlay closing when the panel scrolls.
- Secondary entry point source files must reside INSIDE the entry point directory (ng-packagr sets `rootDir` to the entry point's basePath).
- `FormFieldDirective` excluded from `nvx-ui/input` entry because it transitively imports `DateInputComponent` (CDK dependency).
- **`nvx-ui/core` entry point created** (0.5.3) to eliminate duplicated `providedIn:'root'` services/tokens across secondary entries. All entries now import `TranslationService`, `ThemeService`, `I18N_CONFIG`, `VIEW_TRANSITION_CONFIG` from `nvx-ui/core` instead of copying local files.
- **For dark mode, use CSS variable overrides (`.dark { --color-surface: ... }`) not `dark:*` utilities**, because `@custom-variant dark (&:where(.dark, .dark *))` has 0 specificity so `dark:bg-gray-800` cannot override `bg-gray-100`.
- Demo depends on `nvx-ui@^0.5.0` from npm.

## Next Steps
1. Continue replacing project's shared components with nvx-ui ones in remaining sales-agent features (multiselect, toggle, etc.).
2. Verify dropdown keyboard navigation and date chevron direction in RTL mode (previously fixed in 0.3.x).

## Critical Context
- Library workspace: `D:\nvm-packges\nvx-ui`. Source under `projects/nvx-ui/src/lib/`.
- Dist output: `D:\nvm-packges\nvx-ui\dist\nvx-ui\`.
- Install: `npm install nvx-ui`.
- Consumer `styles.css`:
  ```css
  @import "nvx-ui/index.css";
  @import "tailwindcss";
  @custom-variant dark (&:where(.dark, .dark *));
  @theme { /* --color-* values */ }
  .dark { /* --color-* dark overrides */ }
  html, body, app-root { background:var(--color-surface); color:var(--color-text); }
  ```
- Project for integration: `D:\transIt Project\refactor\sales-agent-train-bus` (branch `refactor/nvx-ui`).
- npm token stored in `C:\Users\abdov\.npmrc` (redacted).
- `@custom-variant dark (&:where(.dark, .dark *))` gives `dark:*` utilities **0 specificity** — they cannot override base Tailwind classes. The `.dark { --color-*: ... }` block in global CSS (unlayered) does override `:root { --color-*: ... }` in `@layer theme` because unlayered beats layered at equal specificity (0-1-0).
- `rootDir` per entry point prevents secondary entry points from importing source files outside their directory. `nvx-ui/core` solves this by being its own entry point that others depend on.
- Library currently at **v0.5.3** on npm.
- Demo `app.config.ts` provides `I18N_CONFIG`, `VIEW_TRANSITION_CONFIG`, `MULTISELECT_CONFIG`, `DROPDOWN_CONFIG`.

## Relevant Files
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\core\public-api.ts` — entry point exporting shared services/tokens (TranslationService, ThemeService, I18N_CONFIG, VIEW_TRANSITION_CONFIG, etc.).
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\core\i18n.service.ts` — canonical TranslationService (single source of truth).
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\core\theme.service.ts` — canonical ThemeService (single source of truth).
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\input\public-api.ts` — secondary entry exports `InputComponent`, `CvaBase`, `FormField`, `createForm`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\toggle\public-api.ts` — exports `ToggleComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\checkbox\public-api.ts` — exports `CheckboxComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\textarea\public-api.ts` — exports `TextareaComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\phone-input\public-api.ts` — exports `PhoneInputComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\national-id-input\public-api.ts` — exports `NationalIdInputComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\radio-group\public-api.ts` — exports `RadioGroupComponent`, `RadioOptionComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\file-input\public-api.ts` — exports `FileInputComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\error-message\public-api.ts` — exports `ErrorMessageComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\lang-toggle\public-api.ts` — exports `LangToggleComponent` + re-exports from `nvx-ui/core`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\theme-toggle\public-api.ts` — exports `ThemeToggleComponent` + re-exports from `nvx-ui/core`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\forms\public-api.ts` — exports `CvaBase`, `FormField`, `createForm`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\dropdown\public-api.ts` — exports `DropdownComponent`, `DropdownOption`, `DropdownTransform`, `DROPDOWN_CONFIG`, `DropdownConfig`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\date-input\public-api.ts` — exports `DateInputComponent`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\multiselect\public-api.ts` — exports `MultiselectComponent`, `MULTISELECT_CONFIG`, `MultiselectConfig`, `DropdownOption`, `DropdownTransform`.
- `D:\nvm-packges\demo\src\app\app.ts` — demo imports all components from individual entries, no main barrel.
- `D:\nvm-packges\demo\src\app\app.html` — redesigned with sections, `app-error-message`, `(blurred)` handlers, translated labels via `t()`.
- `D:\nvm-packges\demo\src\app\app.config.ts` — provides all config tokens (`I18N_CONFIG`, `VIEW_TRANSITION_CONFIG`, `MULTISELECT_CONFIG`, `DROPDOWN_CONFIG`).
- `D:\nvm-packges\demo\src\styles.css` — global styles with `html,body,app-root { background:var(--color-surface); }`.
- `D:\nvm-packges\nvx-ui\projects\nvx-ui\forms\field.ts` — `activeErrors` computed now reads `valueSig()` to reactively update on keystroke.
- `D:\nvm-packges\nvx-ui\src\lib\shared\ui\form\field.ts` — same `valueSig` fix for main barrel copy.
