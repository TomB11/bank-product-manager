import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthSessionStore } from '../auth/auth-session.store';

// Sends the server session with API calls and turns expired sessions into a guarded login redirect.
export const apiRequestInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api')) {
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
        request.url === '/api/auth/login' ||
        request.url === '/api/auth/me' ||
        request.url === '/api/auth/csrf';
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
