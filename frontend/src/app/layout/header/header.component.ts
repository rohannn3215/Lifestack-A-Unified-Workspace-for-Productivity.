import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, output } from '@angular/core';
import { LucideAngularModule, Menu, RefreshCw } from 'lucide-angular';
import { HealthService } from '../../core/services/health.service';
import { ThemeSwitcherComponent } from '../../shared/components/theme-switcher.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [DatePipe, LucideAngularModule, ThemeSwitcherComponent],
  template: `
    <header
      class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-sm sm:px-6"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          (click)="toggleMobile.emit()"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-elevated text-ink-muted hover:text-ink lg:hidden"
          aria-label="Open navigation menu"
        >
          <lucide-icon [img]="menuIcon" class="h-4 w-4" />
        </button>

        <div>
          <h1 class="text-sm font-semibold tracking-tight text-ink sm:text-base">
            {{ pageTitle() }}
          </h1>
          <p class="hidden text-xs text-ink-faint sm:block">
            {{ today | date: 'EEEE, MMM d, y' }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          (click)="healthService.checkHealth()"
          title="Check backend API status"
          class="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
        >
          <span
            class="h-1.5 w-1.5 rounded-full"
            [class]="
              healthService.status() === 'online'
                ? 'bg-emerald-500'
                : healthService.status() === 'offline'
                  ? 'bg-amber-500'
                  : 'bg-ink-faint animate-pulse'
            "
          ></span>
          <span class="hidden md:inline">
            {{
              healthService.status() === 'online'
                ? 'API Online'
                : healthService.status() === 'offline'
                  ? 'API Offline'
                  : 'Checking...'
            }}
          </span>
          <lucide-icon
            [img]="refreshIcon"
            class="h-3 w-3 text-ink-faint"
            [class.animate-spin]="healthService.status() === 'checking'"
          />
        </button>

        <app-theme-switcher />
      </div>
    </header>
  `
})
export class HeaderComponent implements OnInit {
  readonly healthService = inject(HealthService);
  readonly pageTitle = input<string>('Dashboard');
  readonly toggleMobile = output<void>();

  readonly today = new Date();
  readonly menuIcon = Menu;
  readonly refreshIcon = RefreshCw;

  ngOnInit(): void {
    this.healthService.checkHealth();
  }
}
