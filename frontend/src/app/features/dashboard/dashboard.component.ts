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
  Target
} from 'lucide-angular';
import { DashboardOverview } from '../../core/models/lifestack.models';
import { DashboardApiService } from '../../core/services/dashboard-api.service';
import { PortalLoaderService } from '../../core/services/portal-loader.service';
import { ThemeService } from '../../core/services/theme.service';
import { toLocalIsoDate } from '../../core/utils/date.utils';
import { EchartComponent } from '../../shared/components/echart.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { StreakCalendarComponent } from '../../shared/components/streak-calendar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    LucideAngularModule,
    ProgressBarComponent,
    EchartComponent,
    StreakCalendarComponent
  ],
  template: `
    <div class="space-y-6">
      @if (errorMessage()) {
        <div class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <div class="rounded-xl border border-border bg-elevated p-8 text-center text-xs text-ink-muted">
          Loading dashboard...
        </div>
      } @else {
        @if (overview(); as data) {
        <!-- Welcome Banner & Quick Actions (Solid Crisp Modern Surface) -->
        <section
          class="flex flex-col justify-between gap-4 rounded-xl border border-border bg-elevated p-6 lg:flex-row lg:items-center"
        >
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                {{ today | date: 'EEEE, MMMM d, y' }}
              </p>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-cyan-200"
              >
                <lucide-icon [img]="flameIcon" class="h-3 w-3 text-cyan-300" />
                <span>{{ data.streakSummary.currentStreakDays }} day streak</span>
                <span class="text-ink-faint">·</span>
                <span class="text-ink-muted">Max {{ data.streakSummary.maxStreakDays }}d</span>
              </span>
            </div>
            <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Welcome back, {{ data.displayName }}
            </h2>
            <p class="mt-1 text-xs text-ink-muted">
              Organize. Learn. Build. Grow.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            @for (action of quickActions; track action.route) {
              <a
                [routerLink]="action.route"
                class="group inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border hover:text-accent hover:shadow-[0_0_20px_rgba(34,211,238,0.16)]"
              >
                <lucide-icon
                  [img]="plusIcon"
                  class="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:rotate-90"
                />
                <span>{{ action.label }}</span>
              </a>
            }
          </div>
        </section>

        <!-- Today's Tasks KPI Strip -->
        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="relative overflow-hidden rounded-xl border border-border bg-elevated p-4 transition-colors hover:border-border-strong">
            <div class="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400/70 to-transparent"></div>
            <span class="text-xs text-ink-faint">Today's Total Tasks</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {{ data.todaySummary.totalTasks }}
            </p>
          </div>

          <div class="relative overflow-hidden rounded-xl border border-border bg-elevated p-4 transition-colors hover:border-border-strong">
            <div class="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/70 to-transparent"></div>
            <span class="text-xs text-ink-faint">Completed Today</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {{ data.todaySummary.completedTasks }}
            </p>
          </div>

          <div class="relative overflow-hidden rounded-xl border border-border bg-elevated p-4 transition-colors hover:border-border-strong">
            <div class="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400/70 to-transparent"></div>
            <span class="text-xs text-ink-faint">Pending Today</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {{ data.todaySummary.pendingTasks }}
            </p>
          </div>

          <div class="relative overflow-hidden rounded-xl border border-border bg-elevated p-4 transition-colors hover:border-border-strong">
            <div class="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-300 to-sky-500"></div>
            <div class="flex items-center justify-between">
              <span class="text-xs text-ink-faint">Daily Completion</span>
              <span class="font-mono text-xs font-semibold text-accent">
                {{ data.todaySummary.completionPercentage }}%
              </span>
            </div>
            <app-progress-bar [value]="data.todaySummary.completionPercentage" class="mt-3 block" />
          </div>
        </section>

        <!-- Main Grid: Weekly Chart (Left) & Square Monthly Streak Calendar (Right) -->
        <div class="grid gap-6 lg:grid-cols-12">
          <!-- Weekly Productivity Summary -->
          <section class="flex flex-col justify-between rounded-xl border border-border bg-elevated p-5 lg:col-span-8">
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

            <div class="mt-4">
              <app-echart [option]="weeklyChartOption()" [height]="280" />
            </div>
          </section>

          <!-- Square Monthly Streak Calendar (Right Side) -->
          <div class="lg:col-span-4">
            <app-streak-calendar
              [streak]="data.streakSummary"
              [currentDate]="data.currentDate"
              class="block h-full"
            />
          </div>
        </div>

        <!-- Bottom Grid: Active Goals, Learning Progress & Recently Saved Code -->
        <div class="grid gap-6 lg:grid-cols-3">
          <!-- Active Goals -->
          <section class="rounded-xl border border-border bg-elevated p-5">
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
                    class="block rounded-lg border border-transparent p-2 -mx-2 transition-colors hover:border-border hover:bg-surface"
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
          <section class="rounded-xl border border-border bg-elevated p-5">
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
                    class="block rounded-lg border border-transparent p-2 -mx-2 transition-colors hover:border-border hover:bg-surface"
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
          <section class="rounded-xl border border-border bg-elevated p-5">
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
                      <span class="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px]">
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
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private readonly dashboardApi = inject(DashboardApiService);
  private readonly themeService = inject(ThemeService);
  private readonly portalLoader = inject(PortalLoaderService);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);

  readonly plusIcon = Plus;
  readonly arrowIcon = ArrowUpRight;
  readonly targetIcon = Target;
  readonly bookIcon = BookOpen;
  readonly codeIcon = Code2;
  readonly taskIcon = CheckSquare;
  readonly flameIcon = Flame;

  readonly today = new Date();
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
    const gridColor = dark ? 'rgba(255,255,255,0.08)' : '#e2ecf2';
    const accent = dark ? '#22d3ee' : '#0891b2';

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

    this.loading.set(true);
    this.dashboardApi.getOverview(toLocalIsoDate(this.today)).subscribe({
      next: (data) => {
        this.overview.set(data);
        this.loading.set(false);
        this.portalLoader.hideAfterMinDelay(2000);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to load dashboard overview.');
        this.portalLoader.hideAfterMinDelay(0);
      }
    });
  }
}
