import { PLATFORM_ID } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('logs in through CSRF and stores the authenticated user in memory', () => {
    let result;
    service.login({ username: 'admin', password: 'admin' }).subscribe((user) => {
      result = user;
    });

    httpTesting.expectOne('/api/auth/csrf').flush({
      headerName: 'X-XSRF-TOKEN',
      parameterName: '_csrf',
      token: 'csrf-token',
    });
    const login = httpTesting.expectOne('/api/auth/login');
    expect(login.request.method).toBe('POST');
    expect(login.request.body).toEqual({ username: 'admin', password: 'admin' });
    login.flush({ username: 'admin', role: 'ADMIN' });

    expect(result).toEqual({ username: 'admin', role: 'ADMIN' });
    expect(service.isAuthenticated()).toBe(true);
    expect(service.user()?.username).toBe('admin');
  });

  it('restores the server session and clears it on logout', async () => {
    const initialization = service.initialize();
    httpTesting.expectOne('/api/auth/csrf').flush({
      headerName: 'X-XSRF-TOKEN',
      parameterName: '_csrf',
      token: 'csrf-token',
    });
    await Promise.resolve();
    httpTesting
      .expectOne('/api/auth/me')
      .flush({ username: 'admin', role: 'ADMIN' });
    await initialization;
    expect(service.isAuthenticated()).toBe(true);

    service.logout().subscribe();
    httpTesting.expectOne('/api/auth/logout').flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    expect(service.isAuthenticated()).toBe(false);
  });
});
