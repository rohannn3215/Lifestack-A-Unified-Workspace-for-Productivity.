import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowRight, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-module-foundation',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <section class="rounded-lg border border-border bg-surface p-6">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <span
            class="inline-flex items-center rounded border border-accent-border bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent"
          >
            {{ phaseLabel() }}
          </span>
          <h2 class="mt-2 text-lg font-semibold tracking-tight text-ink">{{ title() }}</h2>
        </div>
        <a
          routerLink="/dashboard"
          class="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
        >
          <span>Back to Dashboard</span>
          <lucide-icon [img]="arrowIcon" class="h-3.5 w-3.5" />
        </a>
      </div>

      <p class="mt-4 text-sm leading-relaxed text-ink-muted">
        {{ description() }}
      </p>

      @if (endpoints().length > 0) {
        <div class="mt-5">
          <h3 class="text-xs font-medium uppercase tracking-wider text-ink-faint">
            Planned REST Endpoints
          </h3>
          <div class="mt-2 flex flex-wrap gap-2">
            @for (endpoint of endpoints(); track endpoint) {
              <code
                class="rounded border border-border bg-elevated px-2.5 py-1 font-mono text-xs text-ink-muted"
              >
                {{ endpoint }}
              </code>
            }
          </div>
        </div>
      }
    </section>
  `
})
export class ModuleFoundationComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly phaseLabel = input<string>('Scheduled Module');
  readonly endpoints = input<string[]>([]);

  readonly arrowIcon = ArrowRight;
}
