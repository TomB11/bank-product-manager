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

import { ApiErrorResponse } from '../../shared/common/interfaces/api-error-response.interface';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { DrawerComponent } from '../../shared/components/drawer/drawer';
import {
  DataTableComponent,
} from '../../shared/components/data-table/data-table';
import { DataTableAction } from '../../shared/common/interfaces/data-table-action.interface';
import { DataTableColumn } from '../../shared/common/interfaces/data-table-column.interface';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner';
import { NoticeComponent } from '../../shared/components/notice/notice';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';
import { SearchInputComponent } from '../../shared/components/search-input/search-input';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';
import {
  PRODUCT_TYPES,
  Product,
  ProductRequest,
  ProductStatus,
  ProductType,
} from './models/product.model';
import { ProductService } from './services/product.service';
import { TranslatePipe } from '../../shared/pipes/translate-pipe';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslationKey } from '../../shared/common/types/translation-key.type';
import { DrawerMode } from '../../shared/common/types/drawer-mode.type';

@Component({
  selector: 'app-products',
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
  templateUrl: './products.html',
  styleUrl: './products.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly translations = inject(TranslationService);

  protected readonly productTypes = PRODUCT_TYPES;
  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly deleting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly search = signal('');
  protected readonly typeFilter = signal('ALL');
  protected readonly statusFilter = signal('ALL');
  protected readonly drawerMode = signal<DrawerMode | null>(null);
  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly deleteTarget = signal<Product | null>(null);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    type: ['SAVINGS' as ProductType, Validators.required],
    description: ['', Validators.maxLength(500)],
    interestRate: [null as number | null, [Validators.min(0), Validators.max(100)]],
    status: ['DRAFT' as ProductStatus, Validators.required],
  });

  // Applies search, product type and status filters without changing the catalogue source data.
  protected readonly filteredProducts = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.products().filter(
      (product) =>
        (!query ||
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)) &&
        (this.typeFilter() === 'ALL' || product.type === this.typeFilter()) &&
        (this.statusFilter() === 'ALL' || product.status === this.statusFilter()),
    );
  });

  protected readonly columns: readonly DataTableColumn<Product>[] = [
    { label: 'Product', labelKey: 'products.title', value: (product) => product.name, kind: 'avatar', width: '25%' },
    { label: 'Type', labelKey: 'products.type', value: (product) => this.typeLabel(product.type) },
    { label: 'Interest rate', labelKey: 'products.rate', value: (product) => this.rateLabel(product.interestRate) },
    { label: 'Status', labelKey: 'common.status', value: (product) => product.status, kind: 'status' },
    { label: 'Created', labelKey: 'common.created', value: (product) => this.formatDate(product.createdAt), kind: 'date' },
  ];

  protected readonly rowKey = (product: Product): number => product.id;

  // Loads catalogue data only in the browser, after route SSR and prerendering have completed.
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProducts();
    }
  }

  // Refreshes the catalogue and orders it newest-first for the management view.
  protected loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);
    this.productService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (products) =>
          this.products.set(
            [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          ),
        error: (error: HttpErrorResponse) => this.error.set(this.errorMessage(error)),
      });
  }

  // Resets all form values to safe product defaults before opening create mode.
  protected openCreate(): void {
    this.drawerMode.set('create');
    this.selectedProduct.set(null);
    this.error.set(null);
    this.form.reset({
      name: '',
      type: 'SAVINGS',
      description: '',
      interestRate: null,
      status: 'DRAFT',
    });
  }

  // Dispatches generic table actions into product-specific view, edit or delete workflows.
  protected handleAction(event: DataTableAction<Product>): void {
    this.selectedProduct.set(event.row);
    this.error.set(null);
    if (event.action === 'delete') {
      this.deleteTarget.set(event.row);
    } else if (event.action === 'edit') {
      this.drawerMode.set('edit');
      this.form.reset(event.row);
    } else {
      this.drawerMode.set('view');
    }
  }

  protected closeDrawer(): void {
    if (!this.saving()) {
      this.drawerMode.set(null);
      this.selectedProduct.set(null);
      this.error.set(null);
    }
  }

  // Chooses create or update and reconciles the persisted product with the local catalogue.
  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const request: ProductRequest = this.form.getRawValue();
    const product = this.selectedProduct();
    const editing = this.drawerMode() === 'edit' && product;
    this.saving.set(true);
    this.error.set(null);
    const operation = editing
      ? this.productService.update(product.id, request)
      : this.productService.create(request);

    operation.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (saved) => {
        this.products.update((products) =>
          editing
            ? products.map((item) => (item.id === saved.id ? saved : item))
            : [saved, ...products],
        );
        this.success.set(
          `${saved.name} ${this.translations.translate(
            editing ? 'products.updatedSuccess' : 'products.createdSuccess',
          )}`,
        );
        this.drawerMode.set(null);
        this.selectedProduct.set(null);
      },
      error: (error: HttpErrorResponse) => this.error.set(this.errorMessage(error)),
    });
  }

  // Toggles the product lifecycle between active and inactive and reports the localized new state.
  protected changeStatus(product: Product): void {
    const status: ProductStatus = product.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.saving.set(true);
    this.productService
      .updateStatus(product.id, { status })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.products.update((products) =>
            products.map((item) => (item.id === updated.id ? updated : item)),
          );
          this.selectedProduct.set(updated);
          this.success.set(
            `${updated.name} ${this.translations.translate('products.statusSuccess')} ${this.translations.translate(
              updated.status === 'ACTIVE'
                ? 'common.active'
                : updated.status === 'INACTIVE'
                  ? 'common.inactive'
                  : 'common.draft',
            )}.`,
          );
        },
        error: (error: HttpErrorResponse) => this.error.set(this.errorMessage(error)),
      });
  }

  // Deletes the confirmed product only after the backend accepts its business-rule validation.
  protected confirmDelete(): void {
    const product = this.deleteTarget();
    if (!product) {
      return;
    }
    this.deleting.set(true);
    this.productService
      .delete(product.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.products.update((products) =>
            products.filter((item) => item.id !== product.id),
          );
          this.deleteTarget.set(null);
          this.success.set(
            `${product.name} ${this.translations.translate('products.deletedSuccess')}`,
          );
        },
        error: (error: HttpErrorResponse) => {
          this.deleteTarget.set(null);
          this.error.set(this.errorMessage(error));
        },
      });
  }

  protected changeTypeFilter(event: Event): void {
    this.typeFilter.set((event.target as HTMLSelectElement).value);
  }

  protected changeStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  protected fieldInvalid(field: 'name' | 'description' | 'interestRate'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  protected typeLabel(type: ProductType): string {
    return this.translations.translate(`productType.${type}` as TranslationKey);
  }

  protected rateLabel(rate: number | null): string {
    return rate === null
      ? this.translations.translate('products.notApplicable')
      : `${rate.toFixed(2)} %`;
  }

  // Formats backend timestamps according to the currently selected interface language.
  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.translations.language() === 'sk' ? 'sk-SK' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  }

  // Maps unavailable products and backend business errors to localized user-facing feedback.
  private errorMessage(error: HttpErrorResponse): string {
    const body = error.error as ApiErrorResponse | null;
    if (error.status === 0 || error.status >= 500) {
      return this.translations.translate('products.serviceUnavailable');
    }
    return body?.message ?? this.translations.translate('products.operationFailed');
  }
}
