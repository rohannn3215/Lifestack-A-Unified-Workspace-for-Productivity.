import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Flame, LucideAngularModule, Sparkles, X } from 'lucide-angular';
import { BadgeProgress, TaskCelebration } from '../../core/models/lifestack.models';
import { BadgeEmblemComponent } from './badge-emblem.component';

@Component({
  selector: 'app-celebration-modal',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, BadgeEmblemComponent],
  template: `
    @if (celebration(); as modal) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        data-testid="celebration-modal"
        (click)="closed.emit()"
      >
        <div
          class="ls-pop-in relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-surface p-6 text-center shadow-2xl sm:p-8"
          [style.border-color]="hasBadges(modal) ? 'rgba(245, 158, 11, 0.5)' : null"
          (click)="$event.stopPropagation()"
        >
          <div
            class="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full blur-[70px]"
            [style.background]="
              hasBadges(modal)
                ? 'radial-gradient(circle, rgba(245, 158, 11, 0.32), transparent 72%)'
                : 'radial-gradient(circle, rgba(61, 125, 143, 0.30), transparent 72%)'
            "
          ></div>

          <button
            type="button"
            (click)="closed.emit()"
            class="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
            aria-label="Close celebration"
          >
            <lucide-icon [img]="closeIcon" class="h-4 w-4" />
          </button>

          @if (hasBadges(modal)) {
            <div class="relative flex flex-col items-center">
              <app-badge-emblem
                [type]="modal.newlyEarnedBadges[0].badgeType"
                [earned]="true"
                [animated]="true"
                size="xl"
              />
              <div class="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                <lucide-icon [img]="sparklesIcon" class="h-3.5 w-3.5" />
                <span>Badge Unlocked</span>
              </div>
              <h3 class="mt-3 text-xl font-semibold tracking-tight text-ink">
                Congratulations, {{ userFirstName() }}!
              </h3>
              <p class="mt-1.5 text-sm font-medium text-amber-500">
                You earned your {{ modal.newlyEarnedBadges[0].title }}!
              </p>
              @if (modal.newlyEarnedBadges[0].subtitle) {
                <p class="mt-1 text-xs text-ink-muted">{{ modal.newlyEarnedBadges[0].subtitle }}</p>
              }
              @if (modal.dayCompleted) {
                <div class="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-elevated px-3.5 py-1.5 text-xs">
                  <lucide-icon [img]="flameIcon" class="h-3.5 w-3.5 text-amber-500 ls-streak-bump" />
                  <span class="font-medium text-ink">
                    Today completed · {{ modal.currentStreakDays }} day streak
                  </span>
                </div>
              }

              <div class="mt-6 flex w-full gap-2.5">
                <a
                  routerLink="/badges"
                  (click)="closed.emit()"
                  class="inline-flex flex-1 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-500 transition-colors hover:bg-amber-500/25"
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
            <div class="relative flex flex-col items-center">
              <div class="ls-badge-float flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/15 text-amber-500">
                <lucide-icon [img]="flameIcon" class="h-8 w-8" />
              </div>
              <div class="mt-4 inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-hover">
                <lucide-icon [img]="sparklesIcon" class="h-3.5 w-3.5" />
                <span>Daily Goal Complete</span>
              </div>
              <h3 class="mt-3 text-xl font-semibold tracking-tight text-ink">
                Congratulations, {{ userFirstName() }}!
              </h3>
              <p class="mt-1.5 text-sm text-ink-muted">
                You have completed today's tasks!
              </p>

              <div class="ls-streak-bump mt-5 inline-flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2">
                <lucide-icon [img]="flameIcon" class="h-4 w-4 text-amber-500" />
                <span class="font-mono text-base font-bold text-amber-500">
                  {{ modal.currentStreakDays }} {{ modal.currentStreakDays === 1 ? 'Day' : 'Days' }} Streak
                </span>
              </div>

              @if (weeklyProgress(); as wp) {
                @if (hasRemainingWeekly(wp)) {
                  <p class="mt-4 text-xs text-ink-faint">
                    {{ wp.remainingTasks }} more {{ wp.remainingTasks === 1 ? 'task' : 'tasks' }} this week to earn your Weekly Golden Badge!
                  </p>
                }
              }

              <button
                type="button"
                (click)="closed.emit()"
                class="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-accent-border bg-accent-soft px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-accent/25"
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

  hasBadges(modal: TaskCelebration): boolean {
    return (modal.newlyEarnedBadges?.length ?? 0) > 0;
  }

  hasRemainingWeekly(wp: BadgeProgress): boolean {
    return !wp.earned && wp.remainingTasks > 0;
  }
}
