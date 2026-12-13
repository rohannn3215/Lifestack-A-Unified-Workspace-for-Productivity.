import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Activity, LucideAngularModule, RefreshCw, ShieldCheck, Users } from 'lucide-angular';
import { AdminOverview } from '../../core/models/lifestack.models';
import { AdminApiService } from '../../core/services/admin-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';

@Component({
  selector: 'app-mini-admin-panel',
  standalone: true,
  imports: [DatePipe, LucideAngularModule],
  template: `
    <div class="space-y-8" data-testid="mini-admin-panel">
      <!-- Top Summary Header -->
      <section class="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div class="flex items-center gap-2 text-amber-500">
            <lucide-icon [img]="shieldIcon" class="h-4 w-4" />
            <span class="text-[11px] font-semibold uppercase tracking-[0.16em]">Owner Monitor</span>
          </div>
          <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink">
            Users & Activity Console
          </h2>
          <p class="mt-0.5 text-xs text-ink-muted">
            Live sign-in metrics, registered users, and recent workspace actions across LifeStack.
          </p>
        </div>

        <button
          type="button"
          (click)="loadOverview(true)"
          [disabled]="refreshing()"
          class="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20 disabled:opacity-50"
        >
          <lucide-icon [img]="refreshIcon" class="h-3.5 w-3.5" [class.animate-spin]="refreshing()" />
          <span>{{ refreshing() ? 'Refreshing...' : 'Refresh Activity' }}</span>
        </button>
      </section>

      @if (errorMessage()) {
        <div class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading() && !overview()) {
        <div class="py-12 text-center text-xs text-ink-muted">Loading admin overview...</div>
      } @else {
        @if (overview(); as data) {
          <!-- Hairline-Divided Admin KPI Strip -->
          <section class="grid grid-cols-3 divide-x divide-border border-b border-border pb-6">
            <div class="pr-4">
              <p class="text-xs text-ink-muted">Registered Users</p>
              <p class="mt-1 font-mono text-2xl font-semibold text-ink">{{ data.totalUsers }}</p>
            </div>
            <div class="px-4 sm:px-6">
              <p class="text-xs text-ink-muted">Active Today (UTC)</p>
              <p class="mt-1 font-mono text-2xl font-semibold text-accent-hover">{{ data.activeTodayCount }}</p>
            </div>
            <div class="pl-4 sm:pl-6">
              <p class="text-xs text-ink-muted">Total Logins</p>
              <p class="mt-1 font-mono text-2xl font-semibold text-ink">{{ data.totalLogins }}</p>
            </div>
          </section>

          <!-- Registered Users & Login Activity -->
          <section class="space-y-3 border-b border-border pb-7">
            <div class="flex items-center gap-2 border-b border-border pb-3">
              <lucide-icon [img]="usersIcon" class="h-4 w-4 text-accent" />
              <h3 class="text-sm font-semibold text-ink">
                User Accounts ({{ data.users.length }})
              </h3>
            </div>

            <div class="divide-y divide-border">
              @for (u of data.users; track u.id) {
                <div class="flex flex-col justify-between gap-3 py-3.5 lg:flex-row lg:items-center">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-semibold text-ink">{{ u.displayName }}</span>
                      <span
                        class="rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                        [class]="
                          u.role === 'OWNER'
                            ? 'border-amber-500/35 bg-amber-500/10 text-amber-500'
                            : 'border-border bg-elevated text-ink-muted'
                        "
                      >
                        {{ u.role }}
                      </span>
                      <span class="rounded border border-border bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
                        {{ u.authProvider }}
                      </span>
                    </div>
                    <p class="mt-0.5 truncate font-mono text-xs text-ink-muted">{{ u.email }}</p>
                  </div>

                  <div class="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                    <div>
                      <span class="text-ink-faint">Logins:</span>
                      <span class="ml-1 font-mono font-semibold text-ink">{{ u.loginCount }}</span>
                    </div>
                    <div>
                      <span class="text-ink-faint">Last Login:</span>
                      <span class="ml-1 text-ink">
                        {{ u.lastLoginAt ? (u.lastLoginAt | date: 'MMM d, h:mm a') : 'Never' }}
                      </span>
                    </div>
                    <div class="font-mono text-[11px] text-ink-faint">
                      Tasks {{ u.completedTaskCount }}/{{ u.taskCount }} · Jobs {{ u.jobApplicationCount }} · Goals {{ u.goalCount }} · Code {{ u.codeFileCount }}
                    </div>
                  </div>
                </div>
              }
            </div>
          </section>

          <!-- Live User Activity Stream -->
          <section class="space-y-3">
            <div class="flex items-center gap-2 border-b border-border pb-3">
              <lucide-icon [img]="activityIcon" class="h-4 w-4 text-accent" />
              <h3 class="text-sm font-semibold text-ink">Recent User Activity</h3>
            </div>

            @if (data.recentActivities.length === 0) {
              <p class="py-6 text-xs text-ink-muted">No user activity recorded yet.</p>
            } @else {
              <div class="divide-y divide-border">
                @for (act of data.recentActivities; track act.id) {
                  <div class="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-accent-hover">
                          {{ act.actionType }}
                        </span>
                        <span class="text-xs font-medium text-ink">{{ act.userDisplayName }}</span>
                        <span class="font-mono text-[11px] text-ink-faint">({{ act.userEmail }})</span>
                      </div>
                      <p class="mt-1 text-xs text-ink-muted">{{ act.description }}</p>
                    </div>

                    <span class="shrink-0 font-mono text-[11px] text-ink-faint">
                      {{ act.createdAt | date: 'MMM d, h:mm:ss a' }}
                    </span>
                  </div>
                }
              </div>
            }
          </section>
        }
      }
    </div>
  `
})
export class MiniAdminPanelComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly shieldIcon = ShieldCheck;
  readonly refreshIcon = RefreshCw;
  readonly usersIcon = Users;
  readonly activityIcon = Activity;

  readonly overview = signal<AdminOverview | null>(null);
  readonly loading = signal(false);
  readonly refreshing = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const cached = this.tabCache.get<AdminOverview>('admin:overview');
    if (cached) {
      this.overview.set(cached);
    }
    this.loadOverview(!cached);
  }

  loadOverview(showSpinner = false): void {
    if (showSpinner && !this.overview()) {
      this.loading.set(true);
    }
    this.refreshing.set(true);
    this.errorMessage.set(null);

    this.adminApi.getOverview().subscribe({
      next: (data) => {
        this.tabCache.set('admin:overview', data);
        this.overview.set(data);
        this.loading.set(false);
        this.refreshing.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.refreshing.set(false);
        if (!this.overview()) {
          this.errorMessage.set('Could not load admin activity.');
        }
      }
    });
  }
}
