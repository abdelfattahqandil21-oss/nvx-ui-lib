import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ErrorMessageComponent } from '../../error-message/error-message.component';
import { I18N_CONFIG } from 'nvx-ui/core';

describe('ErrorMessageComponent', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [ErrorMessageComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: I18N_CONFIG, useValue: { defaultLang: 'en', storageKey: 'test_lang' } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ErrorMessageComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('generates unique hostId', async () => {
    const { component } = await setup();
    expect(component.hostId).toMatch(/^error-msg-\d+$/);
  });

  it('is hidden when visible is false', async () => {
    const { fixture } = await setup();
    expect(fixture.nativeElement.children.length).toBe(0);
  });

  it('renders translated messages when visible', async () => {
    const { fixture, component } = await setup();
    fixture.componentRef.setInput('visible', true);
    fixture.componentRef.setInput('errors', [{ ar: 'خطأ', en: 'Error' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Error');
  });

  it('has aria-live="assertive" on inner container', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
    const inner = fixture.nativeElement.querySelector('[aria-live="assertive"]');
    expect(inner).toBeTruthy();
  });
});
