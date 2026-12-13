import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthSessionStore } from '../auth/auth-session.store';
import { ApiUrlService } from '../services/api-url.service';

// Sends the server session with API calls and turns expired sessions into a guarded login redirect.
export const apiRequestInterceptor: HttpInterceptorFn = (request, next) => {
  const apiUrl = inject(ApiUrlService);
  if (!apiUrl.isApiUrl(request.url)) {
    return next(request);
  }

  const session = inject(AuthSessionStore);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  return next(
    request.clone({
      withCredentials: true,
      setHeaders: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }),
  ).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthenticationRequest =
        request.url.endsWith('/api/auth/login') ||
        request.url.endsWith('/api/auth/me') ||
        request.url.endsWith('/api/auth/csrf');
      if (error.status === 401 && !isAuthenticationRequest) {
        session.clear();
        if (isPlatformBrowser(platformId) && router.url !== '/login') {
          void router.navigate(['/login'], {
            queryParams: { returnUrl: router.url },
          });
        }
      }
      return throwError(() => error);
    }),
  );
};
