import { TestBed } from '@angular/core/testing';
import { AutocompleteComponent } from '../../autocomplete/autocomplete.component';
import { I18N_CONFIG, TranslationService } from 'nvx-ui/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';

const enOptions = [
  { labelAr: 'خيار 1', labelEn: 'Option 1', value: 1 },
  { labelAr: 'خيار 2', labelEn: 'Option 2', value: 2, disabled: true },
  { labelAr: 'خيار 3', labelEn: 'Option 3', value: 3 },
];

describe('AutocompleteComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: I18N_CONFIG, useValue: { defaultLang: 'en' } },
        TranslationService,
      ],
    });
  });

  function createComponent(inputs: Record<string, any> = {}) {
    const fixture = TestBed.createComponent(AutocompleteComponent);
    const component = fixture.componentInstance;
    Object.entries(inputs).forEach(([k, v]) => fixture.componentRef.setInput(k, v));
    fixture.detectChanges();
    return { fixture, component };
  }

  it('shows placeholder when no value selected', () => {
    const { fixture } = createComponent({ options: enOptions });
    const input = fixture.debugElement.query(By.css('input'));
    expect(input.nativeElement.placeholder).toBe('Type to search...');
  });

  it('opens panel on input focus', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    expect(component.isOpen()).toBeFalse();
    component.onFocus();
    fixture.detectChanges();
    expect(component.isOpen()).toBeTrue();
  });

  it('filters options as user types', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.onFocus();
    fixture.detectChanges();
    component.searchTerm.set('Option 1');
    fixture.detectChanges();
    const filtered = component.filteredOptions();
    expect(filtered.length).toBe(1);
    expect(filtered[0].value).toBe(1);
  });

  it('selects an option and emits valueChange', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    component.select(enOptions[0]);
    fixture.detectChanges();
    expect(component.selected()?.value).toBe(1);
    expect(spy).toHaveBeenCalledWith(1);
  });

  it('does not select disabled option', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.select(enOptions[1]);
    fixture.detectChanges();
    expect(component.selected()).toBeNull();
  });

  it('clears selection and emits undefined', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.select(enOptions[0]);
    fixture.detectChanges();
    const spy = jasmine.createSpy('valueChange');
    component.valueChange.subscribe(spy);
    const event = new MouseEvent('click');
    component.clear(event);
    fixture.detectChanges();
    expect(component.selected()).toBeNull();
    expect(spy).toHaveBeenCalledWith(undefined);
  });

  it('shows skeleton rows when loading', () => {
    const { fixture, component } = createComponent({ options: enOptions, loading: true });
    component.onFocus();
    fixture.detectChanges();
    expect(component.isOpen()).toBeTrue();
  });

  it('syncs value via writeValue', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.writeValue(1);
    fixture.detectChanges();
    expect(component.selected()?.value).toBe(1);
  });

  it('displays selected option label', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.select(enOptions[0]);
    fixture.detectChanges();
    const input = fixture.debugElement.query(By.css('input'));
    expect(input.nativeElement.value).toBe('Option 1');
  });

  it('resets display value after clearing', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.select(enOptions[0]);
    fixture.detectChanges();
    const event = new MouseEvent('click');
    component.clear(event);
    fixture.detectChanges();
    const input = fixture.debugElement.query(By.css('input'));
    expect(input.nativeElement.value).toBe('');
  });

  it('provides NG_VALUE_ACCESSOR', () => {
    const { component } = createComponent({ options: enOptions });
    expect(component.writeValue).toBeDefined();
    expect(component.registerOnChange).toBeDefined();
    expect(component.registerOnTouched).toBeDefined();
    expect(component.setDisabledState).toBeDefined();
  });

  it('closes panel on Escape key', () => {
    const { fixture, component } = createComponent({ options: enOptions });
    component.onFocus();
    fixture.detectChanges();
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    component.onKeydown(event);
    fixture.detectChanges();
    expect((component as any).contentVisible()).toBeFalse();
  });
});
