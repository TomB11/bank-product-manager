import { inject, Pipe, PipeTransform } from '@angular/core';

import { TranslationService } from '../../core/i18n/translation.service';
import { TranslationKey } from '../common/types/translation-key.type';

@Pipe({
  name: 't',
  standalone: true,
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly translations = inject(TranslationService);

  // Re-evaluates on language changes even though the translation key input stays unchanged.
  transform(key: TranslationKey): string {
    return this.translations.translate(key);
  }
}
