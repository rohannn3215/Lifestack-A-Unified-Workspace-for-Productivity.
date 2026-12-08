import { Component, inject } from '@angular/core';
import { LucideAngularModule, Monitor, Moon, Sun } from 'lucide-angular';
import { ThemeMode, ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-theme-switcher',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div
      class="inline-flex items-center rounded-md border border-border bg-elevated p-0.5"
      role="group"
      aria-label="Theme switcher"
    >
      @for (option of options; track option.value) {
        <button
          type="button"
          (click)="selectTheme(option.value)"
          [attr.aria-pressed]="themeService.mode() === option.value"
          [title]="option.label + ' theme'"
          class="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium transition-colors"
          [class]="
            themeService.mode() === option.value
              ? 'bg-surface text-ink shadow-sm border border-border'
              : 'text-ink-muted hover:text-ink border border-transparent'
          "
        >
          <lucide-icon [img]="option.icon" class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">{{ option.label }}</span>
        </button>
      }
    </div>
  `
})
export class ThemeSwitcherComponent {
  readonly themeService = inject(ThemeService);

  readonly options: ReadonlyArray<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor }
  ];

  selectTheme(mode: ThemeMode): void {
    this.themeService.setMode(mode);
  }
}
