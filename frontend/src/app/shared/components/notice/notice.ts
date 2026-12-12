import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { TranslatePipe } from '../../pipes/translate-pipe';

@Component({
  selector: 'app-notice',
  imports: [TranslatePipe],
  templateUrl: './notice.html',
  styleUrl: './notice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoticeComponent {
  readonly message = input.required<string>();
  readonly variant = input<'success' | 'error' | 'warning'>('error');
  readonly dismissible = input(true);
  readonly retryable = input(false);
  readonly dismissed = output<void>();
  readonly retried = output<void>();
}
