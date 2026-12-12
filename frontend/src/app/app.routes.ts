import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Sign in | Fatra bank',
    loadComponent: () =>
      import('./pages/login/login').then((module) => module.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./core/layouts/main-layout/main-layout').then(
        (module) => module.MainLayoutComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard | Fatra bank',
        data: { title: 'Dashboard' },
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then((module) => module.DashboardComponent),
      },
      {
        path: 'customers',
        title: 'Customers | Fatra bank',
        data: { title: 'Customers' },
        loadComponent: () =>
          import('./pages/customers/customers').then((module) => module.CustomersComponent),
      },
      {
        path: 'products',
        title: 'Products | Fatra bank',
        data: { title: 'Products' },
        loadComponent: () =>
          import('./pages/products/products').then((module) => module.ProductsComponent),
      },
      {
        path: 'settings',
        title: 'Settings | Fatra bank',
        data: { title: 'Settings' },
        loadComponent: () =>
          import('./pages/settings/settings').then((module) => module.SettingsComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
