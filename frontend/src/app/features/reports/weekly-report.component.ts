import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as echarts from 'echarts';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LucideAngularModule,
  Target
} from 'lucide-angular';
import { WeeklyReport } from '../../core/models/lifestack.models';
import { ReportApiService } from '../../core/services/report-api.service';
import { ThemeService } from '../../core/services/theme.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { addDays, getMondayOfWeek, toLocalIsoDate } from '../../core/utils/date.utils';
import { EchartComponent } from '../../shared/components/echart.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-weekly-report',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule, EchartComponent, ProgressBarComponent],
  template: `
    <div class="space-y-6">
      <!-- Week Navigation -->
      <section class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <div>
          <h2 class="text-base font-semibold tracking-tight text-ink">Weekly Progress Report</h2>
          @if (report(); as r) {
            <p class="mt-0.5 text-xs text-ink-muted">
              {{ r.weekStart | date: 'MMM d, y' }} — {{ r.weekEnd | date: 'MMM d, y' }}
            </p>
          }
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            (click)="shiftWeek(-7)"
            class="inline-flex items-center gap-1 rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent-border hover:text-ink"
          >
            <lucide-icon [img]="prevIcon" class="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            (click)="goToCurrentWeek()"
            class="rounded-md border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent-border hover:text-accent-hover"
          >
            This Week
          </button>

          <button
            type="button"
            (click)="shiftWeek(7)"
            class="inline-flex items-center gap-1 rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent-border hover:text-ink"
          >
            <span>Next</span>
            <lucide-icon [img]="nextIcon" class="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <div class="py-10 text-center text-xs text-ink-muted">
          Calculating weekly report...
        </div>
      } @else {
        @if (report(); as r) {
        <!-- Task Metrics (Hairline Strip) -->
        <section class="grid grid-cols-2 divide-y divide-border border-b border-border pb-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div class="pb-4 lg:pb-0 lg:pr-6">
            <span class="text-xs text-ink-faint">Planned Tasks</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">{{ r.totalPlannedTasks }}</p>
          </div>
          <div class="pb-4 pl-4 sm:pl-6 lg:px-6 lg:pb-0">
            <span class="text-xs text-ink-faint">Completed Tasks</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">{{ r.completedTasks }}</p>
          </div>
          <div class="pt-4 lg:px-6 lg:pt-0">
            <span class="text-xs text-ink-faint">Pending Tasks</span>
            <p class="mt-1.5 font-mono text-2xl font-semibold text-ink">{{ r.pendingTasks }}</p>
          </div>
          <div class="pl-4 pt-4 sm:pl-6 lg:pl-6 lg:pt-0">
            <div class="flex items-center justify-between">
              <span class="text-xs text-ink-faint">Weekly Completion</span>
              <span class="font-mono text-xs font-semibold text-accent">
                {{ r.weeklyCompletionPercentage }}%
              </span>
            </div>
            <app-progress-bar [value]="r.weeklyCompletionPercentage" class="mt-3.5 block" />
          </div>
        </section>

        <!-- Daily Productivity Chart + Achievements -->
        <div class="grid gap-8 border-b border-border pb-7 lg:grid-cols-3">
          <section class="lg:col-span-2 lg:border-r lg:border-border lg:pr-8">
            <h3 class="border-b border-border pb-3 text-sm font-semibold text-ink">
              Daily Productivity
            </h3>
            <div class="mt-4">
              <app-echart [option]="chartOption()" [height]="260" />
            </div>
          </section>

          <section>
            <div class="flex items-center gap-2 border-b border-border pb-3">
              <lucide-icon [img]="awardIcon" class="h-4 w-4 text-accent" />
              <h3 class="text-sm font-semibold text-ink">Weekly Achievements</h3>
            </div>

            @if (r.weeklyAchievements.length === 0) {
              <p class="mt-4 text-xs text-ink-muted">
                No completed tasks, milestones, or topics recorded for this week yet.
              </p>
            } @else {
              <ul class="mt-4 divide-y divide-border text-xs text-ink-muted">
                @for (item of r.weeklyAchievements; track item) {
                  <li class="py-2.5 text-ink">
                    {{ item }}
                  </li>
                }
              </ul>
            }
          </section>
        </div>

        <!-- Goals & Learning Breakdown -->
        <div class="grid gap-8 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
          <!-- Goals Progressed -->
          <section class="lg:pr-8">
            <div class="flex items-center gap-2 border-b border-border pb-3">
              <lucide-icon [img]="targetIcon" class="h-4 w-4 text-accent" />
              <h3 class="text-sm font-semibold text-ink">Goals Progressed</h3>
            </div>

            @if (r.goalsProgressed.length === 0) {
              <p class="mt-4 text-xs text-ink-muted">No goal activity recorded in this week.</p>
            } @else {
              <div class="mt-4 space-y-4">
                @for (goal of r.goalsProgressed; track goal.id) {
                  <a [routerLink]="['/goals', goal.id]" class="block space-y-1.5">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-medium text-ink">{{ goal.title }}</span>
                      <span class="font-mono text-ink-muted">
                        {{ goal.completedMilestones }}/{{ goal.totalMilestones }} ({{ goal.progressPercentage }}%)
                      </span>
                    </div>
                    <app-progress-bar [value]="goal.progressPercentage" />
                  </a>
                }
              </div>
            }
          </section>

          <!-- Technologies Studied & Completed Topics -->
          <section class="lg:pl-8">
            <div class="flex items-center gap-2 border-b border-border pb-3">
              <lucide-icon [img]="bookIcon" class="h-4 w-4 text-accent" />
              <h3 class="text-sm font-semibold text-ink">Technologies & Completed Topics</h3>
            </div>

            @if (r.technologiesStudied.length === 0 && r.completedTopics.length === 0) {
              <p class="mt-4 text-xs text-ink-muted">No learning activity recorded in this week.</p>
            } @else {
              <div class="mt-4 space-y-4">
                @for (tech of r.technologiesStudied; track tech.id) {
                  <a [routerLink]="['/learning', tech.id]" class="block space-y-1.5">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-medium text-ink">{{ tech.name }}</span>
                      <span class="font-mono text-ink-muted">
                        +{{ tech.completedTopicsInWeek }} this week · {{ tech.progressPercentage }}%
                      </span>
                    </div>
                    <app-progress-bar [value]="tech.progressPercentage" />
                  </a>
                }

                @if (r.completedTopics.length > 0) {
                  <div class="border-t border-border pt-3">
                    <p class="text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                      Completed Topics
                    </p>
                    <ul class="mt-2 space-y-1.5 text-xs">
                      @for (topic of r.completedTopics; track topic.id) {
                        <li class="flex items-center justify-between gap-2 text-ink-muted">
                          <span class="truncate text-ink">{{ topic.title }}</span>
                          <span class="shrink-0 font-mono text-[10px] text-ink-faint">
                            {{ topic.technologyName }}
                          </span>
                        </li>
                      }
                    </ul>
                  </div>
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
export class WeeklyReportComponent implements OnInit {
  private readonly reportApi = inject(ReportApiService);
  private readonly themeService = inject(ThemeService);
  private readonly tabCache = inject(TabCacheStore);

  readonly prevIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;
  readonly awardIcon = Award;
  readonly targetIcon = Target;
  readonly bookIcon = BookOpen;

  readonly weekStart = signal<string>(getMondayOfWeek(toLocalIsoDate()));
  readonly report = signal<WeeklyReport | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly chartOption = computed<echarts.EChartsOption>(() => {
    const days = this.report()?.dailyBreakdown ?? [];
    const dark = this.themeService.isDark();
    const textColor = dark ? '#94a3b8' : '#475569';
    const gridColor = dark ? 'rgba(255,255,255,0.07)' : '#e2ecf2';
    const accent = '#3d7d8f';

    return {
      tooltip: { trigger: 'axis' },
      legend: {
        top: 0,
        right: 0,
        textStyle: { color: textColor, fontSize: 11 }
      },
      grid: { left: 32, right: 16, top: 32, bottom: 28 },
      xAxis: {
        type: 'category',
        data: days.map((d) => d.dayLabel),
        axisLine: { lineStyle: { color: gridColor } },
        axisLabel: { color: textColor, fontSize: 11 }
      },
      yAxis: [
        {
          type: 'value',
          minInterval: 1,
          splitLine: { lineStyle: { color: gridColor } },
          axisLabel: { color: textColor, fontSize: 11 }
        }
      ],
      series: [
        {
          name: 'Completed',
          type: 'bar',
          barMaxWidth: 26,
          data: days.map((d) => d.completedTasks),
          itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] }
        },
        {
          name: 'Pending',
          type: 'bar',
          barMaxWidth: 26,
          data: days.map((d) => d.pendingTasks),
          itemStyle: { color: dark ? '#2f3342' : '#d1d5db', borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
  });

  ngOnInit(): void {
    this.loadReport();
  }

  shiftWeek(deltaDays: number): void {
    this.weekStart.set(addDays(this.weekStart(), deltaDays));
    this.loadReport();
  }

  goToCurrentWeek(): void {
    this.weekStart.set(getMondayOfWeek(toLocalIsoDate()));
    this.loadReport();
  }

  loadReport(): void {
    const start = this.weekStart();
    const cacheKey = `report:${start}`;
    const cached = this.tabCache.get<WeeklyReport>(cacheKey);
    if (cached) {
      this.report.set(cached);
      this.loading.set(false);
    } else {
      this.loading.set(true);
    }
    this.errorMessage.set(null);
    this.reportApi.getWeeklyReport(start).subscribe({
      next: (data) => {
        this.tabCache.set(cacheKey, data);
        this.report.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Failed to load weekly report.');
        }
      }
    });
  }
}
