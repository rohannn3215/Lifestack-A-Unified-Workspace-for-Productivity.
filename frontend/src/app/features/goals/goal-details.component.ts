import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  ArrowLeft,
  Calendar,
  Check,
  Edit3,
  LucideAngularModule,
  Plus,
  Trash2,
  X
} from 'lucide-angular';
import { GoalItem, MilestoneItem } from '../../core/models/lifestack.models';
import { GoalApiService } from '../../core/services/goal-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-goal-details',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    LucideAngularModule,
    ProgressBarComponent
  ],
  template: `
    <div class="space-y-6">
      <a
        routerLink="/goals"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
      >
        <lucide-icon [img]="backIcon" class="h-3.5 w-3.5" />
        <span>Back to Goals</span>
      </a>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <div class="py-10 text-center text-xs text-ink-muted">
          Loading goal...
        </div>
      } @else {
        @if (goal(); as currentGoal) {
        <!-- Goal Summary (Hairline Section) -->
        <section class="border-b border-border pb-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span
                class="inline-flex text-[11px] font-semibold uppercase tracking-wider text-accent"
              >
                {{ currentGoal.status }}
              </span>
              <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink">
                {{ currentGoal.title }}
              </h2>
              @if (currentGoal.description) {
                <p class="mt-1.5 text-sm text-ink-muted">{{ currentGoal.description }}</p>
              }
            </div>

            <div class="text-right text-xs text-ink-faint">
              <div class="inline-flex items-center gap-1">
                <lucide-icon [img]="calendarIcon" class="h-3.5 w-3.5" />
                <span>
                  Target:
                  {{ currentGoal.targetDate ? (currentGoal.targetDate | date: 'MMM d, y') : 'Not set' }}
                </span>
              </div>
              <p class="mt-1">Created {{ currentGoal.createdAt | date: 'MMM d, y' }}</p>
            </div>
          </div>

          <div class="mt-5 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-ink-muted">
                @if (currentGoal.totalMilestones > 0) {
                  Weighted Progress ({{ currentGoal.completedWeight }} / {{ currentGoal.totalWeight }} weight)
                } @else {
                  No milestones added yet — add weighted milestones below to track progress.
                }
              </span>
              <span class="font-mono font-semibold text-accent">{{ currentGoal.progressPercentage }}%</span>
            </div>
            <app-progress-bar [value]="currentGoal.progressPercentage" />
          </div>
        </section>

        <!-- Add Milestone -->
        <section class="border-b border-border pb-6">
          <h3 class="text-sm font-semibold text-ink">
            {{ editingMilestoneId() ? 'Edit Milestone' : 'Add Milestone' }}
          </h3>

          <form
            [formGroup]="milestoneForm"
            (ngSubmit)="saveMilestone(currentGoal.id)"
            class="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div class="flex-1">
              <label class="block text-xs font-medium text-ink-muted">Milestone Title</label>
              <input
                type="text"
                formControlName="title"
                placeholder="Milestone title"
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
              />
            </div>

            <div class="w-full sm:w-28">
              <label class="block text-xs font-medium text-ink-muted">Weight</label>
              <input
                type="number"
                min="1"
                max="1000"
                formControlName="weight"
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
              />
            </div>

            <div class="flex items-center gap-2">
              @if (editingMilestoneId()) {
                <button
                  type="button"
                  (click)="cancelEditMilestone()"
                  class="rounded-md border border-border bg-elevated px-3 py-2 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
              }
              <button
                type="submit"
                [disabled]="saving() || milestoneForm.invalid"
                class="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-4 py-2 text-xs font-medium text-ink hover:border-accent hover:bg-accent/20 disabled:opacity-60"
              >
                <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
                <span>{{ editingMilestoneId() ? 'Update' : 'Add Milestone' }}</span>
              </button>
            </div>
          </form>
        </section>

        <!-- Milestones List -->
        <section>
          <h3 class="border-b border-border pb-3 text-sm font-semibold text-ink">
            Milestones ({{ currentGoal.completedMilestones }}/{{ currentGoal.totalMilestones }})
          </h3>

          @if (currentGoal.milestones.length === 0) {
            <p class="mt-3 text-xs text-ink-muted">No milestones yet.</p>
          } @else {
            <div class="divide-y divide-border">
              @for (m of currentGoal.milestones; track m.id) {
                <div class="flex items-center justify-between gap-3 py-3.5">
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      (click)="toggleMilestone(currentGoal.id, m)"
                      class="flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors"
                      [class]="
                        m.isCompleted
                          ? 'border-accent bg-accent text-white'
                          : 'border-border-strong bg-transparent text-transparent hover:border-accent'
                      "
                    >
                      <lucide-icon [img]="checkIcon" class="h-3 w-3" />
                    </button>

                    <div>
                      <p
                        class="text-sm font-medium"
                        [class]="m.isCompleted ? 'text-ink-faint line-through' : 'text-ink'"
                      >
                        {{ m.title }}
                      </p>
                      <span class="text-xs text-ink-faint">Weight: {{ m.weight }}</span>
                    </div>
                  </div>

                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      (click)="startEditMilestone(m)"
                      title="Edit milestone"
                      class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                    >
                      <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      (click)="deleteMilestone(currentGoal.id, m.id)"
                      title="Delete milestone"
                      class="rounded p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <lucide-icon [img]="trashIcon" class="h-3.5 w-3.5" />
                    </button>
                  </div>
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
export class GoalDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly goalApi = inject(GoalApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly backIcon = ArrowLeft;
  readonly calendarIcon = Calendar;
  readonly plusIcon = Plus;
  readonly checkIcon = Check;
  readonly editIcon = Edit3;
  readonly trashIcon = Trash2;
  readonly closeIcon = X;

  readonly goal = signal<GoalItem | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly editingMilestoneId = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly milestoneForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    weight: [1, [Validators.required, Validators.min(1), Validators.max(1000)]]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadGoal(id);
    }
  }

  loadGoal(id: string, showLoader = true): void {
    const cacheKey = `goals:detail:${id}`;
    const cached = this.tabCache.get<GoalItem>(cacheKey);
    if (cached) {
      this.goal.set(cached);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.goalApi.getGoalById(id).subscribe({
      next: (data) => {
        this.tabCache.set(cacheKey, data);
        this.goal.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Goal not found.');
        }
      }
    });
  }

  saveMilestone(goalId: string): void {
    if (this.milestoneForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const { title, weight } = this.milestoneForm.getRawValue();
    const editingId = this.editingMilestoneId();

    const obs = editingId
      ? this.goalApi.updateMilestone(editingId, { title, weight })
      : this.goalApi.addMilestone(goalId, { title, weight });

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEditMilestone();
        this.loadGoal(goalId, false);
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not save milestone.');
      }
    });
  }

  startEditMilestone(milestone: MilestoneItem): void {
    this.editingMilestoneId.set(milestone.id);
    this.milestoneForm.reset({
      title: milestone.title,
      weight: milestone.weight
    });
  }

  cancelEditMilestone(): void {
    this.editingMilestoneId.set(null);
    this.milestoneForm.reset({ title: '', weight: 1 });
  }

  toggleMilestone(_goalId: string, milestone: MilestoneItem): void {
    const previousCompleted = milestone.isCompleted;
    const nextCompleted = !previousCompleted;
    this.errorMessage.set(null);

    const current = this.goal();
    if (current) {
      const nextMilestones = current.milestones.map((m) =>
        m.id === milestone.id ? { ...m, isCompleted: nextCompleted } : m
      );
      this.goal.set(this.rebuildGoal(current, nextMilestones));
    }

    this.goalApi
      .updateMilestone(milestone.id, { isCompleted: nextCompleted })
      .subscribe({
        next: (updatedMilestone) => {
          const latest = this.goal();
          if (latest) {
            const merged = latest.milestones.map((m) =>
              m.id === updatedMilestone.id ? updatedMilestone : m
            );
            const rebuilt = this.rebuildGoal(latest, merged);
            this.goal.set(rebuilt);
            this.tabCache.set(`goals:detail:${latest.id}`, rebuilt);
            this.tabCache.deletePrefix('goals:ALL');
            this.tabCache.deletePrefix('goals:ACTIVE');
            this.tabCache.deletePrefix('goals:COMPLETED');
            this.tabCache.deletePrefix('goals:ARCHIVED');
            this.tabCache.deletePrefix('dashboard:');
          }
        },
        error: () => {
          const latest = this.goal();
          if (latest) {
            const reverted = latest.milestones.map((m) =>
              m.id === milestone.id ? { ...m, isCompleted: previousCompleted } : m
            );
            this.goal.set(this.rebuildGoal(latest, reverted));
          }
          this.errorMessage.set('Could not update milestone.');
        }
      });
  }

  deleteMilestone(goalId: string, milestoneId: string): void {
    this.goalApi.deleteMilestone(milestoneId).subscribe({
      next: () => this.loadGoal(goalId, false),
      error: () => this.errorMessage.set('Could not delete milestone.')
    });
  }

  private rebuildGoal(goal: GoalItem, nextMilestones: MilestoneItem[]): GoalItem {
    const totalMilestones = nextMilestones.length;
    const completedMilestones = nextMilestones.filter((m) => m.isCompleted).length;
    const totalWeight = nextMilestones.reduce((sum, m) => sum + m.weight, 0);
    const completedWeight = nextMilestones
      .filter((m) => m.isCompleted)
      .reduce((sum, m) => sum + m.weight, 0);
    const progressPercentage =
      totalWeight > 0 ? Math.round((completedWeight * 100) / totalWeight) : 0;
    return {
      ...goal,
      milestones: nextMilestones,
      totalMilestones,
      completedMilestones,
      totalWeight,
      completedWeight,
      progressPercentage
    };
  }
}
