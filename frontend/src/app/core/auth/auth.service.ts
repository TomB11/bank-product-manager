import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { firstValueFrom, Observable, switchMap, tap } from 'rxjs';

import { AuthSessionStore } from './auth-session.store';
import { AuthenticatedUser } from '../../shared/common/interfaces/authenticated-user.interface';
import { LoginCredentials } from '../../shared/common/interfaces/login-credentials.interface';
import { ApiUrlService } from '../services/api-url.service';
import { CsrfTokenResponse } from '../../shared/common/interfaces/csrf-token-response.interface';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly session = inject(AuthSessionStore);
  private readonly apiUrl = inject(ApiUrlService);
  private initialization: Promise<void> | null = null;

  readonly user = this.session.user;
  readonly isAuthenticated = this.session.isAuthenticated;

  // Shares one in-flight session check so route guards cannot issue duplicate restore requests.
  initialize(): Promise<void> {
    if (!this.initialization) {
      this.initialization = this.restoreSession();
    }
    return this.initialization;
  }

  // Obtains a CSRF token before authenticating and stores only user metadata in memory.
  login(credentials: LoginCredentials): Observable<AuthenticatedUser> {
    return this.http.get<CsrfTokenResponse>(this.apiUrl.getApiUrl('/api/auth/csrf')).pipe(
      tap((response) => this.session.setCsrfToken(response.token)),
      switchMap(() =>
        this.http.post<AuthenticatedUser>(
          this.apiUrl.getApiUrl('/api/auth/login'),
          credentials,
        ),
      ),
      tap((user) => this.session.setUser(user)),
    );
  }

  // Invalidates the backend session before clearing the in-memory user state.
  logout(): Observable<void> {
    return this.http.post<void>(this.apiUrl.getApiUrl('/api/auth/logout'), {}).pipe(
      tap(() => this.session.clear()),
    );
  }

  // Clears local auth state when the server reports that the session is no longer valid.
  clearSession(): void {
    this.session.clear();
  }

  // Restores authentication from the HttpOnly server cookie without exposing the token to Angular.
  private async restoreSession(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const csrf = await firstValueFrom(
        this.http.get<CsrfTokenResponse>(this.apiUrl.getApiUrl('/api/auth/csrf')),
      );
      this.session.setCsrfToken(csrf.token);
      const user = await firstValueFrom(
        this.http.get<AuthenticatedUser>(this.apiUrl.getApiUrl('/api/auth/me')),
      );
      this.session.setUser(user);
    } catch {
      this.session.clear();
    }
  }
}
