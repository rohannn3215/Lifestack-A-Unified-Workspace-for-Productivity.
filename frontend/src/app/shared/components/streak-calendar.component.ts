import { DatePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { CalendarDays, Flame, LucideAngularModule, Trophy } from 'lucide-angular';
import { StreakDay, StreakSummary } from '../../core/models/lifestack.models';

@Component({
  selector: 'app-streak-calendar',
  standalone: true,
  imports: [DatePipe, LucideAngularModule],
  template: `
    <section class="rounded-xl border border-border bg-elevated p-5">
      <!-- Header Metrics -->
      <div class="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div>
          <div class="flex items-center gap-2">
            <lucide-icon [img]="calendarIcon" class="h-4 w-4 text-accent" />
            <h3 class="text-sm font-semibold text-ink">Activity Streak</h3>
          </div>
          <p class="mt-0.5 text-xs text-ink-faint">
            {{ streak().totalActiveDays }} active days in history · Counts days with at least 1 completed task
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2 rounded-lg border border-accent-border bg-accent-soft px-3 py-1.5">
            <lucide-icon [img]="flameIcon" class="h-3.5 w-3.5 text-cyan-300" />
            <span class="text-xs text-ink-muted">Current:</span>
            <span class="font-mono text-xs font-semibold text-white">
              {{ streak().currentStreakDays }} {{ streak().currentStreakDays === 1 ? 'day' : 'days' }}
            </span>
          </div>

          <div class="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5">
            <lucide-icon [img]="trophyIcon" class="h-3.5 w-3.5 text-amber-300" />
            <span class="text-xs text-ink-muted">Max Streak:</span>
            <span class="font-mono text-xs font-semibold text-white">
              {{ streak().maxStreakDays }} {{ streak().maxStreakDays === 1 ? 'day' : 'days' }}
            </span>
            @if (streak().maxStreakStart && streak().maxStreakEnd) {
              <span class="hidden text-[11px] text-ink-faint sm:inline">
                ({{ streak().maxStreakStart | date: 'MMM d' }} – {{ streak().maxStreakEnd | date: 'MMM d' }})
              </span>
            }
          </div>
        </div>
      </div>

      <!-- GitHub / LinkedIn Style 53-Week Heatmap -->
      <div class="mt-4 overflow-x-auto pb-1">
        <div class="inline-block min-w-max">
          <!-- Month Headers -->
          <div class="mb-1.5 flex pl-8 text-[10px] text-ink-faint">
            @for (col of weekColumns(); track $index) {
              <div class="w-[14px] shrink-0">
                @if (col.monthLabel) {
                  <span>{{ col.monthLabel }}</span>
                }
              </div>
            }
          </div>

          <div class="flex gap-2">
            <!-- Weekday Labels -->
            <div class="grid w-6 grid-rows-7 gap-[3px] text-[10px] leading-[11px] text-ink-faint">
              <span></span>
              <span>Mon</span>
              <span></span>
              <span>Wed</span>
              <span></span>
              <span>Fri</span>
              <span></span>
            </div>

            <!-- 7x53 Grid -->
            <div class="flex gap-[3px]">
              @for (col of weekColumns(); track $index) {
                <div class="grid grid-rows-7 gap-[3px]">
                  @for (day of col.days; track day.date) {
                    <div
                      (mouseenter)="hoveredDay.set(day)"
                      (mouseleave)="hoveredDay.set(null)"
                      [title]="dayTooltip(day)"
                      class="h-[11px] w-[11px] rounded-[2px] border transition-transform duration-150 hover:scale-125"
                      [class]="cellClass(day.level)"
                    ></div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Hover Readout & Legend -->
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-faint">
        <div>
          @if (hoveredDay(); as day) {
            <span class="text-ink-muted">{{ dayTooltip(day) }}</span>
          } @else {
            <span>Hover over any day to inspect completed tasks</span>
          }
        </div>

        <div class="flex items-center gap-1.5">
          <span>Less</span>
          <span class="h-[10px] w-[10px] rounded-[2px] border border-white/[0.05] bg-[#0a1824]"></span>
          <span class="h-[10px] w-[10px] rounded-[2px] border border-cyan-800/50 bg-cyan-950"></span>
          <span class="h-[10px] w-[10px] rounded-[2px] border border-cyan-500/40 bg-cyan-700/80"></span>
          <span class="h-[10px] w-[10px] rounded-[2px] border border-cyan-300/50 bg-cyan-500"></span>
          <span class="h-[10px] w-[10px] rounded-[2px] border border-cyan-100/60 bg-cyan-300"></span>
          <span>More</span>
        </div>
      </div>

      <!-- Streak History -->
      @if (streak().streakHistory.length > 0) {
        <div class="mt-4 border-t border-border pt-3.5">
          <p class="text-[11px] font-medium uppercase tracking-wider text-ink-faint">
            Streak History
          </p>
          <div class="mt-2 flex flex-wrap gap-2">
            @for (period of streak().streakHistory; track period.startDate) {
              <div class="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs">
                <span class="font-mono font-semibold text-accent">
                  {{ period.days }} {{ period.days === 1 ? 'day' : 'days' }}
                </span>
                <span class="text-ink-faint">
                  {{ period.startDate | date: 'MMM d, y' }}
                  @if (period.startDate !== period.endDate) {
                    – {{ period.endDate | date: 'MMM d, y' }}
                  }
                </span>
              </div>
            }
          </div>
        </div>
      }
    </section>
  `
})
export class StreakCalendarComponent {
  readonly streak = input.required<StreakSummary>();
  readonly hoveredDay = signal<StreakDay | null>(null);

  readonly calendarIcon = CalendarDays;
  readonly flameIcon = Flame;
  readonly trophyIcon = Trophy;

  readonly weekColumns = computed(() => {
    const days = this.streak().calendarDays;
    const cols: Array<{ monthLabel: string | null; days: StreakDay[] }> = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let lastMonth = -1;

    for (let i = 0; i < days.length; i += 7) {
      const slice = days.slice(i, i + 7);
      const firstDay = slice[0];
      let monthLabel: string | null = null;
      if (firstDay) {
        const monthIdx = Number(firstDay.date.split('-')[1]) - 1;
        if (monthIdx !== lastMonth) {
          monthLabel = monthNames[monthIdx] ?? null;
          lastMonth = monthIdx;
        }
      }
      cols.push({ monthLabel, days: slice });
    }
    return cols;
  });

  cellClass(level: number): string {
    switch (level) {
      case 1:
        return 'border-cyan-800/50 bg-cyan-950';
      case 2:
        return 'border-cyan-500/40 bg-cyan-700/80';
      case 3:
        return 'border-cyan-300/50 bg-cyan-500';
      case 4:
        return 'border-cyan-100/60 bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.45)]';
      default:
        return 'border-white/[0.05] bg-[#0a1824]';
    }
  }

  dayTooltip(day: StreakDay): string {
    if (day.completedCount === 0) {
      return `No completed tasks on ${day.date}`;
    }
    return `${day.completedCount} completed ${day.completedCount === 1 ? 'task' : 'tasks'} on ${day.date}`;
  }
}
