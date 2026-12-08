import { Component, inject } from '@angular/core';
import { LogOut, LucideAngularModule, Monitor, Moon, RefreshCw, Sun, User } from 'lucide-angular';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth/auth.service';
import { HealthService } from '../../core/services/health.service';
import { ThemeMode, ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Account Section -->
      @if (authService.currentUser(); as user) {
        <section class="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-6">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-md border border-accent-border bg-accent-soft text-accent">
              <lucide-icon [img]="userIcon" class="h-5 w-5" />
            </div>
            <div>
              <h2 class="text-base font-semibold tracking-tight text-ink">Authorized Account</h2>
              <p class="font-mono text-xs text-ink-muted">{{ user.email }}</p>
            </div>
          </div>

          <button
            type="button"
            (click)="authService.logout()"
            class="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-rose-500/40 hover:text-rose-500"
          >
            <lucide-icon [img]="logoutIcon" class="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </section>
      }

      <!-- Theme Settings -->
      <section class="rounded-lg border border-border bg-surface p-6">
        <h2 class="text-base font-semibold tracking-tight text-ink">Appearance</h2>
        <p class="mt-1 text-sm text-ink-muted">
          Choose how LifeStack looks on this device. Your preference is saved in localStorage.
        </p>

        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          @for (option of themeOptions; track option.value) {
            <button
              type="button"
              (click)="themeService.setMode(option.value)"
              class="flex items-start gap-3 rounded-lg border p-4 text-left transition-colors"
              [class]="
                themeService.mode() === option.value
                  ? 'border-accent bg-accent-soft'
                  : 'border-border bg-elevated hover:border-border-strong'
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

      <!-- Backend Connectivity -->
      <section class="rounded-lg border border-border bg-surface p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold tracking-tight text-ink">API Connection</h2>
            <p class="mt-1 text-sm text-ink-muted">
              Verify live connectivity with the Spring Boot backend.
            </p>
          </div>
          <button
            type="button"
            (click)="healthService.checkHealth()"
            class="inline-flex items-center gap-2 rounded-md border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-border-strong"
          >
            <lucide-icon
              [img]="refreshIcon"
              class="h-3.5 w-3.5"
              [class.animate-spin]="healthService.status() === 'checking'"
            />
            <span>Re-check Health</span>
          </button>
        </div>

        <dl class="mt-4 grid gap-3 border-t border-border pt-4 text-xs sm:grid-cols-3">
          <div class="rounded-md border border-border bg-elevated p-3">
            <dt class="text-ink-faint">Base URL</dt>
            <dd class="mt-1 font-mono text-ink">{{ apiUrl }}</dd>
          </div>
          <div class="rounded-md border border-border bg-elevated p-3">
            <dt class="text-ink-faint">Status</dt>
            <dd class="mt-1 font-medium text-ink">
              {{
                healthService.status() === 'online'
                  ? 'Online (UP)'
                  : healthService.status() === 'offline'
                    ? 'Offline / Unreachable'
                    : 'Checking...'
              }}
            </dd>
          </div>
          <div class="rounded-md border border-border bg-elevated p-3">
            <dt class="text-ink-faint">Last Verified</dt>
            <dd class="mt-1 font-mono text-ink">
              {{ healthService.lastCheckedAt() ?? 'Not verified yet' }}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  `
})
export class SettingsComponent {
  readonly authService = inject(AuthService);
  readonly themeService = inject(ThemeService);
  readonly healthService = inject(HealthService);

  readonly apiUrl = environment.apiUrl;
  readonly refreshIcon = RefreshCw;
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
      description: 'Dark charcoal workspace surfaces',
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
