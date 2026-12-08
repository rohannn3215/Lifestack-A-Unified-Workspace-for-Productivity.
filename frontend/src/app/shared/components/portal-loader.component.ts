import { Component, inject } from '@angular/core';
import { PortalLoaderService } from '../../core/services/portal-loader.service';

@Component({
  selector: 'app-portal-loader',
  standalone: true,
  template: `
    @if (loader.visible()) {
      <div
        class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#03080d] px-6 transition-opacity duration-300"
        [class]="loader.closing() ? 'opacity-0' : 'opacity-100'"
        role="status"
        aria-live="polite"
      >
        <!-- Subtle Ambient Cyan Glow -->
        <div
          class="pointer-events-none absolute h-80 w-80 rounded-full bg-cyan-500/12 blur-[100px] ls-aurora-1"
        ></div>

        <div class="relative flex flex-col items-center">
          <!-- Clean Project Logo (No Glass Box) -->
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="h-12 w-auto select-none object-contain sm:h-14"
          />

          <!-- Progress Sweep Bar -->
          <div class="mt-8 h-[3px] w-56 overflow-hidden rounded-full bg-white/10">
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
