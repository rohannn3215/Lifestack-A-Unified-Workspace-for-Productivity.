import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
    <div class="min-h-screen bg-canvas text-ink">
      <app-sidebar
        [mobileOpen]="mobileNavOpen()"
        (closeMobile)="mobileNavOpen.set(false)"
      />

      <div class="flex min-h-screen flex-col lg:pl-60">
        <app-header
          [pageTitle]="pageTitle()"
          (toggleMobile)="mobileNavOpen.set(!mobileNavOpen())"
        />

        <main class="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-6xl ls-page-enter">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
  `
})
export class AppShellComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly mobileNavOpen = signal(false);
  readonly pageTitle = signal('Dashboard');

  constructor() {
    this.updateTitle();
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.updateTitle());
  }

  private updateTitle(): void {
    let current: ActivatedRoute | null = this.route;
    while (current?.firstChild) {
      current = current.firstChild;
    }
    const title = current?.snapshot?.data?.['title'] as string | undefined;
    this.pageTitle.set(title ?? 'LifeStack');
  }
}
