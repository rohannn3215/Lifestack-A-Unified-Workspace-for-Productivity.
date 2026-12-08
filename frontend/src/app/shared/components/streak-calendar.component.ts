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
  level: number; // 0 = red (no task completed), 1 = yellow (partial), 2 = green (all completed)
}

@Component({
  selector: 'app-streak-calendar',
  standalone: true,
  imports: [DatePipe, LucideAngularModule],
  template: `
    <section class="flex h-full flex-col justify-between">
      <div>
        <!-- Clean Header & Month Switcher (No Box Container) -->
        <div class="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <div class="flex items-center gap-2">
            <lucide-icon [img]="calendarIcon" class="h-4 w-4 text-accent" />
            <h3 class="text-sm font-semibold text-ink">Streak</h3>
          </div>

          <div class="flex items-center gap-1">
            <button
              type="button"
              (click)="shiftMonth(-1)"
              class="rounded-md p-1 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Previous month"
            >
              <lucide-icon [img]="prevIcon" class="h-3.5 w-3.5" />
            </button>
            <span class="min-w-[96px] text-center text-xs font-medium whitespace-nowrap text-ink">
              {{ monthLabel() }}
            </span>
            <button
              type="button"
              (click)="shiftMonth(1)"
              class="rounded-md p-1 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Next month"
            >
              <lucide-icon [img]="nextIcon" class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <!-- Inline Typographic Streak Summary (No Colored Boxes) -->
        <div class="mt-3 flex items-center justify-between text-xs text-ink-muted">
          <span class="inline-flex items-center gap-1.5">
            <lucide-icon [img]="flameIcon" class="h-3.5 w-3.5 text-accent" />
            <span>Current:</span>
            <span class="font-mono font-semibold text-white">{{ streak().currentStreakDays }}d</span>
          </span>

          <span class="inline-flex items-center gap-1.5">
            <lucide-icon [img]="trophyIcon" class="h-3.5 w-3.5 text-accent" />
            <span>Max:</span>
            <span class="font-mono font-semibold text-white">{{ streak().maxStreakDays }}d</span>
          </span>
        </div>

        <!-- Boxless Monthly Date Grid with Coloured Dot Under Every Date -->
        <div class="mt-4">
          <div class="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wider text-ink-faint">
            @for (w of weekdays; track w) {
              <span>{{ w }}</span>
            }
          </div>

          <div class="grid grid-cols-7 gap-y-2 gap-x-1">
            @for (cell of monthCells(); track cell.isoDate + '-' + $index) {
              @if (!cell.inMonth) {
                <div class="h-11"></div>
              } @else {
                <button
                  type="button"
                  (mouseenter)="selectedCell.set(cell)"
                  (mouseleave)="selectedCell.set(null)"
                  (click)="selectedCell.set(cell)"
                  [title]="cellTooltip(cell)"
                  class="group flex h-11 flex-col items-center justify-center gap-1.5 rounded-md transition-colors hover:bg-white/[0.04] focus:outline-none"
                >
                  <span
                    class="text-sm leading-none transition-colors"
                    [class]="
                      cell.isToday
                        ? 'font-semibold text-cyan-300 underline decoration-cyan-400/70 underline-offset-4'
                        : 'font-medium text-slate-200 group-hover:text-white'
                    "
                  >
                    {{ cell.dayNumber }}
                  </span>
                  <span class="h-1.5 w-1.5 rounded-full" [class]="dotClass(cell.level)"></span>
                </button>
              }
            }
          </div>
        </div>
      </div>

      <!-- Status / Dot Legend & Compact Streak History -->
      <div class="mt-4 space-y-2 border-t border-white/[0.07] pt-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span class="truncate text-ink-faint">
            @if (selectedCell(); as cell) {
              {{ cellTooltip(cell) }}
            } @else {
              {{ streak().totalActiveDays }} active {{ streak().totalActiveDays === 1 ? 'day' : 'days' }} total
            }
          </span>

          <div class="flex items-center gap-3 text-ink-faint">
            <span class="inline-flex items-center gap-1">
              <span class="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
              <span>None</span>
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
              <span>Partial</span>
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span>Done</span>
            </span>
          </div>
        </div>

        @if (streak().streakHistory.length > 0) {
          <div class="flex flex-wrap items-center gap-2 text-[11px] text-ink-faint">
            <span class="text-[10px] font-semibold uppercase tracking-wider">History:</span>
            @for (period of streak().streakHistory.slice(0, 3); track period.startDate) {
              <span>
                <span class="font-mono font-medium text-cyan-300">{{ period.days }}d</span>
                ({{ period.startDate | date: 'MMM d' }}@if (period.startDate !== period.endDate) {–{{ period.endDate | date: 'MMM d' }}})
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
    const firstWeekday = monthStart.getDay();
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

  dotClass(level: number): string {
    if (level === 2) {
      return 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.65)]';
    }
    if (level === 1) {
      return 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.65)]';
    }
    return 'bg-rose-500/85';
  }

  cellTooltip(cell: CalendarCell): string {
    if (cell.totalCount === 0) {
      return `${cell.isoDate}: No tasks completed`;
    }
    if (cell.level === 2) {
      return `${cell.isoDate}: ${cell.completedCount}/${cell.totalCount} completed (All done)`;
    }
    if (cell.level === 1) {
      return `${cell.isoDate}: ${cell.completedCount}/${cell.totalCount} completed (Partial)`;
    }
    return `${cell.isoDate}: 0/${cell.totalCount} completed`;
  }
}
