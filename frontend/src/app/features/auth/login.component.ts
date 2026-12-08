import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowRight, Layers, Lock, LucideAngularModule } from 'lucide-angular';
import { ThemeSwitcherComponent } from '../../shared/components/theme-switcher.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ThemeSwitcherComponent],
  template: `
    <div class="flex min-h-screen flex-col justify-between bg-canvas px-4 py-8 text-ink">
      <div class="mx-auto flex w-full max-w-md items-center justify-between">
        <div class="flex items-center gap-2">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-md border border-accent-border bg-accent-soft text-accent"
          >
            <lucide-icon [img]="brandIcon" class="h-4 w-4" />
          </div>
          <span class="text-sm font-semibold tracking-tight">LifeStack</span>
        </div>
        <app-theme-switcher />
      </div>

      <main class="mx-auto w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">
        <div class="flex items-center gap-2 text-accent">
          <lucide-icon [img]="lockIcon" class="h-4 w-4" />
          <span class="text-xs font-medium uppercase tracking-wider">Private Workspace</span>
        </div>

        <h1 class="mt-3 text-xl font-semibold tracking-tight text-ink">Sign in to LifeStack</h1>
        <p class="mt-2 text-sm text-ink-muted">
          Single-user Spring Security authentication and protected routes will be enabled in
          <strong class="font-medium text-ink">Phase 2</strong>.
        </p>

        <div class="mt-6 rounded-md border border-border bg-elevated p-4 text-xs text-ink-muted">
          No public registration is exposed. Account credentials will be bootstrapped securely via
          environment configuration.
        </div>

        <a
          routerLink="/dashboard"
          class="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
        >
          <span>Open Workspace Foundation</span>
          <lucide-icon [img]="arrowIcon" class="h-4 w-4" />
        </a>
      </main>

      <p class="text-center text-xs text-ink-faint">Organize. Learn. Build. Grow.</p>
    </div>
  `
})
export class LoginComponent {
  readonly brandIcon = Layers;
  readonly lockIcon = Lock;
  readonly arrowIcon = ArrowRight;
}
