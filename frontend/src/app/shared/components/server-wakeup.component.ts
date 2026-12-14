import { Component, inject } from '@angular/core';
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
          class="pointer-events-none absolute hidden h-80 w-80 rounded-full bg-accent/5 blur-[140px] dark:block"
        ></div>

        <div class="relative flex flex-col items-center text-center">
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

          <!-- Clean Headline Only -->
          <h2 class="mt-6 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {{ wakeup.headline() }}
          </h2>
        </div>
      </div>
    }
  `
})
export class ServerWakeupComponent {
  readonly wakeup = inject(ServerWakeupService);

  readonly serverIcon = Server;
  readonly checkIcon = Check;
}
