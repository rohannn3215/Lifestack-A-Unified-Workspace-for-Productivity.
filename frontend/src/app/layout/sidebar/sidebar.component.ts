import { Component, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckSquare,
  Code2,
  LayoutDashboard,
  LogOut,
  LucideAngularModule,
  Settings,
  Target,
  X
} from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    @if (mobileOpen()) {
      <div
        class="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        (click)="closeMobile.emit()"
      ></div>
    }

    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-300 ease-out lg:static lg:h-full lg:translate-x-0"
      [class]="mobileOpen() ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- LifeStack Brand Header (Adapts for Light & Dark Themes) -->
      <div class="flex h-14 items-center justify-between border-b border-border px-5">
        <a
          routerLink="/dashboard"
          (click)="closeMobile.emit()"
          class="group inline-flex items-center gap-2 focus:outline-none"
        >
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="hidden h-7 w-auto select-none object-contain transition-transform duration-300 group-hover:scale-[1.03] dark:block"
          />
          <span class="flex items-center gap-2 dark:hidden">
            <img
              src="/images/lifestack-mark.png"
              alt=""
              class="h-6 w-6 select-none object-contain"
            />
            <span class="text-base font-semibold tracking-tight text-ink">
              Life<span class="text-accent">stack</span>
            </span>
          </span>
        </a>

        <button
          type="button"
          (click)="closeMobile.emit()"
          class="rounded-md p-1 text-ink-muted hover:bg-elevated hover:text-ink lg:hidden"
          aria-label="Close navigation"
        >
          <lucide-icon [img]="closeIcon" class="h-4 w-4" />
        </button>
      </div>

      <!-- Animated Navigation Rail -->
      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Workspace navigation">
        <p class="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
          Workspace
        </p>

        @for (item of primaryNav; track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="ls-nav-active bg-gradient-to-r from-accent/15 via-accent/5 to-transparent border-accent-border text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
            (click)="closeMobile.emit()"
            class="group relative flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-ink-muted transition-all duration-200 hover:translate-x-1 hover:bg-elevated/80 hover:text-ink"
          >
            <span
              class="ls-nav-indicator absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 scale-y-0 rounded-r-full bg-accent opacity-0 transition-all duration-200"
            ></span>
            <lucide-icon
              [img]="item.icon"
              class="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:text-accent"
            />
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>

      <!-- Footer Navigation & Account -->
      <div class="space-y-2 border-t border-border px-3 py-3.5">
        <a
          routerLink="/settings"
          routerLinkActive="ls-nav-active bg-gradient-to-r from-accent/15 via-accent/5 to-transparent border-accent-border text-ink"
          (click)="closeMobile.emit()"
          class="group relative flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-ink-muted transition-all duration-200 hover:translate-x-1 hover:bg-elevated/80 hover:text-ink"
        >
          <span
            class="ls-nav-indicator absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 scale-y-0 rounded-r-full bg-accent opacity-0 transition-all duration-200"
          ></span>
          <lucide-icon
            [img]="settingsIcon"
            class="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:rotate-45 group-hover:text-accent"
          />
          <span>Settings</span>
        </a>

        @if (authService.currentUser(); as user) {
          <div
            class="flex items-center justify-between gap-2 rounded-xl border border-border bg-elevated px-3 py-2.5"
          >
            <div class="flex min-w-0 items-center gap-2">
              <span class="h-2 w-2 shrink-0 rounded-full bg-accent"></span>
              <span class="truncate text-xs font-medium text-ink" [title]="user.email">
                {{ user.email }}
              </span>
            </div>
            <button
              type="button"
              (click)="onLogout()"
              title="Sign out"
              class="inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent p-1.5 text-ink-muted transition-all duration-200 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
            >
              <lucide-icon [img]="logoutIcon" class="h-3.5 w-3.5" />
            </button>
          </div>
        }
      </div>
    </aside>
  `,
  styles: [
    `
      .ls-nav-active .ls-nav-indicator {
        opacity: 1;
        transform: translateY(-50%) scaleY(1);
      }
      .ls-nav-active lucide-icon {
        color: var(--accent);
      }
    `
  ]
})
export class SidebarComponent {
  readonly authService = inject(AuthService);

  readonly mobileOpen = input<boolean>(false);
  readonly closeMobile = output<void>();

  readonly closeIcon = X;
  readonly settingsIcon = Settings;
  readonly logoutIcon = LogOut;

  readonly primaryNav: ReadonlyArray<NavItem> = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Daily Tasks', route: '/tasks', icon: CheckSquare },
    { label: 'Job Applications', route: '/job-applications', icon: Briefcase },
    { label: 'Goals', route: '/goals', icon: Target },
    { label: 'Learning Tracker', route: '/learning', icon: BookOpen },
    { label: 'Code Library', route: '/code-library', icon: Code2 },
    { label: 'Weekly Report', route: '/reports/weekly', icon: BarChart3 },
    { label: 'Earned Badges', route: '/badges', icon: Award }
  ];

  onLogout(): void {
    this.closeMobile.emit();
    this.authService.logout();
  }
}
