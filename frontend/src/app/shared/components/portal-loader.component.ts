import { Component, inject } from '@angular/core';
import { PortalLoaderService } from '../../core/services/portal-loader.service';

@Component({
  selector: 'app-portal-loader',
  standalone: true,
  template: `
    @if (loader.visible()) {
      <div
        class="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-canvas px-6 transition-opacity duration-300"
        [class]="loader.closing() ? 'opacity-0' : 'opacity-100'"
        role="status"
        aria-live="polite"
      >
        <!-- Ultra-Subtle Depth (Dark Mode) -->
        <div
          class="pointer-events-none absolute hidden h-80 w-80 rounded-full bg-accent/5 blur-[140px] dark:block"
        ></div>

        <div class="relative flex flex-col items-center">
          <!-- Adaptive Project Logo -->
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="hidden h-12 w-auto select-none object-contain dark:block sm:h-14"
          />
          <div class="flex items-center gap-3 dark:hidden">
            <img
              src="/images/lifestack-mark.png"
              alt=""
              class="h-10 w-10 select-none object-contain"
            />
            <span class="text-2xl font-semibold tracking-tight text-ink">
              Life<span class="text-accent">stack</span>
            </span>
          </div>

          <!-- Modern Single-Ring Circular Loader -->
          <div class="relative mt-9 flex h-14 w-14 items-center justify-center">
            <svg
              class="h-14 w-14 ls-spin-slow"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="lsLoaderArc" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#649fb0" />
                  <stop offset="55%" stop-color="#3d7d8f" />
                  <stop offset="100%" stop-color="#3d7d8f" stop-opacity="0" />
                </linearGradient>
              </defs>
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                stroke-opacity="0.12"
                stroke-width="2.5"
                class="text-ink-faint"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="url(#lsLoaderArc)"
                stroke-width="3"
                stroke-linecap="round"
                stroke-dasharray="115 70"
              />
            </svg>
          </div>

          <p class="mt-6 text-xs font-medium uppercase tracking-[0.22em] text-ink-muted">
            {{ loader.message() }}
          </p>
          <p class="mt-1.5 text-[11px] text-ink-faint">Organize · Learn · Build · Grow</p>
        </div>
      </div>
    }
  `
})
export class PortalLoaderComponent {
  readonly loader = inject(PortalLoaderService);
}
