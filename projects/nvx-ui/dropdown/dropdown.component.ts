import {
  Component,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  inject,
  signal,
  computed,
  input,
  output,
  viewChild,
  viewChildren,
  effect,
  ChangeDetectorRef,
  forwardRef,
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  QueryList,
  OnDestroy,
  booleanAttribute,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { DropdownOption, DropdownTransform, DROPDOWN_CONFIG } from 'nvx-ui/core';

// كل option في الليستة لازم يطبق الـ interface ده عشان الـ KeyManager يقدر يتنقل بينهم
import { ActiveDescendantKeyManager, Highlightable } from '@angular/cdk/a11y';
import { TranslationService, Lang } from 'nvx-ui/core';
import { LucideChevronDown, LucideX } from '@lucide/angular';

/** كل option في الليستة لازم يطبق الـ interface ده عشان الـ KeyManager يقدر يتنقل بينهم */
/** Internal item that wraps a {@link DropdownOption} and implements {@link Highlightable} so the CDK ActiveDescendantKeyManager can navigate between options. */
class DropdownOptionItem implements Highlightable {
  /** Whether this option is disabled. */
  disabled: boolean;

  /**
   * @param element The DOM element for this option.
   * @param option The dropdown option data.
   * @param lang The current application language.
   */
  constructor(
    public element: HTMLElement,
    public option: DropdownOption,
    private lang: Lang,
  ) {
    this.disabled = !!option.disabled;
  }

  /** Returns the label text in the current language. */
  getLabel(): string {
    return this.lang === 'ar' ? this.option.labelAr : this.option.labelEn;
  }

  /** Applies the active (focused) visual style to the option element. */
  setActiveStyles(): void {
    this.element?.classList.add('dropdown-option--active');
  }

  /** Removes the active visual style from the option element. */
  setInactiveStyles(): void {
    this.element?.classList.remove('dropdown-option--active');
  }
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [FormsModule, LucideChevronDown],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownComponent),
      multi: true,
    },
  ],
})
export class DropdownComponent implements OnDestroy, ControlValueAccessor {
  /** Injected translation service for i18n support. */
  protected readonly t = inject(TranslationService);
  private readonly cdr = inject(ChangeDetectorRef);

  /** Callback registered by Angular forms for value changes. */
  protected onChangeCva: (v: any) => void = () => {};
  /** Callback registered by Angular forms for touch events. */
  protected onTouchedCva: () => void = () => {};
  /** Internal disabled state controlled by Angular forms via `setDisabledState`. */
  protected readonly _cvaDisabled = signal(false);

  constructor() {
    effect(() => {
      const v = this.value();
      const opts = this.effectiveOptions();
      const current = this.selected()?.value;
      if (v !== current) {
        const match = opts.find(o => o.value === v);
        if (match) this.selected.set(match);
      }
    });
  }

  writeValue(v: any): void {
    const opts = this.effectiveOptions();
    const match = opts.find(o => o.value === v);
    if (match) this.selected.set(match);
  }

  registerOnChange(fn: any): void { this.onChangeCva = fn; }
  registerOnTouched(fn: any): void { this.onTouchedCva = fn; }
  setDisabledState(isDisabled: boolean): void { this._cvaDisabled.set(isDisabled); }

  /** Placeholder text for the search input, falling back to automatic translation. */
  protected readonly searchPlaceholder = computed(
    () => this.config.searchPlaceholder ?? this.t.translate('بحث...', 'Search...'),
  );

  /** Text displayed when no search results are found, falling back to automatic translation. */
  protected readonly noResultsText = computed(
    () => this.config.noResultsText ?? this.t.translate('لا توجد نتائج', 'No results found'),
  );
  /** Raw data array to be transformed into options via the {@link transform} input. */
  data = input<DropdownOption[] | null>(null);
  /** Transform function applied to each item in {@link data} to produce {@link DropdownOption}s. */
  transform = input<DropdownTransform<any> | null>(null);
  /** Static list of dropdown options when no data/transform is used. */
  options = input<DropdownOption[]>([]);
  /** Placeholder text shown when no option is selected. Falls back to translated 'اختر...' / 'Select...'. */
  placeholder = input<string>();
  /** The currently selected value (two-way binding via `value`/`valueChange`). */
  value = input<any>(undefined);
  /** Emitted when a new option is selected. */
  valueChange = output<any>();
  /** Whether the dropdown is disabled. */
  disabled = input(false);
  /** Whether the field is required (sets aria-required). */
  required = input(false);
  /** Whether a clear (X) button is shown to reset the selected value. */
  clearable = input(false);
  /** ID of the associated error message element for aria-describedby. */
  errorId = input<string>();
  /** Custom CSS classes forwarded to the trigger button. */
  userClass = input<string>('', { alias: 'class' });
  /** Whether the dropdown is in a loading state — shows skeleton placeholders in the panel. */
  loading = input(false, { transform: booleanAttribute });
  /** Number of skeleton rows to show while loading. */
  protected readonly skeletonRows = Array.from({ length: 5 });

  /** Resolved options — either the mapped result of `data` + `transform`, or the static `options` input. */
  readonly effectiveOptions = computed<DropdownOption[]>(() => {
    const raw = this.data();
    const fn = this.transform();
    if (raw && fn) return raw.map(fn);
    return this.options();
  });
  /** Reference to the search input element inside the panel. */
  searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  /** Reference to the trigger button element that opens the dropdown. */
  trigger = viewChild.required('trigger', { read: ElementRef<HTMLElement> });
  /** Reference to the panel template portal. */
  panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');
  /** Query list of all option elements in the panel. */
  optionElements = viewChildren('optionEl', { read: ElementRef<HTMLElement> });

  /** Injected dropdown configuration. */
  protected readonly config = inject(DROPDOWN_CONFIG);
  /** CDK Overlay service for creating the dropdown panel overlay. */
  private readonly overlay = inject(Overlay);
  /** View container ref used to attach the template portal. */
  private readonly viewContainerRef = inject(ViewContainerRef);

  /** Reference to the active overlay, or `null` when closed. */
  private overlayRef: OverlayRef | null = null;
  /** Keyboard manager for navigating options with arrow keys, or `null` when closed. */
  private keyManager: ActiveDescendantKeyManager<DropdownOptionItem> | null = null;
  /** Whether the close was triggered by Tab — skip focus return. */
  private _closedByTab = false;

  /** Whether the dropdown panel is currently open. */
  readonly isOpen = signal(false);
  /** Whether the panel content should be rendered (used for leave animation). */
  readonly contentVisible = signal(false);
  /** Current search term entered by the user. */
  readonly searchTerm = signal('');
  /** The currently selected option. */
  readonly selected = signal<DropdownOption | null>(null);
  /** Index of the active (focused) option, used for aria-activedescendant. // عشان نعرف نحدد الـ aria-activedescendant */
  readonly activeIndex = signal<number>(-1);

  /** Display label for the trigger button, showing the selected option text or a placeholder. */
  readonly selectedLabel = computed(() => {
    const opt = this.selected();
    if (opt) return this.t.translate(opt.labelAr, opt.labelEn);
    return this.placeholder() || this.t.translate('اختر...', 'Select...');
  });

  /** Options filtered by the current search term, matching against both Arabic and English labels. */
  readonly filteredOptions = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const all = this.effectiveOptions();
    if (!term) return all;
    return all.filter(
      (o) => o.labelAr.toLowerCase().includes(term) || o.labelEn.toLowerCase().includes(term),
    );
  });

  // الـ id بتاع الـ option المتحدد دلوقتي، عشان نربطه بـ aria-activedescendant
  /** The `id` of the currently active option, used for `aria-activedescendant` binding. */
  readonly activeOptionId = computed(() => {
    const index = this.activeIndex();
    return index >= 0 ? `dropdown-option-${index}` : null;
  });

  /** Toggles the dropdown open or closed. */
  toggle(): void {
    this.isOpen() ? this.requestClose() : this.open();
  }

  /** Opens the dropdown panel overlay and sets up keyboard navigation. */
  open(): void {
    if (this.overlayRef) return;

    const triggerEl = this.trigger();

    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(triggerEl)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
        ]),
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      width: triggerEl.nativeElement.offsetWidth,
    });

    const portal = new TemplatePortal(this.panelTemplate(), this.viewContainerRef);
    this.overlayRef.attach(portal);
    this.isOpen.set(true);
    this.contentVisible.set(true);

    this.overlayRef.backdropClick().subscribe(() => this.requestClose());

    // safety net: أي حاجة تفصل الـ overlay من غير ما تمر بـ requestClose، نتأكد إن الـ state اتنضف
    /** Detachment safety net: ensures state is cleaned up if the overlay is detached without going through {@link requestClose}. */
    this.overlayRef.detachments().subscribe(() => {
      this.overlayRef = null;
      this.isOpen.set(false);
      this.contentVisible.set(false);
      this.keyManager = null;
      this.activeIndex.set(-1);
      this.searchTerm.set('');
    });

    // force change detection so panel content renders & optionElements populate before keyManager setup
    this.cdr.detectChanges();
    this.setupKeyManager();
    this.searchInput()?.nativeElement.focus();
  }

  /** Initializes the {@link ActiveDescendantKeyManager} for keyboard navigation through the filtered options. */
  private setupKeyManager(): void {
    const currentLang = this.t.currentLang();
    const filtered = this.filteredOptions();
    const items = filtered.map(
      (option, i) => new DropdownOptionItem(this.optionElements()[i]?.nativeElement, option, currentLang),
    );

    this.keyManager = new ActiveDescendantKeyManager(items).withWrap();

    this.keyManager.change.subscribe((index) => {
      this.activeIndex.set(index);
    });

    const selected = this.selected();
    if (selected) {
      const idx = filtered.findIndex((o) => o.value === selected.value);
      if (idx >= 0) {
        this.keyManager.setActiveItem(idx);
        this.activeIndex.set(idx);
      }
    }
  }

  /**
   * Handles keyboard events on the search input for navigation and selection.
   * @param event The keyboard event.
   */
  onSearchKeydown(event: KeyboardEvent): void {
    if (!this.keyManager) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.keyManager.setNextItemActive();
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.keyManager.setPreviousItemActive();
        break;
      case 'Enter': {
        event.preventDefault();
        const activeItem = this.keyManager.activeItem;
        if (activeItem) this.select(activeItem.option);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.requestClose();
        break;
      case 'Tab':
        this._closedByTab = true;
        this.requestClose();
        break;
    }
  }

  /**
   * Selects the given option and closes the dropdown.
   * @param option The option to select.
   */
  select(option: DropdownOption): void {
    if (option.disabled) return;
    this.selected.set(option);
    this.valueChange.emit(option.value);
    this.onChangeCva(option.value);
    this.requestClose();
  }

  /** Clears the selected value. */
  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.selected.set(null);
    this.valueChange.emit(undefined);
    this.onChangeCva(undefined);
    this.trigger().nativeElement.focus();
  }

  /** Initiates the close sequence by hiding panel content, triggering the leave animation. */
  requestClose(): void {
    if (!this.overlayRef || !this.contentVisible()) return;
    this.contentVisible.set(false);
    this.onTouchedCva();
  }

  /**
   * Handles the leave animation end event: runs an exit animation, then tears down the overlay and resets state.
   * @param event The animation callback event.
   */
  ngOnDestroy(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  private focusTrigger(): void {
    if (!this._closedByTab) {
      this.trigger()?.nativeElement.focus();
    }
    this._closedByTab = false;
  }

  onLeaveAnimation(event: AnimationCallbackEvent): void {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cleanup = () => {
      event.animationComplete();
      this.overlayRef?.dispose();
      this.overlayRef = null;
      this.isOpen.set(false);
      this.searchTerm.set('');
      this.keyManager = null;
      this.activeIndex.set(-1);
      this.focusTrigger();
    };

    if (prefersReduced) {
      cleanup();
      return;
    }

    const el = event.target as HTMLElement;
    const animation = el.animate(
      [
        { opacity: 1, transform: 'translateY(0) scale(1)' },
        { opacity: 0, transform: 'translateY(-8px) scale(0.96)' },
      ],
      { duration: 150, easing: 'ease-in', fill: 'forwards' },
    );

    animation.finished.then(cleanup);
  }
}

