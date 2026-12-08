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
    <div class="relative min-h-screen bg-canvas text-ink">
      <!-- Subtle Animated Portal Background -->
      <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-0 dark:opacity-100 transition-opacity duration-500">
        <div
          class="absolute inset-0 ls-grid-animated [mask-image:radial-gradient(ellipse_85%_75%_at_60%_30%,black_20%,transparent_100%)]"
        ></div>
        <div
          class="absolute right-[-120px] top-[-140px] h-[520px] w-[720px] rounded-full ls-aurora-1 blur-[120px]"
          style="background: radial-gradient(circle, rgba(14, 116, 144, 0.24), rgba(6, 78, 107, 0.08) 55%, transparent 80%);"
        ></div>
        <div
          class="absolute bottom-[-160px] left-[15%] h-[420px] w-[680px] rounded-full ls-aurora-2 blur-[110px]"
          style="background: radial-gradient(circle, rgba(34, 211, 238, 0.14), rgba(14, 116, 144, 0.06) 55%, transparent 80%);"
        ></div>
      </div>

      <app-sidebar
        [mobileOpen]="mobileNavOpen()"
        (closeMobile)="mobileNavOpen.set(false)"
      />

      <div class="relative z-10 flex min-h-screen flex-col lg:pl-60">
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
