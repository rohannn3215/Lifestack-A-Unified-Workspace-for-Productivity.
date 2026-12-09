import { Component, inject, input, output } from '@angular/core';
import { LucideAngularModule, Menu, Moon, Sun } from 'lucide-angular';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideAngularModule],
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
    </header>
  `
})
export class HeaderComponent {
  readonly themeService = inject(ThemeService);

  readonly pageTitle = input<string>('Dashboard');
  readonly toggleMobile = output<void>();

  readonly menuIcon = Menu;
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;
}
