import { Component, inject } from '@angular/core';
import { PortalLoaderService } from '../../core/services/portal-loader.service';

@Component({
  selector: 'app-portal-loader',
  standalone: true,
  template: `
    @if (loader.visible()) {
      <div
        class="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#03080d] px-6 transition-opacity duration-300"
        [class]="loader.closing() ? 'opacity-0' : 'opacity-100'"
        role="status"
        aria-live="polite"
      >
        <!-- Subtle Animated Background Grid & Cyan Aura -->
        <div
          class="pointer-events-none absolute inset-0 ls-grid-animated [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black_20%,transparent_100%)]"
        ></div>
        <div
          class="pointer-events-none absolute h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px] ls-aurora-1"
        ></div>

        <div class="relative flex flex-col items-center">
          <!-- Original Project Logo -->
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="h-12 w-auto select-none object-contain sm:h-14"
          />

          <!-- Modern Dual-Orbital Circular Loader -->
          <div class="relative mt-9 flex h-16 w-16 items-center justify-center">
            <svg
              class="h-16 w-16 ls-spin-slow drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="lsLoaderArc" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#67e8f9" />
                  <stop offset="55%" stop-color="#06b6d4" />
                  <stop offset="100%" stop-color="#0284c7" stop-opacity="0" />
                </linearGradient>
              </defs>
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="rgba(255,255,255,0.08)"
                stroke-width="2.5"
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

            <svg
              class="absolute h-10 w-10 ls-spin-reverse"
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="20"
                cy="20"
                r="16"
                stroke="#38bdf8"
                stroke-opacity="0.55"
                stroke-width="2"
                stroke-linecap="round"
                stroke-dasharray="32 68"
              />
            </svg>

            <span class="absolute h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9] animate-pulse"></span>
          </div>

          <p class="mt-6 text-xs font-medium uppercase tracking-[0.22em] text-cyan-200/90">
            {{ loader.message() }}
          </p>
          <p class="mt-1.5 text-[11px] text-slate-500">Organize · Learn · Build · Grow</p>
        </div>
      </div>
    }
  `
})
export class PortalLoaderComponent {
  readonly loader = inject(PortalLoaderService);
}
