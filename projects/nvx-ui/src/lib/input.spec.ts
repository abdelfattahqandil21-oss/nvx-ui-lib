import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { InputComponent } from '../../input/input.component';
import { I18N_CONFIG } from 'nvx-ui/core';

describe('InputComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [InputComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: I18N_CONFIG, useValue: { defaultLang: 'en', storageKey: 'test_lang' } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(InputComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('creates with default string value', async () => {
    const { component } = await setup();
    expect(component.value()).toBe('');
  });

  it('updates value on input event', async () => {
    const { fixture, component } = await setup();
    const input = fixture.nativeElement.querySelector('input');
    input.value = 'hello';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.value()).toBe('hello');
  });

  it('shows clear button when clearable and value exists', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('clearable', true);
    component.value.set('text');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('[aria-label="Clear"]');
    expect(btn).toBeTruthy();
  });

  it('clears value when clear button is clicked', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('clearable', true);
    component.value.set('text');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('[aria-label="Clear"]');
    btn.click();
    fixture.detectChanges();
    expect(component.value()).toBe('');
  });

  it('hides clear button when value is empty', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('clearable', true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('[aria-label="Clear"]');
    expect(btn).toBeFalsy();
  });

  it('toggles password visibility', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('type', 'password');
    fixture.componentRef.setInput('showPasswordToggle', true);
    fixture.detectChanges();
    expect(component.passwordVisible()).toBeFalse();
    const toggle = fixture.nativeElement.querySelector('[aria-label="Show password"]');
    toggle.click();
    fixture.detectChanges();
    expect(component.passwordVisible()).toBeTrue();
  });

  it('sets aria-invalid when withError is true', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('withError', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('sets aria-required when required is true', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input');
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  it('forwards class alias to inner wrapper', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('class', 'custom-class');
    fixture.detectChanges();
    const inner = fixture.nativeElement.querySelector('[class*="custom-class"]');
    expect(inner).toBeTruthy();
  });

  it('emits blurred on blur', async () => {
    const { component } = await setup();
    let emitted = false;
    component.blurred.subscribe(() => (emitted = true));
    component.onBlur();
    expect(emitted).toBeTrue();
  });
});
