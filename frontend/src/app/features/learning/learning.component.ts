import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ArrowUpRight, Edit3, LucideAngularModule, Plus, Trash2, X } from 'lucide-angular';
import {
  LearningOverview,
  TechnologyItem,
  TechnologyLevel
} from '../../core/models/lifestack.models';
import { LearningApiService } from '../../core/services/learning-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-learning',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, LucideAngularModule, ProgressBarComponent],
  template: `
    <div class="space-y-6">
      <!-- Overall Learning Overview -->
      <section class="border-b border-border pb-5">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-base font-semibold tracking-tight text-ink">Learning Overview</h2>
            <p class="mt-0.5 text-xs text-ink-muted">
              {{ overview().totalTechnologies }} technologies ·
              Overall Progress {{ overview().overallProgressPercentage }}%
            </p>
          </div>

          <button
            type="button"
            (click)="openCreateForm()"
            class="inline-flex items-center gap-1.5 self-start rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20 sm:self-auto"
          >
            <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
            <span>Add Technology</span>
          </button>
        </div>

        <div class="mt-4 flex items-center gap-3">
          <app-progress-bar [value]="overview().overallProgressPercentage" class="flex-1" />
          <span class="w-12 text-right font-mono text-xs font-medium text-accent">
            {{ overview().overallProgressPercentage }}%
          </span>
        </div>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      <!-- Add / Edit Form -->
      @if (formOpen()) {
        <section class="border-b border-border pb-6">
          <div class="flex items-center justify-between pb-3">
            <h3 class="text-sm font-semibold text-ink">
              {{ editingId() ? 'Edit Technology' : 'Add Technology' }}
            </h3>
            <button
              type="button"
              (click)="closeForm()"
              class="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink"
            >
              <lucide-icon [img]="closeIcon" class="h-4 w-4" />
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="saveTechnology()" class="mt-2 grid gap-4 sm:grid-cols-3">
            <div>
              <label class="block text-xs font-medium text-ink-muted">Name</label>
              <input
                type="text"
                formControlName="name"
                placeholder="Technology name"
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-ink-muted">Category</label>
              <input
                type="text"
                formControlName="category"
                placeholder="Category"
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-ink-muted">Level</label>
              <select
                formControlName="level"
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
              >
                <option value="BEGINNER">BEGINNER</option>
                <option value="INTERMEDIATE">INTERMEDIATE</option>
                <option value="ADVANCED">ADVANCED</option>
              </select>
            </div>

            <div class="flex justify-end gap-2 sm:col-span-3">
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
                {{ saving() ? 'Saving...' : editingId() ? 'Save Changes' : 'Add Technology' }}
              </button>
            </div>
          </form>
        </section>
      }

      <!-- Category Filter -->
      @if (categories().length > 1) {
        <div class="flex flex-wrap gap-1.5 border-b border-border pb-4">
          <button
            type="button"
            (click)="selectedCategory.set('')"
            class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
            [class]="
              selectedCategory() === ''
                ? 'bg-accent-soft text-accent-hover'
                : 'text-ink-muted hover:bg-elevated hover:text-ink'
            "
          >
            All Categories
          </button>
          @for (cat of categories(); track cat) {
            <button
              type="button"
              (click)="selectedCategory.set(cat)"
              class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
              [class]="
                selectedCategory() === cat
                  ? 'bg-accent-soft text-accent-hover'
                  : 'text-ink-muted hover:bg-elevated hover:text-ink'
              "
            >
              {{ cat }}
            </button>
          }
        </div>
      }

      <!-- Technologies Grid (Clean Hairline Sections) -->
      @if (loading()) {
        <div class="py-10 text-center text-xs text-ink-muted">
          Loading technologies...
        </div>
      } @else if (filteredTechnologies().length === 0) {
        <div class="py-12 text-center">
          <p class="text-sm font-medium text-ink">No technologies tracked yet</p>
          <p class="mt-1 text-xs text-ink-muted">Add a technology like Java, Spring Boot, or PostgreSQL to track topics.</p>
        </div>
      } @else {
        <div class="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (tech of filteredTechnologies(); track tech.id) {
            <article class="flex flex-col justify-between border-b border-border pb-5">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider">
                      <span class="text-ink-faint">{{ tech.category }}</span>
                      <span class="text-ink-faint">·</span>
                      <span class="text-accent">{{ tech.level }}</span>
                    </div>
                    <a
                      [routerLink]="['/learning', tech.id]"
                      class="mt-1.5 flex items-center gap-1 text-base font-semibold text-ink hover:text-accent"
                    >
                      <span>{{ tech.name }}</span>
                      <lucide-icon [img]="arrowIcon" class="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      (click)="openEditForm(tech)"
                      title="Edit technology"
                      class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                    >
                      <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      (click)="deleteTechnology(tech)"
                      title="Delete technology"
                      class="rounded p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <lucide-icon [img]="trashIcon" class="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div class="mt-4 space-y-2 pt-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-ink-muted">Progress</span>
                  <span class="font-mono font-medium text-ink">{{ tech.progressPercentage }}%</span>
                </div>
                <app-progress-bar [value]="tech.progressPercentage" />
                <a
                  [routerLink]="['/learning', tech.id]"
                  class="block pt-1 text-[11px] font-medium text-accent hover:underline"
                >
                  Open topics ({{ tech.totalTopics }})
                </a>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class LearningComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly learningApi = inject(LearningApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly arrowIcon = ArrowUpRight;
  readonly editIcon = Edit3;
  readonly trashIcon = Trash2;

  readonly overview = signal<LearningOverview>({
    totalTechnologies: 0,
    totalTopics: 0,
    completedTopics: 0,
    remainingTopics: 0,
    overallProgressPercentage: 0,
    technologies: []
  });
  readonly selectedCategory = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly formOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly categories = computed(() =>
    Array.from(new Set(this.overview().technologies.map((t) => t.category))).sort()
  );

  readonly filteredTechnologies = computed(() => {
    const cat = this.selectedCategory();
    const list = this.overview().technologies;
    return cat ? list.filter((t) => t.category === cat) : list;
  });

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    category: ['', [Validators.required, Validators.maxLength(100)]],
    level: ['BEGINNER' as TechnologyLevel, [Validators.required]]
  });

  ngOnInit(): void {
    this.loadOverview();
  }

  loadOverview(showLoader = true): void {
    const cacheKey = 'learning:overview';
    const cached = this.tabCache.get<LearningOverview>(cacheKey);
    if (cached) {
      this.overview.set(cached);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.learningApi.getOverview().subscribe({
      next: (data) => {
        this.tabCache.set(cacheKey, data);
        this.overview.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Failed to load technologies.');
        }
      }
    });
  }

  openCreateForm(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', category: '', level: 'BEGINNER' });
    this.formOpen.set(true);
  }

  openEditForm(tech: TechnologyItem): void {
    this.editingId.set(tech.id);
    this.form.reset({
      name: tech.name,
      category: tech.category,
      level: tech.level
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
  }

  saveTechnology(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const payload = this.form.getRawValue();
    const id = this.editingId();
    const obs = id
      ? this.learningApi.updateTechnology(id, payload)
      : this.learningApi.createTechnology(payload);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.tabCache.deletePrefix('learning:');
        this.tabCache.deletePrefix('dashboard:');
        this.loadOverview(false);
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.message || 'Could not save technology.');
      }
    });
  }

  deleteTechnology(tech: TechnologyItem): void {
    this.learningApi.deleteTechnology(tech.id).subscribe({
      next: () => {
        this.tabCache.deletePrefix('learning:');
        this.tabCache.deletePrefix('dashboard:');
        this.loadOverview(false);
      },
      error: () => this.errorMessage.set('Could not delete technology.')
    });
  }
}
