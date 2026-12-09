import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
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
    <div class="min-h-screen bg-canvas p-2 text-ink sm:p-3">
      <!-- Framed Portal Canvas (Minimal Border Margins, Matching Landing Aesthetic) -->
      <div
        class="relative flex min-h-[calc(100vh-16px)] w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-sm dark:shadow-none sm:min-h-[calc(100vh-24px)] sm:rounded-[28px]"
      >
        <!-- Subtle Left & Right Edge Hairlines (Dark Mode) -->
        <div
          class="pointer-events-none absolute left-0 top-1/2 z-20 hidden h-40 w-px bg-gradient-to-b from-transparent via-accent/20 to-transparent ls-edge-beam dark:block"
        ></div>
        <div
          class="pointer-events-none absolute right-0 top-1/2 z-20 hidden h-40 w-px bg-gradient-to-b from-transparent via-accent/20 to-transparent ls-edge-beam dark:block"
        ></div>

        <!-- Very Faint Matte Depth (Dark Mode Only) -->
        <div class="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden dark:block">
          <div
            class="absolute right-[-140px] top-[-160px] h-[500px] w-[720px] rounded-full ls-aurora-1 blur-[150px]"
            style="background: radial-gradient(circle, rgba(61, 125, 143, 0.045), transparent 75%);"
          ></div>
        </div>

        <!-- Left Navigation Sidebar -->
        <app-sidebar
          class="relative z-20 shrink-0"
          [mobileOpen]="mobileNavOpen()"
          (closeMobile)="mobileNavOpen.set(false)"
        />

        <!-- Main Content Column -->
        <div class="relative z-10 flex min-w-0 flex-1 flex-col">
          <app-header
            [pageTitle]="pageTitle()"
            (toggleMobile)="mobileNavOpen.set(!mobileNavOpen())"
          />

          <main class="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div #routeHost class="mx-auto max-w-6xl ls-route-fade">
              <router-outlet (activate)="triggerCrossfade()" />
            </div>
          </main>
        </div>
      </div>
    </div>
  `
})
export class AppShellComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly routeHost = viewChild<ElementRef<HTMLDivElement>>('routeHost');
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

  triggerCrossfade(): void {
    const el = this.routeHost()?.nativeElement;
    if (!el) return;
    el.classList.remove('ls-route-fade');
    void el.offsetWidth;
    el.classList.add('ls-route-fade');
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
