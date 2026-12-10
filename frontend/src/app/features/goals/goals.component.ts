import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ArrowUpRight,
  Calendar,
  Edit3,
  LucideAngularModule,
  Plus,
  Trash2,
  X
} from 'lucide-angular';
import { GoalItem, GoalStatus } from '../../core/models/lifestack.models';
import { GoalApiService } from '../../core/services/goal-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-goals',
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
      <!-- Header & Filter (Clean Hairline Bar) -->
      <section class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div class="inline-flex items-center gap-1">
          @for (tab of statusTabs; track tab.label) {
            <button
              type="button"
              (click)="selectStatus(tab.value)"
              class="rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors"
              [class]="
                activeStatus() === tab.value
                  ? 'bg-accent-soft text-accent-hover'
                  : 'text-ink-muted hover:bg-elevated hover:text-ink'
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <button
          type="button"
          (click)="openCreateForm()"
          class="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20"
        >
          <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
          <span>New Goal</span>
        </button>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      <!-- Create / Edit Form -->
      @if (formOpen()) {
        <section class="border-b border-border pb-6">
          <div class="flex items-center justify-between pb-3">
            <h3 class="text-sm font-semibold text-ink">
              {{ editingId() ? 'Edit Goal' : 'Create Goal' }}
            </h3>
            <button
              type="button"
              (click)="closeForm()"
              class="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink"
            >
              <lucide-icon [img]="closeIcon" class="h-4 w-4" />
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="saveGoal()" class="mt-2 space-y-4">
            <div class="grid gap-4 sm:grid-cols-3">
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-ink-muted">Title</label>
                <input
                  type="text"
                  formControlName="title"
                  placeholder="Goal title"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-ink-muted">Target Date</label>
                <input
                  type="date"
                  formControlName="targetDate"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="block text-xs font-medium text-ink-muted">Status</label>
                <select
                  formControlName="status"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-ink-muted">Description</label>
              <textarea
                formControlName="description"
                rows="3"
                placeholder="Describe your goal..."
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
              ></textarea>
            </div>

            <div class="flex justify-end gap-2">
              <button
                type="button"
                (click)="closeForm()"
                class="rounded-md border border-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="saving() || form.invalid"
                class="rounded-md border border-accent-border bg-accent-soft px-4 py-1.5 text-xs font-medium text-ink hover:bg-accent/25 disabled:opacity-60"
              >
                {{ saving() ? 'Saving...' : editingId() ? 'Save Changes' : 'Create Goal' }}
              </button>
            </div>
          </form>
        </section>
      }

      <!-- Goals Grid (Clean Hairline Items) -->
      @if (loading()) {
        <div class="py-10 text-center text-xs text-ink-muted">
          Loading goals...
        </div>
      } @else if (goals().length === 0) {
        <div class="py-12 text-center">
          <p class="text-sm font-medium text-ink">No goals found</p>
          <p class="mt-1 text-xs text-ink-muted">Create a long-term goal and break it down into weighted milestones.</p>
        </div>
      } @else {
        <div class="grid gap-x-8 gap-y-6 md:grid-cols-2">
          @for (goal of goals(); track goal.id) {
            <article class="flex flex-col justify-between border-b border-border pb-5">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <span
                      class="inline-flex text-[10px] font-semibold uppercase tracking-wider"
                      [class]="
                        goal.status === 'COMPLETED'
                          ? 'text-emerald-400'
                          : goal.status === 'ACTIVE'
                            ? 'text-accent'
                            : 'text-ink-faint'
                      "
                    >
                      {{ goal.status }}
                    </span>
                    <a
                      [routerLink]="['/goals', goal.id]"
                      class="mt-1.5 flex items-center gap-1 text-base font-semibold text-ink hover:text-accent"
                    >
                      <span class="truncate">{{ goal.title }}</span>
                      <lucide-icon [img]="arrowIcon" class="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </div>

                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      (click)="openEditForm(goal)"
                      title="Edit goal"
                      class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                    >
                      <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      (click)="deleteGoal(goal)"
                      title="Delete goal"
                      class="rounded p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <lucide-icon [img]="trashIcon" class="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                @if (goal.description) {
                  <p class="mt-2 line-clamp-2 text-xs text-ink-muted">{{ goal.description }}</p>
                }
              </div>

              <div class="mt-4 space-y-2 pt-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-ink-muted">
                    @if (goal.totalMilestones > 0) {
                      {{ goal.completedMilestones }}/{{ goal.totalMilestones }} milestones ·
                      {{ goal.completedWeight }}/{{ goal.totalWeight }} weight
                    } @else {
                      No milestones yet
                    }
                  </span>
                  <span class="font-mono font-medium text-ink">{{ goal.progressPercentage }}%</span>
                </div>

                <app-progress-bar [value]="goal.progressPercentage" />

                <div class="flex items-center justify-between text-[11px] text-ink-faint">
                  <span class="inline-flex items-center gap-1">
                    <lucide-icon [img]="calendarIcon" class="h-3 w-3" />
                    {{ goal.targetDate ? (goal.targetDate | date: 'MMM d, y') : 'No target date' }}
                  </span>
                  <a [routerLink]="['/goals', goal.id]" class="font-medium text-accent hover:underline">
                    Manage milestones
                  </a>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class GoalsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly goalApi = inject(GoalApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly arrowIcon = ArrowUpRight;
  readonly editIcon = Edit3;
  readonly trashIcon = Trash2;
  readonly calendarIcon = Calendar;

  readonly activeStatus = signal<GoalStatus | null>(null);
  readonly goals = signal<GoalItem[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly formOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly statusTabs: ReadonlyArray<{ label: string; value: GoalStatus | null }> = [
    { label: 'All', value: null },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Archived', value: 'ARCHIVED' }
  ];

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    targetDate: [''],
    status: ['ACTIVE' as GoalStatus, [Validators.required]]
  });

  ngOnInit(): void {
    this.loadGoals();
  }

  selectStatus(status: GoalStatus | null): void {
    this.activeStatus.set(status);
    this.loadGoals();
  }

  loadGoals(showLoader = true): void {
    const status = this.activeStatus();
    const cacheKey = `goals:${status ?? 'ALL'}`;
    const cached = this.tabCache.get<GoalItem[]>(cacheKey);
    if (cached) {
      this.goals.set(cached);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.goalApi.getGoals(status ?? undefined).subscribe({
      next: (data) => {
        this.tabCache.set(cacheKey, data);
        this.goals.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Failed to load goals.');
        }
      }
    });
  }

  openCreateForm(): void {
    this.editingId.set(null);
    this.form.reset({
      title: '',
      description: '',
      targetDate: '',
      status: 'ACTIVE'
    });
    this.formOpen.set(true);
  }

  openEditForm(goal: GoalItem): void {
    this.editingId.set(goal.id);
    this.form.reset({
      title: goal.title,
      description: goal.description ?? '',
      targetDate: goal.targetDate ?? '',
      status: goal.status
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
  }

  saveGoal(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      title: raw.title,
      description: raw.description || null,
      targetDate: raw.targetDate || null,
      status: raw.status
    };

    const id = this.editingId();
    const obs = id ? this.goalApi.updateGoal(id, payload) : this.goalApi.createGoal(payload);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.tabCache.deletePrefix('goals:');
        this.tabCache.deletePrefix('dashboard:');
        this.loadGoals(false);
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not save goal.');
      }
    });
  }

  deleteGoal(goal: GoalItem): void {
    this.goalApi.deleteGoal(goal.id).subscribe({
      next: () => {
        this.tabCache.deletePrefix('goals:');
        this.tabCache.deletePrefix('dashboard:');
        this.loadGoals(false);
      },
      error: () => this.errorMessage.set('Could not delete goal.')
    });
  }
}
