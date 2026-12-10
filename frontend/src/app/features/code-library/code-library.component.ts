import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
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
  Upload,
  X
} from 'lucide-angular';
import { catchError, concatMap, from, map, of, toArray } from 'rxjs';
import { BreadcrumbItem, CodeBrowserResponse, CodeNode } from '../../core/models/lifestack.models';
import { CodeApiService } from '../../core/services/code-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';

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

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const EXTENSION_LANGUAGE_MAP: Record<string, SupportedLanguage> = {
  java: 'java',
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  sql: 'sql',
  py: 'python',
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'css',
  sass: 'css',
  less: 'css',
  json: 'json',
  yml: 'yaml',
  yaml: 'yaml',
  md: 'markdown',
  markdown: 'markdown',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  ps1: 'shell',
  go: 'go',
  rs: 'rust',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  c: 'cpp',
  h: 'cpp',
  cs: 'csharp',
  xml: 'xml',
  svg: 'xml',
  pom: 'xml',
  txt: 'plaintext',
  log: 'plaintext',
  properties: 'plaintext',
  env: 'plaintext'
};

export function inferLanguageFromFilename(fileName: string): SupportedLanguage {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx === -1 || dotIdx === fileName.length - 1) {
    return 'plaintext';
  }
  const ext = fileName.slice(dotIdx + 1).toLowerCase();
  return EXTENSION_LANGUAGE_MAP[ext] ?? 'plaintext';
}

@Component({
  selector: 'app-code-library',
  standalone: true,
  imports: [DatePipe, RouterLink, FormsModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Top Controls -->
      <section class="flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div class="relative flex-1 sm:max-w-sm">
          <lucide-icon
            [img]="searchIcon"
            [size]="14"
            class="pointer-events-none absolute left-3.5 top-1/2 flex h-3.5 w-3.5 -translate-y-1/2 items-center justify-center text-ink-faint [&>svg]:h-3.5 [&>svg]:w-3.5"
          />
          <input
            type="search"
            [ngModel]="searchQuery()"
            (ngModelChange)="onSearchChange($event)"
            placeholder="Search files by name..."
            class="w-full rounded-md border border-border bg-elevated py-2 pl-10 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent-border focus:outline-none"
          />
        </div>

        <input
          #fileUploadInput
          type="file"
          multiple
          class="hidden"
          (change)="onFileInputSelected($event)"
        />

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="openFolderModal()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-border hover:text-accent-hover"
          >
            <lucide-icon [img]="folderPlusIcon" [size]="14" />
            <span>New Folder</span>
          </button>

          <button
            type="button"
            [disabled]="uploading()"
            (click)="triggerFileUpload()"
            title="Select one or multiple code files (Ctrl/Shift-click) to upload into this folder"
            class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-border hover:text-accent-hover disabled:opacity-60"
          >
            <lucide-icon [img]="uploadIcon" [size]="14" />
            <span>{{ uploading() ? (uploadProgress() ? 'Uploading ' + uploadProgress() + '...' : 'Uploading...') : 'Upload Files' }}</span>
          </button>

          <button
            type="button"
            (click)="openFileModal()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/20"
          >
            <lucide-icon [img]="plusIcon" [size]="14" />
            <span>New Code File</span>
          </button>
        </div>
      </section>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          {{ errorMessage() }}
        </div>
      }

      @if (uploadNotice()) {
        <div class="flex items-center justify-between gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-400">
          <span>{{ uploadNotice() }}</span>
          <button
            type="button"
            (click)="uploadNotice.set(null)"
            class="rounded p-0.5 hover:bg-emerald-500/20"
          >
            <lucide-icon [img]="closeIcon" [size]="14" />
          </button>
        </div>
      }

      <!-- New Folder Form -->
      @if (folderFormOpen()) {
        <section class="border-b border-border pb-6">
          <div class="flex items-center justify-between pb-3">
            <h3 class="text-sm font-semibold text-ink">Create Folder</h3>
            <button
              type="button"
              (click)="folderFormOpen.set(false)"
              class="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink"
            >
              <lucide-icon [img]="closeIcon" class="h-4 w-4" />
            </button>
          </div>
          <form [formGroup]="folderForm" (ngSubmit)="createFolder()" class="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              formControlName="name"
              placeholder="Folder name"
              class="flex-1 rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
            />
            <button
              type="submit"
              [disabled]="saving() || folderForm.invalid"
              class="rounded-lg border border-accent-border bg-accent-soft px-4 py-2 text-xs font-medium text-ink hover:bg-accent/25 disabled:opacity-60"
            >
              {{ saving() ? 'Creating...' : 'Create Folder' }}
            </button>
          </form>
        </section>
      }

      <!-- New File Form -->
      @if (fileFormOpen()) {
        <section class="border-b border-border pb-6">
          <div class="flex items-center justify-between pb-3">
            <h3 class="text-sm font-semibold text-ink">Save New Code File</h3>
            <button
              type="button"
              (click)="fileFormOpen.set(false)"
              class="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink"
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
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-ink-muted">Language</label>
                <select
                  formControlName="language"
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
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
                  class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink focus:border-accent-border focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between gap-2">
                <label class="block text-xs font-medium text-ink-muted">Source Code (max 500 KB)</label>
                <div class="flex items-center gap-3">
                  <label class="cursor-pointer text-[11px] font-medium text-accent hover:underline">
                    Load from device
                    <input
                      type="file"
                      class="hidden"
                      (change)="onFormFileLoad($event)"
                    />
                  </label>
                  <span class="font-mono text-[11px] text-ink-faint">
                    {{ contentByteSize() }} / 512000 bytes
                  </span>
                </div>
              </div>
              <textarea
                formControlName="content"
                rows="10"
                placeholder="Paste code..."
                class="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 font-mono text-xs text-ink focus:border-accent-border focus:outline-none"
              ></textarea>
            </div>

            <div class="flex justify-end gap-2">
              <button
                type="button"
                (click)="fileFormOpen.set(false)"
                class="rounded-md border border-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="saving() || fileForm.invalid || contentByteSize() > 512000"
                class="rounded-md border border-accent-border bg-accent-soft px-4 py-1.5 text-xs font-medium text-ink hover:bg-accent/25 disabled:opacity-60"
              >
                {{ saving() ? 'Saving...' : 'Save Code File' }}
              </button>
            </div>
          </form>
        </section>
      }

      <div class="grid gap-8 lg:grid-cols-3">
        <!-- Folder & File Explorer -->
        <section
          class="rounded-xl transition-colors lg:col-span-2 lg:border-r lg:border-border lg:pr-8"
          [class.ring-2]="isDraggingOver()"
          [class.ring-accent-border]="isDraggingOver()"
          [class.bg-accent-soft]="isDraggingOver()"
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave($event)"
          (drop)="onFileDrop($event)"
        >
          <!-- Breadcrumbs -->
          <div class="flex flex-wrap items-center gap-1 border-b border-border pb-3 text-xs">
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
                Create a folder, upload code files, or drag & drop files here.
              </p>
            </div>
          } @else {
            <div class="divide-y divide-border">
              @for (item of items(); track item.id) {
                <div class="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-elevated/50">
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
                          class="w-full max-w-xs rounded border border-border bg-elevated px-2 py-1 text-xs text-ink"
                        />
                        <button
                          type="button"
                          (click)="confirmRename(item)"
                          class="rounded border border-accent-border bg-accent-soft px-2 py-1 text-xs font-medium text-ink"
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
                        class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                      >
                        <lucide-icon [img]="externalIcon" class="h-3.5 w-3.5" />
                      </a>
                    }

                    <button
                      type="button"
                      (click)="startRename(item)"
                      title="Rename"
                      class="rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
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
          <div class="flex items-center gap-2 border-b border-border pb-3">
            <lucide-icon [img]="clockIcon" class="h-4 w-4 text-accent" />
            <h3 class="text-sm font-semibold text-ink">Recently Saved</h3>
          </div>

          @if (recentFiles().length === 0) {
            <p class="mt-4 text-xs text-ink-muted">No saved code files yet.</p>
          } @else {
            <div class="mt-2 divide-y divide-border">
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
  @ViewChild('fileUploadInput') private fileUploadInput?: ElementRef<HTMLInputElement>;

  private readonly fb = inject(FormBuilder);
  private readonly codeApi = inject(CodeApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly searchIcon = Search;
  readonly folderPlusIcon = FolderPlus;
  readonly uploadIcon = Upload;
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
  readonly uploading = signal(false);
  readonly uploadProgress = signal<string | null>(null);
  readonly isDraggingOver = signal(false);
  readonly folderFormOpen = signal(false);
  readonly fileFormOpen = signal(false);
  readonly renamingId = signal<string | null>(null);
  readonly renameValue = signal<string>('');
  readonly errorMessage = signal<string | null>(null);
  readonly uploadNotice = signal<string | null>(null);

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
    this.uploadNotice.set(null);
    this.currentFolderId.set(folderId);
    this.loadVault();
  }

  triggerFileUpload(): void {
    this.errorMessage.set(null);
    this.uploadNotice.set(null);
    this.fileUploadInput?.nativeElement.click();
  }

  onFileInputSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    input.value = '';
    if (files.length > 0) {
      void this.uploadSelectedFiles(files);
    }
  }

  onDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes('Files')) {
      event.preventDefault();
      this.isDraggingOver.set(true);
    }
  }

  onDragLeave(event: DragEvent): void {
    if (event.currentTarget === event.target || !(event.currentTarget as Node).contains(event.relatedTarget as Node)) {
      this.isDraggingOver.set(false);
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingOver.set(false);
    const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
    if (files.length > 0) {
      void this.uploadSelectedFiles(files);
    }
  }

  async onFormFileLoad(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const read = await this.readCodeFile(file);
    if ('error' in read) {
      this.errorMessage.set(read.error);
      return;
    }

    this.errorMessage.set(null);
    this.fileForm.patchValue({
      name: read.name,
      language: read.language,
      content: read.content
    });
  }

  private async uploadSelectedFiles(files: File[]): Promise<void> {
    if (this.uploading()) return;
    this.uploading.set(true);
    this.uploadProgress.set(null);
    this.errorMessage.set(null);
    this.uploadNotice.set(null);

    const validationErrors: string[] = [];
    const parsedFiles: { name: string; language: SupportedLanguage; content: string }[] = [];

    for (const file of files) {
      const parsed = await this.readCodeFile(file);
      if ('error' in parsed) {
        validationErrors.push(parsed.error);
      } else {
        parsedFiles.push(parsed);
      }
    }

    if (parsedFiles.length === 0) {
      this.uploading.set(false);
      this.errorMessage.set(validationErrors.join(' · ') || 'No valid code files selected.');
      return;
    }

    const total = parsedFiles.length;
    from(parsedFiles.map((parsed, idx) => ({ parsed, idx })))
      .pipe(
        concatMap(({ parsed, idx }) => {
          this.uploadProgress.set(`${idx + 1}/${total}`);
          return this.codeApi
            .createFile({
              name: parsed.name,
              parentId: this.currentFolderId(),
              language: parsed.language,
              content: parsed.content,
              githubUrl: null
            })
            .pipe(
              map(() => ({ ok: true as const, name: parsed.name })),
              catchError((err) =>
                of({
                  ok: false as const,
                  name: parsed.name,
                  error: (err.error?.message as string | undefined) || 'Upload failed'
                })
              )
            );
        }),
        toArray()
      )
      .subscribe({
        next: (results) => {
          this.uploading.set(false);
          this.uploadProgress.set(null);
          const succeeded = results.filter((r) => r.ok);
          const failed = results.filter((r) => !r.ok);

          if (succeeded.length > 0) {
            this.uploadNotice.set(
              succeeded.length === 1
                ? `Uploaded "${succeeded[0].name}" to current folder.`
                : `Uploaded ${succeeded.length} code files to current folder.`
            );
            this.loadVault();
          }

          const failureMessages = [
            ...validationErrors,
            ...failed.map((f) => `${f.name}: ${'error' in f ? f.error : 'Upload failed'}`)
          ];
          if (failureMessages.length > 0) {
            this.errorMessage.set(failureMessages.join(' · '));
          }
        },
        error: () => {
          this.uploading.set(false);
          this.uploadProgress.set(null);
          this.errorMessage.set('Failed to upload selected files.');
        }
      });
  }

  private async readCodeFile(
    file: File
  ): Promise<{ name: string; language: SupportedLanguage; content: string } | { error: string }> {
    const content = await file.text();
    if (content.includes('\0')) {
      return { error: `${file.name}: binary files cannot be uploaded as code.` };
    }
    const byteSize = new TextEncoder().encode(content).length;
    if (byteSize > 512000) {
      return { error: `${file.name}: exceeds the 500 KB limit.` };
    }
    return {
      name: file.name.trim().slice(0, 255),
      language: inferLanguageFromFilename(file.name),
      content
    };
  }

  loadVault(showLoader = true): void {
    const folderId = this.currentFolderId();
    const search = this.searchQuery();
    const cacheKey = `code:${folderId ?? 'root'}:${search.trim()}`;
    const cached = this.tabCache.get<CodeBrowserResponse>(cacheKey);
    if (cached) {
      this.breadcrumbs.set(cached.breadcrumbs);
      this.items.set(cached.items);
      this.recentFiles.set(cached.recentFiles);
      this.loading.set(false);
    } else if (showLoader) {
      this.loading.set(true);
    }
    this.errorMessage.set(null);
    this.codeApi.browse(folderId, search).subscribe({
      next: (res) => {
        this.tabCache.set(cacheKey, res);
        this.breadcrumbs.set(res.breadcrumbs);
        this.items.set(res.items);
        this.recentFiles.set(res.recentFiles);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        if (!cached) {
          this.errorMessage.set('Failed to load code library.');
        }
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
          this.tabCache.deletePrefix('code:');
          this.tabCache.deletePrefix('dashboard:');
          this.loadVault(false);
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
          this.tabCache.deletePrefix('code:');
          this.tabCache.deletePrefix('dashboard:');
          this.loadVault(false);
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
      next: () => {
        this.tabCache.deletePrefix('code:');
        this.tabCache.deletePrefix('dashboard:');
        this.loadVault(false);
      },
      error: () => this.errorMessage.set('Could not delete item.')
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
}
