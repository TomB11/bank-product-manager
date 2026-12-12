import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  input,
  output,
} from '@angular/core';
import { TranslatePipe } from '../../pipes/translate-pipe';

@Component({
  selector: 'app-confirm-dialog',
  imports: [TranslatePipe],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent implements AfterViewInit {
  @ViewChild('dialog', { static: true }) private readonly dialog!: ElementRef<HTMLDialogElement>;

  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Delete');
  readonly busy = input(false);
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  // Opens the confirmation as a native modal so focus stays inside until a decision is made.
  ngAfterViewInit(): void {
    this.dialog.nativeElement.showModal();
  }

  // Prevents native Escape from closing the element without notifying the parent.
  protected cancel(event?: Event): void {
    event?.preventDefault();
    if (!this.busy()) {
      this.cancelled.emit();
    }
  }

  // Closes only when the backdrop itself, rather than dialog content, was selected.
  protected cancelFromBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog.nativeElement) {
      this.cancel(event);
    }
  }
}
