import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Ban,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Flame,
  LucideAngularModule,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  Trash2,
  X
} from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import {
  TaskCelebration,
  TaskItem,
  TaskPriority,
  TaskStatus,
  TaskSummary
} from '../../core/models/lifestack.models';
import { BadgeApiService } from '../../core/services/badge-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { TaskApiService } from '../../core/services/task-api.service';
import { addDays, toLocalIsoDate } from '../../core/utils/date.utils';
import { BadgeEmblemComponent } from '../../shared/components/badge-emblem.component';
import { CelebrationModalComponent } from '../../shared/components/celebration-modal.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { MarkdownPipe } from '../../shared/pipes/markdown.pipe';

type DateViewTab = 'previous' | 'today' | 'upcoming' | 'custom';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    BadgeEmblemComponent,
    CelebrationModalComponent,
    ProgressBarComponent,
    MarkdownPipe
  ],
  template: `
    <div class="space-y-6">
      <!-- Top Summary & Actions (Clean Hairline Section) -->
      <section class="border-b border-border pb-5">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-base font-semibold tracking-tight text-ink">Daily Tasks</h2>
            <p class="mt-0.5 text-xs text-ink-muted">
              {{ summary().completedTasks }} of {{ summary().plannedTasks }} planned tasks completed
              @if (summary().cancelledTasks > 0) {
                <span> · {{ summary().cancelledTasks }} cancelled (excluded)</span>
              }
            </p>
          </div>

          <button
            type="button"
            (click)="openCreateForm()"
            class="inline-flex items-center gap-1.5 self-start rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20 sm:self-auto"
          >
            <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
            <span>New Task</span>
          </button>
        </div>

        <div class="mt-4 flex items-center gap-3">
          <app-progress-bar [value]="summary().completionPercentage" class="flex-1" />
          <span class="w-12 text-right font-mono text-xs font-medium text-accent">
            {{ summary().completionPercentage }}%
          </span>
        </div>

        <!-- Exciting Animated Weekly Golden Badge Banner -->
        @if (badgeApi.overview()?.weeklyProgress; as wp) {
          <a
            routerLink="/badges"
            data-testid="weekly-badge-banner"
            class="group relative mt-4 flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent px-4 py-2.5 transition-colors hover:border-amber-400/60"
          >
            <div class="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                class="ls-banner-glint h-full w-full"
                style="background: linear-gradient(105deg, transparent 36%, rgba(252, 211, 77, 0.26) 50%, transparent 64%);"
              ></div>
            </div>
            <div class="relative flex min-w-0 items-center gap-3">
              <app-badge-emblem type="WEEKLY_GOLD" [earned]="true" [animated]="true" size="sm" />
              <div class="min-w-0">
                <p class="truncate text-xs font-semibold text-ink sm:text-[13px]">
                  @if (wp.earned) {
                    {{ userFirstName() }}, you earned this week's Golden Badge!!
                  } @else if (wp.plannedTasks === 0) {
                    {{ userFirstName() }}, plan weekly tasks to unlock your Weekly Golden Badge!
                  } @else {
                    {{ userFirstName() }}, you are {{ wp.remainingTasks }}
                    {{ wp.remainingTasks === 1 ? 'task' : 'tasks' }} away from earning a Weekly Golden Badge!!
                  }
                </p>
                <p class="text-[11px] text-ink-muted">
                  {{ wp.label }} · {{ wp.completedTasks }}/{{ wp.plannedTasks }} completed
                </p>
              </div>
            </div>
            <span class="relative hidden shrink-0 text-[11px] font-medium text-amber-500 group-hover:underline sm:inline">
              View Badges
            </span>
          </a>
        }
      </section>

      <!-- Filters -->
      <section class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div class="inline-flex flex-wrap items-center gap-1">
          @for (tab of viewTabs; track tab.key) {
            <button
              type="button"
              (click)="selectView(tab.key)"
              class="rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors"
              [class]="
                activeView() === tab.key
                  ? 'bg-accent-soft text-accent-hover'
                  : 'text-ink-muted hover:bg-elevated hover:text-ink'
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            (click)="shiftDate(-1)"
            aria-label="Previous day"
            title="Previous day"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-elevated text-ink-muted transition-colors hover:border-accent-border hover:text-ink"
          >
            <lucide-icon [img]="prevIcon" class="h-3.5 w-3.5" />
          </button>

          <input
            type="date"
            [ngModel]="selectedDate()"
            (ngModelChange)="onDateChange($event)"
            aria-label="Filter by date"
            class="rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs text-ink focus:border-accent-border focus:outline-none"
          />

          <button
            type="button"
            (click)="shiftDate(1)"
            aria-label="Next day"
            title="Next day"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-elevated text-ink-muted transition-colors hover:border-accent-border hover:text-ink"
          >
            <lucide-icon [img]="nextIcon" class="h-3.5 w-3.5" />
          </button>
        </div>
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
              {{ editingTaskId() ? 'Edit Task' : 'Create Task' }}
            </h3>
            <button
              type="button"
              (click)="closeForm()"
              class="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink"
              aria-label="Close task form"
            >
              <lucide-icon [img]="closeIcon" class="h-4 w-4" />
            </button>
          </div>

          <form [formGroup]="taskForm" (ngSubmit)="saveTask()" class="mt-2 space-y-4">
            <div class="grid gap-4 sm:grid-cols-3">
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-ink-muted">Title</label>
                <input
                  type="text"
                  formControlName="title"
                  placeholder="Task title"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-ink-muted">Date</label>
                <input
                  type="date"
                  formControlName="taskDate"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="block text-xs font-medium text-ink-muted">Priority</label>
                <select
                  formControlName="priority"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <div class="flex items-end">
                <label
                  class="flex w-full cursor-pointer items-center gap-2.5 rounded-md border border-border bg-elevated px-3 py-2 text-xs text-ink transition-colors hover:border-accent-border"
                >
                  <input
                    type="checkbox"
                    formControlName="isDaily"
                    class="h-4 w-4 rounded border-border-strong accent-accent"
                  />
                  <div class="min-w-0">
                    <span class="block font-medium text-ink">Daily task (Show every day)</span>
                    <span class="block text-[11px] text-ink-faint">Automatically appears every day from this date onward</span>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between">
                <label class="block text-xs font-medium text-ink-muted">
                  Description (Markdown supported)
                </label>
                <button
                  type="button"
                  (click)="previewMarkdown.set(!previewMarkdown())"
                  class="text-xs font-medium text-accent hover:underline"
                >
                  {{ previewMarkdown() ? 'Edit Markdown' : 'Preview Markdown' }}
                </button>
              </div>
              @if (!previewMarkdown()) {
                <textarea
                  formControlName="description"
                  rows="4"
                  placeholder="Add Markdown notes..."
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 font-mono text-xs text-ink focus:border-accent-border focus:outline-none"
                ></textarea>
              } @else {
                <div
                  class="prose prose-sm dark:prose-invert mt-1 min-h-[96px] max-w-none rounded-md border border-border bg-elevated p-3 text-sm text-ink"
                  [innerHTML]="taskForm.controls.description.value | markdown"
                ></div>
              }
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
                [disabled]="saving() || taskForm.invalid"
                class="rounded-md border border-accent-border bg-accent-soft px-4 py-1.5 text-xs font-medium text-ink hover:bg-accent/25 disabled:opacity-60"
              >
                {{ saving() ? 'Saving...' : editingTaskId() ? 'Save Changes' : 'Create Task' }}
              </button>
            </div>
          </form>
        </section>
      }

      <!-- Task List (Clean Hairline Rows) -->
      @if (loading()) {
        <div class="py-10 text-center text-xs text-ink-muted">
          Loading tasks...
        </div>
      } @else if (tasks().length === 0) {
        <div class="py-12 text-center">
          <p class="text-sm font-medium text-ink">No tasks match this view</p>
          <p class="mt-1 text-xs text-ink-muted">Create a new task or adjust your date and status filters.</p>
        </div>
      } @else {
        <div class="divide-y divide-border">
          @for (task of tasks(); track task.id) {
            <article class="py-4 transition-colors hover:bg-elevated/50">
              <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div class="flex items-start gap-3">
                  <button
                    type="button"
                    (click)="toggleComplete(task)"
                    [title]="task.status === 'COMPLETED' ? 'Mark as pending' : 'Mark as completed'"
                    class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors"
                    [class]="
                      task.status === 'COMPLETED'
                        ? 'border-accent bg-accent text-white'
                        : 'border-border-strong bg-transparent text-transparent hover:border-accent'
                    "
                  >
                    <lucide-icon [img]="checkIcon" class="h-3 w-3" />
                  </button>

                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3
                        class="text-sm font-medium"
                        [class]="
                          task.status === 'COMPLETED' || task.status === 'CANCELLED'
                            ? 'text-ink-faint line-through'
                            : 'text-ink'
                        "
                      >
                        {{ task.title }}
                      </h3>

                      <span
                        class="rounded border px-1.5 py-0.5 text-[10px] font-medium"
                        [class]="priorityBadgeClass(task.priority)"
                      >
                        {{ task.priority }}
                      </span>

                      @if (task.isDaily) {
                        <span
                          class="inline-flex items-center gap-1 rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent-hover"
                          title="Repeats every day"
                        >
                          <lucide-icon [img]="repeatIcon" class="h-2.5 w-2.5" />
                          <span>Daily</span>
                        </span>
                      }

                      @if (task.status === 'CANCELLED') {
                        <span class="text-[10px] font-medium uppercase tracking-wider text-ink-faint">
                          CANCELLED
                        </span>
                      }
                    </div>

                    <div class="mt-1 flex items-center gap-2 text-xs text-ink-faint">
                      <lucide-icon [img]="calendarIcon" class="h-3 w-3" />
                      <span>{{ task.taskDate | date: 'EEE, MMM d, y' }}</span>
                    </div>

                    @if (task.description) {
                      <div
                        class="mt-2 border-l-2 border-border pl-3 text-xs leading-relaxed text-ink-muted [&_code]:font-mono [&_ul]:list-disc [&_ul]:pl-4"
                        [innerHTML]="task.description | markdown"
                      ></div>
                    }
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex flex-wrap items-center gap-1.5 self-end sm:self-start">
                  @if (task.status === 'PENDING') {
                    @if (reschedulingId() === task.id) {
                      <div class="flex items-center gap-1">
                        <input
                          type="date"
                          [ngModel]="rescheduleDate()"
                          (ngModelChange)="rescheduleDate.set($event)"
                          class="rounded border border-border bg-elevated px-2 py-1 text-xs text-ink"
                        />
                        <button
                          type="button"
                          (click)="confirmReschedule(task)"
                          class="rounded border border-accent-border bg-accent-soft px-2 py-1 text-xs font-medium text-ink hover:bg-accent/25"
                        >
                          Move
                        </button>
                        <button
                          type="button"
                          (click)="reschedulingId.set(null)"
                          class="rounded px-1.5 py-1 text-xs text-ink-muted hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    } @else {
                      <button
                        type="button"
                        (click)="startReschedule(task)"
                        title="Reschedule task"
                        class="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-ink-muted hover:bg-elevated hover:text-ink"
                      >
                        <lucide-icon [img]="rescheduleIcon" class="h-3 w-3" />
                        <span>Reschedule</span>
                      </button>
                    }

                    <button
                      type="button"
                      (click)="setStatus(task, 'CANCELLED')"
                      title="Cancel task"
                      class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                    >
                      <lucide-icon [img]="cancelIcon" class="h-3.5 w-3.5" />
                    </button>
                  }

                  <button
                    type="button"
                    (click)="openEditForm(task)"
                    title="Edit task"
                    class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                  >
                    <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    (click)="deleteTask(task)"
                    title="Delete task"
                    class="rounded p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <lucide-icon [img]="trashIcon" class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      }

      <!-- Celebration Pop-up Modal -->
      <app-celebration-modal
        [celebration]="celebration()"
        [userFirstName]="userFirstName()"
        [weeklyProgress]="badgeApi.overview()?.weeklyProgress ?? null"
        (closed)="dismissCelebration()"
      />
    </div>
  `
})
export class TasksComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskApi = inject(TaskApiService);
  private readonly authService = inject(AuthService);
  private readonly tabCache = inject(TabCacheStore);
  readonly badgeApi = inject(BadgeApiService);

  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly checkIcon = Check;
  readonly calendarIcon = Calendar;
  readonly prevIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;
  readonly repeatIcon = Repeat;
  readonly flameIcon = Flame;
  readonly sparklesIcon = Sparkles;
  readonly rescheduleIcon = RotateCcw;
  readonly cancelIcon = Ban;
  readonly editIcon = Edit3;
  readonly trashIcon = Trash2;

  readonly today = toLocalIsoDate();
  readonly tomorrow = addDays(this.today, 1);
  readonly activeView = signal<DateViewTab>('today');
  readonly selectedDate = signal<string>(this.today);

  readonly userFirstName = computed(() => {
    const user = this.authService.currentUser();
    const raw = user?.displayName?.trim() || user?.email?.split('@')[0] || 'Rohan';
    return raw.split(/\s+/)[0];
  });

  readonly tasks = signal<TaskItem[]>([]);
  readonly summary = signal<TaskSummary>({
    totalTasks: 0,
    plannedTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    cancelledTasks: 0,
    completionPercentage: 0
  });

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly formOpen = signal(false);
  readonly previewMarkdown = signal(false);
  readonly editingTaskId = signal<string | null>(null);
  readonly editingTaskStatus = signal<TaskStatus>('PENDING');
  readonly reschedulingId = signal<string | null>(null);
  readonly rescheduleDate = signal<string>(addDays(this.today, 1));
  readonly errorMessage = signal<string | null>(null);
  readonly celebration = signal<TaskCelebration | null>(null);

  readonly viewTabs: ReadonlyArray<{ key: DateViewTab; label: string }> = [
    { key: 'previous', label: 'Previous' },
    { key: 'today', label: 'Today' },
    { key: 'upcoming', label: 'Upcoming' }
  ];

  readonly taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    taskDate: [this.today, [Validators.required]],
    priority: ['MEDIUM' as TaskPriority, [Validators.required]],
    isDaily: [false]
  });

  ngOnInit(): void {
    this.loadTasks();
    this.badgeApi.refresh(this.today);
  }

  selectView(tab: DateViewTab): void {
    this.activeView.set(tab);
    if (tab === 'today') {
      this.selectedDate.set(this.today);
    } else if (tab === 'upcoming') {
      this.selectedDate.set(this.tomorrow);
    } else if (tab === 'previous') {
      this.selectedDate.set(addDays(this.today, -1));
    }
    this.loadTasks();
  }

  shiftDate(deltaDays: number): void {
    const base = this.selectedDate() || this.today;
    const nextDate = addDays(base, deltaDays);
    this.onDateChange(nextDate);
  }

  onDateChange(date: string): void {
    const normalized = date || this.today;
    this.selectedDate.set(normalized);
    if (normalized === this.today) {
      this.activeView.set('today');
    } else if (normalized === this.tomorrow) {
      this.activeView.set('upcoming');
    } else {
      this.activeView.set('custom');
    }
    this.loadTasks();
  }

  loadTasks(showLoader = true): void {
    const view = this.activeView();
    const filters: {
      date?: string;
      startDate?: string;
      endDate?: string;
    } = {};

    if (view === 'today') {
      filters.date = this.today;
    } else if (view === 'upcoming') {
      filters.date = this.tomorrow;
    } else if (view === 'custom' && this.selectedDate()) {
      filters.date = this.selectedDate();
    } else if (view === 'previous') {
      filters.endDate = addDays(this.today, -1);
    }

    const cacheKey = `tasks:${view}:${filters.date ?? ''}:${filters.endDate ?? ''}`;
    const cached = this.tabCache.get<{ tasks: TaskItem[]; summary: TaskSummary }>(cacheKey);
    if (cached) {
      this.tasks.set(cached.tasks);
      this.summary.set(cached.summary);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.errorMessage.set(null);

    this.taskApi.getTasks(filters).subscribe({
      next: (res) => {
        this.tabCache.set(cacheKey, { tasks: res.tasks, summary: res.summary });
        this.tasks.set(res.tasks);
        this.summary.set(res.summary);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Failed to load tasks.');
        }
      }
    });
  }

  openCreateForm(): void {
    this.editingTaskId.set(null);
    this.editingTaskStatus.set('PENDING');
    this.previewMarkdown.set(false);
    const defaultDate =
      this.activeView() === 'upcoming'
        ? this.tomorrow
        : this.activeView() === 'custom' && this.selectedDate()
          ? this.selectedDate()
          : this.today;
    this.taskForm.reset({
      title: '',
      description: '',
      taskDate: defaultDate,
      priority: 'MEDIUM',
      isDaily: false
    });
    this.formOpen.set(true);
  }

  openEditForm(task: TaskItem): void {
    this.editingTaskId.set(task.id);
    this.editingTaskStatus.set(task.status);
    this.previewMarkdown.set(false);
    this.taskForm.reset({
      title: task.title,
      description: task.description ?? '',
      taskDate: task.taskDate,
      priority: task.priority,
      isDaily: Boolean(task.isDaily)
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingTaskId.set(null);
  }

  saveTask(): void {
    if (this.taskForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.taskForm.getRawValue();
    const editingId = this.editingTaskId();

    const obs = editingId
      ? this.taskApi.update(editingId, {
        title: raw.title,
        description: raw.description || null,
        taskDate: raw.taskDate,
        priority: raw.priority,
        status: this.editingTaskStatus(),
        isDaily: raw.isDaily
      })
      : this.taskApi.create({
        title: raw.title,
        description: raw.description || null,
        taskDate: raw.taskDate,
        priority: raw.priority,
        isDaily: raw.isDaily
      });

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.tabCache.deletePrefix('tasks:');
        this.tabCache.deletePrefix('dashboard:');
        this.tabCache.deletePrefix('report:');
        this.loadTasks(false);
        this.badgeApi.refresh(this.today);
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not save task.');
      }
    });
  }

  toggleComplete(task: TaskItem): void {
    const nextStatus: TaskStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    this.setStatus(task, nextStatus);
  }

  setStatus(task: TaskItem, status: TaskStatus): void {
    const previousStatus = task.status;
    this.errorMessage.set(null);

    const optimisticTasks = this.tasks().map((item) =>
      item.id === task.id
        ? {
            ...item,
            status,
            completedAt: status === 'COMPLETED' ? new Date().toISOString() : null
          }
        : item
    );
    this.tasks.set(optimisticTasks);
    this.summary.set(this.computeSummary(optimisticTasks));

    this.taskApi.updateStatus(task.id, status, this.today).subscribe({
      next: (updated) => {
        const merged = this.tasks().map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item
        );
        const nextSummary = this.computeSummary(merged);
        this.tasks.set(merged);
        this.summary.set(nextSummary);
        this.tabCache.deletePrefix('tasks:');
        this.tabCache.deletePrefix('dashboard:');
        this.tabCache.deletePrefix('report:');
        this.badgeApi.refresh(this.today);
        const c = updated.celebration;
        if (c && (c.newlyEarnedBadges.length > 0 || c.dayCompleted)) {
          this.celebration.set({
            ...c,
            completedDate: updated.taskDate || task.taskDate
          });
        }
      },
      error: () => {
        const reverted = this.tasks().map((item) =>
          item.id === task.id ? { ...item, status: previousStatus } : item
        );
        this.tasks.set(reverted);
        this.summary.set(this.computeSummary(reverted));
        this.errorMessage.set('Could not update task status.');
      }
    });
  }

  private computeSummary(items: ReadonlyArray<TaskItem>): TaskSummary {
    const totalTasks = items.length;
    const cancelledTasks = items.filter((t) => t.status === 'CANCELLED').length;
    const plannedTasks = totalTasks - cancelledTasks;
    const completedTasks = items.filter((t) => t.status === 'COMPLETED').length;
    const pendingTasks = items.filter((t) => t.status === 'PENDING').length;
    const completionPercentage =
      plannedTasks > 0 ? Math.round((completedTasks * 100) / plannedTasks) : 0;
    return {
      totalTasks,
      plannedTasks,
      completedTasks,
      pendingTasks,
      cancelledTasks,
      completionPercentage
    };
  }

  dismissCelebration(): void {
    this.celebration.set(null);
  }

  startReschedule(task: TaskItem): void {
    this.reschedulingId.set(task.id);
    this.rescheduleDate.set(addDays(this.today, 1));
  }

  confirmReschedule(task: TaskItem): void {
    const nextDate = this.rescheduleDate();
    if (!nextDate) return;
    this.taskApi.reschedule(task.id, nextDate).subscribe({
      next: () => {
        this.reschedulingId.set(null);
        this.tabCache.deletePrefix('tasks:');
        this.tabCache.deletePrefix('dashboard:');
        this.tabCache.deletePrefix('report:');
        this.loadTasks(false);
        this.badgeApi.refresh(this.today);
      },
      error: () => this.errorMessage.set('Could not reschedule task.')
    });
  }

  deleteTask(task: TaskItem): void {
    this.taskApi.delete(task.id).subscribe({
      next: () => {
        this.tabCache.deletePrefix('tasks:');
        this.tabCache.deletePrefix('dashboard:');
        this.tabCache.deletePrefix('report:');
        this.loadTasks(false);
        this.badgeApi.refresh(this.today);
      },
      error: () => this.errorMessage.set('Could not delete task.')
    });
  }

  priorityBadgeClass(priority: TaskPriority): string {
    switch (priority) {
      case 'HIGH':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-500';
      case 'MEDIUM':
        return 'border-accent-border bg-accent-soft text-accent';
      default:
        return 'border-border bg-elevated text-ink-muted';
    }
  }
}
