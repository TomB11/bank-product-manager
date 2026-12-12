import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../shared/pipes/translate-pipe';
import { AppearanceControlsComponent } from '../../shared/components/appearance-controls/appearance-controls';

@Component({
  selector: 'app-login',
  imports: [AppearanceControlsComponent, ReactiveFormsModule, TranslatePipe],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly submitting = signal(false);
  protected readonly errorKey = signal<'auth.invalid' | 'auth.unavailable' | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  // Initializes persisted appearance preferences before the public login screen is displayed.
  constructor() {
    inject(ThemeService).initialize();
    inject(TranslationService).initialize();
  }

  // Validates the form, authenticates the administrator and safely returns to the guarded destination.
  protected submit(): void {
    this.form.markAllAsTouched();
    this.errorKey.set(null);
    if (this.form.invalid || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.authService
      .login(this.form.getRawValue())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const destination =
            returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/dashboard';
          void this.router.navigateByUrl(destination);
        },
        error: (error: { status?: number }) => {
          this.errorKey.set(error.status === 401 ? 'auth.invalid' : 'auth.unavailable');
        },
      });
  }

}
