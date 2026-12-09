import { Component, OnInit, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Menu, Moon, Sun } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { BadgeApiService } from '../../core/services/badge-api.service';
import { ThemeService } from '../../core/services/theme.service';
import { BadgeEmblemComponent } from '../../shared/components/badge-emblem.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, BadgeEmblemComponent],
  template: `
    <header
      class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-4 sm:px-6"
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

        <h1 class="text-sm font-semibold tracking-tight text-ink sm:text-base">
          {{ pageTitle() }}
        </h1>
      </div>

      <div class="flex items-center gap-2.5">
        <!-- Top-Right Profile Badges Pill -->
        <a
          routerLink="/badges"
          title="View Earned Badges"
          class="group inline-flex items-center gap-2 rounded-lg border border-border bg-elevated px-2.5 py-1 text-xs transition-colors hover:border-accent-border hover:bg-accent-soft"
        >
          @if (badgeApi.goldenCount() > 0 || badgeApi.platinumCount() > 0) {
            @if (badgeApi.goldenCount() > 0) {
              <span class="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-500">
                <app-badge-emblem type="WEEKLY_GOLD" [earned]="true" [animated]="true" size="xs" />
                <span>{{ badgeApi.goldenCount() }}</span>
              </span>
            }
            @if (badgeApi.platinumCount() > 0) {
              <span class="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-300 dark:text-slate-200">
                <app-badge-emblem type="MONTHLY_PLATINUM" [earned]="true" [animated]="true" size="xs" />
                <span>{{ badgeApi.platinumCount() }}</span>
              </span>
            }
          } @else {
            <span class="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted group-hover:text-ink">
              <app-badge-emblem type="WEEKLY_GOLD" [earned]="false" size="xs" />
              <span class="hidden sm:inline">Badges</span>
            </span>
          }

          <span class="h-3.5 w-px bg-border"></span>

          <span
            class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent-soft text-[10px] font-semibold uppercase text-accent-hover"
          >
            {{ profileInitial() }}
          </span>
        </a>

        <button
          type="button"
          (click)="themeService.toggle()"
          [title]="themeService.isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
          [attr.aria-label]="themeService.isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
          class="group inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-elevated text-ink-muted transition-all duration-300 hover:scale-105 hover:border-accent-border hover:text-ink"
        >
          @if (themeService.isDark()) {
            <lucide-icon [img]="sunIcon" class="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
          } @else {
            <lucide-icon [img]="moonIcon" class="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12" />
          }
        </button>
      </div>
    </header>
  `
})
export class HeaderComponent implements OnInit {
  readonly themeService = inject(ThemeService);
  readonly badgeApi = inject(BadgeApiService);
  private readonly authService = inject(AuthService);

  readonly pageTitle = input<string>('Dashboard');
  readonly toggleMobile = output<void>();

  readonly menuIcon = Menu;
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;

  readonly profileInitial = computed(() => {
    const user = this.authService.currentUser();
    const label = user?.displayName?.trim() || user?.email?.trim() || 'R';
    return label.charAt(0).toUpperCase();
  });

  ngOnInit(): void {
    this.badgeApi.refresh();
  }
}
