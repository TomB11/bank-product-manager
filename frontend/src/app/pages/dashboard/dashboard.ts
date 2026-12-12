import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';
import { Customer } from '../customers/models/customer.model';
import { CustomerService } from '../customers/services/customer.service';
import { StatCardComponent } from './components/stat-card/stat-card';
import { Product } from '../products/models/product.model';
import { ProductService } from '../products/services/product.service';
import { TranslatePipe } from '../../shared/pipes/translate-pipe';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslationKey } from '../../shared/common/types/translation-key.type';

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    PageHeaderComponent,
    StatCardComponent,
    LoadingSpinnerComponent,
    StatusBadgeComponent,
    TranslatePipe,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  private readonly customerService = inject(CustomerService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly productService = inject(ProductService);
  protected readonly translations = inject(TranslationService);

  protected readonly customers = signal<Customer[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly products = signal<Product[]>([]);
  protected readonly productLoading = signal(true);
  protected readonly productError = signal<string | null>(null);
  protected readonly activeCustomers = computed(
    () => this.customers().filter((customer) => customer.status === 'ACTIVE').length,
  );
  protected readonly customerApiReady = computed(() => !this.loading() && !this.error());
  protected readonly productApiReady = computed(
    () => !this.productLoading() && !this.productError(),
  );
  protected readonly activeProducts = computed(
    () => this.products().filter((product) => product.status === 'ACTIVE').length,
  );
  protected readonly recentCustomers = computed(() =>
    [...this.customers()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
  );
  protected readonly recentProducts = computed(() =>
    [...this.products()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 3),
  );

  // Loads dashboard sources independently so one unavailable API does not hide the other metrics.
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.customerService
        .getAll()
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: (customers) => this.customers.set(customers),
          error: (error: HttpErrorResponse) =>
            this.error.set(
              error.status === 0
                ? 'Customer data is unavailable while the banking API is offline.'
                : 'Customer metrics could not be loaded.',
            ),
        });
      this.productService
        .getAll()
        .pipe(finalize(() => this.productLoading.set(false)))
        .subscribe({
          next: (products) => this.products.set(products),
          error: () =>
            this.productError.set('Product data is currently unavailable.'),
        });
    }
  }

  protected fullName(customer: Customer): string {
    return `${customer.firstName} ${customer.lastName}`;
  }

  protected initials(customer: Customer): string {
    return `${customer.firstName.charAt(0)}${customer.lastName.charAt(0)}`;
  }

  // Formats backend timestamps according to the currently selected interface language.
  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.translations.language() === 'sk' ? 'sk-SK' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  }

  protected typeLabel(type: Product['type']): string {
    return this.translations.translate(`productType.${type}` as TranslationKey);
  }
}
