import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { TranslationService } from '../../../core/i18n/translation.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Language } from '../../common/types/language.type';
import { TranslatePipe } from '../../pipes/translate-pipe';

@Component({
  selector: 'app-appearance-controls',
  imports: [TranslatePipe],
  templateUrl: './appearance-controls.html',
  styleUrl: './appearance-controls.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceControlsComponent {
  protected readonly translationService = inject(TranslationService);
  protected readonly themeService = inject(ThemeService);

  // Persists a selected interface language through the shared translation service.
  protected setLanguage(language: Language): void {
    this.translationService.setLanguage(language);
  }
}
