import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DropdownComponent } from '../../dropdown/dropdown.component';
import { I18N_CONFIG } from 'nvx-ui/core';

const OPTIONS = [
  { value: '1', labelAr: 'واحد', labelEn: 'One' },
  { value: '2', labelAr: 'اثنين', labelEn: 'Two' },
];

describe('DropdownComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [DropdownComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: I18N_CONFIG, useValue: { defaultLang: 'en', storageKey: 'test_lang' } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DropdownComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('creates with no selected value', async () => {
    const { component } = await setup();
    expect(component.selected()).toBeNull();
  });

  it('shows placeholder when no option selected', async () => {
    const { fixture } = await setup();
    const text = fixture.nativeElement.textContent;
    expect(text).toMatch(/Select|اختر/);
  });

  it('opens the panel', async () => {
    const { component } = await setup();
    expect(component.isOpen()).toBeFalse();
    component.open();
    expect(component.isOpen()).toBeTrue();
  });

  it('requestClose sets contentVisible to false', async () => {
    const { component } = await setup();
    component.open();
    component.requestClose();
    expect((component as any).contentVisible()).toBeFalse();
  });

  it('selects an option and closes', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.select(OPTIONS[0]);
    expect(component.selected()?.value).toBe('1');
    expect(component.isOpen()).toBeFalse();
  });

  it('emits valueChange on select', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    let emitted: any;
    component.valueChange.subscribe((v: any) => (emitted = v));
    component.select(OPTIONS[0]);
    expect(emitted).toBe('1');
  });

  it('does not select disabled option', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.select({ ...OPTIONS[0], disabled: true } as any);
    expect(component.selected()).toBeNull();
  });

  it('clears selection via clear method', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('clearable', true);
    component.select(OPTIONS[0]);
    expect(component.selected()).toBeTruthy();
    const event = new MouseEvent('click');
    component.clear(event);
    expect(component.selected()).toBeNull();
  });

  it('filters options by search term', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.open();
    TestBed.runInInjectionContext(() => component.searchTerm.set('One'));
    const filtered = component.filteredOptions();
    expect(filtered.length).toBe(1);
    expect(filtered[0].value).toBe('1');
  });

  it('sets aria-haspopup on trigger', async () => {
    const { fixture } = await setup();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.getAttribute('aria-haspopup')).toBe('listbox');
  });

  it('syncs value via effect', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('value', '2');
    fixture.detectChanges();
    expect(component.selected()?.value).toBe('2');
  });
});
