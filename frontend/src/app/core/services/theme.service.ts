import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'lifestack_theme';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private transitionTimer: ReturnType<typeof setTimeout> | null = null;

  readonly theme = signal<ThemeMode>(this.readInitialTheme());
  readonly isDark = computed<boolean>(() => this.theme() === 'dark');

  constructor() {
    this.applyTheme(this.theme(), false);
  }

  toggle(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  setTheme(mode: ThemeMode): void {
    if (mode === this.theme()) {
      return;
    }
    this.theme.set(mode);
    this.applyTheme(mode, true);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private readInitialTheme(): ThemeMode {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'dark';
  }

  private applyTheme(mode: ThemeMode, animate: boolean): void {
    const root = this.document.documentElement;
    if (animate) {
      root.classList.add('ls-theme-transitioning');
      if (this.transitionTimer) {
        clearTimeout(this.transitionTimer);
      }
      this.transitionTimer = setTimeout(() => {
        root.classList.remove('ls-theme-transitioning');
        this.transitionTimer = null;
      }, 360);
    }
    root.classList.toggle('dark', mode === 'dark');
  }
}
