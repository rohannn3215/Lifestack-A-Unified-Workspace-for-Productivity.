import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ArrowLeft, Check, Edit3, LucideAngularModule, Plus, Trash2, X } from 'lucide-angular';
import { concatMap, from, toArray } from 'rxjs';
import { TechnologyItem, TopicItem, TopicStatus } from '../../core/models/lifestack.models';
import { LearningApiService } from '../../core/services/learning-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';

@Component({
  selector: 'app-technology-details',
  standalone: true,
  imports: [RouterLink, FormsModule, LucideAngularModule, ProgressBarComponent],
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
        <section class="border-b border-border pb-6">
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
              <p>Overall Progress</p>
            </div>
          </div>

          <app-progress-bar [value]="tech.progressPercentage" class="mt-4 block" />
        </section>

        <!-- Add Topic (Single or Multi-Line Paste) -->
        <section class="border-b border-border pb-6">
          <form (ngSubmit)="addTopic(tech.id)" class="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div class="flex-1">
              <textarea
                [ngModel]="newTopicsInput()"
                (ngModelChange)="newTopicsInput.set($event)"
                (keydown.enter)="onTopicInputEnter($event, tech.id)"
                name="newTopicsInput"
                [rows]="topicInputRows()"
                placeholder="Add topic title, or paste multiple lines to create separate checklist items..."
                class="w-full resize-y rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent-border focus:outline-none"
              ></textarea>
              @if (parsedTopicLines().length > 1) {
                <p class="mt-1 text-[11px] text-accent">
                  {{ parsedTopicLines().length }} topics detected (each line will be added as a separate checklist item)
                </p>
              }
            </div>
            <button
              type="submit"
              [disabled]="saving() || parsedTopicLines().length === 0"
              class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-4 py-2 text-xs font-medium text-ink hover:border-accent hover:bg-accent/20 disabled:opacity-60 sm:mt-0.5"
            >
              <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
              <span>
                {{
                  saving()
                    ? 'Adding...'
                    : parsedTopicLines().length > 1
                      ? 'Add ' + parsedTopicLines().length + ' Topics'
                      : 'Add Topic'
                }}
              </span>
            </button>
          </form>
        </section>

        <!-- Topics List -->
        <section>
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <h3 class="text-sm font-semibold text-ink">Topics ({{ tech.totalTopics }})</h3>
            <div class="inline-flex gap-1">
              @for (f of topicFilters; track f.label) {
                <button
                  type="button"
                  (click)="statusFilter.set(f.value)"
                  class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                  [class]="
                    statusFilter() === f.value
                      ? 'bg-accent-soft text-accent-hover'
                      : 'text-ink-muted hover:bg-elevated hover:text-ink'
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
            <div class="divide-y divide-border">
              @for (topic of filteredTopics(); track topic.id) {
                <div class="flex items-center justify-between gap-3 py-3.5">
                  <div class="flex min-w-0 flex-1 items-center gap-3">
                    <button
                      type="button"
                      (click)="toggleTopic(tech.id, topic)"
                      class="flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors"
                      [class]="
                        topic.status === 'COMPLETED'
                          ? 'border-accent bg-accent text-white'
                          : 'border-border-strong bg-transparent text-transparent hover:border-accent'
                      "
                    >
                      <lucide-icon [img]="checkIcon" class="h-3 w-3" />
                    </button>

                    @if (editingTopicId() === topic.id) {
                      <div class="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          [ngModel]="editingTopicTitle()"
                          (ngModelChange)="editingTopicTitle.set($event)"
                          (keyup.enter)="saveTopicTitle(tech.id, topic)"
                          (keyup.escape)="cancelEditTopic()"
                          maxlength="200"
                          class="w-full max-w-md rounded border border-accent-border bg-elevated px-2.5 py-1 text-sm text-ink focus:outline-none"
                        />
                        <button
                          type="button"
                          (click)="saveTopicTitle(tech.id, topic)"
                          class="rounded border border-accent-border bg-accent-soft px-2.5 py-1 text-xs font-medium text-ink hover:bg-accent/25"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          (click)="cancelEditTopic()"
                          class="rounded px-2 py-1 text-xs text-ink-muted hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    } @else {
                      <span
                        class="truncate text-sm"
                        [class]="topic.status === 'COMPLETED' ? 'text-ink-faint line-through' : 'text-ink'"
                      >
                        {{ topic.title }}
                      </span>
                    }
                  </div>

                  <div class="flex items-center gap-1">
                    @if (editingTopicId() !== topic.id) {
                      <button
                        type="button"
                        (click)="startEditTopic(topic)"
                        title="Edit topic"
                        class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                      >
                        <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                      </button>
                    }

                    <button
                      type="button"
                      (click)="deleteTopic(tech.id, topic.id)"
                      title="Delete topic"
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
export class TechnologyDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly learningApi = inject(LearningApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly backIcon = ArrowLeft;
  readonly plusIcon = Plus;
  readonly checkIcon = Check;
  readonly editIcon = Edit3;
  readonly closeIcon = X;
  readonly trashIcon = Trash2;

  readonly technology = signal<TechnologyItem | null>(null);
  readonly statusFilter = signal<TopicStatus | null>(null);
  readonly newTopicsInput = signal<string>('');
  readonly editingTopicId = signal<string | null>(null);
  readonly editingTopicTitle = signal<string>('');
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

  readonly parsedTopicLines = computed(() =>
    this.newTopicsInput()
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:[-*•]+|\[\s*[xX ]?\]|\d+[.)])\s*/, '').trim())
      .filter((line) => line.length > 0)
      .map((line) => line.slice(0, 200))
  );

  readonly topicInputRows = computed(() => {
    const raw = this.newTopicsInput();
    if (!raw.includes('\n')) return 1;
    const lineCount = raw.split(/\r?\n/).length;
    return Math.min(Math.max(lineCount, 2), 6);
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTechnology(id);
    }
  }

  loadTechnology(id: string, showLoader = true): void {
    const cacheKey = `learning:tech:${id}`;
    const cached = this.tabCache.get<TechnologyItem>(cacheKey);
    if (cached) {
      this.technology.set(cached);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.learningApi.getById(id).subscribe({
      next: (data) => {
        this.tabCache.set(cacheKey, data);
        this.technology.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Technology not found.');
        }
      }
    });
  }

  onTopicInputEnter(event: Event, techId: string): void {
    const keyEvent = event as KeyboardEvent;
    if (keyEvent.shiftKey) return;
    if (this.newTopicsInput().includes('\n')) return;
    keyEvent.preventDefault();
    this.addTopic(techId);
  }

  addTopic(techId: string): void {
    const lines = this.parsedTopicLines();
    if (lines.length === 0 || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    from(lines)
      .pipe(
        concatMap((title) => this.learningApi.addTopic(techId, title)),
        toArray()
      )
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.newTopicsInput.set('');
          this.loadTechnology(techId, false);
        },
        error: () => {
          this.saving.set(false);
          this.errorMessage.set('Could not add topic.');
        }
      });
  }

  toggleTopic(_techId: string, topic: TopicItem): void {
    const previousStatus = topic.status;
    const nextStatus: TopicStatus = previousStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    this.errorMessage.set(null);

    const current = this.technology();
    if (current) {
      const nextTopics = current.topics.map((item) =>
        item.id === topic.id ? { ...item, status: nextStatus } : item
      );
      this.technology.set(this.rebuildTechnology(current, nextTopics));
    }

    this.learningApi.updateTopic(topic.id, { status: nextStatus }).subscribe({
      next: (updatedTopic) => {
        const latest = this.technology();
        if (latest) {
          const mergedTopics = latest.topics.map((item) =>
            item.id === updatedTopic.id ? updatedTopic : item
          );
          const rebuilt = this.rebuildTechnology(latest, mergedTopics);
          this.technology.set(rebuilt);
          this.tabCache.set(`learning:tech:${latest.id}`, rebuilt);
          this.tabCache.deletePrefix('learning:overview');
          this.tabCache.deletePrefix('dashboard:');
          this.tabCache.deletePrefix('report:');
        }
      },
      error: () => {
        const latest = this.technology();
        if (latest) {
          const revertedTopics = latest.topics.map((item) =>
            item.id === topic.id ? { ...item, status: previousStatus } : item
          );
          this.technology.set(this.rebuildTechnology(latest, revertedTopics));
        }
        this.errorMessage.set('Could not update topic.');
      }
    });
  }

  startEditTopic(topic: TopicItem): void {
    this.editingTopicId.set(topic.id);
    this.editingTopicTitle.set(topic.title);
    this.errorMessage.set(null);
  }

  cancelEditTopic(): void {
    this.editingTopicId.set(null);
    this.editingTopicTitle.set('');
  }

  saveTopicTitle(techId: string, topic: TopicItem): void {
    const nextTitle = this.editingTopicTitle().trim();
    if (!nextTitle) {
      this.errorMessage.set('Topic title cannot be blank.');
      return;
    }
    this.learningApi.updateTopic(topic.id, { title: nextTitle }).subscribe({
      next: () => {
        this.editingTopicId.set(null);
        this.editingTopicTitle.set('');
        this.loadTechnology(techId, false);
      },
      error: () => this.errorMessage.set('Could not rename topic.')
    });
  }

  deleteTopic(techId: string, topicId: string): void {
    this.learningApi.deleteTopic(topicId).subscribe({
      next: () => {
        this.tabCache.deletePrefix('learning:overview');
        this.tabCache.deletePrefix('dashboard:');
        this.loadTechnology(techId, false);
      },
      error: () => this.errorMessage.set('Could not delete topic.')
    });
  }

  private rebuildTechnology(tech: TechnologyItem, nextTopics: TopicItem[]): TechnologyItem {
    const totalTopics = nextTopics.length;
    const completedTopics = nextTopics.filter((t) => t.status === 'COMPLETED').length;
    const remainingTopics = totalTopics - completedTopics;
    const progressPercentage =
      totalTopics > 0 ? Math.round((completedTopics * 100) / totalTopics) : 0;
    return {
      ...tech,
      topics: nextTopics,
      totalTopics,
      completedTopics,
      remainingTopics,
      progressPercentage
    };
  }
}
