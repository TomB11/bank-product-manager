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
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  DataTableComponent,
} from '../../shared/components/data-table/data-table';
import { DataTableAction } from '../../shared/common/interfaces/data-table-action.interface';
import { DataTableColumn } from '../../shared/common/interfaces/data-table-column.interface';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { DrawerComponent } from '../../shared/components/drawer/drawer';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner';
import { NoticeComponent } from '../../shared/components/notice/notice';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';
import { SearchInputComponent } from '../../shared/components/search-input/search-input';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';
import { Product } from '../products/models/product.model';
import { ProductService } from '../products/services/product.service';
import { Customer, CustomerRequest } from './models/customer.model';
import { CustomerService } from './services/customer.service';
import { TranslatePipe } from '../../shared/pipes/translate-pipe';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslationKey } from '../../shared/common/types/translation-key.type';
import { ApiErrorResponse } from '../../shared/common/interfaces/api-error-response.interface';
import { DrawerMode } from '../../shared/common/types/drawer-mode.type';

@Component({
  selector: 'app-customers',
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    SearchInputComponent,
    DataTableComponent,
    ConfirmDialogComponent,
    DrawerComponent,
    LoadingSpinnerComponent,
    NoticeComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    TranslatePipe,
  ],
  templateUrl: './customers.html',
  styleUrl: './customers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersComponent implements OnInit {
  private readonly customerService = inject(CustomerService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly productService = inject(ProductService);
  protected readonly translations = inject(TranslationService);

  protected readonly customers = signal<Customer[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly deleting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly search = signal('');
  protected readonly statusFilter = signal('ALL');
  protected readonly drawerMode = signal<DrawerMode | null>(null);
  protected readonly selectedCustomer = signal<Customer | null>(null);
  protected readonly deleteTarget = signal<Customer | null>(null);
  protected readonly products = signal<Product[]>([]);
  protected readonly selectedProductIds = signal<number[]>([]);
  protected readonly productsError = signal<string | null>(null);
  // Keeps existing inactive assignments visible so users can remove them, but never newly select them.
  protected readonly editableProducts = computed(() => {
    const existingIds = new Set(this.selectedCustomer()?.productIds ?? []);
    const catalogue = this.products().filter(
      (product) => product.status === 'ACTIVE' || existingIds.has(product.id),
    );
    const catalogueIds = new Set(catalogue.map((product) => product.id));
    const selectedButUnavailable = (this.selectedCustomer()?.products ?? []).filter(
      (product) => existingIds.has(product.id) && !catalogueIds.has(product.id),
    );
    return [...catalogue, ...selectedButUnavailable];
  });

  protected readonly form = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    status: ['ACTIVE' as Customer['status'], Validators.required],
  });

  // Combines text and status filters without mutating the original API result.
  protected readonly filteredCustomers = computed(() => {
    const query = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.customers().filter((customer) => {
      const matchesSearch =
        !query ||
        customer.firstName.toLowerCase().includes(query) ||
        customer.lastName.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query);
      const matchesStatus = status === 'ALL' || customer.status === status;
      return matchesSearch && matchesStatus;
    });
  });

  protected readonly columns: readonly DataTableColumn<Customer>[] = [
    {
      label: 'Customer',
      labelKey: 'customers.title',
      value: (customer) => this.fullName(customer),
      kind: 'avatar',
      width: '25%',
    },
    { label: 'Email', labelKey: 'customers.email', value: (customer) => customer.email, width: '29%' },
    { label: 'Customer ID', labelKey: 'customers.id', value: (customer) => `CUST-${customer.id.toString().padStart(4, '0')}` },
    { label: 'Status', labelKey: 'common.status', value: (customer) => customer.status, kind: 'status' },
    { label: 'Products', labelKey: 'customers.products', value: (customer) => `${customer.products.length}` },
    { label: 'Created', labelKey: 'common.created', value: (customer) => this.formatDate(customer.createdAt), kind: 'date' },
  ];

  protected readonly rowKey = (customer: Customer): number => customer.id;

  // Starts browser-only customer and product catalogue loading for create/edit assignment options.
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCustomers();
      this.productService.getAll().subscribe({
        next: (products) => this.products.set(products),
        error: () =>
          this.productsError.set(
            this.translations.translate('customers.productLoadError'),
          ),
      });
    }
  }

  // Refreshes and normalizes the customer list while preserving loading and API error state.
  protected loadCustomers(): void {
    this.loading.set(true);
    this.error.set(null);
    this.customerService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (customers) =>
          this.customers.set(
            [...customers].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          ),
        error: (error: HttpErrorResponse) => this.error.set(this.errorMessage(error)),
      });
  }

  // Resets the drawer and form so a new customer never inherits previously selected assignments.
  protected openCreate(): void {
    this.drawerMode.set('create');
    this.selectedCustomer.set(null);
    this.error.set(null);
    this.form.reset({
      firstName: '',
      lastName: '',
      email: '',
      status: 'ACTIVE',
    });
    this.selectedProductIds.set([]);
  }

  protected changeStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  // Dispatches generic table actions into the customer-specific view, edit or delete workflows.
  protected handleAction(event: DataTableAction<Customer>): void {
    this.selectedCustomer.set(event.row);
    this.error.set(null);

    if (event.action === 'delete') {
      this.deleteTarget.set(event.row);
      return;
    }

    if (event.action === 'edit') {
      this.drawerMode.set('edit');
      this.form.reset({
        firstName: event.row.firstName,
        lastName: event.row.lastName,
        email: event.row.email,
        status: event.row.status as Customer['status'],
      });
      this.selectedProductIds.set(event.row.productIds);
      return;
    }

    this.drawerMode.set('view');
  }

  protected closeDrawer(): void {
    if (this.saving()) {
      return;
    }
    this.drawerMode.set(null);
    this.selectedCustomer.set(null);
    this.error.set(null);
  }

  // Chooses create or update from drawer state and reconciles the saved record with the local list.
  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const mode = this.drawerMode();
    const customer = this.selectedCustomer();
    const request: CustomerRequest = {
      ...this.form.getRawValue(),
      productIds: this.selectedProductIds(),
    };
    this.saving.set(true);
    this.error.set(null);

    const operation =
      mode === 'edit' && customer
        ? this.customerService.update(customer.id, request)
        : this.customerService.create(request);

    operation.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (savedCustomer) => {
        if (mode === 'edit') {
          this.customers.update((customers) =>
            customers.map((item) => (item.id === savedCustomer.id ? savedCustomer : item)),
          );
          this.success.set(`${this.fullName(savedCustomer)} ${this.translations.translate('customers.updatedSuccess')}`);
        } else {
          this.customers.update((customers) => [savedCustomer, ...customers]);
          this.success.set(`${this.fullName(savedCustomer)} ${this.translations.translate('customers.createdSuccess')}`);
        }
        this.drawerMode.set(null);
        this.selectedCustomer.set(null);
      },
      error: (error: HttpErrorResponse) => this.error.set(this.errorMessage(error)),
    });
  }

  // Deletes the confirmed customer and updates the local directory only after backend success.
  protected confirmDelete(): void {
    const customer = this.deleteTarget();
    if (!customer) {
      return;
    }

    this.deleting.set(true);
    this.customerService
      .delete(customer.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.customers.update((customers) =>
            customers.filter((item) => item.id !== customer.id),
          );
          this.success.set(`${this.fullName(customer)} ${this.translations.translate('customers.deletedSuccess')}`);
          this.deleteTarget.set(null);
        },
        error: (error: HttpErrorResponse) => {
          this.deleteTarget.set(null);
          this.error.set(this.errorMessage(error));
        },
      });
  }

  protected fullName(customer: Customer): string {
    return `${customer.firstName} ${customer.lastName}`;
  }

  protected fieldInvalid(field: 'firstName' | 'lastName' | 'email'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  // Maintains unique product IDs while checkbox values are toggled in the form.
  protected toggleProduct(productId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedProductIds.update((ids) =>
      checked
        ? ids.includes(productId)
          ? ids
          : [...ids, productId]
        : ids.filter((id) => id !== productId),
    );
  }

  // An inactive product can only be unchecked if it belongs to the original customer assignment.
  protected productSelectionDisabled(product: Product): boolean {
    return product.status !== 'ACTIVE' && !this.selectedProductIds().includes(product.id);
  }

  // Returns one prioritized validation message for the current localized form control state.
  protected fieldError(field: 'firstName' | 'lastName' | 'email'): string {
    const control = this.form.controls[field];
    if (control.hasError('required')) {
      return this.translations.translate('validation.required');
    }
    if (control.hasError('email')) {
      return this.translations.translate('validation.email');
    }
    if (control.hasError('maxlength')) {
      return field === 'email'
        ? this.translations.translate('validation.maxEmail')
        : this.translations.translate('validation.maxText');
    }
    return '';
  }

  // Formats backend timestamps according to the currently selected interface language.
  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.translations.language() === 'sk' ? 'sk-SK' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  }

  protected productTypeLabel(type: Product['type']): string {
    return this.translations.translate(`productType.${type}` as TranslationKey);
  }

  // Converts an API error into a useful message without exposing raw server failure details.
  private errorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'The customer service is unavailable. Check that the backend is running and try again.';
    }
    if (error.status >= 500) {
      return 'The customer service is currently unavailable. Please try again shortly.';
    }
    const body = error.error as ApiErrorResponse | null;
    return body?.message ?? 'The request could not be completed. Please try again.';
  }
}
