import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ArrowLeft, Check, LucideAngularModule, Plus, Trash2 } from 'lucide-angular';
import { TechnologyItem, TopicItem, TopicStatus } from '../../core/models/lifestack.models';
import { LearningApiService } from '../../core/services/learning-api.service';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-technology-details',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, LucideAngularModule, ProgressBarComponent],
  template: `
    <div class="space-y-6">
      <a
        routerLink="/learning"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
      >
        <lucide-icon [img]="backIcon" class="h-3.5 w-3.5" />
        <span>Back to Learning Tracker</span>
      </a>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <div class="py-10 text-center text-xs text-ink-muted">
          Loading technology...
        </div>
      } @else {
        @if (technology(); as tech) {
        <section class="border-b border-white/[0.07] pb-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                <span class="text-ink-faint">{{ tech.category }}</span>
                <span class="text-ink-faint">·</span>
                <span class="text-accent">{{ tech.level }}</span>
              </div>
              <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink">{{ tech.name }}</h2>
            </div>

            <div class="text-right text-xs text-ink-muted">
              <span class="font-mono text-lg font-semibold text-accent">{{ tech.progressPercentage }}%</span>
              <p>{{ tech.completedTopics }} completed · {{ tech.remainingTopics }} remaining</p>
            </div>
          </div>

          <app-progress-bar [value]="tech.progressPercentage" class="mt-4 block" />
        </section>

        <!-- Add Topic -->
        <section class="border-b border-white/[0.07] pb-6">
          <form [formGroup]="topicForm" (ngSubmit)="addTopic(tech.id)" class="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              formControlName="title"
              placeholder="Add topic title..."
              class="flex-1 rounded-md border border-white/[0.08] bg-[#060f18] px-3 py-2 text-sm text-ink focus:border-cyan-400/50 focus:outline-none"
            />
            <button
              type="submit"
              [disabled]="saving() || topicForm.invalid"
              class="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 text-xs font-medium text-cyan-200 hover:border-cyan-300/60 hover:bg-cyan-400/20 hover:text-white disabled:opacity-60"
            >
              <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
              <span>Add Topic</span>
            </button>
          </form>
        </section>

        <!-- Topics List -->
        <section>
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
            <h3 class="text-sm font-semibold text-ink">Topics ({{ tech.totalTopics }})</h3>
            <div class="inline-flex gap-1">
              @for (f of topicFilters; track f.label) {
                <button
                  type="button"
                  (click)="statusFilter.set(f.value)"
                  class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                  [class]="
                    statusFilter() === f.value
                      ? 'bg-cyan-400/10 text-cyan-300'
                      : 'text-ink-muted hover:bg-white/[0.03] hover:text-ink'
                  "
                >
                  {{ f.label }}
                </button>
              }
            </div>
          </div>

          @if (filteredTopics().length === 0) {
            <p class="mt-4 text-xs text-ink-muted">No topics in this view.</p>
          } @else {
            <div class="divide-y divide-white/[0.06]">
              @for (topic of filteredTopics(); track topic.id) {
                <div class="flex items-center justify-between gap-3 py-3.5">
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      (click)="toggleTopic(tech.id, topic)"
                      class="flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors"
                      [class]="
                        topic.status === 'COMPLETED'
                          ? 'border-cyan-400/80 bg-cyan-500 text-slate-950'
                          : 'border-white/20 bg-transparent text-transparent hover:border-cyan-400/60'
                      "
                    >
                      <lucide-icon [img]="checkIcon" class="h-3 w-3" />
                    </button>
                    <span
                      class="text-sm"
                      [class]="topic.status === 'COMPLETED' ? 'text-ink-faint line-through' : 'text-ink'"
                    >
                      {{ topic.title }}
                    </span>
                  </div>

                  <button
                    type="button"
                    (click)="deleteTopic(tech.id, topic.id)"
                    title="Delete topic"
                    class="rounded p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <lucide-icon [img]="trashIcon" class="h-3.5 w-3.5" />
                  </button>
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
export class TechnologyDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly learningApi = inject(LearningApiService);

  readonly backIcon = ArrowLeft;
  readonly plusIcon = Plus;
  readonly checkIcon = Check;
  readonly trashIcon = Trash2;

  readonly technology = signal<TechnologyItem | null>(null);
  readonly statusFilter = signal<TopicStatus | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly topicFilters: ReadonlyArray<{ label: string; value: TopicStatus | null }> = [
    { label: 'All', value: null },
    { label: 'Remaining', value: 'PENDING' },
    { label: 'Completed', value: 'COMPLETED' }
  ];

  readonly filteredTopics = computed(() => {
    const tech = this.technology();
    if (!tech) return [];
    const filter = this.statusFilter();
    return filter ? tech.topics.filter((t) => t.status === filter) : tech.topics;
  });

  readonly topicForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTechnology(id);
    }
  }

  loadTechnology(id: string): void {
    this.loading.set(true);
    this.learningApi.getById(id).subscribe({
      next: (data) => {
        this.technology.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Technology not found.');
      }
    });
  }

  addTopic(techId: string): void {
    if (this.topicForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.learningApi.addTopic(techId, this.topicForm.getRawValue().title).subscribe({
      next: () => {
        this.saving.set(false);
        this.topicForm.reset({ title: '' });
        this.loadTechnology(techId);
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not add topic.');
      }
    });
  }

  toggleTopic(techId: string, topic: TopicItem): void {
    const nextStatus: TopicStatus = topic.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    this.learningApi.updateTopic(topic.id, { status: nextStatus }).subscribe({
      next: () => this.loadTechnology(techId),
      error: () => this.errorMessage.set('Could not update topic.')
    });
  }

  deleteTopic(techId: string, topicId: string): void {
    this.learningApi.deleteTopic(topicId).subscribe({
      next: () => this.loadTechnology(techId),
      error: () => this.errorMessage.set('Could not delete topic.')
    });
  }
}
