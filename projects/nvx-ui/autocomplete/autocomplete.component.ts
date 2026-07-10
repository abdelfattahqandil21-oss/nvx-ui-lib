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
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { DropdownOption, DropdownTransform, AUTOCOMPLETE_CONFIG } from 'nvx-ui/core';
import { ActiveDescendantKeyManager, Highlightable } from '@angular/cdk/a11y';
import { TranslationService, Lang } from 'nvx-ui/core';
import { LucideX } from '@lucide/angular';

class AutocompleteOptionItem implements Highlightable {
  disabled: boolean;

  constructor(
    public element: HTMLElement,
    public option: DropdownOption,
    private lang: Lang,
  ) {
    this.disabled = !!option.disabled;
  }

  getLabel(): string {
    return this.lang === 'ar' ? this.option.labelAr : this.option.labelEn;
  }

  setActiveStyles(): void {
    this.element?.classList.add('autocomplete-option--active');
  }

  setInactiveStyles(): void {
    this.element?.classList.remove('autocomplete-option--active');
  }
}

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [LucideX],
  templateUrl: './autocomplete.component.html',
  styleUrl: './autocomplete.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AutocompleteComponent),
      multi: true,
    },
  ],
})
export class AutocompleteComponent implements OnDestroy, ControlValueAccessor {
  protected readonly t = inject(TranslationService);
  protected readonly config = inject(AUTOCOMPLETE_CONFIG);
  private readonly cdr = inject(ChangeDetectorRef);

  protected onChangeCva: (v: any) => void = () => {};
  protected onTouchedCva: () => void = () => {};
  protected readonly _cvaDisabled = signal(false);

  data = input<DropdownOption[] | null>(null);
  transform = input<DropdownTransform<any> | null>(null);
  options = input<DropdownOption[]>([]);
  value = input<any>(undefined);
  valueChange = output<any>();
  disabled = input(false);
  required = input(false);
  clearable = input(false);
  errorId = input<string>();
  placeholder = input<string>();
  userClass = input<string>('', { alias: 'class' });
  loading = input(false, { transform: booleanAttribute });
  protected readonly skeletonRows = Array.from({ length: 5 });

  readonly effectiveOptions = computed<DropdownOption[]>(() => {
    const raw = this.data();
    const fn = this.transform();
    if (raw && fn) return raw.map(fn);
    return this.options();
  });

  triggerEl = viewChild.required<ElementRef<HTMLElement>>('triggerWrapper');
  inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl');
  panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');
  optionElements = viewChildren('optionEl', { read: ElementRef<HTMLElement> });

  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);

  private overlayRef: OverlayRef | null = null;
  private keyManager: ActiveDescendantKeyManager<AutocompleteOptionItem> | null = null;
  private _closedByTab = false;

  readonly isOpen = signal(false);
  readonly contentVisible = signal(false);
  readonly searchTerm = signal('');
  readonly selected = signal<DropdownOption | null>(null);
  readonly activeIndex = signal<number>(-1);

  protected readonly noResultsText = computed(
    () => this.config.noResultsText ?? this.t.translate('لا توجد نتائج', 'No results found'),
  );

  readonly displayValue = computed(() => {
    const sel = this.selected();
    const term = this.searchTerm();
    if (sel && !term) return this.t.translate(sel.labelAr, sel.labelEn);
    return term;
  });

  readonly filteredOptions = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const all = this.effectiveOptions();
    if (!term) return all;
    return all.filter(
      (o) => o.labelAr.toLowerCase().includes(term) || o.labelEn.toLowerCase().includes(term),
    );
  });

  readonly activeOptionId = computed(() => {
    const index = this.activeIndex();
    return index >= 0 ? `autocomplete-option-${index}` : null;
  });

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

  onInput(value: string): void {
    this.searchTerm.set(value);
    if (this.selected()) {
      this.selected.set(null);
      this.onChangeCva(undefined);
      this.valueChange.emit(undefined);
    }
    if (!this.isOpen()) this.open();
  }

  onFocus(): void {
    if (!this.isOpen() && this.effectiveOptions().length > 0) {
      this.open();
    }
  }

  onBlur(): void {
    this.onTouchedCva();
    if (!this.selected() && this.searchTerm()) {
      this.searchTerm.set('');
    }
    this.requestClose();
  }

  open(): void {
    if (this.overlayRef || this.disabled() || this._cvaDisabled()) return;

    const triggerEl = this.triggerEl();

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

    this.overlayRef.detachments().subscribe(() => {
      this.overlayRef = null;
      this.isOpen.set(false);
      this.contentVisible.set(false);
      this.keyManager = null;
      this.activeIndex.set(-1);
    });

    this.cdr.detectChanges();
    this.setupKeyManager();
  }

  private setupKeyManager(): void {
    const currentLang = this.t.currentLang();
    const filtered = this.filteredOptions();
    const items = filtered.map(
      (option, i) => new AutocompleteOptionItem(this.optionElements()[i]?.nativeElement, option, currentLang),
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

  onKeydown(event: KeyboardEvent): void {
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

  select(option: DropdownOption): void {
    if (option.disabled) return;
    this.selected.set(option);
    this.searchTerm.set('');
    this.valueChange.emit(option.value);
    this.onChangeCva(option.value);
    this.requestClose();
    this.inputEl()?.nativeElement.focus();
  }

  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.selected.set(null);
    this.searchTerm.set('');
    this.valueChange.emit(undefined);
    this.onChangeCva(undefined);
    this.inputEl()?.nativeElement.focus();
  }

  requestClose(): void {
    if (!this.overlayRef || !this.contentVisible()) return;
    this.contentVisible.set(false);
  }

  onLeaveAnimation(event: AnimationCallbackEvent): void {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cleanup = () => {
      event.animationComplete();
      this.overlayRef?.dispose();
      this.overlayRef = null;
      this.isOpen.set(false);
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

  ngOnDestroy(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  private focusTrigger(): void {
    if (!this._closedByTab) {
      this.inputEl()?.nativeElement.focus();
    }
    this._closedByTab = false;
  }
}
