import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  LucideAngularModule
} from 'lucide-angular';
import { CodeFileDetail } from '../../core/models/lifestack.models';
import { CodeApiService } from '../../core/services/code-api.service';
import { MonacoViewerComponent } from '../../shared/components/monaco-viewer.component';
import { SUPPORTED_LANGUAGES } from './code-library.component';

@Component({
  selector: 'app-code-viewer',
  standalone: true,
  imports: [DatePipe, RouterLink, FormsModule, LucideAngularModule, MonacoViewerComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <a
          routerLink="/code-library"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <lucide-icon [img]="backIcon" class="h-3.5 w-3.5" />
          <span>Back to Code Library</span>
        </a>

        @if (file(); as currentFile) {
          <div class="flex flex-wrap items-center gap-2">
            <select
              [ngModel]="selectedLanguage()"
              (ngModelChange)="selectedLanguage.set($event)"
              aria-label="Syntax highlighting language"
              class="rounded-md border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
            >
              @for (lang of languages; track lang) {
                <option [value]="lang">{{ lang }}</option>
              }
            </select>

            <button
              type="button"
              (click)="copyToClipboard(currentFile.content ?? '')"
              class="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-border-strong"
            >
              <lucide-icon [img]="copied() ? checkIcon : copyIcon" class="h-3.5 w-3.5 text-accent" />
              <span>{{ copied() ? 'Copied' : 'Copy' }}</span>
            </button>

            <button
              type="button"
              (click)="downloadFile(currentFile)"
              class="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <lucide-icon [img]="downloadIcon" class="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
          </div>
        }
      </div>

      @if (errorMessage()) {
        <div class="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-500">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <div class="rounded-lg border border-border bg-surface p-8 text-center text-xs text-ink-muted">
          Loading code file...
        </div>
      } @else {
        @if (file(); as currentFile) {
        <!-- File Header Metadata -->
        <section class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <div class="flex items-center gap-2.5">
            <lucide-icon [img]="fileIcon" class="h-4 w-4 text-accent" />
            <div>
              <div class="flex items-center gap-2">
                <h2 class="font-mono text-sm font-semibold text-ink">{{ currentFile.name }}</h2>
                <span class="rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">
                  {{ selectedLanguage() }}
                </span>
                <span class="rounded border border-border bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                  Read-only
                </span>
              </div>
              <p class="mt-0.5 text-[11px] text-ink-faint">
                {{ formatSize(currentFile.sizeBytes) }} · Updated {{ currentFile.updatedAt | date: 'MMM d, y HH:mm' }}
              </p>
            </div>
          </div>

          @if (currentFile.githubUrl) {
            <a
              [href]="currentFile.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink"
            >
              <span>View on GitHub</span>
              <lucide-icon [img]="externalIcon" class="h-3 w-3" />
            </a>
          }
        </section>

        <!-- Monaco Read-Only Viewer -->
        <app-monaco-viewer
          [code]="currentFile.content ?? ''"
          [language]="selectedLanguage()"
        />
        }
      }
    </div>
  `
})
export class CodeViewerComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly codeApi = inject(CodeApiService);

  readonly backIcon = ArrowLeft;
  readonly copyIcon = Copy;
  readonly checkIcon = Check;
  readonly downloadIcon = Download;
  readonly externalIcon = ExternalLink;
  readonly fileIcon = FileCode2;

  readonly languages = SUPPORTED_LANGUAGES;

  readonly file = signal<CodeFileDetail | null>(null);
  readonly selectedLanguage = signal<string>('plaintext');
  readonly loading = signal(false);
  readonly copied = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loading.set(true);
      this.codeApi.getFileById(id).subscribe({
        next: (detail) => {
          this.file.set(detail);
          this.selectedLanguage.set(detail.language || 'plaintext');
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Could not load code file.');
        }
      });
    }
  }

  copyToClipboard(content: string): void {
    navigator.clipboard.writeText(content).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    });
  }

  downloadFile(file: CodeFileDetail): void {
    const blob = new Blob([file.content ?? ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
}
