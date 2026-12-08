import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ChevronRight,
  Clock,
  Edit3,
  ExternalLink,
  FileCode2,
  Folder,
  FolderPlus,
  LucideAngularModule,
  Plus,
  Search,
  Trash2,
  X
} from 'lucide-angular';
import { BreadcrumbItem, CodeNode } from '../../core/models/lifestack.models';
import { CodeApiService } from '../../core/services/code-api.service';

export const SUPPORTED_LANGUAGES = [
  'java',
  'typescript',
  'javascript',
  'sql',
  'python',
  'html',
  'css',
  'json',
  'yaml',
  'markdown',
  'shell',
  'go',
  'rust',
  'cpp',
  'csharp',
  'xml',
  'plaintext'
] as const;

@Component({
  selector: 'app-code-library',
  standalone: true,
  imports: [DatePipe, RouterLink, FormsModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Top Controls -->
      <section class="flex flex-col justify-between gap-3 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-center">
        <div class="relative flex-1 sm:max-w-sm">
          <lucide-icon
            [img]="searchIcon"
            class="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
          />
          <input
            type="search"
            [ngModel]="searchQuery()"
            (ngModelChange)="onSearchChange($event)"
            placeholder="Search files by name..."
            class="w-full rounded-md border border-white/[0.08] bg-[#060f18] py-2 pl-8 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-cyan-400/50 focus:outline-none"
          />
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="openFolderModal()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <lucide-icon [img]="folderPlusIcon" class="h-3.5 w-3.5" />
            <span>New Folder</span>
          </button>

          <button
            type="button"
            (click)="openFileModal()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-2 text-xs font-medium text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/20 hover:text-white"
          >
            <lucide-icon [img]="plusIcon" class="h-3.5 w-3.5" />
            <span>New Code File</span>
          </button>
        </div>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      <!-- New Folder Form -->
      @if (folderFormOpen()) {
        <section class="border-b border-white/[0.07] pb-6">
          <div class="flex items-center justify-between pb-3">
            <h3 class="text-sm font-semibold text-ink">Create Folder</h3>
            <button
              type="button"
              (click)="folderFormOpen.set(false)"
              class="rounded p-1 text-ink-muted hover:bg-white/[0.05] hover:text-ink"
            >
              <lucide-icon [img]="closeIcon" class="h-4 w-4" />
            </button>
          </div>
          <form [formGroup]="folderForm" (ngSubmit)="createFolder()" class="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              formControlName="name"
              placeholder="Folder name"
              class="flex-1 rounded-md border border-white/[0.08] bg-[#060f18] px-3 py-2 text-sm text-ink focus:border-cyan-400/50 focus:outline-none"
            />
            <button
              type="submit"
              [disabled]="saving() || folderForm.invalid"
              class="rounded-lg border border-cyan-400/40 bg-cyan-400/15 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-400/25 disabled:opacity-60"
            >
              {{ saving() ? 'Creating...' : 'Create Folder' }}
            </button>
          </form>
        </section>
      }

      <!-- New File Form -->
      @if (fileFormOpen()) {
        <section class="border-b border-white/[0.07] pb-6">
          <div class="flex items-center justify-between pb-3">
            <h3 class="text-sm font-semibold text-ink">Save New Code File</h3>
            <button
              type="button"
              (click)="fileFormOpen.set(false)"
              class="rounded p-1 text-ink-muted hover:bg-white/[0.05] hover:text-ink"
            >
              <lucide-icon [img]="closeIcon" class="h-4 w-4" />
            </button>
          </div>

          <form [formGroup]="fileForm" (ngSubmit)="createFile()" class="mt-2 space-y-4">
            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="block text-xs font-medium text-ink-muted">File Name</label>
                <input
                  type="text"
                  formControlName="name"
                  placeholder="File name"
                  class="mt-1 w-full rounded-md border border-white/[0.08] bg-[#060f18] px-3 py-2 text-sm text-ink focus:border-cyan-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-ink-muted">Language</label>
                <select
                  formControlName="language"
                  class="mt-1 w-full rounded-md border border-white/[0.08] bg-[#060f18] px-3 py-2 text-sm text-ink focus:border-cyan-400/50 focus:outline-none"
                >
                  @for (lang of languages; track lang) {
                    <option [value]="lang">{{ lang }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-ink-muted">GitHub URL (optional)</label>
                <input
                  type="url"
                  formControlName="githubUrl"
                  placeholder="https://"
                  class="mt-1 w-full rounded-md border border-white/[0.08] bg-[#060f18] px-3 py-2 text-sm text-ink focus:border-cyan-400/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between">
                <label class="block text-xs font-medium text-ink-muted">Source Code (max 500 KB)</label>
                <span class="font-mono text-[11px] text-ink-faint">
                  {{ contentByteSize() }} / 512000 bytes
                </span>
              </div>
              <textarea
                formControlName="content"
                rows="10"
                placeholder="Paste code..."
                class="mt-1 w-full rounded-md border border-white/[0.08] bg-[#060f18] px-3 py-2 font-mono text-xs text-ink focus:border-cyan-400/50 focus:outline-none"
              ></textarea>
            </div>

            <div class="flex justify-end gap-2">
              <button
                type="button"
                (click)="fileFormOpen.set(false)"
                class="rounded-md border border-white/[0.08] bg-white/[0.02] px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="saving() || fileForm.invalid || contentByteSize() > 512000"
                class="rounded-md border border-cyan-400/40 bg-cyan-400/15 px-4 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-400/25 disabled:opacity-60"
              >
                {{ saving() ? 'Saving...' : 'Save Code File' }}
              </button>
            </div>
          </form>
        </section>
      }

      <div class="grid gap-8 lg:grid-cols-3">
        <!-- Folder & File Explorer -->
        <section class="lg:col-span-2 lg:border-r lg:border-white/[0.07] lg:pr-8">
          <!-- Breadcrumbs -->
          <div class="flex flex-wrap items-center gap-1 border-b border-white/[0.07] pb-3 text-xs">
            <button
              type="button"
              (click)="navigateToFolder(null)"
              class="font-medium text-ink-muted hover:text-accent"
              [class.text-ink]="currentFolderId() === null && !searchQuery().trim()"
            >
              Vault Root
            </button>

            @if (searchQuery().trim()) {
              <lucide-icon [img]="chevronIcon" class="h-3.5 w-3.5 text-ink-faint" />
              <span class="font-medium text-accent">Search: "{{ searchQuery() }}"</span>
            } @else {
              @for (crumb of breadcrumbs(); track crumb.id) {
                <lucide-icon [img]="chevronIcon" class="h-3.5 w-3.5 text-ink-faint" />
                <button
                  type="button"
                  (click)="navigateToFolder(crumb.id)"
                  class="font-medium text-ink-muted hover:text-accent"
                  [class.text-ink]="crumb.id === currentFolderId()"
                >
                  {{ crumb.name }}
                </button>
              }
            }
          </div>

          @if (loading()) {
            <div class="py-10 text-center text-xs text-ink-muted">Loading code vault...</div>
          } @else if (items().length === 0) {
            <div class="py-10 text-center">
              <p class="text-sm font-medium text-ink">
                {{ searchQuery().trim() ? 'No matching files' : 'This folder is empty' }}
              </p>
              <p class="mt-1 text-xs text-ink-muted">
                Create a folder or save a code file to organize your snippets.
              </p>
            </div>
          } @else {
            <div class="divide-y divide-white/[0.06]">
              @for (item of items(); track item.id) {
                <div class="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-white/[0.015]">
                  <div class="flex min-w-0 flex-1 items-center gap-3">
                    @if (item.type === 'FOLDER') {
                      <lucide-icon [img]="folderIcon" class="h-4 w-4 shrink-0 text-accent" />
                    } @else {
                      <lucide-icon [img]="fileIcon" class="h-4 w-4 shrink-0 text-ink-muted" />
                    }

                    @if (renamingId() === item.id) {
                      <div class="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          [ngModel]="renameValue()"
                          (ngModelChange)="renameValue.set($event)"
                          class="w-full max-w-xs rounded border border-white/[0.08] bg-[#060f18] px-2 py-1 text-xs text-ink"
                        />
                        <button
                          type="button"
                          (click)="confirmRename(item)"
                          class="rounded border border-cyan-400/40 bg-cyan-400/15 px-2 py-1 text-xs font-medium text-cyan-200"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          (click)="renamingId.set(null)"
                          class="rounded px-2 py-1 text-xs text-ink-muted hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    } @else {
                      <div class="min-w-0">
                        @if (item.type === 'FOLDER') {
                          <button
                            type="button"
                            (click)="navigateToFolder(item.id)"
                            class="truncate text-left text-sm font-medium text-ink hover:text-accent"
                          >
                            {{ item.name }}
                          </button>
                        } @else {
                          <a
                            [routerLink]="['/code-library', item.id]"
                            class="block truncate text-sm font-medium text-ink hover:text-accent"
                          >
                            {{ item.name }}
                          </a>
                        }

                        <div class="flex flex-wrap items-center gap-2 text-[11px] text-ink-faint">
                          @if (item.type === 'FILE' && item.language) {
                            <span class="font-mono">{{ item.language }}</span>
                            <span>·</span>
                            <span>{{ formatSize(item.sizeBytes) }}</span>
                          } @else {
                            <span>Folder</span>
                          }
                          <span>·</span>
                          <span>{{ item.updatedAt | date: 'MMM d, y' }}</span>
                        </div>
                      </div>
                    }
                  </div>

                  <div class="flex items-center gap-1">
                    @if (item.githubUrl) {
                      <a
                        [href]="item.githubUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open GitHub link"
                        class="rounded p-1.5 text-ink-muted hover:bg-white/[0.05] hover:text-ink"
                      >
                        <lucide-icon [img]="externalIcon" class="h-3.5 w-3.5" />
                      </a>
                    }

                    <button
                      type="button"
                      (click)="startRename(item)"
                      title="Rename"
                      class="rounded p-1.5 text-ink-muted hover:bg-white/[0.05] hover:text-ink"
                    >
                      <lucide-icon [img]="editIcon" class="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      (click)="deleteNode(item)"
                      title="Delete"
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

        <!-- Recently Saved Files -->
        <aside>
          <div class="flex items-center gap-2 border-b border-white/[0.07] pb-3">
            <lucide-icon [img]="clockIcon" class="h-4 w-4 text-accent" />
            <h3 class="text-sm font-semibold text-ink">Recently Saved</h3>
          </div>

          @if (recentFiles().length === 0) {
            <p class="mt-4 text-xs text-ink-muted">No saved code files yet.</p>
          } @else {
            <div class="mt-2 divide-y divide-white/[0.06]">
              @for (file of recentFiles(); track file.id) {
                <a
                  [routerLink]="['/code-library', file.id]"
                  class="block py-3 transition-colors hover:text-accent"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="truncate text-xs font-medium text-ink">{{ file.name }}</span>
                    <span class="shrink-0 font-mono text-[10px] text-ink-faint">
                      {{ file.language }}
                    </span>
                  </div>
                  <p class="mt-1 text-[11px] text-ink-faint">
                    {{ file.updatedAt | date: 'MMM d, HH:mm' }} · {{ formatSize(file.sizeBytes) }}
                  </p>
                </a>
              }
            </div>
          }
        </aside>
      </div>
    </div>
  `
})
export class CodeLibraryComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly codeApi = inject(CodeApiService);

  readonly searchIcon = Search;
  readonly folderPlusIcon = FolderPlus;
  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly chevronIcon = ChevronRight;
  readonly folderIcon = Folder;
  readonly fileIcon = FileCode2;
  readonly externalIcon = ExternalLink;
  readonly editIcon = Edit3;
  readonly trashIcon = Trash2;
  readonly clockIcon = Clock;

  readonly languages = SUPPORTED_LANGUAGES;

  readonly currentFolderId = signal<string | null>(null);
  readonly searchQuery = signal<string>('');
  readonly breadcrumbs = signal<BreadcrumbItem[]>([]);
  readonly items = signal<CodeNode[]>([]);
  readonly recentFiles = signal<CodeNode[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly folderFormOpen = signal(false);
  readonly fileFormOpen = signal(false);
  readonly renamingId = signal<string | null>(null);
  readonly renameValue = signal<string>('');
  readonly errorMessage = signal<string | null>(null);

  readonly folderForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(255)]]
  });

  readonly fileForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    language: ['java', [Validators.required]],
    githubUrl: [''],
    content: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadVault();
  }

  contentByteSize(): number {
    const content = this.fileForm.controls.content.value || '';
    return new TextEncoder().encode(content).length;
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.loadVault();
  }

  navigateToFolder(folderId: string | null): void {
    this.searchQuery.set('');
    this.currentFolderId.set(folderId);
    this.loadVault();
  }

  loadVault(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.codeApi.browse(this.currentFolderId(), this.searchQuery()).subscribe({
      next: (res) => {
        this.breadcrumbs.set(res.breadcrumbs);
        this.items.set(res.items);
        this.recentFiles.set(res.recentFiles);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to load code library.');
      }
    });
  }

  openFolderModal(): void {
    this.fileFormOpen.set(false);
    this.folderForm.reset({ name: '' });
    this.folderFormOpen.set(true);
  }

  openFileModal(): void {
    this.folderFormOpen.set(false);
    this.fileForm.reset({ name: '', language: 'java', githubUrl: '', content: '' });
    this.fileFormOpen.set(true);
  }

  createFolder(): void {
    if (this.folderForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    this.codeApi
      .createFolder(this.folderForm.getRawValue().name, this.currentFolderId())
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.folderFormOpen.set(false);
          this.loadVault();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message || 'Could not create folder.');
        }
      });
  }

  createFile(): void {
    if (this.fileForm.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.fileForm.getRawValue();
    this.codeApi
      .createFile({
        name: raw.name,
        parentId: this.currentFolderId(),
        language: raw.language,
        content: raw.content,
        githubUrl: raw.githubUrl.trim() || null
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.fileFormOpen.set(false);
          this.loadVault();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message || 'Could not save code file.');
        }
      });
  }

  startRename(item: CodeNode): void {
    this.renamingId.set(item.id);
    this.renameValue.set(item.name);
  }

  confirmRename(item: CodeNode): void {
    const nextName = this.renameValue().trim();
    if (!nextName) return;
    this.codeApi.update(item.id, { name: nextName }).subscribe({
      next: () => {
        this.renamingId.set(null);
        this.loadVault();
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Could not rename item.')
    });
  }

  deleteNode(item: CodeNode): void {
    this.codeApi.delete(item.id).subscribe({
      next: () => this.loadVault(),
      error: () => this.errorMessage.set('Could not delete item.')
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
}
