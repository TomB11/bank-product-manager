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
  selector: 'app-drawer',
  imports: [TranslatePipe],
  templateUrl: './drawer.html',
  styleUrl: './drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerComponent implements AfterViewInit {
  @ViewChild('dialog', { static: true }) private readonly dialog!: ElementRef<HTMLDialogElement>;

  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly busy = input(false);
  readonly closed = output<void>();

  // Opens the native modal after its view exists, enabling browser-managed focus trapping.
  ngAfterViewInit(): void {
    this.dialog.nativeElement.showModal();
  }

  // Prevents closing while a save is pending and lets the parent own the drawer lifecycle.
  protected requestClose(event?: Event): void {
    event?.preventDefault();
    if (!this.busy()) {
      this.closed.emit();
    }
  }

  // Treats only clicks on the native dialog backdrop as an outside-close request.
  protected closeFromBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog.nativeElement) {
      this.requestClose(event);
    }
  }
}
