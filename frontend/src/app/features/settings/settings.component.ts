import { Component, inject } from '@angular/core';
import { LogOut, LucideAngularModule, User } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Account Section (Minimal Hairline Layout) -->
      @if (authService.currentUser(); as user) {
        <section class="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-6">
          <div class="flex items-center gap-3.5">
            <div class="flex h-10 w-10 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent-hover">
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
            class="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3.5 py-2 text-xs font-medium text-ink transition-all duration-200 hover:border-rose-500/40 hover:text-rose-400"
          >
            <lucide-icon [img]="logoutIcon" class="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </section>
      }
    </div>
  `
})
export class SettingsComponent {
  readonly authService = inject(AuthService);

  readonly userIcon = User;
  readonly logoutIcon = LogOut;
}
