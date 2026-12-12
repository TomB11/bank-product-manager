import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

import { EN, SK } from './translations';
import { Language } from '../../shared/common/types/language.type';
import { TranslationKey } from '../../shared/common/types/translation-key.type';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly languageSignal = signal<Language>('en');

  readonly language = this.languageSignal.asReadonly();

  // Restores the persisted language only in the browser, keeping SSR deterministic.
  initialize(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const stored = localStorage.getItem('fatra-bank-language');
    this.setLanguage(stored === 'sk' ? 'sk' : 'en');
  }

  // Applies the new language immediately and keeps the document language and preference in sync.
  setLanguage(language: Language): void {
    this.languageSignal.set(language);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('fatra-bank-language', language);
      document.documentElement.lang = language;
    }
  }

  translate(key: TranslationKey): string {
    return (this.languageSignal() === 'sk' ? SK : EN)[key];
  }
}
