import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiUrlService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly productionOrigin = 'https://fatra-bank.onrender.com';

  getApiUrl(path: string): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    if (
      isPlatformBrowser(this.platformId) &&
      window.location.hostname === 'tomb11.github.io'
    ) {
      return `${this.productionOrigin}${normalizedPath}`;
    }
    return normalizedPath;
  }

  isApiUrl(url: string): boolean {
    return url.startsWith('/api/') || url.startsWith(`${this.productionOrigin}/api/`);
  }
}
