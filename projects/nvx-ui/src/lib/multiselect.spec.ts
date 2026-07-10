import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MultiselectComponent } from '../../multiselect/multiselect.component';
import { DropdownOption, I18N_CONFIG } from 'nvx-ui/core';

const OPTIONS: DropdownOption[] = [
  { value: '1', labelAr: 'واحد', labelEn: 'One' },
  { value: '2', labelAr: 'اثنين', labelEn: 'Two' },
  { value: '3', labelAr: 'ثلاثة', labelEn: 'Three' },
];

describe('MultiselectComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [MultiselectComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: I18N_CONFIG, useValue: { defaultLang: 'en', storageKey: 'test_lang' } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(MultiselectComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('creates with empty selection', async () => {
    const { component } = await setup();
    expect(component.selected().length).toBe(0);
  });

  it('shows placeholder when nothing selected', async () => {
    const { fixture } = await setup();
    expect(fixture.nativeElement.textContent).toMatch(/Select|اختر/);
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

  it('toggles selection of an option', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.toggleSelect(OPTIONS[0]);
    expect(component.selected().length).toBe(1);
    expect(component.isSelected(OPTIONS[0])).toBeTrue();
    component.toggleSelect(OPTIONS[0]);
    expect(component.selected().length).toBe(0);
  });

  it('selects multiple options', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.toggleSelect(OPTIONS[0]);
    component.toggleSelect(OPTIONS[1]);
    expect(component.selected().length).toBe(2);
  });

  it('does not select disabled option', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', [{ ...OPTIONS[0], disabled: true }]);
    component.toggleSelect({ ...OPTIONS[0], disabled: true });
    expect(component.selected().length).toBe(0);
  });

  it('removes item via removeItem', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.toggleSelect(OPTIONS[0]);
    component.toggleSelect(OPTIONS[1]);
    expect(component.selected().length).toBe(2);
    const event = new MouseEvent('click');
    component.removeItem(OPTIONS[0], event);
    expect(component.selected().length).toBe(1);
    expect(component.isSelected(OPTIONS[1])).toBeTrue();
  });

  it('filters options by search term', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.open();
    TestBed.runInInjectionContext(() => component.searchTerm.set('Three'));
    const filtered = component.filteredOptions();
    expect(filtered.length).toBe(1);
    expect(filtered[0].value).toBe('3');
  });

  it('sets aria-haspopup on trigger', async () => {
    const { fixture } = await setup();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.getAttribute('aria-haspopup')).toBe('listbox');
  });

  it('syncs value via CVA writeValue', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    component.writeValue(['1', '3']);
    expect(component.selected().length).toBe(2);
    expect(component.isSelected(OPTIONS[0])).toBeTrue();
    expect(component.isSelected(OPTIONS[2])).toBeTrue();
  });

  it('emits valueChange on toggle', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('options', OPTIONS);
    let emitted: any;
    component.valueChange.subscribe((v: any) => (emitted = v));
    component.toggleSelect(OPTIONS[0]);
    expect(emitted).toEqual(['1']);
  });

  describe('selectAll', () => {
    it('does not show select-all row when selectAll is false', async () => {
      const { fixture, component } = await setup();
      fixture.componentRef.setInput('options', OPTIONS);
      component.open();
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('[role="option"]');
      expect(btn?.textContent).not.toMatch(/Select All|Deselect All|تحديد الكل|إلغاء/);
    });

    it('selectAll input is consumed by the component', async () => {
      const { fixture, component } = await setup();
      fixture.componentRef.setInput('options', OPTIONS);
      fixture.componentRef.setInput('selectAll', true);
      fixture.detectChanges();
      expect(component.selectAll()).toBeTrue();
    });

    it('selects all non-disabled options via toggleSelectAll', async () => {
      const { fixture, component } = await setup();
      fixture.componentRef.setInput('options', [
        { value: '1', labelAr: 'واحد', labelEn: 'One' },
        { value: '2', labelAr: 'اثنين', labelEn: 'Two', disabled: true },
        { value: '3', labelAr: 'ثلاثة', labelEn: 'Three' },
      ]);
      component.toggleSelectAll();
      expect(component.selected().length).toBe(2);
      expect(component.isSelected({ value: '1', labelAr: '', labelEn: '' })).toBeTrue();
      expect(component.isSelected({ value: '3', labelAr: '', labelEn: '' })).toBeTrue();
    });

    it('deselects all when already all selected', async () => {
      const { fixture, component } = await setup();
      fixture.componentRef.setInput('options', OPTIONS);
      component.toggleSelectAll();
      expect(component.selected().length).toBe(3);
      component.toggleSelectAll();
      expect(component.selected().length).toBe(0);
    });

    it('isAllSelected returns false with no options', async () => {
      const { component } = await setup();
      expect(component.isAllSelected()).toBeFalse();
    });

    it('isAllSelected returns false when only some are selected', async () => {
      const { fixture, component } = await setup();
      fixture.componentRef.setInput('options', OPTIONS);
      component.toggleSelect(OPTIONS[0]);
      expect(component.isAllSelected()).toBeFalse();
    });
  });
});
