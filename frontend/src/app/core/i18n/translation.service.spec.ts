import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { TranslationService } from './translation.service';

describe('TranslationService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
    });
  });

  it('switches language and persists the selection', () => {
    const service = TestBed.inject(TranslationService);

    service.initialize();
    expect(service.translate('nav.customers')).toBe('Customers');

    service.setLanguage('sk');
    expect(service.translate('nav.customers')).toBe('Klienti');
    expect(localStorage.getItem('fatra-bank-language')).toBe('sk');

    const restored = TestBed.inject(TranslationService);
    restored.initialize();
    expect(restored.language()).toBe('sk');
  });
});
