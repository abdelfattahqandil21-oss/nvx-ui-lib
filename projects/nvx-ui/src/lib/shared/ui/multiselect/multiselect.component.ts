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
  booleanAttribute,
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  OnDestroy,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { forwardRef } from '@angular/core';
import { DropdownOption, DropdownTransform } from '../dropdown/dropdown.types';
import { MULTISELECT_CONFIG, MultiselectConfig } from './multiselect.tokens';
import { ActiveDescendantKeyManager, Highlightable } from '@angular/cdk/a11y';
import { TranslationService } from '../../../core/i18n/i18n.service';
import { Lang } from '../../../core/i18n/i18n.types';
import { LucideChevronDown, LucideCheck, LucideX } from '@lucide/angular';

/** Internal item that wraps a {@link DropdownOption} and implements {@link Highlightable} so the CDK ActiveDescendantKeyManager can navigate between options. */
class MultiselectOptionItem implements Highlightable {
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
    this.element?.classList.add('multiselect-option--active');
  }

  /** Removes the active visual style from the option element. */
  setInactiveStyles(): void {
    this.element?.classList.remove('multiselect-option--active');
  }
}

@Component({
  selector: 'app-multiselect',
  standalone: true,
  imports: [FormsModule, LucideChevronDown, LucideCheck, LucideX],
  templateUrl: './multiselect.component.html',
  styleUrl: './multiselect.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiselectComponent),
      multi: true,
    },
  ],
})
/** Multiselect component that supports search, keyboard navigation, multiple selection, and overlay-based panel display. */
export class MultiselectComponent implements OnDestroy {
  /** Injected translation service for i18n support. */
  protected readonly t = inject(TranslationService);
  /** Injected multiselect configuration. */
  protected readonly config = inject(MULTISELECT_CONFIG);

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

  /** The currently selected values (two-way binding via `value`/`valueChange`). */
  value = input<any[]>([]);
  /** Emitted when the selection changes. */
  valueChange = output<any[]>();
  /** Whether the multiselect is disabled. */
  disabled = input(false);
  /** Whether the field is required (sets aria-required). */
  required = input(false);
  /** ID of the associated error message element for aria-describedby. */
  errorId = input<string | undefined>(undefined);
  /** Whether to show a Select All / Deselect All option at the top of the list. */
  selectAll = input(false, { transform: booleanAttribute });
  /** Whether the multiselect is in a loading state — shows skeleton placeholders in the panel. */
  loading = input(false, { transform: booleanAttribute });

  /** Resolved options — either the mapped result of `data` + `transform`, or the static `options` input. */
  readonly effectiveOptions = computed<DropdownOption[]>(() => {
    const raw = this.data();
    const fn = this.transform();
    if (raw && fn) return raw.map(fn);
    return this.options();
  });

  /** Reference to the search input element inside the panel. */
  searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  /** Reference to the trigger button element that opens the multiselect. */
  trigger = viewChild.required('trigger', { read: ElementRef<HTMLElement> });
  /** Reference to the panel template portal. */
  panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');
  /** Query list of all option elements in the panel. */
  optionElements = viewChildren('optionEl', { read: ElementRef<HTMLElement> });

  /** CDK Overlay service for creating the multiselect panel overlay. */
  private readonly overlay = inject(Overlay);
  /** View container ref used to attach the template portal. */
  private readonly viewContainerRef = inject(ViewContainerRef);

  /** Reference to the active overlay, or `null` when closed. */
  private overlayRef: OverlayRef | null = null;
  /** Keyboard manager for navigating options with arrow keys, or `null` when closed. */
  private keyManager: ActiveDescendantKeyManager<MultiselectOptionItem> | null = null;

  /** Whether the multiselect panel is currently open. */
  readonly isOpen = signal(false);
  /** Whether the panel content should be rendered (used for leave animation). */
  readonly contentVisible = signal(false);
  /** Current search term entered by the user. */
  readonly searchTerm = signal('');
  /** Array of currently selected options. */
  readonly selected = signal<DropdownOption[]>([]);
  /** Internal disabled state controlled by Angular forms via `setDisabledState`. */
  readonly _cvaDisabled = signal(false);
  /** Index of the active (focused) option, used for aria-activedescendant. */
  readonly activeIndex = signal<number>(-1);

  /** Callback registered by Angular forms for value changes. */
  private onChangeCva: (v: any[]) => void = () => {};
  /** Callback registered by Angular forms for touch events. */
  private onTouchedCva: () => void = () => {};

  constructor() {
    effect(() => {
      const v = this.value();
      const opts = this.effectiveOptions();
      const match = opts.filter((o) => v.includes(o.value));
      this.selected.set(match);
    });
  }

  /** Display label for the trigger button, showing selected items (up to maxDisplayItems) or a placeholder. */
  readonly selectedLabel = computed(() => {
    const s = this.selected();
    const max = this.config.maxDisplayItems ?? 2;
    if (s.length === 0) return this.t.translate('اختر...', 'Select...');
    const displayed = s.slice(0, max);
    const labels = displayed.map((o) => this.t.translate(o.labelAr, o.labelEn));
    const extra = s.length - max;
    if (extra > 0) labels.push(`+${extra}`);
    return labels.join(', ');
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

  /** The `id` of the currently active option, used for `aria-activedescendant` binding. */
  readonly activeOptionId = computed(() => {
    const index = this.activeIndex();
    return index >= 0 ? `multiselect-option-${index}` : null;
  });

  /** Whether all non-disabled options are currently selected. */
  readonly isAllSelected = computed(() => {
    const all = this.effectiveOptions();
    const selectable = all.filter((o) => !o.disabled);
    return selectable.length > 0 && selectable.every((o) => this.isSelected(o));
  });

  /** Toggles selection of all or none of the non-disabled options. */
  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.selected.set([]);
    } else {
      this.selected.set(this.effectiveOptions().filter((o) => !o.disabled));
    }
    this.emitValue();
  }

  /**
   * Checks whether the given option is currently selected.
   * @param option The option to check.
   * @returns `true` if the option is selected.
   */
  isSelected(option: DropdownOption): boolean {
    return this.selected().some((o) => o.value === option.value);
  }

  /** Emits the current selection through `valueChange` and notifies Angular forms. */
  private emitValue(): void {
    const values = this.selected().map((o) => o.value);
    this.valueChange.emit(values);
    this.onChangeCva(values);
  }

  /** ControlValueAccessor — writes a value from Angular forms. */
  writeValue(v: any): void {
    if (!Array.isArray(v)) {
      this.selected.set([]);
      return;
    }
    const opts = this.effectiveOptions();
    const match = opts.filter((o) => v.includes(o.value));
    this.selected.set(match);
  }

  /** ControlValueAccessor — registers the change callback. */
  registerOnChange(fn: any): void {
    this.onChangeCva = fn;
  }

  /** ControlValueAccessor — registers the touched callback. */
  registerOnTouched(fn: any): void {
    this.onTouchedCva = fn;
  }

  /** ControlValueAccessor — sets disabled state from Angular forms. */
  setDisabledState(isDisabled: boolean): void {
    this._cvaDisabled.set(isDisabled);
  }

  /** Toggles the multiselect panel open or closed. */
  toggle(): void {
    this.isOpen() ? this.requestClose() : this.open();
  }

  /** Opens the multiselect panel overlay and sets up keyboard navigation. */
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
      scrollStrategy: this.overlay.scrollStrategies.close(),
      width: triggerEl.nativeElement.offsetWidth,
    });

    const portal = new TemplatePortal(this.panelTemplate(), this.viewContainerRef);
    this.overlayRef.attach(portal);
    this.isOpen.set(true);
    this.contentVisible.set(true);

    this.overlayRef.backdropClick().subscribe(() => this.requestClose());

    /** Detachment safety net: ensures state is cleaned up if the overlay is detached without going through {@link requestClose}. */
    this.overlayRef.detachments().subscribe(() => {
      this.overlayRef = null;
      this.isOpen.set(false);
      this.contentVisible.set(false);
      this.keyManager = null;
      this.activeIndex.set(-1);
      this.searchTerm.set('');
    });

    queueMicrotask(() => {
      this.setupKeyManager();
      this.searchInput()?.nativeElement.focus();
    });
  }

  /** Initializes the {@link ActiveDescendantKeyManager} for keyboard navigation through the filtered options. */
  private setupKeyManager(): void {
    const currentLang = this.t.currentLang();
    const filtered = this.filteredOptions();
    const items = filtered.map(
      (option, i) => new MultiselectOptionItem(this.optionElements()[i]?.nativeElement, option, currentLang),
    );

    this.keyManager = new ActiveDescendantKeyManager(items).withWrap();

    this.keyManager.change.subscribe((index) => {
      this.activeIndex.set(index);
    });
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
        if (activeItem) this.toggleSelect(activeItem.option);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.requestClose();
        break;
      case 'Tab':
        this.requestClose();
        break;
    }
  }

  /**
   * Toggles the selection state of the given option — adds it if not selected, removes it if already selected.
   * @param option The option to toggle.
   */
  toggleSelect(option: DropdownOption): void {
    if (option.disabled) return;
    this.selected.update((current) => {
      const exists = current.some((o) => o.value === option.value);
      return exists ? current.filter((o) => o.value !== option.value) : [...current, option];
    });
    this.emitValue();
  }

  /**
   * Removes a selected option, shown as a removable chip.
   * @param option The option to remove.
   * @param event The mouse event, stopped from propagating.
   */
  removeItem(option: DropdownOption, event: MouseEvent): void {
    event.stopPropagation();
    this.selected.update((current) => current.filter((o) => o.value !== option.value));
    this.emitValue();
  }

  /** Initiates the close sequence by hiding panel content, triggering the leave animation. */
  requestClose(): void {
    if (!this.overlayRef || !this.contentVisible()) return;
    this.contentVisible.set(false);
  }

  /**
   * Handles the leave animation end event: runs an exit animation, then tears down the overlay and resets state.
   * @param event The animation callback event.
   */
  ngOnDestroy(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  onLeaveAnimation(event: AnimationCallbackEvent): void {
    const el = event.target as HTMLElement;

    const animation = el.animate(
      [
        { opacity: 1, transform: 'translateY(0) scale(1)' },
        { opacity: 0, transform: 'translateY(-8px) scale(0.96)' },
      ],
      { duration: 150, easing: 'ease-in', fill: 'forwards' },
    );

    animation.finished.then(() => {
      event.animationComplete();
      this.overlayRef?.dispose();
      this.overlayRef = null;
      this.isOpen.set(false);
      this.searchTerm.set('');
      this.keyManager = null;
      this.activeIndex.set(-1);
    });
  }
}
