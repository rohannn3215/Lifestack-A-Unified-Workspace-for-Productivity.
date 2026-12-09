import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CalendarCheck2, CheckCircle2, Flame, LucideAngularModule, Sparkles, Trophy, X } from 'lucide-angular';
import { BadgeProgress, TaskCelebration } from '../../core/models/lifestack.models';
import { toLocalIsoDate } from '../../core/utils/date.utils';
import { BadgeEmblemComponent } from './badge-emblem.component';

interface CelebrationSpark {
  tx: string;
  ty: string;
  rot: string;
  delay: string;
  goldColor: string;
  dailyColor: string;
  size: string;
}

@Component({
  selector: 'app-celebration-modal',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule, BadgeEmblemComponent],
  template: `
    @if (celebration(); as modal) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        data-testid="celebration-modal"
        (click)="closed.emit()"
      >
        <div
          class="ls-pop-in relative w-full max-w-md overflow-hidden rounded-3xl border bg-surface p-6 text-center shadow-2xl sm:p-8"
          [style.border-color]="modalBorderColor(modal)"
          (click)="$event.stopPropagation()"
        >
          <!-- Top metallic hairline accent -->
          <div
            class="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            [style.background]="modalTopAccent(modal)"
          ></div>

          <!-- Ambient radial aurora -->
          <div
            class="pointer-events-none absolute -top-28 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full blur-[72px]"
            [style.background]="modalAura(modal)"
          ></div>

          <!-- Subtle diagonal shimmer sheen on badge unlock -->
          @if (hasBadges(modal)) {
            <div
              class="ls-badge-shimmer pointer-events-none absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-transparent via-amber-200/10 to-transparent"
            ></div>
          }

          <button
            type="button"
            (click)="closed.emit()"
            class="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
            aria-label="Close celebration"
          >
            <lucide-icon [img]="closeIcon" class="h-4 w-4" />
          </button>

          @if (hasBadges(modal)) {
            <div class="relative flex flex-col items-center pt-1">
              <!-- Radiating celebratory burst stage -->
              <div class="relative flex h-40 w-40 items-center justify-center">
                @for (spark of sparkles; track $index) {
                  <span
                    class="ls-confetti-burst pointer-events-none absolute left-1/2 top-1/2 rounded-sm"
                    [style.width]="spark.size"
                    [style.height]="spark.size"
                    [style.background]="sparkColor(spark, modal)"
                    [style.--tx]="spark.tx"
                    [style.--ty]="spark.ty"
                    [style.--rot]="spark.rot"
                    [style.animation-delay]="spark.delay"
                  ></span>
                }

                <app-badge-emblem
                  [type]="modal.newlyEarnedBadges[0].badgeType"
                  [earned]="true"
                  [animated]="true"
                  [celebrate]="true"
                  size="hero"
                />
              </div>

              <div
                class="ls-stagger-1 mt-2 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
                [style.border-color]="isGold(modal) ? 'rgba(245, 158, 11, 0.4)' : 'rgba(148, 163, 184, 0.4)'"
                [style.background]="isGold(modal) ? 'rgba(245, 158, 11, 0.12)' : 'rgba(148, 163, 184, 0.14)'"
                [style.color]="isGold(modal) ? '#f59e0b' : '#cbd5e1'"
              >
                <lucide-icon [img]="trophyIcon" class="h-3.5 w-3.5" />
                <span>Badge Unlocked</span>
              </div>

              <h3 class="ls-stagger-1 mt-3 text-2xl font-semibold tracking-tight text-ink">
                Congratulations, {{ userFirstName() }}!
              </h3>

              <p
                class="ls-stagger-2 mt-1.5 text-sm font-semibold"
                [style.color]="isGold(modal) ? '#fbbf24' : '#e2e8f0'"
              >
                You earned your {{ modal.newlyEarnedBadges[0].title }}!
              </p>

              @if (modal.newlyEarnedBadges[0].subtitle) {
                <p class="ls-stagger-2 mt-1 text-xs text-ink-muted">
                  {{ modal.newlyEarnedBadges[0].subtitle }}
                </p>
              }

              @if (modal.dayCompleted) {
                <div class="ls-stagger-2 mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-border bg-elevated/90 px-4 py-1.5 text-xs">
                  <lucide-icon [img]="flameIcon" class="ls-streak-bump h-3.5 w-3.5 text-amber-500" />
                  <span class="font-medium tabular-nums text-ink">
                    @if (modal.completedDate && !isTodayDate(modal.completedDate)) {
                      {{ modal.completedDate | date: 'MMM d, y' }} completed
                    } @else {
                      Today completed
                    }
                    · {{ modal.currentStreakDays }} day streak
                  </span>
                </div>
              }

              <div class="ls-stagger-3 mt-6 flex w-full gap-2.5">
                <a
                  routerLink="/badges"
                  (click)="closed.emit()"
                  class="inline-flex flex-1 items-center justify-center rounded-xl border border-amber-500/45 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-400 transition-colors hover:bg-amber-500/25"
                >
                  View Earned Badges
                </a>
                <button
                  type="button"
                  (click)="closed.emit()"
                  class="inline-flex flex-1 items-center justify-center rounded-xl border border-border bg-elevated px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent-border"
                >
                  Awesome!
                </button>
              </div>
            </div>
          } @else {
            <div class="relative flex flex-col items-center pt-1">
              <!-- Animated Daily Completion Crest -->
              <div class="relative flex h-28 w-28 items-center justify-center">
                <!-- Celebratory burst particles -->
                @for (spark of dailySparkles; track $index) {
                  <span
                    class="ls-confetti-burst pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                    [style.width]="spark.size"
                    [style.height]="spark.size"
                    [style.background]="spark.dailyColor"
                    [style.--tx]="spark.tx"
                    [style.--ty]="spark.ty"
                    [style.--rot]="spark.rot"
                    [style.animation-delay]="spark.delay"
                  ></span>
                }

                <!-- Expanding pulse rings -->
                <div
                  class="ls-shockwave-ring pointer-events-none absolute inset-3 rounded-full border border-emerald-400/45"
                ></div>
                <div
                  class="ls-shockwave-ring pointer-events-none absolute inset-3 rounded-full border border-amber-400/35"
                  style="animation-delay: 0.72s;"
                ></div>

                <!-- Rotating orbital ring -->
                <div
                  class="ls-spin-slow pointer-events-none absolute inset-2 rounded-full border border-dashed border-accent-border/70"
                ></div>

                <!-- Core crest -->
                <div
                  class="ls-badge-hero-enter relative flex h-[72px] w-[72px] items-center justify-center rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/20 via-accent-soft to-amber-500/20 shadow-lg"
                >
                  <lucide-icon [img]="checkCircleIcon" class="h-9 w-9 text-emerald-400" />
                  <span
                    class="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-amber-400/50 bg-surface shadow-md"
                  >
                    <lucide-icon [img]="flameIcon" class="h-3.5 w-3.5 text-amber-400" />
                  </span>
                </div>
              </div>

              <div class="ls-stagger-1 mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                <lucide-icon [img]="sparklesIcon" class="h-3.5 w-3.5" />
                <span>Daily Goal Complete</span>
              </div>

              <h3 class="ls-stagger-1 mt-3 text-2xl font-semibold tracking-tight text-ink">
                Congratulations, {{ userFirstName() }}!
              </h3>
              <p class="ls-stagger-2 mt-1.5 text-sm text-ink-muted">
                @if (modal.completedDate && !isTodayDate(modal.completedDate)) {
                  You have completed all tasks for {{ modal.completedDate | date: 'EEE, MMM d, y' }}!
                } @else {
                  You have completed today's tasks!
                }
              </p>

              @if (modal.completedDate; as doneDate) {
                <div class="ls-stagger-2 mt-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated/80 px-3 py-1 text-[11px] font-medium text-ink-muted">
                  <lucide-icon [img]="dateIcon" class="h-3 w-3 text-accent" />
                  <span>{{ doneDate | date: 'EEEE, MMMM d, y' }}</span>
                </div>
              }

              <!-- Streak Counter Pill -->
              <div class="ls-stagger-2 ls-streak-bump mt-5 inline-flex items-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/12 px-5 py-2.5 shadow-inner">
                <lucide-icon [img]="flameIcon" class="h-5 w-5 text-amber-400" />
                <span class="font-mono text-base font-bold tabular-nums text-amber-400">
                  {{ modal.currentStreakDays }} {{ modal.currentStreakDays === 1 ? 'Day' : 'Days' }} Streak
                </span>
              </div>

              <!-- Next Weekly Golden Badge Milestone Preview -->
              @if (weeklyProgress(); as wp) {
                @if (hasRemainingWeekly(wp)) {
                  <div class="ls-stagger-3 mt-4 flex w-full items-center gap-3 rounded-xl border border-amber-500/25 bg-elevated/80 px-3.5 py-2.5 text-left">
                    <app-badge-emblem type="WEEKLY_GOLD" [earned]="true" [animated]="true" size="sm" />
                    <div class="min-w-0 flex-1">
                      <p class="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                        Next Weekly Milestone
                      </p>
                      <p class="mt-0.5 text-xs text-ink-muted">
                        {{ wp.remainingTasks }} more {{ wp.remainingTasks === 1 ? 'task' : 'tasks' }} this week to earn your Weekly Golden Badge!
                      </p>
                    </div>
                  </div>
                }
              }

              <button
                type="button"
                (click)="closed.emit()"
                class="ls-stagger-3 mt-5 inline-flex w-full items-center justify-center rounded-xl border border-accent-border bg-accent-soft px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:bg-accent/25"
              >
                Keep Going!
              </button>
            </div>
          }
        </div>
      </div>
    }
  `
})
export class CelebrationModalComponent {
  readonly celebration = input<TaskCelebration | null>(null);
  readonly userFirstName = input<string>('Rohan');
  readonly weeklyProgress = input<BadgeProgress | null>(null);
  readonly closed = output<void>();

  readonly closeIcon = X;
  readonly flameIcon = Flame;
  readonly sparklesIcon = Sparkles;
  readonly trophyIcon = Trophy;
  readonly checkCircleIcon = CheckCircle2;
  readonly dateIcon = CalendarCheck2;
  private readonly todayIso = toLocalIsoDate();

  readonly sparkles: CelebrationSpark[] = [
    { tx: '-115px', ty: '-75px', rot: '160deg', delay: '60ms', goldColor: '#fbbf24', dailyColor: '#34d399', size: '7px' },
    { tx: '115px', ty: '-70px', rot: '-160deg', delay: '90ms', goldColor: '#fde047', dailyColor: '#38bdf8', size: '7px' },
    { tx: '-128px', ty: '15px', rot: '220deg', delay: '120ms', goldColor: '#f59e0b', dailyColor: '#fbbf24', size: '6px' },
    { tx: '128px', ty: '18px', rot: '-210deg', delay: '140ms', goldColor: '#38bdf8', dailyColor: '#34d399', size: '6px' },
    { tx: '-88px', ty: '96px', rot: '140deg', delay: '160ms', goldColor: '#fde047', dailyColor: '#fbbf24', size: '7px' },
    { tx: '90px', ty: '92px', rot: '-150deg', delay: '180ms', goldColor: '#f59e0b', dailyColor: '#38bdf8', size: '7px' },
    { tx: '-38px', ty: '-122px', rot: '260deg', delay: '75ms', goldColor: '#fef08a', dailyColor: '#34d399', size: '6px' },
    { tx: '42px', ty: '-120px', rot: '-240deg', delay: '105ms', goldColor: '#fbbf24', dailyColor: '#fbbf24', size: '6px' },
    { tx: '-68px', ty: '-102px', rot: '195deg', delay: '190ms', goldColor: '#38bdf8', dailyColor: '#38bdf8', size: '5px' },
    { tx: '72px', ty: '-100px', rot: '-190deg', delay: '210ms', goldColor: '#fde047', dailyColor: '#34d399', size: '5px' },
    { tx: '0px', ty: '112px', rot: '180deg', delay: '150ms', goldColor: '#fbbf24', dailyColor: '#fbbf24', size: '6px' },
    { tx: '-102px', ty: '56px', rot: '-170deg', delay: '220ms', goldColor: '#fef08a', dailyColor: '#38bdf8', size: '5px' }
  ];

  readonly dailySparkles = this.sparkles.slice(0, 8);

  hasBadges(modal: TaskCelebration): boolean {
    return (modal.newlyEarnedBadges?.length ?? 0) > 0;
  }

  isTodayDate(dateStr?: string): boolean {
    return !dateStr || dateStr === this.todayIso;
  }

  isGold(modal: TaskCelebration): boolean {
    return modal.newlyEarnedBadges?.[0]?.badgeType === 'WEEKLY_GOLD';
  }

  hasRemainingWeekly(wp: BadgeProgress): boolean {
    return !wp.earned && wp.remainingTasks > 0;
  }

  sparkColor(spark: CelebrationSpark, modal: TaskCelebration): string {
    if (!this.hasBadges(modal)) return spark.dailyColor;
    return this.isGold(modal) ? spark.goldColor : '#e2e8f0';
  }

  modalBorderColor(modal: TaskCelebration): string {
    if (this.hasBadges(modal)) {
      return this.isGold(modal) ? 'rgba(245, 158, 11, 0.55)' : 'rgba(148, 163, 184, 0.55)';
    }
    return 'rgba(52, 211, 153, 0.35)';
  }

  modalTopAccent(modal: TaskCelebration): string {
    if (this.hasBadges(modal)) {
      return this.isGold(modal)
        ? 'linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.85), transparent)'
        : 'linear-gradient(90deg, transparent, rgba(226, 232, 240, 0.85), transparent)';
    }
    return 'linear-gradient(90deg, transparent, rgba(52, 211, 153, 0.75), rgba(251, 191, 36, 0.65), transparent)';
  }

  modalAura(modal: TaskCelebration): string {
    if (this.hasBadges(modal)) {
      return this.isGold(modal)
        ? 'radial-gradient(circle, rgba(245, 158, 11, 0.34), transparent 72%)'
        : 'radial-gradient(circle, rgba(203, 213, 225, 0.32), transparent 72%)';
    }
    return 'radial-gradient(circle, rgba(16, 185, 129, 0.28), transparent 72%)';
  }
}
