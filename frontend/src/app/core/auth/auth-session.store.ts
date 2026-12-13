import { computed, Injectable, signal } from '@angular/core';
import { AuthenticatedUser } from '../../shared/common/interfaces/authenticated-user.interface';

@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly userSignal = signal<AuthenticatedUser | null>(null);
  private readonly csrfTokenSignal = signal<string | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);
  readonly csrfToken = this.csrfTokenSignal.asReadonly();

  setUser(user: AuthenticatedUser): void {
    this.userSignal.set(user);
  }

  clear(): void {
    this.userSignal.set(null);
    this.csrfTokenSignal.set(null);
  }

  setCsrfToken(token: string): void {
    this.csrfTokenSignal.set(token);
  }
}
