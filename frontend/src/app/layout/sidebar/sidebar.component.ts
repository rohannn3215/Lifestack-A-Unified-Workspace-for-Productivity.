import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  BarChart3,
  BookOpen,
  CheckSquare,
  Code2,
  Layers,
  LayoutDashboard,
  LogIn,
  LucideAngularModule,
  Settings,
  Target,
  X
} from 'lucide-angular';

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
        class="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        (click)="closeMobile.emit()"
      ></div>
    }

    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-border bg-surface transition-transform duration-200 lg:translate-x-0"
      [class]="mobileOpen() ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Brand -->
      <div class="flex h-14 items-center justify-between border-b border-border px-4">
        <a routerLink="/dashboard" (click)="closeMobile.emit()" class="flex items-center gap-2.5">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-md border border-accent-border bg-accent-soft text-accent"
          >
            <lucide-icon [img]="brandIcon" class="h-4 w-4" />
          </div>
          <div class="leading-tight">
            <span class="block text-sm font-semibold tracking-tight text-ink">LifeStack</span>
            <span class="block text-[10px] text-ink-faint">Organize · Learn · Build</span>
          </div>
        </a>

        <button
          type="button"
          (click)="closeMobile.emit()"
          class="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink lg:hidden"
          aria-label="Close navigation"
        >
          <lucide-icon [img]="closeIcon" class="h-4 w-4" />
        </button>
      </div>

      <!-- Primary Navigation -->
      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
        <p class="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-faint">
          Workspace
        </p>

        @for (item of primaryNav; track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="bg-accent-soft text-accent border-accent-border"
            [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
            (click)="closeMobile.emit()"
            class="flex items-center gap-2.5 rounded-md border border-transparent px-2.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
          >
            <lucide-icon [img]="item.icon" class="h-4 w-4 shrink-0" />
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>

      <!-- Footer Navigation -->
      <div class="space-y-1 border-t border-border px-3 py-3">
        <a
          routerLink="/settings"
          routerLinkActive="bg-accent-soft text-accent border-accent-border"
          (click)="closeMobile.emit()"
          class="flex items-center gap-2.5 rounded-md border border-transparent px-2.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          <lucide-icon [img]="settingsIcon" class="h-4 w-4 shrink-0" />
          <span>Settings</span>
        </a>
        <a
          routerLink="/login"
          routerLinkActive="bg-accent-soft text-accent border-accent-border"
          (click)="closeMobile.emit()"
          class="flex items-center gap-2.5 rounded-md border border-transparent px-2.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          <lucide-icon [img]="loginIcon" class="h-4 w-4 shrink-0" />
          <span>Sign In</span>
        </a>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  readonly mobileOpen = input<boolean>(false);
  readonly closeMobile = output<void>();

  readonly brandIcon = Layers;
  readonly closeIcon = X;
  readonly settingsIcon = Settings;
  readonly loginIcon = LogIn;

  readonly primaryNav: ReadonlyArray<NavItem> = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Daily Tasks', route: '/tasks', icon: CheckSquare },
    { label: 'Goals', route: '/goals', icon: Target },
    { label: 'Learning Tracker', route: '/learning', icon: BookOpen },
    { label: 'Code Library', route: '/code-library', icon: Code2 },
    { label: 'Weekly Report', route: '/reports/weekly', icon: BarChart3 }
  ];
}
