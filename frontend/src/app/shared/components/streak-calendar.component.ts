import { DatePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  LucideAngularModule,
  Trophy
} from 'lucide-angular';
import { StreakDay, StreakSummary } from '../../core/models/lifestack.models';

interface CalendarCell {
  isoDate: string;
  dayNumber: number;
  inMonth: boolean;
  isToday: boolean;
  totalCount: number;
  completedCount: number;
  level: number; // 0 = none, 1 = yellow (streak active), 2 = green (all tasks completed)
}

@Component({
  selector: 'app-streak-calendar',
  standalone: true,
  imports: [DatePipe, LucideAngularModule],
  template: `
    <section class="flex h-full flex-col justify-between rounded-xl border border-border bg-elevated p-5">
      <div>
        <!-- Header & Month Navigation -->
        <div class="flex items-center justify-between gap-2 border-b border-border pb-3">
          <div class="flex min-w-0 items-center gap-1.5">
            <lucide-icon [img]="calendarIcon" class="h-4 w-4 shrink-0 text-accent" />
            <h3 class="truncate text-sm font-semibold text-ink">Streak</h3>
          </div>

          <div class="flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-surface px-1 py-0.5">
            <button
              type="button"
              (click)="shiftMonth(-1)"
              class="rounded p-1 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Previous month"
            >
              <lucide-icon [img]="prevIcon" class="h-3.5 w-3.5" />
            </button>
            <span class="min-w-[88px] text-center text-[11px] font-medium whitespace-nowrap text-ink">
              {{ monthLabel() }}
            </span>
            <button
              type="button"
              (click)="shiftMonth(1)"
              class="rounded p-1 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Next month"
            >
              <lucide-icon [img]="nextIcon" class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <!-- Streak Stats Strip -->
        <div class="mt-3 grid grid-cols-2 gap-2">
          <div class="flex items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-400/[0.07] px-2.5 py-1.5">
            <span class="inline-flex items-center gap-1 text-[11px] whitespace-nowrap text-amber-200/90">
              <lucide-icon [img]="flameIcon" class="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>Current</span>
            </span>
            <span class="font-mono text-xs font-semibold whitespace-nowrap text-white">
              {{ streak().currentStreakDays }}d
            </span>
          </div>

          <div class="flex items-center justify-between gap-2 rounded-lg border border-emerald-400/25 bg-emerald-400/[0.07] px-2.5 py-1.5">
            <span class="inline-flex items-center gap-1 text-[11px] whitespace-nowrap text-emerald-200/90">
              <lucide-icon [img]="trophyIcon" class="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span>Max</span>
            </span>
            <span class="font-mono text-xs font-semibold whitespace-nowrap text-white">
              {{ streak().maxStreakDays }}d
            </span>
          </div>
        </div>

        <!-- Square Monthly Calendar Grid -->
        <div class="mt-3.5">
          <div class="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[10px] font-medium uppercase tracking-wider text-ink-faint">
            @for (w of weekdays; track w) {
              <span>{{ w }}</span>
            }
          </div>

          <div class="grid grid-cols-7 gap-1.5">
            @for (cell of monthCells(); track cell.isoDate + '-' + $index) {
              @if (!cell.inMonth) {
                <div class="aspect-square"></div>
              } @else {
                <button
                  type="button"
                  (mouseenter)="selectedCell.set(cell)"
                  (mouseleave)="selectedCell.set(null)"
                  (click)="selectedCell.set(cell)"
                  [title]="cellTooltip(cell)"
                  class="flex aspect-square items-center justify-center rounded-lg border text-xs font-medium transition-all duration-150 hover:scale-105 focus:outline-none"
                  [class]="cellClass(cell)"
                >
                  {{ cell.dayNumber }}
                </button>
              }
            }
          </div>
        </div>
      </div>

      <!-- Legend, Hovered Day Status & Streak History -->
      <div class="mt-3.5 space-y-2.5 border-t border-border pt-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span class="truncate text-ink-muted">
            @if (selectedCell(); as cell) {
              {{ cellTooltip(cell) }}
            } @else {
              {{ streak().totalActiveDays }} active {{ streak().totalActiveDays === 1 ? 'day' : 'days' }} total
            }
          </span>

          <div class="flex items-center gap-3 text-ink-faint">
            <span class="inline-flex items-center gap-1">
              <span class="h-2.5 w-2.5 rounded-sm border border-amber-400/75 bg-amber-400/35"></span>
              <span>Streak</span>
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="h-2.5 w-2.5 rounded-sm border border-emerald-400/75 bg-emerald-500/35"></span>
              <span>All done</span>
            </span>
          </div>
        </div>

        @if (streak().streakHistory.length > 0) {
          <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">History:</span>
            @for (period of streak().streakHistory.slice(0, 3); track period.startDate) {
              <span class="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-ink-faint">
                <span class="font-mono font-semibold text-amber-300">{{ period.days }}d</span>
                <span>
                  {{ period.startDate | date: 'MMM d' }}
                  @if (period.startDate !== period.endDate) {
                    –{{ period.endDate | date: 'MMM d' }}
                  }
                </span>
              </span>
            }
          </div>
        }
      </div>
    </section>
  `
})
export class StreakCalendarComponent {
  readonly streak = input.required<StreakSummary>();
  readonly currentDate = input<string | null>(null);

  readonly calendarIcon = CalendarDays;
  readonly flameIcon = Flame;
  readonly trophyIcon = Trophy;
  readonly prevIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;

  readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  readonly monthOffset = signal(0);
  readonly selectedCell = signal<CalendarCell | null>(null);

  private readonly statsByDate = computed(() => {
    const map = new Map<string, StreakDay>();
    for (const day of this.streak().calendarDays) {
      map.set(day.date, day);
    }
    return map;
  });

  private readonly todayIso = computed(() => {
    const provided = this.currentDate();
    if (provided) return provided;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  private readonly viewMonthDate = computed(() => {
    const [y, m] = this.todayIso().split('-').map(Number);
    return new Date(y, m - 1 + this.monthOffset(), 1);
  });

  readonly monthLabel = computed(() =>
    this.viewMonthDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  );

  readonly monthCells = computed<CalendarCell[]>(() => {
    const monthStart = this.viewMonthDate();
    const year = monthStart.getFullYear();
    const month = monthStart.getMonth();
    const firstWeekday = monthStart.getDay(); // 0 = Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = this.todayIso();
    const statsMap = this.statsByDate();

    const cells: CalendarCell[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({
        isoDate: `pad-start-${i}`,
        dayNumber: 0,
        inMonth: false,
        isToday: false,
        totalCount: 0,
        completedCount: 0,
        level: 0
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const isoDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const stat = statsMap.get(isoDate);
      cells.push({
        isoDate,
        dayNumber: day,
        inMonth: true,
        isToday: isoDate === today,
        totalCount: stat?.totalCount ?? 0,
        completedCount: stat?.completedCount ?? 0,
        level: stat?.level ?? 0
      });
    }

    return cells;
  });

  shiftMonth(delta: number): void {
    this.monthOffset.update((v) => v + delta);
    this.selectedCell.set(null);
  }

  cellClass(cell: CalendarCell): string {
    const todayRing = cell.isToday ? ' ring-1 ring-cyan-400/90 ring-offset-1 ring-offset-[#050e16]' : '';
    if (cell.level === 2) {
      return `border-emerald-400/75 bg-emerald-500/25 text-emerald-100 shadow-[0_0_12px_rgba(52,211,153,0.2)]${todayRing}`;
    }
    if (cell.level === 1) {
      return `border-amber-400/75 bg-amber-400/25 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.18)]${todayRing}`;
    }
    return `border-white/[0.06] bg-[#081520] text-slate-300 hover:border-cyan-400/35 hover:text-white${todayRing}`;
  }

  cellTooltip(cell: CalendarCell): string {
    if (cell.totalCount === 0) {
      return `${cell.isoDate}: No tasks`;
    }
    if (cell.level === 2) {
      return `${cell.isoDate}: ${cell.completedCount}/${cell.totalCount} completed (All done)`;
    }
    if (cell.level === 1) {
      return `${cell.isoDate}: ${cell.completedCount}/${cell.totalCount} completed (Streak active)`;
    }
    return `${cell.isoDate}: 0/${cell.totalCount} completed`;
  }
}
