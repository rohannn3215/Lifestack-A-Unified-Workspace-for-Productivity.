import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowUpRight, ChevronRight, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div
      class="relative overflow-x-hidden bg-[#03080d] text-slate-100 selection:bg-cyan-400/25 selection:text-white"
    >
      <!-- Animated Background Layers -->
      <div class="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          class="absolute inset-0 ls-grid-animated [mask-image:radial-gradient(ellipse_80%_70%_at_50%_48%,black_30%,transparent_100%)]"
        ></div>

        <div
          class="absolute left-1/2 top-1/3 h-[540px] w-[880px] -translate-x-1/2 -translate-y-1/2 rounded-full ls-aurora-1 blur-[110px]"
          style="background: radial-gradient(circle, rgba(14, 116, 144, 0.36), rgba(6, 78, 107, 0.14) 55%, transparent 80%);"
        ></div>
        <div
          class="absolute bottom-[-120px] left-1/2 h-[360px] w-[960px] -translate-x-1/2 rounded-full ls-aurora-2 blur-[100px]"
          style="background: radial-gradient(circle, rgba(34, 211, 238, 0.24), rgba(14, 116, 144, 0.12) 55%, transparent 80%);"
        ></div>
      </div>

      <!-- Full-Viewport Canvas Wrapper (Equal Spacing Top/Bottom/Left/Right) -->
      <div class="relative z-10 p-3 sm:p-5 lg:p-6">
        <section
          class="relative flex min-h-[calc(100vh-24px)] w-full flex-col justify-between overflow-hidden rounded-[32px] border border-white/10 bg-[#040d15]/75 px-5 py-5 shadow-[0_0_90px_rgba(8,145,178,0.14)] backdrop-blur-sm sm:min-h-[calc(100vh-40px)] sm:rounded-[48px] sm:px-10 sm:py-7 lg:min-h-[calc(100vh-48px)] lg:rounded-[56px]"
        >
          <!-- Animated Left & Right Cyan Edge Beams -->
          <div
            class="pointer-events-none absolute left-0 top-1/2 h-56 w-[1.5px] bg-gradient-to-b from-transparent via-cyan-300/80 to-transparent ls-edge-beam"
          ></div>
          <div
            class="pointer-events-none absolute right-0 top-1/2 h-56 w-[1.5px] bg-gradient-to-b from-transparent via-cyan-300/80 to-transparent ls-edge-beam"
          ></div>

          <!-- Subtle Top & Bottom Hairline Shimmer -->
          <div
            class="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent"
          ></div>
          <div
            class="pointer-events-none absolute inset-x-16 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent"
          ></div>

          <!-- Header Inside Canvas -->
          <header class="relative z-10 flex w-full items-center justify-between">
            <a routerLink="/" class="inline-flex items-center focus:outline-none">
              <img
                src="/images/lifestack-logo.png"
                alt="LifeStack"
                class="h-8 w-auto select-none object-contain transition-transform duration-300 hover:scale-[1.03] sm:h-9"
              />
            </a>

            <a
              routerLink="/login"
              class="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-cyan-300/30 bg-white/[0.04] px-5 py-2 text-xs font-medium tracking-wide text-white shadow-[0_0_24px_rgba(34,211,238,0.12)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/75 hover:bg-cyan-400/15 hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] sm:text-sm"
            >
              <span
                class="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              ></span>
              <span class="relative">Sign In</span>
              <lucide-icon
                [img]="arrowIcon"
                class="relative h-3.5 w-3.5 text-cyan-300 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </header>

          <!-- Centered Hero Content -->
          <main class="relative z-10 mx-auto my-auto max-w-3xl py-10 text-center">
            <div
              class="mx-auto inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/[0.07] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-200/90"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse"></span>
              <span>Personal Developer Workspace</span>
            </div>

            <h1
              class="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.06]"
            >
              Organize. Learn.
              <span
                class="mt-1 block bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent"
              >
                Build. Grow.
              </span>
            </h1>

            <p class="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-slate-300/80 sm:text-base">
              A clean, distraction-free command center for your daily execution, weighted goals,
              technical learning progress, and personal code vault.
            </p>

            <div class="mt-10 flex justify-center">
              <a
                routerLink="/login"
                class="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl border border-cyan-200/40 bg-white/[0.06] px-7 py-3.5 text-sm font-medium text-white shadow-[0_0_36px_rgba(56,189,248,0.2)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-cyan-300/80 hover:bg-cyan-400/15 hover:shadow-[0_0_46px_rgba(56,189,248,0.38)] sm:text-base"
              >
                <span
                  class="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cyan-200/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                ></span>
                <span class="relative">Get Started</span>
                <lucide-icon
                  [img]="chevronIcon"
                  class="relative h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            </div>
          </main>

          <!-- Subtle Bottom Spacer to Balance Top Header Inside Canvas -->
          <div class="h-4 sm:h-6" aria-hidden="true"></div>
        </section>
      </div>

      <!-- Footer (Revealed on Scroll Below the Viewport Canvas) -->
      <footer class="relative z-10 border-t border-white/10 px-6 py-7 sm:px-12">
        <div class="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="h-6 w-auto object-contain opacity-90"
          />
          <p class="text-xs text-slate-400">
            Private Developer Workspace · Organize. Learn. Build. Grow.
          </p>
        </div>
      </footer>
    </div>
  `
})
export class LandingComponent {
  readonly chevronIcon = ChevronRight;
  readonly arrowIcon = ArrowUpRight;
}
