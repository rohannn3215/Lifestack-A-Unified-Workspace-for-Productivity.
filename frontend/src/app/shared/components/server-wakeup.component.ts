import { Component, computed, inject } from '@angular/core';
import { Check, LucideAngularModule, Server } from 'lucide-angular';
import { ServerWakeupService } from '../../core/services/server-wakeup.service';

@Component({
  selector: 'app-server-wakeup',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (wakeup.visible()) {
      <div
        class="fixed inset-0 z-[110] flex flex-col items-center justify-center overflow-hidden bg-canvas px-6 transition-opacity duration-300 ease-out"
        [class]="wakeup.closing() ? 'pointer-events-none opacity-0' : 'opacity-100'"
        role="status"
        aria-live="polite"
        aria-label="Waking up server"
      >
        <!-- Subtle Matte Depth (Dark Mode) -->
        <div
          class="pointer-events-none absolute hidden h-96 w-96 rounded-full bg-accent/10 blur-[150px] dark:block"
        ></div>

        <div
          class="relative flex w-full max-w-md flex-col items-center rounded-3xl border border-border bg-surface px-7 py-9 text-center shadow-sm dark:shadow-none sm:px-9"
        >
          <!-- Adaptive Project Logo -->
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="hidden h-10 w-auto select-none object-contain dark:block sm:h-11"
          />
          <div class="flex items-center gap-2.5 dark:hidden">
            <img
              src="/images/lifestack-mark.png"
              alt=""
              class="h-8 w-8 select-none object-contain"
            />
            <span class="text-xl font-semibold tracking-tight text-ink">
              Life<span class="text-accent">stack</span>
            </span>
          </div>

          <!-- Animated Single-Ring Loader / Ready Check -->
          <div class="relative mt-8 flex h-16 w-16 items-center justify-center">
            @if (wakeup.phase() === 'ready') {
              <div
                class="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-500 transition-all duration-300"
              >
                <lucide-icon [img]="checkIcon" class="h-6 w-6" />
              </div>
            } @else {
              <svg
                class="h-16 w-16 ls-spin-slow"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="lsWakeArc" x1="0%" y1="0%" x2="100%" y2="100%">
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
                  stroke="url(#lsWakeArc)"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-dasharray="115 70"
                />
              </svg>
              <lucide-icon
                [img]="serverIcon"
                class="absolute h-5 w-5 text-accent-hover opacity-85"
              />
            }
          </div>

          <!-- Headline & Dynamic Status -->
          <h2 class="mt-6 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {{ wakeup.headline() }}
          </h2>
          <p class="mt-2 min-h-[2.5rem] text-sm leading-relaxed text-ink-muted">
            {{ wakeup.subtitle() }}
          </p>

          <!-- Smooth Progress Bar -->
          <div class="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div
              class="h-full rounded-full transition-all duration-700 ease-out"
              [class]="
                wakeup.phase() === 'ready'
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-accent to-accent-hover'
              "
              [style.width.%]="progressPercent()"
            ></div>
          </div>

          <!-- Live Status Pill -->
          <div
            class="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-elevated px-3.5 py-1.5 text-[11px] font-medium text-ink-muted"
          >
            <span
              class="h-2 w-2 rounded-full"
              [class]="
                wakeup.phase() === 'ready'
                  ? 'bg-emerald-500'
                  : 'animate-pulse bg-amber-400'
              "
            ></span>
            @if (wakeup.phase() === 'ready') {
              <span>Backend connected</span>
            } @else {
              <span>
                Elapsed {{ wakeup.elapsedSeconds() }}s · Check #{{ wakeup.attempt() }}
              </span>
            }
          </div>

          @if (wakeup.canCancel() && wakeup.phase() === 'waking') {
            <button
              type="button"
              (click)="wakeup.cancel()"
              class="mt-5 text-xs font-medium text-ink-faint transition-colors hover:text-ink"
            >
              Cancel and return
            </button>
          }
        </div>
      </div>
    }
  `
})
export class ServerWakeupComponent {
  readonly wakeup = inject(ServerWakeupService);

  readonly serverIcon = Server;
  readonly checkIcon = Check;

  readonly progressPercent = computed(() => {
    if (this.wakeup.phase() === 'ready') {
      return 100;
    }
    // Smooth asymptotic progress up to 92% over ~50s while Render boots
    const sec = this.wakeup.elapsedSeconds();
    return Math.min(92, Math.max(12, Math.round(12 + 80 * (1 - Math.exp(-sec / 22)))));
  });
}
