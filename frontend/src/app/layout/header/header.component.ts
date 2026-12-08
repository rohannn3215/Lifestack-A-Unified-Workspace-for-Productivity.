import { Component, input, output } from '@angular/core';
import { LucideAngularModule, Menu } from 'lucide-angular';
import { ThemeSwitcherComponent } from '../../shared/components/theme-switcher.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideAngularModule, ThemeSwitcherComponent],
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

      <div class="flex items-center">
        <app-theme-switcher />
      </div>
    </header>
  `
})
export class HeaderComponent {
  readonly pageTitle = input<string>('Dashboard');
  readonly toggleMobile = output<void>();

  readonly menuIcon = Menu;
}
