import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { StatusBadgeComponent } from '../status-badge/status-badge';
import { TranslatePipe } from '../../pipes/translate-pipe';
import { TranslationKey } from '../../common/types/translation-key.type';
import { DataTableAction } from '../../common/interfaces/data-table-action.interface';
import { DataTableColumn } from '../../common/interfaces/data-table-column.interface';
import { IconComponent } from '../icon/icon';
import { IconName } from '../../common/types/icon-name.type';

@Component({
  selector: 'app-data-table',
  imports: [IconComponent, StatusBadgeComponent, TranslatePipe],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataTableComponent<T> {
  readonly rows = input.required<readonly T[]>();
  readonly columns = input.required<readonly DataTableColumn<T>[]>();
  readonly rowKey = input.required<(row: T) => string | number>();
  readonly actions = input<readonly string[]>(['view', 'edit', 'delete']);
  readonly pageSize = input(8);
  readonly page = signal(1);
  readonly action = output<DataTableAction<T>>();

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.rows().length / this.pageSize())),
  );
  // Clamps the visible slice when filtering reduces the available page count.
  protected readonly pageRows = computed(() => {
    const activePage = Math.min(this.page(), this.pageCount());
    const start = (activePage - 1) * this.pageSize();
    return this.rows().slice(start, start + this.pageSize());
  });
  protected readonly firstItem = computed(() =>
    this.rows().length === 0 ? 0 : (Math.min(this.page(), this.pageCount()) - 1) * this.pageSize() + 1,
  );
  protected readonly lastItem = computed(() =>
    Math.min(Math.min(this.page(), this.pageCount()) * this.pageSize(), this.rows().length),
  );

  protected previousPage(): void {
    this.page.update((page) => Math.max(1, page - 1));
  }

  protected nextPage(): void {
    this.page.update((page) => Math.min(this.pageCount(), page + 1));
  }

  // Maps configured action identifiers to typed, localized accessible labels.
  protected actionLabel(action: string): TranslationKey {
    if (action === 'view') {
      return 'common.view';
    }
    if (action === 'edit') {
      return 'common.edit';
    }
    return 'common.delete';
  }

  // Reuses the constrained icon vocabulary for table actions while unknown actions remain text-only.
  protected actionIcon(action: string): IconName | null {
    return action === 'view' || action === 'edit' || action === 'delete' ? action : null;
  }
}
