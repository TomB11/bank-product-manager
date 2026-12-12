import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Theme } from '../../shared/common/types/theme.type';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly themeSignal = signal<Theme>('light');

  readonly theme = this.themeSignal.asReadonly();
  readonly isDark = computed(() => this.themeSignal() === 'dark');

  // Resolves the saved theme first, then falls back to the browser preference.
  initialize(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const stored = localStorage.getItem('fatra-bank-theme');
    const theme: Theme =
      stored === 'dark' ||
      (stored === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
        ? 'dark'
        : 'light';
    this.apply(theme);
  }

  toggle(): void {
    this.apply(this.isDark() ? 'light' : 'dark');
  }

  // Applies all theme side effects through one path for consistent signal, DOM and storage state.
  private apply(theme: Theme): void {
    this.themeSignal.set(theme);
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.dataset['theme'] = theme;
      document.documentElement.style.colorScheme = theme;
      localStorage.setItem('fatra-bank-theme', theme);
    }
  }
}
