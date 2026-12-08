import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';

interface MonacoEditorInstance {
  getModel(): unknown;
  dispose(): void;
  setValue(value: string): void;
  updateOptions(options: Record<string, unknown>): void;
}

interface MonacoGlobal {
  editor: {
    create(container: HTMLElement, options: Record<string, unknown>): MonacoEditorInstance;
    setModelLanguage(model: unknown, languageId: string): void;
    setTheme(themeName: string): void;
  };
}

let monacoLoadPromise: Promise<MonacoGlobal> | null = null;

function loadMonaco(): Promise<MonacoGlobal> {
  const win = window as unknown as {
    monaco?: MonacoGlobal;
    require?: {
      (deps: string[], cb: () => void): void;
      config?: (cfg: Record<string, unknown>) => void;
    };
  };

  if (win.monaco) {
    return Promise.resolve(win.monaco);
  }
  if (monacoLoadPromise) {
    return monacoLoadPromise;
  }

  monacoLoadPromise = new Promise<MonacoGlobal>((resolve, reject) => {
    const initMonaco = () => {
      if (!win.require || typeof win.require.config !== 'function') {
        reject(new Error('Monaco AMD loader failed to initialize'));
        return;
      }
      win.require.config({ paths: { vs: 'assets/monaco/vs' } });
      win.require(['vs/editor/editor.main'], () => {
        if (win.monaco) {
          resolve(win.monaco);
        } else {
          reject(new Error('Monaco global not available'));
        }
      });
    };

    const existingScript = document.querySelector('script[data-monaco-loader]');
    if (existingScript) {
      existingScript.addEventListener('load', initMonaco);
      return;
    }

    const script = document.createElement('script');
    script.src = 'assets/monaco/vs/loader.js';
    script.async = true;
    script.setAttribute('data-monaco-loader', 'true');
    script.onload = initMonaco;
    script.onerror = () => reject(new Error('Failed to load Monaco loader.js'));
    document.head.appendChild(script);
  });

  return monacoLoadPromise;
}

@Component({
  selector: 'app-monaco-viewer',
  standalone: true,
  template: `
    <div class="relative overflow-hidden rounded-md border border-border bg-canvas">
      @if (loading()) {
        <div class="flex h-[520px] items-center justify-center text-xs text-ink-muted">
          Loading Monaco Editor...
        </div>
      }
      <div #editorHost class="h-[520px] w-full" [class.hidden]="loading()"></div>
    </div>
  `
})
export class MonacoViewerComponent implements AfterViewInit, OnDestroy {
  private readonly themeService = inject(ThemeService);

  readonly editorHost = viewChild.required<ElementRef<HTMLDivElement>>('editorHost');
  readonly code = input<string>('');
  readonly language = input<string>('plaintext');

  readonly loading = signal<boolean>(true);

  private monacoApi: MonacoGlobal | null = null;
  private editor: MonacoEditorInstance | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      const value = this.code();
      const lang = this.language();
      const isDark = this.themeService.isDark();

      if (this.editor && this.monacoApi) {
        this.editor.setValue(value);
        const model = this.editor.getModel();
        if (model) {
          this.monacoApi.editor.setModelLanguage(model, lang || 'plaintext');
        }
        this.monacoApi.editor.setTheme(isDark ? 'vs-dark' : 'vs');
      }
    });
  }

  ngAfterViewInit(): void {
    loadMonaco()
      .then((monaco) => {
        if (this.destroyed) return;
        this.monacoApi = monaco;
        this.loading.set(false);

        const theme = this.themeService.isDark() ? 'vs-dark' : 'vs';
        this.editor = monaco.editor.create(this.editorHost().nativeElement, {
          value: this.code(),
          language: this.language() || 'plaintext',
          theme,
          readOnly: true,
          domReadOnly: true,
          lineNumbers: 'on',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: 'off',
          renderLineHighlight: 'line',
          padding: { top: 12, bottom: 12 },
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
          fontSize: 13
        });
      })
      .catch(() => {
        this.loading.set(false);
      });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.editor?.dispose();
    this.editor = null;
  }
}
