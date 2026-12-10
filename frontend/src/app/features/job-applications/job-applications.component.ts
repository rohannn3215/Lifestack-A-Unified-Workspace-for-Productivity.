import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LucideAngularModule,
  Pencil,
  Plus,
  Trash2,
  X
} from 'lucide-angular';
import { JobApplicationItem, JobApplicationListResponse, JobPlatform } from '../../core/models/lifestack.models';
import { JobApplicationApiService } from '../../core/services/job-application-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';
import { addDays, toLocalIsoDate } from '../../core/utils/date.utils';

type ApplicationDateTab = 'previous' | 'today' | 'all' | 'custom';

interface PortalShortcut {
  key: JobPlatform;
  label: string;
  url: string;
  subtitle: string;
  accentBg: string;
  accentText: string;
}

interface PlatformOption {
  value: JobPlatform;
  label: string;
  badgeClass: string;
}

@Component({
  selector: 'app-job-applications',
  standalone: true,
  imports: [DatePipe, FormsModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="space-y-8">
      <!-- Top Summary Header -->
      <section class="border-b border-border pb-6">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div class="flex items-center gap-2 text-accent">
              <lucide-icon [img]="briefcaseIcon" class="h-4 w-4" />
              <span class="text-[11px] font-semibold uppercase tracking-[0.16em]">Career Pipeline</span>
            </div>
            <h2 class="mt-1.5 text-xl font-semibold tracking-tight text-ink">Job Applications</h2>
            <p class="mt-0.5 text-xs text-ink-muted">
              {{ todayCount() }} applied today · {{ totalCount() }} total applications tracked
            </p>
          </div>

          <button
            type="button"
            (click)="toggleForm()"
            class="inline-flex items-center gap-1.5 self-start rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20 sm:self-auto"
          >
            <lucide-icon [img]="formOpen() ? closeIcon : plusIcon" class="h-3.5 w-3.5" />
            <span>{{ formOpen() ? 'Close Form' : 'Add Application' }}</span>
          </button>
        </div>

        <!-- Quick-Launch Job Portal Logos -->
        <div class="mt-5">
          <p class="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
            Quick Launch Job Portals
          </p>
          <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" data-testid="job-portal-logos">
            @for (portal of portalShortcuts; track portal.key) {
              <a
                [href]="portal.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-center justify-between gap-2 rounded-xl border border-border bg-elevated/70 px-2.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border hover:bg-accent-soft/40"
              >
                <div class="flex min-w-0 items-center gap-2">
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/70"
                    [style.background]="portal.accentBg"
                    [style.color]="portal.accentText"
                  >
                    @switch (portal.key) {
                      @case ('LINKEDIN') {
                        <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
                          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                        </svg>
                      }
                      @case ('INDEED') {
                        <svg viewBox="0 0 24 24" fill="none" class="h-4 w-4" aria-hidden="true">
                          <path d="M14.5 5.2C11.4 3.4 7.7 5.1 6.7 8.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />
                          <circle cx="13.2" cy="9.2" r="1.45" fill="currentColor" />
                          <path d="M13.2 12.2V20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                        </svg>
                      }
                      @case ('NAUKARI') {
                        <svg viewBox="0 0 24 24" fill="none" class="h-4 w-4" aria-hidden="true">
                          <circle cx="12" cy="6.2" r="2.2" fill="currentColor" />
                          <path d="M7.5 19.5V12.2C7.5 10.6 9.3 9.7 10.6 10.7L15.4 14.5C16.7 15.5 16.5 19.5 16.5 19.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                        </svg>
                      }
                      @case ('WELLFOUND') {
                        <svg viewBox="0 0 24 24" fill="none" class="h-4 w-4" aria-hidden="true">
                          <path d="M4.5 6.5L8.2 17.5L12 9.5L15.8 17.5L19.5 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                          <circle cx="12" cy="5" r="1.2" fill="currentColor" />
                        </svg>
                      }
                      @case ('UNSTOP') {
                        <svg viewBox="0 0 24 24" fill="none" class="h-4 w-4" aria-hidden="true">
                          <rect x="4" y="5" width="16" height="14" rx="4" stroke="currentColor" stroke-width="1.9" />
                          <path d="M8.5 9V13.2C8.5 14.9 9.9 16 12 16C14.1 16 15.5 14.9 15.5 13.2V9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </svg>
                      }
                      @default {
                        <svg viewBox="0 0 24 24" fill="none" class="h-4 w-4" aria-hidden="true">
                          <rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor" />
                          <rect x="13" y="4" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8" />
                          <rect x="4" y="13" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8" />
                          <rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor" />
                        </svg>
                      }
                    }
                  </span>
                  <div class="min-w-0">
                    <p class="truncate text-xs font-semibold text-ink group-hover:text-accent-hover">
                      {{ portal.label }}
                    </p>
                    <p class="truncate text-[10px] text-ink-faint">{{ portal.subtitle }}</p>
                  </div>
                </div>
                <lucide-icon
                  [img]="externalLinkIcon"
                  class="h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                />
              </a>
            }
          </div>
        </div>
      </section>

      <!-- Add / Edit Job Application Form -->
      @if (formOpen()) {
        <section class="border-b border-border pb-6">
          <form [formGroup]="applicationForm" (ngSubmit)="saveApplication()" class="space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-medium text-ink">
                {{ editingId() ? 'Edit Application' : 'Log Job Application' }}
              </h3>
              <button
                type="button"
                (click)="closeForm()"
                class="rounded-md p-1 text-ink-muted hover:text-ink"
                aria-label="Close application form"
              >
                <lucide-icon [img]="closeIcon" class="h-4 w-4" />
              </button>
            </div>

            <div class="grid gap-3 sm:grid-cols-4">
              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs text-ink-muted">Company Name</label>
                <input
                  type="text"
                  formControlName="companyName"
                  placeholder="e.g. Google, Atlassian, Razorpay"
                  class="w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent-border focus:outline-none"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs text-ink-muted">Applied On</label>
                <select
                  formControlName="appliedOn"
                  class="w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                >
                  @for (opt of platformOptions; track opt.value) {
                    <option [value]="opt.value">{{ opt.label }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs text-ink-muted">Applied Date</label>
                <input
                  type="date"
                  formControlName="appliedDate"
                  class="w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label class="mb-1 block text-xs text-ink-muted">Role / Notes (optional)</label>
              <input
                type="text"
                formControlName="notes"
                placeholder="e.g. Backend Java Developer · Referral submitted"
                class="w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent-border focus:outline-none"
              />
            </div>

            <div class="flex justify-end gap-2">
              <button
                type="button"
                (click)="closeForm()"
                class="rounded-lg border border-border px-3.5 py-2 text-xs text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="saving() || applicationForm.invalid"
                class="rounded-lg border border-accent-border bg-accent-soft px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-accent/25 disabled:opacity-50"
              >
                {{ saving() ? 'Saving...' : editingId() ? 'Save Changes' : 'Save Application' }}
              </button>
            </div>
          </form>
        </section>
      }

      <!-- Date Filters + Prev/Next Day Switcher (matching Daily Tasks) -->
      <section class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div class="flex items-center gap-1.5">
          @for (tab of viewTabs; track tab.key) {
            <button
              type="button"
              (click)="selectView(tab.key)"
              class="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
              [class]="
                activeView() === tab.key
                  ? 'border border-accent-border bg-accent-soft text-accent-hover'
                  : 'text-ink-muted hover:bg-elevated hover:text-ink'
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Platform Filter -->
          <select
            [ngModel]="selectedPlatform()"
            (ngModelChange)="onPlatformFilterChange($event)"
            class="rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs text-ink focus:border-accent-border focus:outline-none"
            aria-label="Filter by platform"
          >
            <option value="">All Platforms</option>
            @for (opt of platformOptions; track opt.value) {
              <option [value]="opt.value">{{ opt.label }}</option>
            }
          </select>

          <!-- Previous / Date Picker / Next Day Bar -->
          <div class="flex items-center gap-1" data-testid="job-date-nav">
            <button
              type="button"
              (click)="shiftDate(-1)"
              class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-elevated text-ink-muted transition-colors hover:border-accent-border hover:text-ink"
              title="Previous day"
              aria-label="Previous day"
            >
              <lucide-icon [img]="prevIcon" class="h-3.5 w-3.5" />
            </button>
            <input
              type="date"
              [ngModel]="selectedDate()"
              (ngModelChange)="onDateChange($event)"
              class="rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs text-ink focus:border-accent-border focus:outline-none"
              aria-label="Filter by applied date"
            />
            <button
              type="button"
              (click)="shiftDate(1)"
              class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-elevated text-ink-muted transition-colors hover:border-accent-border hover:text-ink"
              title="Next day"
              aria-label="Next day"
            >
              <lucide-icon [img]="nextIcon" class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      <!-- Job Applications List -->
      @if (loading()) {
        <div class="py-12 text-center text-xs text-ink-muted">Loading job applications...</div>
      } @else if (applications().length === 0) {
        <div class="py-12 text-center">
          <p class="text-sm font-medium text-ink">No applications logged for this view</p>
          <p class="mt-1 text-xs text-ink-muted">
            Use the job portals above or fill out the form to track a new company application.
          </p>
        </div>
      } @else {
        <div class="divide-y divide-border border-b border-border">
          @for (item of applications(); track item.id) {
            <article class="flex flex-col justify-between gap-3 py-4 transition-colors sm:flex-row sm:items-center">
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-sm font-semibold text-ink">{{ item.companyName }}</h3>
                  <span
                    class="rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                    [class]="platformBadgeClass(item.appliedOn)"
                  >
                    {{ platformLabel(item.appliedOn) }}
                  </span>
                </div>

                <div class="flex flex-wrap items-center gap-3 text-xs text-ink-faint">
                  <span class="inline-flex items-center gap-1">
                    <lucide-icon [img]="calendarIcon" class="h-3 w-3" />
                    {{ item.appliedDate | date: 'EEE, MMM d, y' }}
                  </span>
                  @if (item.notes) {
                    <span class="text-ink-muted">· {{ item.notes }}</span>
                  }
                </div>
              </div>

              <div class="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  (click)="openEditForm(item)"
                  class="rounded-md p-1.5 text-ink-faint transition-colors hover:text-ink"
                  title="Edit application"
                  aria-label="Edit application"
                >
                  <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  (click)="deleteApplication(item)"
                  class="rounded-md p-1.5 text-ink-faint transition-colors hover:text-rose-500"
                  title="Delete application"
                  aria-label="Delete application"
                >
                  <lucide-icon [img]="deleteIcon" class="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class JobApplicationsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(JobApplicationApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly briefcaseIcon = Briefcase;
  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly externalLinkIcon = ExternalLink;
  readonly calendarIcon = Calendar;
  readonly editIcon = Pencil;
  readonly deleteIcon = Trash2;
  readonly prevIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;

  readonly today = toLocalIsoDate();
  readonly activeView = signal<ApplicationDateTab>('today');
  readonly selectedDate = signal<string>(this.today);
  readonly selectedPlatform = signal<JobPlatform | ''>('');

  readonly applications = signal<JobApplicationItem[]>([]);
  readonly totalCount = signal<number>(0);
  readonly todayCount = signal<number>(0);

  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly formOpen = signal<boolean>(true);
  readonly editingId = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly viewTabs: ReadonlyArray<{ key: ApplicationDateTab; label: string }> = [
    { key: 'previous', label: 'Previous' },
    { key: 'today', label: 'Today' },
    { key: 'all', label: 'All Dates' }
  ];

  readonly platformOptions: ReadonlyArray<PlatformOption> = [
    { value: 'GMAIL', label: 'Gmail', badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-400' },
    { value: 'LINKEDIN', label: 'LinkedIn', badgeClass: 'border-sky-500/30 bg-sky-500/10 text-sky-400' },
    { value: 'NAUKARI', label: 'Naukari', badgeClass: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400' },
    { value: 'COMPANY_CAREER', label: 'Company Career', badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' },
    { value: 'INDEED', label: 'Indeed', badgeClass: 'border-blue-500/30 bg-blue-500/10 text-blue-400' },
    { value: 'UNSTOP', label: 'Unstop', badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-400' },
    { value: 'WELLFOUND', label: 'WellFound', badgeClass: 'border-violet-500/30 bg-violet-500/10 text-violet-400' },
    { value: 'BUILT_IN', label: 'Built In', badgeClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400' }
  ];

  readonly portalShortcuts: ReadonlyArray<PortalShortcut> = [
    {
      key: 'LINKEDIN',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/jobs',
      subtitle: 'Network & roles',
      accentBg: 'rgba(10, 102, 194, 0.16)',
      accentText: '#38bdf8'
    },
    {
      key: 'INDEED',
      label: 'Indeed',
      url: 'https://www.indeed.com',
      subtitle: 'Search listings',
      accentBg: 'rgba(33, 100, 243, 0.16)',
      accentText: '#60a5fa'
    },
    {
      key: 'NAUKARI',
      label: 'Naukari',
      url: 'https://www.naukri.com',
      subtitle: 'India tech jobs',
      accentBg: 'rgba(39, 93, 245, 0.16)',
      accentText: '#818cf8'
    },
    {
      key: 'WELLFOUND',
      label: 'WellFound',
      url: 'https://wellfound.com/jobs',
      subtitle: 'Startups',
      accentBg: 'rgba(168, 85, 247, 0.16)',
      accentText: '#c084fc'
    },
    {
      key: 'UNSTOP',
      label: 'Unstop',
      url: 'https://unstop.com/jobs',
      subtitle: 'Challenges & jobs',
      accentBg: 'rgba(245, 158, 11, 0.16)',
      accentText: '#fbbf24'
    },
    {
      key: 'BUILT_IN',
      label: 'Built In',
      url: 'https://builtin.com/jobs',
      subtitle: 'Tech companies',
      accentBg: 'rgba(6, 182, 212, 0.16)',
      accentText: '#22d3ee'
    }
  ];

  readonly applicationForm = this.fb.nonNullable.group({
    companyName: ['', [Validators.required, Validators.maxLength(255)]],
    appliedOn: ['LINKEDIN' as JobPlatform, [Validators.required]],
    appliedDate: [this.today, [Validators.required]],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadApplications();
  }

  toggleForm(): void {
    if (this.formOpen()) {
      this.closeForm();
    } else {
      this.editingId.set(null);
      this.applicationForm.reset({
        companyName: '',
        appliedOn: 'LINKEDIN',
        appliedDate: this.selectedDate() || this.today,
        notes: ''
      });
      this.formOpen.set(true);
    }
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
  }

  openEditForm(item: JobApplicationItem): void {
    this.editingId.set(item.id);
    this.applicationForm.reset({
      companyName: item.companyName,
      appliedOn: item.appliedOn,
      appliedDate: item.appliedDate,
      notes: item.notes ?? ''
    });
    this.formOpen.set(true);
  }

  selectView(tab: ApplicationDateTab): void {
    this.activeView.set(tab);
    if (tab === 'today') {
      this.selectedDate.set(this.today);
    } else if (tab === 'previous') {
      this.selectedDate.set(addDays(this.today, -1));
    }
    this.loadApplications();
  }

  shiftDate(deltaDays: number): void {
    const nextDate = addDays(this.selectedDate() || this.today, deltaDays);
    this.onDateChange(nextDate);
  }

  onDateChange(date: string): void {
    const normalized = date || this.today;
    this.selectedDate.set(normalized);
    this.activeView.set(normalized === this.today ? 'today' : 'custom');
    this.loadApplications();
  }

  onPlatformFilterChange(platform: JobPlatform | ''): void {
    this.selectedPlatform.set(platform);
    this.loadApplications();
  }

  loadApplications(showLoader = true): void {
    const view = this.activeView();
    const filters: {
      date?: string;
      endDate?: string;
      platform?: JobPlatform;
      clientDate?: string;
    } = {
      clientDate: this.today
    };

    if (view === 'today') {
      filters.date = this.today;
    } else if (view === 'custom' && this.selectedDate()) {
      filters.date = this.selectedDate();
    } else if (view === 'previous') {
      filters.endDate = addDays(this.today, -1);
    }

    const platform = this.selectedPlatform();
    if (platform) {
      filters.platform = platform;
    }

    const cacheKey = `jobs:${view}:${filters.date ?? ''}:${filters.endDate ?? ''}:${platform}`;
    const cached = this.tabCache.get<JobApplicationListResponse>(cacheKey);
    if (cached) {
      this.applications.set(cached.applications);
      this.totalCount.set(cached.totalCount);
      this.todayCount.set(cached.todayCount);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.errorMessage.set(null);

    this.api.list(filters).subscribe({
      next: (res) => {
        this.tabCache.set(cacheKey, res);
        this.applications.set(res.applications);
        this.totalCount.set(res.totalCount);
        this.todayCount.set(res.todayCount);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Could not load job applications.');
        }
      }
    });
  }

  saveApplication(): void {
    if (this.applicationForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.applicationForm.getRawValue();
    const payload = {
      companyName: raw.companyName,
      appliedOn: raw.appliedOn,
      appliedDate: raw.appliedDate,
      notes: raw.notes || null
    };

    const id = this.editingId();
    const obs = id ? this.api.update(id, payload) : this.api.create(payload);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.editingId.set(null);
        this.applicationForm.reset({
          companyName: '',
          appliedOn: raw.appliedOn,
          appliedDate: raw.appliedDate,
          notes: ''
        });
        this.tabCache.deletePrefix('jobs:');
        // Keep selected view aligned with the date just saved if currently filtering another date
        if (this.activeView() !== 'all' && raw.appliedDate !== this.selectedDate()) {
          this.onDateChange(raw.appliedDate);
          return;
        }
        this.loadApplications(false);
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not save job application.');
      }
    });
  }

  deleteApplication(item: JobApplicationItem): void {
    this.api.delete(item.id).subscribe({
      next: () => {
        this.tabCache.deletePrefix('jobs:');
        this.loadApplications(false);
      },
      error: () => this.errorMessage.set('Could not delete job application.')
    });
  }

  platformLabel(platform: JobPlatform): string {
    return this.platformOptions.find((o) => o.value === platform)?.label ?? platform;
  }

  platformBadgeClass(platform: JobPlatform): string {
    return (
      this.platformOptions.find((o) => o.value === platform)?.badgeClass ??
      'border-border bg-elevated text-ink-muted'
    );
  }
}
