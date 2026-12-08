import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckSquare,
  Code2,
  LucideAngularModule,
  Target
} from 'lucide-angular';
import { HealthService } from '../../core/services/health.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Greeting Header -->
      <section
        class="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-6 sm:flex-row sm:items-center"
      >
        <div>
          <p class="text-xs font-medium uppercase tracking-wider text-accent">
            {{ today | date: 'EEEE, MMMM d, y' }}
          </p>
          <h2 class="mt-1 text-xl font-semibold tracking-tight text-ink">
            {{ greeting }}, Developer
          </h2>
          <p class="mt-1 text-sm text-ink-muted">
            Phase 1 foundation is active. Dynamic task, goal, learning, and code vault metrics
            connect as each module is built.
          </p>
        </div>

        <div
          class="flex items-center gap-2.5 self-start rounded-md border border-border bg-elevated px-3 py-2 text-xs sm:self-auto"
        >
          <span
            class="h-2 w-2 rounded-full"
            [class]="
              healthService.status() === 'online'
                ? 'bg-emerald-500'
                : healthService.status() === 'offline'
                  ? 'bg-amber-500'
                  : 'bg-ink-faint animate-pulse'
            "
          ></span>
          <div>
            <span class="block font-medium text-ink">{{ healthService.serviceName() }}</span>
            <span class="block text-ink-faint">
              {{
                healthService.status() === 'online'
                  ? 'Connected'
                  : healthService.status() === 'offline'
                    ? 'Backend unreachable'
                    : 'Checking connection...'
              }}
            </span>
          </div>
        </div>
      </section>

      <!-- Workspace Modules -->
      <section>
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-xs font-medium uppercase tracking-wider text-ink-faint">
            Workspace Modules
          </h3>
          <span class="text-xs text-ink-faint">Phase 1 · Foundation</span>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (module of modules; track module.route) {
            <a
              [routerLink]="module.route"
              class="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent-border"
            >
              <div>
                <div class="flex items-center justify-between">
                  <div
                    class="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-elevated text-ink-muted transition-colors group-hover:border-accent-border group-hover:bg-accent-soft group-hover:text-accent"
                  >
                    <lucide-icon [img]="module.icon" class="h-4 w-4" />
                  </div>
                  <lucide-icon
                    [img]="arrowIcon"
                    class="h-4 w-4 text-ink-faint transition-colors group-hover:text-accent"
                  />
                </div>
                <h4 class="mt-4 text-sm font-semibold text-ink">{{ module.name }}</h4>
                <p class="mt-1 text-xs leading-relaxed text-ink-muted">{{ module.summary }}</p>
              </div>
              <span class="mt-4 text-[11px] font-medium text-ink-faint">{{ module.phase }}</span>
            </a>
          }
        </div>
      </section>
    </div>
  `
})
export class DashboardComponent {
  readonly healthService = inject(HealthService);
  readonly today = new Date();
  readonly arrowIcon = ArrowUpRight;

  readonly greeting = (() => {
    const hour = this.today.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  readonly modules = [
    {
      name: 'Daily Tasks',
      route: '/tasks',
      icon: CheckSquare,
      summary: 'Date-wise task planning, priorities, Markdown notes, and manual rescheduling.',
      phase: 'Phase 3'
    },
    {
      name: 'Goals & Milestones',
      route: '/goals',
      icon: Target,
      summary: 'Long-term objectives tracked by weighted milestone completion.',
      phase: 'Phase 4'
    },
    {
      name: 'Learning Tracker',
      route: '/learning',
      icon: BookOpen,
      summary: 'Technologies and structured topic checklists with automatic progress.',
      phase: 'Phase 5'
    },
    {
      name: 'Code Library',
      route: '/code-library',
      icon: Code2,
      summary: 'Nested folders and read-only Monaco Editor code vault stored in PostgreSQL.',
      phase: 'Phase 6'
    },
    {
      name: 'Weekly Report',
      route: '/reports/weekly',
      icon: BarChart3,
      summary: 'Dynamically computed weekly productivity metrics and charts.',
      phase: 'Phase 7'
    }
  ];
}
