import { Component, inject } from '@angular/core';
import { LogOut, LucideAngularModule, Monitor, Moon, Sun, User } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeMode, ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Account Section -->
      @if (authService.currentUser(); as user) {
        <section class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-elevated p-6">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
              <lucide-icon [img]="userIcon" class="h-5 w-5" />
            </div>
            <div>
              <h2 class="text-base font-semibold tracking-tight text-ink">
                {{ user.displayName || 'Authorized Account' }}
              </h2>
              <p class="font-mono text-xs text-ink-muted">{{ user.email }}</p>
            </div>
          </div>

          <button
            type="button"
            (click)="authService.logout()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-all duration-200 hover:border-rose-500/40 hover:text-rose-400"
          >
            <lucide-icon [img]="logoutIcon" class="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </section>
      }

      <!-- Theme Settings -->
      <section class="rounded-xl border border-border bg-elevated p-6">
        <h2 class="text-base font-semibold tracking-tight text-ink">Appearance</h2>
        <p class="mt-1 text-sm text-ink-muted">
          Choose how LifeStack looks on this device. Your preference is saved in localStorage.
        </p>

        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          @for (option of themeOptions; track option.value) {
            <button
              type="button"
              (click)="themeService.setMode(option.value)"
              class="flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200"
              [class]="
                themeService.mode() === option.value
                  ? 'border-accent bg-accent-soft shadow-[0_0_20px_rgba(34,211,238,0.1)]'
                  : 'border-border bg-surface hover:border-border-strong'
              "
            >
              <lucide-icon
                [img]="option.icon"
                class="mt-0.5 h-4 w-4 shrink-0"
                [class]="themeService.mode() === option.value ? 'text-accent' : 'text-ink-muted'"
              />
              <div>
                <span class="block text-sm font-medium text-ink">{{ option.label }}</span>
                <span class="mt-0.5 block text-xs text-ink-muted">{{ option.description }}</span>
              </div>
            </button>
          }
        </div>
      </section>
    </div>
  `
})
export class SettingsComponent {
  readonly authService = inject(AuthService);
  readonly themeService = inject(ThemeService);

  readonly userIcon = User;
  readonly logoutIcon = LogOut;

  readonly themeOptions: ReadonlyArray<{
    value: ThemeMode;
    label: string;
    description: string;
    icon: typeof Sun;
  }> = [
    {
      value: 'light',
      label: 'Light',
      description: 'Off-white canvas with high-contrast text',
      icon: Sun
    },
    {
      value: 'dark',
      label: 'Dark',
      description: 'Obsidian workspace with cyan highlights',
      icon: Moon
    },
    {
      value: 'system',
      label: 'System',
      description: 'Follows your OS color scheme automatically',
      icon: Monitor
    }
  ];
}
