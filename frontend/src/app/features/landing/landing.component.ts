import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ArrowUpRight, ChevronRight, LucideAngularModule, Moon, Sun } from 'lucide-angular';
import { HealthService } from '../../core/services/health.service';
import { ServerWakeupService } from '../../core/services/server-wakeup.service';
import { ThemeService } from '../../core/services/theme.service';

type IntroStage = 'mark' | 'brand' | 'closing' | 'done';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    @if (introStage() !== 'done') {
      <div
        class="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-canvas px-6 transition-opacity duration-500 ease-out"
        [class]="introStage() === 'closing' ? 'pointer-events-none opacity-0' : 'opacity-100'"
        role="status"
        aria-label="Loading LifeStack"
      >
        <div class="relative flex items-center justify-center">
          <!-- Stage 1: Slow Blurred Logo Mark -> Shifts Smoothly Left on Stage 2 -->
          <div
            class="flex items-center transition-[gap] duration-[1050ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            [class]="introStage() === 'mark' ? 'gap-0' : 'gap-2'"
          >
            <img
              src="/images/lifestack.png"
              alt="LifeStack Mark"
              class="h-14 w-auto select-none object-contain ls-intro-mark-in sm:h-16"
            />

            <!-- Stage 2: Smooth Brand Name Fade & Settle -->
            <div
              class="overflow-hidden transition-[max-width] duration-[1050ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              [class]="introStage() === 'mark' ? 'max-w-0' : 'max-w-[260px]'"
            >
              @if (introStage() !== 'mark') {
                <span
                  class="ls-intro-wordmark-in block whitespace-nowrap text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
                >
                  Life<span class="text-accent-hover">stack</span>
                </span>
              }
            </div>
          </div>
        </div>
      </div>
    }

    <div
      class="relative overflow-x-hidden bg-canvas text-ink"
      [class]="
        introStage() === 'mark' || introStage() === 'brand'
          ? 'h-screen overflow-hidden'
          : ''
      "
    >
      <!-- Calm Matte Depth (Dark Mode Only) -->
      <div class="pointer-events-none fixed inset-0 hidden overflow-hidden dark:block">
        <div
          class="absolute left-1/2 top-1/3 h-[500px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full ls-aurora-1 blur-[150px]"
          style="background: radial-gradient(circle, rgba(61, 125, 143, 0.06), transparent 75%);"
        ></div>
      </div>

      <!-- Full-Viewport Canvas Wrapper (Equal Spacing Top/Bottom/Left/Right) -->
      <div class="relative z-10 p-3 sm:p-5 lg:p-6">
        <section
          class="relative flex min-h-[calc(100vh-24px)] w-full flex-col justify-between overflow-hidden rounded-[32px] border border-border bg-surface px-5 py-5 shadow-sm dark:shadow-none sm:min-h-[calc(100vh-40px)] sm:rounded-[48px] sm:px-10 sm:py-7 lg:min-h-[calc(100vh-48px)] lg:rounded-[56px]"
        >
          <!-- Subtle Left & Right Hairlines (Dark Mode Only) -->
          <div
            class="pointer-events-none absolute left-0 top-1/2 hidden h-40 w-px bg-gradient-to-b from-transparent via-accent/25 to-transparent ls-edge-beam dark:block"
          ></div>
          <div
            class="pointer-events-none absolute right-0 top-1/2 hidden h-40 w-px bg-gradient-to-b from-transparent via-accent/25 to-transparent ls-edge-beam dark:block"
          ></div>

          <!-- Header Inside Canvas -->
          <header class="relative z-10 flex w-full items-center justify-between">
            <a routerLink="/" class="inline-flex items-center gap-2 focus:outline-none">
              <img
                src="/images/lifestack-logo.png"
                alt="LifeStack"
                class="hidden h-8 w-auto select-none object-contain transition-transform duration-300 hover:scale-[1.03] dark:block sm:h-9"
              />
              <span class="flex items-center gap-2 dark:hidden">
                <img
                  src="/images/lifestack.png"
                  alt=""
                  class="h-7 w-7 select-none object-contain"
                />
                <span class="text-lg font-semibold tracking-tight text-ink">
                  Life<span class="text-accent">stack</span>
                </span>
              </span>
            </a>

            <div class="flex items-center gap-2.5">
              <button
                type="button"
                (click)="themeService.toggle()"
                [title]="themeService.isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
                [attr.aria-label]="themeService.isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
                class="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-elevated text-ink-muted transition-all duration-300 hover:scale-105 hover:border-accent-border hover:text-ink"
              >
                @if (themeService.isDark()) {
                  <lucide-icon [img]="sunIcon" class="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                } @else {
                  <lucide-icon [img]="moonIcon" class="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12" />
                }
              </button>

              <a
                href="/login"
                (click)="enterPortal($event)"
                class="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-accent-border bg-elevated px-5 py-2 text-xs font-medium tracking-wide text-ink transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-accent-hover hover:bg-accent-soft sm:text-sm"
              >
                <span
                  class="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[280%] dark:via-cyan-200/35"
                ></span>
                <span class="relative">Sign In</span>
                <lucide-icon
                  [img]="arrowIcon"
                  class="relative h-3.5 w-3.5 text-accent-hover transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </header>

          <!-- Centered Hero Content -->
          <main class="relative z-10 mx-auto my-auto max-w-3xl py-10 text-center">
            <div
              class="mx-auto inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-accent"></span>
              <span>Personal Developer Workspace</span>
            </div>

            <h1
              class="mt-6 text-4xl font-semibold tracking-tight text-ink sm:text-6xl lg:text-7xl lg:leading-[1.06]"
            >
              Organize. Learn.
              <span
                class="mt-1 block text-accent-hover"
              >
                Build. Grow.
              </span>
            </h1>

            <p class="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              A clean, distraction-free command center for your daily execution, weighted goals,
              technical learning progress, and personal code vault.
            </p>

            <div class="mt-10 flex justify-center">
              <a
                href="/login"
                (click)="enterPortal($event)"
                class="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl border border-accent-border bg-accent-soft px-7 py-3.5 text-sm font-medium text-ink transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-accent-hover hover:bg-accent/25 hover:shadow-[0_0_24px_rgba(61,125,143,0.22)] sm:text-base"
              >
                <span
                  class="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[280%] dark:via-cyan-200/40"
                ></span>
                <span class="relative">Get Started</span>
                <lucide-icon
                  [img]="chevronIcon"
                  class="relative h-4 w-4 text-accent-hover transition-transform duration-300 group-hover:translate-x-1.5"
                />
              </a>
            </div>
          </main>

          <!-- Subtle Bottom Spacer to Balance Top Header Inside Canvas -->
          <div class="h-4 sm:h-6" aria-hidden="true"></div>
        </section>
      </div>

      <!-- Footer Below Fold (Visible Upon Scrolling) -->
      <footer class="relative z-10 bg-canvas px-6 py-7 text-center">
        <p class="text-xs tracking-wide text-ink-faint">
          LifeStack · Private Workspace · Organize. Learn. Build. Grow.
        </p>
      </footer>
    </div>
  `
})
export class LandingComponent implements OnInit, OnDestroy {
  private static introPlayed = false;

  readonly themeService = inject(ThemeService);
  private readonly healthService = inject(HealthService);
  private readonly serverWakeup = inject(ServerWakeupService);
  private readonly router = inject(Router);

  readonly arrowIcon = ArrowUpRight;
  readonly chevronIcon = ChevronRight;
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;

  readonly introStage = signal<IntroStage>(LandingComponent.introPlayed ? 'done' : 'mark');
  private timers: ReturnType<typeof setTimeout>[] = [];

  ngOnInit(): void {
    // Begin waking a sleeping backend right away in the background
    this.healthService.preWarm();

    if (LandingComponent.introPlayed) {
      return;
    }
    LandingComponent.introPlayed = true;

    this.timers.push(
      setTimeout(() => this.introStage.set('brand'), 1100),
      setTimeout(() => this.introStage.set('closing'), 2750),
      setTimeout(() => this.introStage.set('done'), 3300)
    );
  }

  async enterPortal(event?: Event): Promise<void> {
    event?.preventDefault();
    const awake = await this.serverWakeup.ensureServerAwake({
      allowCancel: true,
      readyMessage: 'Server is up! Opening Sign In...'
    });
    if (awake) {
      void this.router.navigate(['/login']);
    }
  }

  ngOnDestroy(): void {
    for (const t of this.timers) {
      clearTimeout(t);
    }
    this.timers = [];
  }
}
