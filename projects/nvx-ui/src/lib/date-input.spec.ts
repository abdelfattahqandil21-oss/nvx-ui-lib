import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DateInputComponent } from '../../date-input/date-input.component';

describe('DateInputComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [DateInputComponent], providers: [provideZonelessChangeDetection()] }).compileComponents();
    const fixture = TestBed.createComponent(DateInputComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('creates with empty value', async () => {
    const { component } = await setup();
    expect(component.value()).toBe('');
    expect(component.selectedDate()).toBeNull();
  });

  it('opens and closes the panel', async () => {
    const { component } = await setup();
    expect(component.isOpen()).toBeFalse();
    component.open();
    expect(component.isOpen()).toBeTrue();
    component.requestClose();
    expect(component.isOpen()).toBeFalse();
  });

  it('selects a date', async () => {
    const { component } = await setup();
    const date = new Date(2026, 6, 10);
    component.selectDate(date);
    expect(component.value()).toBe('2026-07-10');
    expect(component.selectedDate()?.toDateString()).toBe(date.toDateString());
  });

  it('clears selected date via clear method', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('clearable', true);
    const date = new Date(2026, 6, 10);
    component.selectDate(date);
    expect(component.selectedDate()).toBeTruthy();
    const event = new MouseEvent('click');
    component.clear(event);
    expect(component.selectedDate()).toBeNull();
    expect(component.value()).toBe('');
  });

  it('navigates to previous month', async () => {
    const { component } = await setup();
    const initial = component.viewDate().getMonth();
    component.navPrev();
    expect(component.viewDate().getMonth()).toBe((initial - 1 + 12) % 12);
  });

  it('navigates to next month', async () => {
    const { component } = await setup();
    const initial = component.viewDate().getMonth();
    component.navNext();
    expect(component.viewDate().getMonth()).toBe((initial + 1) % 12);
  });

  it('switches to month picker and back', async () => {
    const { component } = await setup();
    expect(component.viewMode()).toBe('calendar');
    component.showMonthPanel();
    expect(component.viewMode()).toBe('month');
    component.selectMonth(0);
    expect(component.viewMode()).toBe('calendar');
    expect(component.viewDate().getMonth()).toBe(0);
  });

  it('switches to year picker and back', async () => {
    const { component } = await setup();
    component.showYearPanel();
    expect(component.viewMode()).toBe('year');
    component.selectYear(2030);
    expect(component.viewMode()).toBe('calendar');
    expect(component.viewDate().getFullYear()).toBe(2030);
  });

  it('selects today', async () => {
    const { component } = await setup();
    const today = new Date();
    component.selectToday();
    expect(component.value()).toBe(
      `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`
    );
  });

  it('writes value from forms API', async () => {
    const { component } = await setup();
    component.writeValue('2026-07-10');
    expect(component.value()).toBe('2026-07-10');
    expect(component.selectedDate()).toBeTruthy();
  });

  it('sets aria-haspopup on trigger', async () => {
    const { fixture } = await setup();
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.getAttribute('aria-haspopup')).toBe('dialog');
  });
});
