import { DatePipe, Location } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as echarts from 'echarts';
import {
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Code2,
  Flame,
  LucideAngularModule,
  Plus,
  ShieldCheck,
  Target
} from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardOverview } from '../../core/models/lifestack.models';
import { DashboardApiService } from '../../core/services/dashboard-api.service';
import { PortalLoaderService } from '../../core/services/portal-loader.service';
import { ThemeService } from '../../core/services/theme.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { toLocalIsoDate } from '../../core/utils/date.utils';
import { EchartComponent } from '../../shared/components/echart.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { StreakCalendarComponent } from '../../shared/components/streak-calendar.component';
import { MiniAdminPanelComponent } from './mini-admin-panel.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    LucideAngularModule,
    ProgressBarComponent,
    EchartComponent,
    StreakCalendarComponent,
    MiniAdminPanelComponent
  ],
  template: `
    <div class="space-y-6">
      @if (authService.isOwner()) {
        <div class="flex items-center justify-between border-b border-border pb-3">
          <div class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated p-0.5 text-xs">
            <button
              type="button"
              (click)="activeTab.set('workspace')"
              class="rounded-md px-3 py-1.5 font-medium transition-colors"
              [class]="
                activeTab() === 'workspace'
                  ? 'bg-accent-soft text-accent-hover'
                  : 'text-ink-muted hover:text-ink'
              "
            >
              Workspace
            </button>
            <button
              type="button"
              (click)="activeTab.set('admin')"
              data-testid="dashboard-admin-tab"
              class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors"
              [class]="
                activeTab() === 'admin'
                  ? 'border border-amber-500/30 bg-amber-500/10 text-amber-500'
                  : 'text-ink-muted hover:text-ink'
              "
            >
              <lucide-icon [img]="shieldIcon" class="h-3.5 w-3.5" />
              <span>Mini Admin</span>
            </button>
          </div>
          <span class="hidden text-[11px] font-medium text-amber-500 sm:inline">Owner Access</span>
        </div>
      }

      @if (authService.isOwner() && activeTab() === 'admin') {
        <app-mini-admin-panel />
      } @else {
      @if (errorMessage()) {
        <div class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <div class="py-12 text-center text-xs text-ink-muted">
          Loading dashboard...
        </div>
      } @else {
        @if (overview(); as data) {
        <!-- Minimal Editorial Welcome Header & Top-Right Streak + Actions -->
        <section
          class="flex flex-col justify-between gap-4 border-b border-border pb-6 lg:flex-row lg:items-start"
        >
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              {{ today | date: 'EEEE, MMMM d, y' }}
            </p>
            <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Welcome back, {{ data.displayName }}
            </h2>
            <p class="mt-1 text-xs text-ink-muted">
              Organize. Learn. Build. Grow.
            </p>
          </div>

          <div class="flex flex-col items-start gap-2.5 lg:items-end">
            <!-- Top-Right Dashboard Streak Highlight -->
            <div
              class="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-500"
              data-testid="dashboard-top-streak"
              [title]="data.streakSummary.currentStreakDays + ' day streak · Max ' + data.streakSummary.maxStreakDays + 'd'"
              [attr.aria-label]="data.streakSummary.currentStreakDays + ' day streak'"
            >
              <lucide-icon [img]="flameIcon" class="h-3.5 w-3.5 text-amber-500 ls-streak-bump" />
              <span class="font-mono tabular-nums">{{ data.streakSummary.currentStreakDays }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              @for (action of quickActions; track action.route) {
                <a
                  [routerLink]="action.route"
                  class="group inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border hover:bg-accent-soft hover:text-accent-hover"
                >
                  <lucide-icon
                    [img]="plusIcon"
                    class="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:rotate-90"
                  />
                  <span>{{ action.label }}</span>
                </a>
              }
            </div>
          </div>
        </section>

        <!-- Clean Hairline-Divided KPI Strip (No Colored Boxes) -->
        <section class="grid grid-cols-2 divide-y divide-border border-b border-border pb-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div class="pb-4 lg:pb-0 lg:pr-6">
            <span class="text-xs text-ink-faint">Today's Total Tasks</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {{ data.todaySummary.totalTasks }}
            </p>
          </div>

          <div class="pb-4 pl-4 sm:pl-6 lg:px-6 lg:pb-0">
            <span class="text-xs text-ink-faint">Completed Today</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {{ data.todaySummary.completedTasks }}
            </p>
          </div>

          <div class="pt-4 lg:px-6 lg:pt-0">
            <span class="text-xs text-ink-faint">Pending Today</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {{ data.todaySummary.pendingTasks }}
            </p>
          </div>

          <div class="pl-4 pt-4 sm:pl-6 lg:pl-6 lg:pt-0">
            <div class="flex items-center justify-between">
              <span class="text-xs text-ink-faint">Daily Completion</span>
              <span class="font-mono text-xs font-semibold text-accent">
                {{ data.todaySummary.completionPercentage }}%
              </span>
            </div>
            <app-progress-bar [value]="data.todaySummary.completionPercentage" class="mt-3.5 block" />
          </div>
        </section>

        <!-- Main Grid: Weekly Chart (Left) & Monthly Dot Calendar (Right) -->
        <div class="grid gap-8 border-b border-border pb-7 lg:grid-cols-12">
          <!-- Weekly Productivity Summary -->
          <section class="flex flex-col justify-between lg:col-span-8 lg:border-r lg:border-border lg:pr-8">
            <div class="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 class="text-sm font-semibold text-ink">Weekly Productivity Summary</h3>
                <p class="text-xs text-ink-faint">
                  {{ data.weeklySummary.completedTasks }} of {{ data.weeklySummary.totalPlannedTasks }} planned tasks
                  ({{ data.weeklySummary.weeklyCompletionPercentage }}%)
                </p>
              </div>
              <a
                routerLink="/reports/weekly"
                class="group inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                <span>Full Report</span>
                <lucide-icon
                  [img]="arrowIcon"
                  class="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>

            <div class="mt-4 flex flex-1 items-center">
              <app-echart [option]="weeklyChartOption()" [height]="360" class="w-full" />
            </div>
          </section>

          <!-- Right-Side Monthly Streak Calendar -->
          <div class="lg:col-span-4">
            <app-streak-calendar
              [streak]="data.streakSummary"
              [currentDate]="data.currentDate"
              class="block h-full"
            />
          </div>
        </div>

        <!-- Bottom Grid: Active Goals, Learning Progress & Recently Saved Code (Hairline Divided) -->
        <div class="grid gap-8 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border">
          <!-- Active Goals -->
          <section class="lg:pr-6">
            <div class="flex items-center justify-between border-b border-border pb-3">
              <div class="flex items-center gap-2">
                <lucide-icon [img]="targetIcon" class="h-4 w-4 text-accent" />
                <h3 class="text-sm font-semibold text-ink">Active Goals</h3>
              </div>
              <a routerLink="/goals" class="text-xs font-medium text-accent hover:underline">View all</a>
            </div>

            @if (data.activeGoals.length === 0) {
              <p class="mt-4 text-xs text-ink-muted">No active goals yet.</p>
            } @else {
              <div class="mt-4 space-y-4">
                @for (goal of data.activeGoals.slice(0, 4); track goal.id) {
                  <a
                    [routerLink]="['/goals', goal.id]"
                    class="-mx-2 block rounded-lg p-2 transition-colors hover:bg-elevated"
                  >
                    <div class="flex items-center justify-between gap-2 text-xs">
                      <span class="truncate font-medium text-ink">{{ goal.title }}</span>
                      <span class="font-mono text-ink-muted">{{ goal.progressPercentage }}%</span>
                    </div>
                    <app-progress-bar [value]="goal.progressPercentage" class="mt-1.5 block" />
                  </a>
                }
              </div>
            }
          </section>

          <!-- Learning Progress -->
          <section class="lg:px-6">
            <div class="flex items-center justify-between border-b border-border pb-3">
              <div class="flex items-center gap-2">
                <lucide-icon [img]="bookIcon" class="h-4 w-4 text-accent" />
                <h3 class="text-sm font-semibold text-ink">
                  Learning Progress ({{ data.learningOverview.overallProgressPercentage }}%)
                </h3>
              </div>
              <a routerLink="/learning" class="text-xs font-medium text-accent hover:underline">Manage</a>
            </div>

            @if (data.learningOverview.technologies.length === 0) {
              <p class="mt-4 text-xs text-ink-muted">No technologies tracked yet.</p>
            } @else {
              <div class="mt-4 space-y-3.5">
                @for (tech of data.learningOverview.technologies.slice(0, 5); track tech.id) {
                  <a
                    [routerLink]="['/learning', tech.id]"
                    class="-mx-2 block rounded-lg p-2 transition-colors hover:bg-elevated"
                  >
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-medium text-ink">{{ tech.name }}</span>
                      <span class="font-mono text-ink-muted">
                        {{ tech.completedTopics }}/{{ tech.totalTopics }} ({{ tech.progressPercentage }}%)
                      </span>
                    </div>
                    <app-progress-bar [value]="tech.progressPercentage" class="mt-1.5 block" />
                  </a>
                }
              </div>
            }
          </section>

          <!-- Recently Saved Code Files -->
          <section class="lg:pl-6">
            <div class="flex items-center justify-between border-b border-border pb-3">
              <div class="flex items-center gap-2">
                <lucide-icon [img]="codeIcon" class="h-4 w-4 text-accent" />
                <h3 class="text-sm font-semibold text-ink">Recent Code Files</h3>
              </div>
              <a routerLink="/code-library" class="text-xs font-medium text-accent hover:underline">Open Vault</a>
            </div>

            @if (data.recentCodeFiles.length === 0) {
              <p class="mt-4 text-xs text-ink-muted">No code files saved yet.</p>
            } @else {
              <div class="mt-3 divide-y divide-border">
                @for (file of data.recentCodeFiles.slice(0, 5); track file.id) {
                  <a
                    [routerLink]="['/code-library', file.id]"
                    class="flex items-center justify-between gap-3 py-2.5 text-xs transition-colors hover:text-accent"
                  >
                    <span class="truncate font-mono font-medium text-ink">{{ file.name }}</span>
                    <div class="flex shrink-0 items-center gap-2 text-ink-faint">
                      <span class="rounded border border-border bg-elevated px-1.5 py-0.5 font-mono text-[10px]">
                        {{ file.language }}
                      </span>
                      <span>{{ file.updatedAt | date: 'MMM d' }}</span>
                    </div>
                  </a>
                }
              </div>
            }
          </section>
        </div>
        }
      }
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private readonly dashboardApi = inject(DashboardApiService);
  private readonly themeService = inject(ThemeService);
  private readonly portalLoader = inject(PortalLoaderService);
  private readonly tabCache = inject(TabCacheStore);
  readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);

  readonly plusIcon = Plus;
  readonly arrowIcon = ArrowUpRight;
  readonly targetIcon = Target;
  readonly bookIcon = BookOpen;
  readonly codeIcon = Code2;
  readonly taskIcon = CheckSquare;
  readonly flameIcon = Flame;
  readonly shieldIcon = ShieldCheck;

  readonly today = new Date();
  readonly activeTab = signal<'workspace' | 'admin'>('workspace');
  readonly overview = signal<DashboardOverview | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly quickActions = [
    { label: 'New Task', route: '/tasks' },
    { label: 'New Goal', route: '/goals' },
    { label: 'Add Technology', route: '/learning' },
    { label: 'New Code File', route: '/code-library' }
  ];

  readonly weeklyChartOption = computed<echarts.EChartsOption>(() => {
    const data = this.overview()?.weeklySummary.dailyBreakdown ?? [];
    const dark = this.themeService.isDark();
    const textColor = dark ? '#94a3b8' : '#475569';
    const gridColor = dark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)';
    const accent = dark ? '#3d7d8f' : '#2c6e80';

    return {
      tooltip: { trigger: 'axis' },
      grid: { left: 32, right: 16, top: 18, bottom: 28 },
      xAxis: {
        type: 'category',
        data: data.map((d) => d.dayLabel),
        axisLine: { lineStyle: { color: gridColor } },
        axisLabel: { color: textColor, fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: gridColor } },
        axisLabel: { color: textColor, fontSize: 11 }
      },
      series: [
        {
          name: 'Completed',
          type: 'bar',
          barMaxWidth: 26,
          data: data.map((d) => d.completedTasks),
          itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] }
        },
        {
          name: 'Pending',
          type: 'bar',
          barMaxWidth: 26,
          data: data.map((d) => d.pendingTasks),
          itemStyle: { color: dark ? '#162838' : '#cbd5e1', borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
  });

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.has('portal_init')) {
      if (!this.portalLoader.visible()) {
        this.portalLoader.show('Preparing your workspace...');
      }
      this.location.replaceState('/dashboard');
    }

    const dateKey = toLocalIsoDate(this.today);
    const cacheKey = `dashboard:${dateKey}`;
    const cached = this.tabCache.get<DashboardOverview>(cacheKey);
    if (cached) {
      this.overview.set(cached);
      this.loading.set(false);
    } else {
      this.loading.set(true);
    }

    this.dashboardApi.getOverview(dateKey).subscribe({
      next: (data) => {
        this.tabCache.set(cacheKey, data);
        this.overview.set(data);
        this.loading.set(false);
        this.portalLoader.hideAfterMinDelay(2000);
      },
      error: () => {
        this.loading.set(false);
        if (!this.overview()) {
          this.errorMessage.set('Failed to load dashboard overview.');
        }
        this.portalLoader.hideAfterMinDelay(0);
      }
    });
  }
}
