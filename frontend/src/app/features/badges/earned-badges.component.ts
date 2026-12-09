import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Award, CalendarCheck2, CheckSquare, LucideAngularModule, Sparkles } from 'lucide-angular';
import { BadgeApiService } from '../../core/services/badge-api.service';
import { toLocalIsoDate } from '../../core/utils/date.utils';
import { BadgeEmblemComponent } from '../../shared/components/badge-emblem.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-earned-badges',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule, BadgeEmblemComponent, ProgressBarComponent],
  template: `
    <div class="space-y-8">
      <!-- Top Summary Header -->
      <section class="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <div class="flex items-center gap-2 text-accent">
            <lucide-icon [img]="awardIcon" class="h-4 w-4" />
            <span class="text-[11px] font-semibold uppercase tracking-[0.16em]">Milestones & Achievements</span>
          </div>
          <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink">Earned Badges</h2>
          <p class="mt-0.5 text-xs text-ink-muted">
            Complete all weekly tasks for a Golden Badge and finish every task by month end for a Platinum Badge.
          </p>
        </div>

        <a
          routerLink="/tasks"
          class="inline-flex items-center gap-1.5 self-start rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20 sm:self-auto"
        >
          <lucide-icon [img]="tasksIcon" class="h-3.5 w-3.5 text-accent" />
          <span>Go to Daily Tasks</span>
        </a>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading() && !overview()) {
        <div class="py-12 text-center text-xs text-ink-muted">Loading your badges...</div>
      } @else {
        @if (overview(); as data) {
        <!-- Active Weekly & Monthly Badge Trackers -->
        <div class="grid gap-6 border-b border-border pb-7 md:grid-cols-2">
          <!-- Weekly Golden Badge Progress -->
          <article class="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-elevated/70 p-5">
            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                <app-badge-emblem
                  type="WEEKLY_GOLD"
                  [earned]="data.weeklyProgress.earned"
                  [animated]="data.weeklyProgress.earned"
                  size="lg"
                />
                <div>
                  <span class="text-[10px] font-semibold uppercase tracking-wider text-amber-500">
                    Weekly Golden Badge
                  </span>
                  <h3 class="mt-0.5 text-sm font-semibold text-ink">
                    {{ data.weeklyProgress.label }}
                  </h3>
                  <p class="mt-1 text-xs text-ink-muted">
                    @if (data.weeklyProgress.earned) {
                      Completed all {{ data.weeklyProgress.plannedTasks }} tasks this week!
                    } @else if (data.weeklyProgress.plannedTasks === 0) {
                      No tasks planned this week yet.
                    } @else {
                      {{ data.weeklyProgress.remainingTasks }}
                      {{ data.weeklyProgress.remainingTasks === 1 ? 'task' : 'tasks' }} left to unlock
                    }
                  </p>
                </div>
              </div>

              <span class="font-mono text-lg font-semibold text-amber-500">
                {{ data.totalGoldenBadges }}
              </span>
            </div>

            <div class="mt-4">
              <div class="mb-1.5 flex items-center justify-between text-[11px] text-ink-faint">
                <span>Weekly Progress</span>
                <span class="font-mono text-ink">
                  {{ pct(data.weeklyProgress.completedTasks, data.weeklyProgress.plannedTasks) }}%
                </span>
              </div>
              <app-progress-bar
                [value]="pct(data.weeklyProgress.completedTasks, data.weeklyProgress.plannedTasks)"
              />
            </div>
          </article>

          <!-- Monthly Platinum Badge Progress -->
          <article class="relative overflow-hidden rounded-2xl border border-slate-400/25 bg-elevated/70 p-5">
            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                <app-badge-emblem
                  type="MONTHLY_PLATINUM"
                  [earned]="data.monthlyProgress.earned"
                  [animated]="data.monthlyProgress.earned"
                  size="lg"
                />
                <div>
                  <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Monthly Platinum Badge
                  </span>
                  <h3 class="mt-0.5 text-sm font-semibold text-ink">
                    {{ data.monthlyProgress.label }}
                  </h3>
                  <p class="mt-1 text-xs text-ink-muted">
                    @if (data.monthlyProgress.earned) {
                      Unlocked for completing {{ data.monthlyProgress.plannedTasks }} monthly tasks!
                    } @else if (data.monthlyProgress.plannedTasks === 0) {
                      Complete planned tasks through month end to unlock.
                    } @else {
                      {{ data.monthlyProgress.remainingTasks }}
                      {{ data.monthlyProgress.remainingTasks === 1 ? 'task' : 'tasks' }} remaining · Awarded on month end
                    }
                  </p>
                </div>
              </div>

              <span class="font-mono text-lg font-semibold text-slate-300 dark:text-slate-200">
                {{ data.totalPlatinumBadges }}
              </span>
            </div>

            <div class="mt-4">
              <div class="mb-1.5 flex items-center justify-between text-[11px] text-ink-faint">
                <span>Monthly Progress</span>
                <span class="font-mono text-ink">
                  {{ pct(data.monthlyProgress.completedTasks, data.monthlyProgress.plannedTasks) }}%
                </span>
              </div>
              <app-progress-bar
                [value]="pct(data.monthlyProgress.completedTasks, data.monthlyProgress.plannedTasks)"
              />
            </div>
          </article>
        </div>

        <!-- Earned Badges Collection -->
        <section>
          <div class="flex items-center justify-between border-b border-border pb-3">
            <div class="flex items-center gap-2">
              <lucide-icon [img]="sparklesIcon" class="h-4 w-4 text-accent" />
              <h3 class="text-sm font-semibold text-ink">
                Badge Collection ({{ data.badges.length }})
              </h3>
            </div>
          </div>

          @if (data.badges.length === 0) {
            <div class="py-12 text-center">
              <div class="flex justify-center gap-4">
                <app-badge-emblem type="WEEKLY_GOLD" [earned]="false" size="lg" />
                <app-badge-emblem type="MONTHLY_PLATINUM" [earned]="false" size="lg" />
              </div>
              <p class="mt-4 text-sm font-medium text-ink">No badges earned yet</p>
              <p class="mt-1 text-xs text-ink-muted">
                Complete all tasks in your current week to unlock your first Weekly Golden Badge!
              </p>
            </div>
          } @else {
            <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              @for (badge of data.badges; track badge.id) {
                <article
                  class="flex items-center gap-4 rounded-xl border border-border bg-elevated/60 p-4 transition-colors hover:border-accent-border"
                >
                  <app-badge-emblem
                    [type]="badge.badgeType"
                    [earned]="true"
                    [animated]="true"
                    size="md"
                  />
                  <div class="min-w-0 flex-1">
                    <span
                      class="text-[10px] font-semibold uppercase tracking-wider"
                      [class]="badge.badgeType === 'WEEKLY_GOLD' ? 'text-amber-500' : 'text-slate-400'"
                    >
                      {{ badge.badgeType === 'WEEKLY_GOLD' ? 'Golden Weekly' : 'Platinum Monthly' }}
                    </span>
                    <h4 class="truncate text-sm font-semibold text-ink">{{ badge.title }}</h4>
                    @if (badge.subtitle) {
                      <p class="mt-0.5 text-xs text-ink-muted">{{ badge.subtitle }}</p>
                    }
                    <div class="mt-1.5 flex items-center gap-1.5 text-[11px] text-ink-faint">
                      <lucide-icon [img]="dateIcon" class="h-3 w-3" />
                      <span>Earned {{ badge.earnedAt | date: 'MMM d, y' }}</span>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        </section>
        }
      }
    </div>
  `
})
export class EarnedBadgesComponent implements OnInit {
  private readonly badgeApi = inject(BadgeApiService);

  readonly awardIcon = Award;
  readonly tasksIcon = CheckSquare;
  readonly sparklesIcon = Sparkles;
  readonly dateIcon = CalendarCheck2;

  readonly overview = this.badgeApi.overview;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loading.set(true);
    this.badgeApi.getOverview(toLocalIsoDate()).subscribe({
      next: () => this.loading.set(false),
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load earned badges.');
      }
    });
  }

  pct(completed: number, planned: number): number {
    if (planned <= 0) return 0;
    return Math.min(100, Math.round((completed * 100) / planned));
  }
}
