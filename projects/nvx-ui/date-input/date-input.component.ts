import {
  Component,
  input,
  signal,
  forwardRef,
  ChangeDetectionStrategy,
  inject,
  computed,
  viewChild,
  TemplateRef,
  ViewContainerRef,
  ElementRef,
  AnimationCallbackEvent,
  OnDestroy,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { LucideCalendar, LucideChevronLeft, LucideChevronRight, LucideX } from '@lucide/angular';
import { TranslationService } from 'nvx-ui/core';
import { CvaBase } from 'nvx-ui/core';

/** Arabic month labels. */
const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

/** English month abbreviations. */
const MONTHS_EN = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Arabic day-of-week abbreviations (Sunday–Saturday). */
const DAYS_AR = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];

/** English day-of-week abbreviations (Sunday–Saturday). */
const DAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** Number of years shown per page in the year-picker panel. */
const YEARS_PER_PAGE = 12;

/** The active view panel: day calendar, month picker, or year picker. */
type ViewMode = 'calendar' | 'month' | 'year';

/** Describes a single day cell rendered inside the calendar grid. */
interface DayCell {
  /** The date object for this cell. */
  date: Date;
  /** Whether this day falls in the currently displayed month. */
  isCurrentMonth: boolean;
  /** Whether this day is today. */
  isToday: boolean;
  /** Whether this day is the user's selected date. */
  isSelected: boolean;
  /** Whether this day is the active (keyboard-focused) date. */
  isActive: boolean;
  /** Whether this day is disabled and cannot be selected. */
  isDisabled: boolean;
}

@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [LucideCalendar, LucideChevronLeft, LucideChevronRight, LucideX],
  templateUrl: './date-input.component.html',
  styleUrl: './date-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateInputComponent), multi: true },
  ],
})
export class DateInputComponent extends CvaBase<string> implements OnDestroy {
  /** Injected translation service for i18n. */
  readonly t = inject(TranslationService);

  /** Placeholder text shown when no date is selected. */
  readonly placeholder = input<string>();

  /** Optional function to determine whether a given date is disabled. */
  readonly disabledDate = input<(date: Date) => boolean>();

  /** Whether a clear (X) button is shown to reset the selected date. */
  readonly clearable = input(false);

  /** Auto-generated unique id for the trigger button element. */
  readonly inputId = CvaBase.nextId('date');

  /** Injected Angular CDK Overlay service. */
  readonly overlay = inject(Overlay);

  /** Injected view container reference for portal attachment. */
  readonly viewContainerRef = inject(ViewContainerRef);

  /** Reference to the trigger button element. */
  trigger = viewChild.required('trigger', { read: ElementRef<HTMLElement> });

  /** Reference to the dropdown panel template. */
  panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');

  /** Reference to the overlay instance, null when closed. */
  private overlayRef: OverlayRef | null = null;

  /** Whether the date picker dropdown is open. */
  readonly isOpen = signal(false);

  /** The current ISO-string value of the date input. */
  readonly value = signal<string>('');

  /** The currently selected Date object, or null. */
  readonly selectedDate = signal<Date | null>(null);

  /** The date currently driving the calendar/month/year view. */
  readonly viewDate = signal<Date>(new Date());

  /** Which panel is active: day calendar, month picker, or year picker. */
  readonly viewMode = signal<ViewMode>('calendar');

  /** The date currently highlighted via keyboard navigation. */
  readonly activeDate = signal<Date>(new Date());

  /** Reference to the day grid element for programmatic focus. */
  dayGrid = viewChild<ElementRef<HTMLElement>>('dayGrid');

  /** The year of the current view date. */
  readonly viewYear = computed(() => this.viewDate().getFullYear());

  /** The month (0-based) of the current view date. */
  readonly viewMonth = computed(() => this.viewDate().getMonth());

  /** Localized name of the current view month. */
  readonly monthName = computed(() => {
    const m = this.viewMonth();
    return this.t.translate(MONTHS_AR[m], MONTHS_EN[m]);
  });

  /** Localized day-of-week header labels (Sunday–Saturday). */
  readonly dayHeaders = computed(() => (this.t.isRtl() ? DAYS_AR : DAYS_EN));

  /** Today's date (captured once at construction). */
  readonly today = new Date();

  /** Today's date formatted as `YYYY-M-D` for comparison. */
  readonly todayStr = `${this.today.getFullYear()}-${this.today.getMonth()}-${this.today.getDate()}`;

  /** Localized month list for the month-picker panel. */
  readonly months = computed(() => {
    const currentMonth = this.viewMonth();
    return Array.from({ length: 12 }, (_, i) => ({
      index: i,
      label: this.t.translate(MONTHS_AR[i], MONTHS_EN[i]),
      isCurrent: i === currentMonth,
    }));
  });

  /** The base year of the current year-page (rounded down to the nearest multiple of 12). */
  readonly yearBase = computed(() => {
    const y = this.viewYear();
    return Math.floor(y / YEARS_PER_PAGE) * YEARS_PER_PAGE;
  });

  /** List of years shown in the year-picker panel. */
  readonly years = computed(() => {
    const base = this.yearBase();
    const currentYear = this.viewYear();
    return Array.from({ length: YEARS_PER_PAGE }, (_, i) => ({
      year: base + i,
      isCurrent: base + i === currentYear,
    }));
  });

  /** Label showing the year range, e.g. "2024 – 2035". */
  readonly yearRangeLabel = computed(() => {
    const base = this.yearBase();
    return `${base} - ${base + YEARS_PER_PAGE - 1}`;
  });

  /** All day cells (42 cells) for the current calendar grid, including trailing/leading days. */
  readonly days = computed<DayCell[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const selected = this.selectedDate();
    const disabledFn = this.disabledDate();
    const cells: DayCell[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push(this.makeCell(new Date(year, month - 1, daysInPrev - i), false, selected, disabledFn));
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push(this.makeCell(new Date(year, month, i), true, selected, disabledFn));
    }
    const remaining = 42 - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push(this.makeCell(new Date(year, month + 1, i), false, selected, disabledFn));
    }
    return cells;
  });

  /**
   * Constructs a DayCell descriptor for a given date.
   * @param date The date to describe.
   * @param isCurrentMonth Whether the date belongs to the currently viewed month.
   * @param selected The currently selected date (or null).
   * @param disabledFn Optional disabled-date predicate.
   */
  private makeCell(
    date: Date, isCurrentMonth: boolean, selected: Date | null,
    disabledFn: ((d: Date) => boolean) | undefined,
  ): DayCell {
    const ds = this.dateStr(date);
    return {
      date, isCurrentMonth,
      isToday: ds === this.todayStr,
      isSelected: selected ? this.dateStr(selected) === ds : false,
      isActive: ds === this.dateStr(this.activeDate()),
      isDisabled: disabledFn ? disabledFn(date) : false,
    };
  }

  /** Localized display text for the selected date (dd/MM/yyyy or MM/dd/yyyy). */
  readonly displayText = computed(() => {
    const d = this.selectedDate();
    if (!d) return '';
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return this.t.translate(`${day}/${month}/${year}`, `${month}/${day}/${year}`);
  });

  /**
   * Formats a Date as `YYYY-M-D` for internal comparison.
   * @param d The date.
   */
  private dateStr(d: Date): string {
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }

  /**
   * Formats a Date as an ISO date string `YYYY-MM-DD`.
   * @param d The date.
   */
  private isoStr(d: Date): string {
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }

  /** Navigates to the previous page (previous month / previous year / previous year-page depending on view mode). */
  navPrev(): void {
    switch (this.viewMode()) {
      case 'calendar':
        this.viewDate.update((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
        break;
      case 'month':
        this.viewDate.update((d) => new Date(d.getFullYear() - 1, d.getMonth(), 1));
        break;
      case 'year':
        this.viewDate.update((d) => new Date(d.getFullYear() - YEARS_PER_PAGE, d.getMonth(), 1));
        break;
    }
  }

  /** Navigates to the next page (next month / next year / next year-page depending on view mode). */
  navNext(): void {
    switch (this.viewMode()) {
      case 'calendar':
        this.viewDate.update((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
        break;
      case 'month':
        this.viewDate.update((d) => new Date(d.getFullYear() + 1, d.getMonth(), 1));
        break;
      case 'year':
        this.viewDate.update((d) => new Date(d.getFullYear() + YEARS_PER_PAGE, d.getMonth(), 1));
        break;
    }
  }

  /** Switches the view to the month-picker panel. */
  showMonthPanel(): void { this.viewMode.set('month'); }

  /** Switches the view to the year-picker panel. */
  showYearPanel(): void { this.viewMode.set('year'); }

  /**
   * Selects a month and returns to the calendar view.
   * @param month The 0-based month index to select.
   */
  selectMonth(month: number): void {
    this.viewDate.update((d) => new Date(d.getFullYear(), month, 1));
    this.viewMode.set('calendar');
    this.resetActiveDate();
    this.focusGrid();
  }

  /**
   * Selects a year and returns to the calendar view.
   * @param year The year to select.
   */
  selectYear(year: number): void {
    this.viewDate.update((d) => new Date(year, d.getMonth(), 1));
    this.viewMode.set('calendar');
    this.resetActiveDate();
    this.focusGrid();
  }

  /**
   * Selects a date: updates value, propagates to form control, and closes the overlay.
   * @param date The date to select.
   */
  selectDate(date: Date): void {
    this.selectedDate.set(date);
    const iso = this.isoStr(date);
    this.value.set(iso);
    this.onChange(iso);
    this.onTouched();
    this.requestClose();
  }

  /** Selects today's date. */
  selectToday(): void { this.selectDate(new Date()); }

  /** Clears the selected date. */
  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.selectedDate.set(null);
    this.value.set('');
    this.onChange('');
    this.onTouched();
    this.trigger().nativeElement.focus();
  }

  /** Opens the date-picker dropdown overlay. */
  open(): void {
    if (this.overlayRef) return;
    this.viewMode.set('calendar');
    this.resetActiveDate();
    const triggerEl = this.trigger();

    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(triggerEl)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
        ])
        .withPush(true),
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.close(),
      minWidth: triggerEl.nativeElement.offsetWidth,
    });

    const portal = new TemplatePortal(this.panelTemplate(), this.viewContainerRef);
    this.overlayRef.attach(portal);
    this.isOpen.set(true);

    this.overlayRef.backdropClick().subscribe(() => this.requestClose());
    this.overlayRef.detachments().subscribe(() => {
      this.overlayRef = null;
      this.isOpen.set(false);
    });

    setTimeout(() => this.focusGrid());
  }

  /** Requests that the overlay close (if currently open). */
  requestClose(): void {
    if (!this.overlayRef || !this.isOpen()) return;
    this.isOpen.set(false);
  }

  /** Resets the active (keyboard-focused) date to the selected date or today. */
  private resetActiveDate(): void {
    this.activeDate.set(this.selectedDate() ?? new Date());
  }

  /** Focuses the day grid element. */
  private focusGrid(): void {
    this.dayGrid()?.nativeElement.focus();
  }

  /**
   * Handles keyboard events on the month/year sub-panels. Pressing Escape returns to the calendar view.
   * @param event The keyboard event.
   */
  onSubKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.viewMode.set('calendar');
      this.resetActiveDate();
      this.focusGrid();
    }
  }

  /**
   * Handles keyboard navigation on the day grid (arrows, Enter, Escape).
   * @param event The keyboard event.
   */
  onGridKeydown(event: KeyboardEvent): void {
    const key = event.key;

    if (key === 'Escape') {
      event.preventDefault();
      this.requestClose();
      return;
    }

    if (key === 'Enter') {
      event.preventDefault();
      const d = this.activeDate();
      const disabledFn = this.disabledDate();
      if (!disabledFn?.(d)) {
        this.selectDate(d);
      }
      return;
    }

    const isRtl = this.t.isRtl();
    let delta = 0;
    if (key === 'ArrowRight') delta = isRtl ? -1 : 1;
    else if (key === 'ArrowLeft') delta = isRtl ? 1 : -1;
    else if (key === 'ArrowDown') delta = 7;
    else if (key === 'ArrowUp') delta = -7;
    else return;

    event.preventDefault();
    const next = new Date(this.activeDate());
    next.setDate(next.getDate() + delta);
    this.navigateToDate(next);
  }

  /**
   * Moves the active date to `date`, navigating months/years if needed. Skips disabled dates.
   * @param date The date to navigate to.
   */
  private navigateToDate(date: Date): void {
    const disabledFn = this.disabledDate();
    if (disabledFn?.(date)) return;

    if (date.getMonth() !== this.viewMonth() || date.getFullYear() !== this.viewYear()) {
      this.viewDate.set(new Date(date.getFullYear(), date.getMonth(), 1));
    }

    this.activeDate.set(date);
  }

  /**
   * Handles the panel-leave animation event: animates the panel out, then disposes the overlay.
   * @param event The animation callback event.
   */
  ngOnDestroy(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  onPanelLeave(event: AnimationCallbackEvent): void {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cleanup = () => {
      event.animationComplete();
      this.overlayRef?.dispose();
      this.overlayRef = null;
      this.trigger()?.nativeElement.focus();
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

  /**
   * Writes a new ISO date string value to the control (called by the CVA API).
   * Parses the value and updates internal signals accordingly.
   * @param v The ISO date string to write.
   */
  override writeValue(v: string): void {
    this.value.set(v ?? '');
    if (v) {
      const d = new Date(v + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        this.selectedDate.set(d);
        this.viewDate.set(d);
      }
    } else {
      this.selectedDate.set(null);
    }
  }
}

