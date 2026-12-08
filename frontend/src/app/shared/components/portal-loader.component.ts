import { Component, inject } from '@angular/core';
import { PortalLoaderService } from '../../core/services/portal-loader.service';

@Component({
  selector: 'app-portal-loader',
  standalone: true,
  template: `
    @if (loader.visible()) {
      <div
        class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#03080d]/95 px-6 backdrop-blur-md transition-opacity duration-300"
        role="status"
        aria-live="polite"
      >
        <!-- Ambient Cyan Glow -->
        <div
          class="pointer-events-none absolute h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl ls-aurora-1"
        ></div>

        <div class="relative flex flex-col items-center">
          <!-- Branded Logo -->
          <div class="relative flex items-center justify-center">
            <div
              class="pointer-events-none absolute -inset-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.04] animate-pulse"
            ></div>
            <img
              src="/images/lifestack-logo.png"
              alt="LifeStack"
              class="relative h-12 w-auto object-contain sm:h-14"
            />
          </div>

          <!-- Progress Sweep Bar -->
          <div class="mt-8 h-1 w-52 overflow-hidden rounded-full bg-white/10">
            <div
              class="h-full w-2/5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-500 ls-loader-bar"
            ></div>
          </div>

          <p class="mt-4 text-xs font-medium tracking-wider text-slate-300">
            {{ loader.message() }}
          </p>
          <p class="mt-1 text-[11px] text-slate-500">Organize · Learn · Build · Grow</p>
        </div>
      </div>
    }
  `
})
export class PortalLoaderComponent {
  readonly loader = inject(PortalLoaderService);
}
