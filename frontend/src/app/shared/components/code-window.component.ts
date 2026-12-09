import { Component, computed, input } from '@angular/core';
import { CodeToken, TokenType, highlightCodeLines } from '../utils/code-highlighter';

@Component({
  selector: 'app-code-window',
  standalone: true,
  template: `
    <div
      class="overflow-hidden rounded-2xl border border-border bg-surface text-ink shadow-sm transition-colors duration-300 dark:border-white/[0.07] dark:bg-[#0a0a0b] dark:shadow-[0_14px_40px_rgba(0,0,0,0.6)]"
    >
      <!-- iOS / macOS Style Window Header Bar -->
      <div
        class="flex items-center justify-between gap-4 border-b border-border bg-elevated px-4 py-3 dark:border-white/[0.06] dark:bg-[#0f0f10]"
      >
        <div class="flex items-center gap-2" aria-hidden="true">
          <span class="h-3 w-3 rounded-full bg-[#ff5f56]"></span>
          <span class="h-3 w-3 rounded-full bg-[#ffbd2e]"></span>
          <span class="h-3 w-3 rounded-full bg-[#27c93f]"></span>
        </div>

        <div class="flex min-w-0 items-center gap-2 font-mono text-xs text-ink-muted">
          <span class="truncate font-medium text-ink">{{ fileName() || 'Snippet' }}</span>
          <span class="text-ink-faint">·</span>
          <span class="shrink-0 text-[11px] text-accent">{{ language() }}</span>
        </div>
      </div>

      <!-- Read-Only Formatted Code Body -->
      <div class="overflow-x-auto px-4 py-5 sm:px-6 sm:py-6">
        <pre class="m-0 select-text cursor-text font-mono text-[13px] leading-6 text-ink"><code>@for (line of lines(); track $index; let rowIdx = $index) {<div class="flex min-w-max"><span class="w-9 shrink-0 select-none pr-4 text-right text-[11px] text-ink-faint opacity-60">{{ rowIdx + 1 }}</span><span class="flex-1 select-text whitespace-pre">@if (line.length === 0) { } @else {@for (tok of line; track $index) {<span [class]="tokenClass(tok.type)">{{ tok.text }}</span>}}</span></div>}</code></pre>
      </div>
    </div>
  `
})
export class CodeWindowComponent {
  readonly fileName = input<string>('');
  readonly code = input<string>('');
  readonly language = input<string>('plaintext');

  readonly lines = computed<CodeToken[][]>(() =>
    highlightCodeLines(this.code(), this.language())
  );

  tokenClass(type: TokenType): string {
    switch (type) {
      case 'keyword':
        return 'text-[#1d5fa7] dark:text-[#66a3d2]';
      case 'type':
        return 'text-[#2c6e80] dark:text-[#6cb6c9]';
      case 'annotation':
        return 'text-[#a16207] dark:text-[#d4a862]';
      case 'string':
        return 'text-[#1e7a4c] dark:text-[#74bc91]';
      case 'comment':
        return 'italic text-slate-400 dark:text-slate-500';
      case 'number':
        return 'text-[#7c3aed] dark:text-[#b494dc]';
      case 'punctuation':
        return 'text-slate-500 dark:text-slate-400';
      default:
        return 'text-ink';
    }
  }
}
