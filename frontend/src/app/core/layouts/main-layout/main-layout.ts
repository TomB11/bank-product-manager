import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  DestroyRef,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ThemeService } from '../../services/theme.service';
import { TranslationService } from '../../i18n/translation.service';
import { TranslationKey } from '../../../shared/common/types/translation-key.type';
import { TranslatePipe } from '../../../shared/pipes/translate-pipe';
import { AuthService } from '../../auth/auth.service';
import { AppearanceControlsComponent } from '../../../shared/components/appearance-controls/appearance-controls';
import { IconComponent } from '../../../shared/components/icon/icon';

@Component({
  selector: 'app-main-layout',
  imports: [
    AppearanceControlsComponent,
    IconComponent,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    TranslatePipe,
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly translationService = inject(TranslationService);
  protected readonly authService = inject(AuthService);

  protected readonly sidebarOpen = signal(false);
  protected readonly loggingOut = signal(false);
  protected readonly logoutFailed = signal(false);
  protected readonly pageTitle = signal('Dashboard');
  // Maps route titles to translation keys so document and header titles react to language changes.
  protected readonly translatedPageTitle = computed(() => {
    const titleKeys: Record<string, TranslationKey> = {
      Dashboard: 'nav.dashboard',
      Customers: 'nav.customers',
      Products: 'nav.products',
      Settings: 'nav.settings',
    };
    const key = titleKeys[this.pageTitle()];
    return key ? this.translationService.translate(key) : this.pageTitle();
  });

  // Initializes browser-only preferences and keeps the shell synchronized with route navigation.
  constructor() {
    inject(ThemeService).initialize();
    this.translationService.initialize();
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      effect(() => {
        document.title = `${this.translatedPageTitle()} | Fatra bank`;
      });
    }
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.updateTitle());
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  // Ends the server session and only leaves the shell after invalidation succeeds.
  protected logout(): void {
    if (this.loggingOut()) {
      return;
    }
    this.loggingOut.set(true);
    this.logoutFailed.set(false);
    this.authService.logout().subscribe({
      next: () => {
        this.loggingOut.set(false);
        void this.router.navigate(['/login']);
      },
      error: () => {
        this.loggingOut.set(false);
        this.logoutFailed.set(true);
      },
    });
  }

  // Resolves the deepest active route because navigation titles belong to lazy-loaded child routes.
  private updateTitle(): void {
    let route = this.activatedRoute;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const title = route.snapshot.data['title'];
    if (typeof title === 'string') {
      this.pageTitle.set(title);
    }
  }
}
