import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { inject } from '@angular/core';

import { TranslationService } from '../../../core/i18n/translation.service';
import { TranslationKey } from '../../common/types/translation-key.type';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  private readonly translations = inject(TranslationService);
  readonly status = input.required<string>();
  // Normalizes backend status values into the badge's supported visual states.
  protected readonly tone = computed(() => {
    const status = this.status().toUpperCase();
    return status === 'ACTIVE' ? 'active' : status === 'DRAFT' ? 'draft' : 'inactive';
  });
  // Translates known backend statuses while preserving custom or future status text.
  protected readonly label = computed(() => {
    const keys: Record<string, TranslationKey> = {
      ACTIVE: 'common.active',
      INACTIVE: 'common.inactive',
      DRAFT: 'common.draft',
    };
    const key = keys[this.status().toUpperCase()];
    return key ? this.translations.translate(key) : this.status();
  });
}
