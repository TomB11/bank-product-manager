import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { from, map } from 'rxjs';

import { AuthService } from './auth.service';

// Restores the server session before allowing access and preserves the requested destination.
export const authGuard: CanActivateFn = (_route, state) => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);

  return from(authService.initialize()).pipe(
    map(() =>
      authService.isAuthenticated()
        ? true
        : router.createUrlTree(['/login'], {
            queryParams: { returnUrl: state.url },
          }),
    ),
  );
};

// Keeps authenticated administrators away from the public login page.
export const guestGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);
  return from(authService.initialize()).pipe(
    map(() => (authService.isAuthenticated() ? router.createUrlTree(['/dashboard']) : true)),
  );
};
