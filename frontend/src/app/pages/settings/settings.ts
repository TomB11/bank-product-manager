import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';
import { TranslatePipe } from '../../shared/pipes/translate-pipe';

@Component({
  selector: 'app-settings',
  imports: [PageHeaderComponent, TranslatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {}
