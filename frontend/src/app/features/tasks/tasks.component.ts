import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  Ban,
  Calendar,
  Check,
  Edit3,
  LucideAngularModule,
  Plus,
  RotateCcw,
  Trash2,
  X
} from 'lucide-angular';
import {
  TaskItem,
  TaskPriority,
  TaskStatus,
  TaskSummary
} from '../../core/models/lifestack.models';
import { TaskApiService } from '../../core/services/task-api.service';
import { addDays, toLocalIsoDate } from '../../core/utils/date.utils';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { MarkdownPipe } from '../../shared/pipes/markdown.pipe';

type DateViewTab = 'today' | 'previous' | 'upcoming' | 'all' | 'custom';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    ProgressBarComponent,
    MarkdownPipe
  ],
  template: `
    <div class="space-y-6">
      <!-- Top Summary & Actions -->
      <section class="rounded-lg border border-border bg-surface p-5">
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
            class="inline-flex items-center gap-1.5 self-start rounded-md bg-accent px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover sm:self-auto"
          >
            <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
            <span>New Task</span>
          </button>
        </div>

        <div class="mt-4 flex items-center gap-3">
          <app-progress-bar [value]="summary().completionPercentage" class="flex-1" />
          <span class="w-12 text-right font-mono text-xs font-medium text-ink">
            {{ summary().completionPercentage }}%
          </span>
        </div>
      </section>

      <!-- Filters -->
      <section class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex flex-wrap items-center gap-1 rounded-md border border-border bg-surface p-1">
          @for (tab of viewTabs; track tab.key) {
            <button
              type="button"
              (click)="selectView(tab.key)"
              class="rounded px-2.5 py-1 text-xs font-medium transition-colors"
              [class]="
                activeView() === tab.key
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:text-ink'
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <input
            type="date"
            [ngModel]="selectedDate()"
            (ngModelChange)="onDateChange($event)"
            aria-label="Filter by date"
            class="rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
          />

          <select
            [ngModel]="statusFilter()"
            (ngModelChange)="onStatusFilterChange($event)"
            aria-label="Filter by status"
            class="rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-500">
          {{ errorMessage() }}
        </div>
      }

      <!-- Create / Edit Form -->
      @if (formOpen()) {
        <section class="rounded-lg border border-accent-border bg-surface p-5">
          <div class="flex items-center justify-between border-b border-border pb-3">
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

          <form [formGroup]="taskForm" (ngSubmit)="saveTask()" class="mt-4 space-y-4">
            <div class="grid gap-4 sm:grid-cols-3">
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-ink-muted">Title</label>
                <input
                  type="text"
                  formControlName="title"
                  placeholder="Implement Spring Security CSRF handler"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-ink-muted">Date</label>
                <input
                  type="date"
                  formControlName="taskDate"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="block text-xs font-medium text-ink-muted">Priority</label>
                <select
                  formControlName="priority"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
              @if (editingTaskId()) {
                <div>
                  <label class="block text-xs font-medium text-ink-muted">Status</label>
                  <select
                    formControlName="status"
                    class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              }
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
                  placeholder="- Notes, links, or checklist in Markdown..."
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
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
                class="rounded-md bg-accent px-4 py-1.5 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-60"
              >
                {{ saving() ? 'Saving...' : editingTaskId() ? 'Save Changes' : 'Create Task' }}
              </button>
            </div>
          </form>
        </section>
      }

      <!-- Task List -->
      @if (loading()) {
        <div class="rounded-lg border border-border bg-surface p-8 text-center text-xs text-ink-muted">
          Loading tasks...
        </div>
      } @else if (tasks().length === 0) {
        <div class="rounded-lg border border-border bg-surface p-8 text-center">
          <p class="text-sm font-medium text-ink">No tasks match this view</p>
          <p class="mt-1 text-xs text-ink-muted">Create a new task or adjust your date and status filters.</p>
        </div>
      } @else {
        <div class="space-y-2.5">
          @for (task of tasks(); track task.id) {
            <article class="rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong">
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
                        : 'border-border-strong bg-elevated text-transparent hover:border-accent'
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

                      <span
                        class="rounded border border-border bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
                      >
                        {{ task.status }}
                      </span>
                    </div>

                    <div class="mt-1 flex items-center gap-2 text-xs text-ink-faint">
                      <lucide-icon [img]="calendarIcon" class="h-3 w-3" />
                      <span>{{ task.taskDate | date: 'EEE, MMM d, y' }}</span>
                    </div>

                    @if (task.description) {
                      <div
                        class="mt-2.5 rounded-md border border-border bg-elevated/60 px-3 py-2 text-xs leading-relaxed text-ink-muted [&_code]:font-mono [&_ul]:list-disc [&_ul]:pl-4"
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
                          class="rounded bg-accent px-2 py-1 text-xs font-medium text-white hover:bg-accent-hover"
                        >
                          Move
                        </button>
                        <button
                          type="button"
                          (click)="reschedulingId.set(null)"
                          class="rounded border border-border px-1.5 py-1 text-xs text-ink-muted hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    } @else {
                      <button
                        type="button"
                        (click)="startReschedule(task)"
                        title="Reschedule task"
                        class="inline-flex items-center gap-1 rounded border border-border bg-elevated px-2 py-1 text-xs text-ink-muted hover:text-ink"
                      >
                        <lucide-icon [img]="rescheduleIcon" class="h-3 w-3" />
                        <span>Reschedule</span>
                      </button>
                    }

                    <button
                      type="button"
                      (click)="setStatus(task, 'CANCELLED')"
                      title="Cancel task"
                      class="rounded border border-border bg-elevated p-1.5 text-ink-muted hover:text-ink"
                    >
                      <lucide-icon [img]="cancelIcon" class="h-3.5 w-3.5" />
                    </button>
                  }

                  <button
                    type="button"
                    (click)="openEditForm(task)"
                    title="Edit task"
                    class="rounded border border-border bg-elevated p-1.5 text-ink-muted hover:text-ink"
                  >
                    <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    (click)="deleteTask(task)"
                    title="Delete task"
                    class="rounded border border-border bg-elevated p-1.5 text-ink-muted hover:border-rose-500/40 hover:text-rose-500"
                  >
                    <lucide-icon [img]="trashIcon" class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class TasksComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskApi = inject(TaskApiService);

  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly checkIcon = Check;
  readonly calendarIcon = Calendar;
  readonly rescheduleIcon = RotateCcw;
  readonly cancelIcon = Ban;
  readonly editIcon = Edit3;
  readonly trashIcon = Trash2;

  readonly today = toLocalIsoDate();
  readonly activeView = signal<DateViewTab>('today');
  readonly selectedDate = signal<string>(this.today);
  readonly statusFilter = signal<TaskStatus | ''>('');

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
  readonly reschedulingId = signal<string | null>(null);
  readonly rescheduleDate = signal<string>(addDays(this.today, 1));
  readonly errorMessage = signal<string | null>(null);

  readonly viewTabs: ReadonlyArray<{ key: DateViewTab; label: string }> = [
    { key: 'today', label: 'Today' },
    { key: 'previous', label: 'Previous' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'all', label: 'All Dates' }
  ];

  readonly taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    taskDate: [this.today, [Validators.required]],
    priority: ['MEDIUM' as TaskPriority, [Validators.required]],
    status: ['PENDING' as TaskStatus, [Validators.required]]
  });

  ngOnInit(): void {
    this.loadTasks();
  }

  selectView(tab: DateViewTab): void {
    this.activeView.set(tab);
    if (tab === 'today') {
      this.selectedDate.set(this.today);
    }
    this.loadTasks();
  }

  onDateChange(date: string): void {
    this.selectedDate.set(date);
    this.activeView.set(date ? 'custom' : 'all');
    this.loadTasks();
  }

  onStatusFilterChange(status: TaskStatus | ''): void {
    this.statusFilter.set(status);
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const view = this.activeView();
    const status = this.statusFilter() || undefined;
    const filters: {
      date?: string;
      startDate?: string;
      endDate?: string;
      status?: TaskStatus;
    } = { status };

    if (view === 'today') {
      filters.date = this.today;
    } else if (view === 'custom' && this.selectedDate()) {
      filters.date = this.selectedDate();
    } else if (view === 'previous') {
      filters.endDate = addDays(this.today, -1);
    } else if (view === 'upcoming') {
      filters.startDate = addDays(this.today, 1);
    }

    this.taskApi.getTasks(filters).subscribe({
      next: (res) => {
        this.tasks.set(res.tasks);
        this.summary.set(res.summary);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to load tasks.');
      }
    });
  }

  openCreateForm(): void {
    this.editingTaskId.set(null);
    this.previewMarkdown.set(false);
    this.taskForm.reset({
      title: '',
      description: '',
      taskDate: this.activeView() === 'custom' && this.selectedDate() ? this.selectedDate() : this.today,
      priority: 'MEDIUM',
      status: 'PENDING'
    });
    this.formOpen.set(true);
  }

  openEditForm(task: TaskItem): void {
    this.editingTaskId.set(task.id);
    this.previewMarkdown.set(false);
    this.taskForm.reset({
      title: task.title,
      description: task.description ?? '',
      taskDate: task.taskDate,
      priority: task.priority,
      status: task.status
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
          status: raw.status
        })
      : this.taskApi.create({
          title: raw.title,
          description: raw.description || null,
          taskDate: raw.taskDate,
          priority: raw.priority
        });

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.loadTasks();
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
    this.taskApi.updateStatus(task.id, status).subscribe({
      next: () => this.loadTasks(),
      error: () => this.errorMessage.set('Could not update task status.')
    });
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
        this.loadTasks();
      },
      error: () => this.errorMessage.set('Could not reschedule task.')
    });
  }

  deleteTask(task: TaskItem): void {
    this.taskApi.delete(task.id).subscribe({
      next: () => this.loadTasks(),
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
