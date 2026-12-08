import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BarChart3,
  BookOpen,
  CheckSquare,
  ChevronRight,
  Code2,
  LucideAngularModule,
  Target
} from 'lucide-angular';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div
      class="relative min-h-screen overflow-x-hidden bg-[#03080d] text-slate-100 selection:bg-cyan-400/25 selection:text-white"
    >
      <!-- Ambient Cyan/Teal Background Glows -->
      <div
        class="pointer-events-none fixed inset-0"
        style="
          background:
            radial-gradient(ellipse 68% 50% at 50% 34%, rgba(14, 92, 122, 0.34), rgba(5, 22, 34, 0.6) 55%, transparent 100%),
            radial-gradient(ellipse 55% 28% at 50% 96%, rgba(34, 211, 238, 0.16), transparent 70%);
        "
      ></div>

      <!-- Top Navigation -->
      <header class="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a routerLink="/" class="flex items-center focus:outline-none">
          <img
            src="/images/lifestack-logo.jpg"
            alt="LifeStack"
            class="h-8 w-auto select-none object-contain mix-blend-lighten sm:h-9"
          />
        </a>

        <nav class="flex items-center gap-6 text-xs font-medium text-slate-300/90 sm:text-sm">
          <a href="#modules" class="hidden transition-colors hover:text-white sm:inline-block">
            Modules
          </a>
          <a href="#workflow" class="hidden transition-colors hover:text-white sm:inline-block">
            Workflow
          </a>
          <a href="#about" class="hidden transition-colors hover:text-white md:inline-block">
            About
          </a>
          <a
            routerLink="/login"
            class="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white transition-all hover:border-cyan-300/50 hover:bg-cyan-400/10 sm:text-sm"
          >
            <span>Sign In</span>
          </a>
        </nav>
      </header>

      <!-- Hero Section (Reference Frame Layout) -->
      <main class="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 sm:pt-8">
        <section
          class="relative mx-auto flex min-h-[540px] flex-col items-center justify-between overflow-hidden rounded-[44px] border border-white/10 bg-[#050e16]/70 px-6 pb-0 pt-16 text-center shadow-[0_0_80px_rgba(8,145,178,0.12)] sm:min-h-[600px] sm:rounded-[64px] sm:pt-24"
        >
          <!-- Subtle Cyan Side Edge Highlights -->
          <div
            class="pointer-events-none absolute left-0 top-1/2 h-44 w-px -translate-y-1/2 bg-gradient-to-b from-transparent via-cyan-300/70 to-transparent"
          ></div>
          <div
            class="pointer-events-none absolute right-0 top-1/2 h-44 w-px -translate-y-1/2 bg-gradient-to-b from-transparent via-cyan-300/70 to-transparent"
          ></div>

          <!-- Center Copy & CTA -->
          <div class="relative z-10 mx-auto max-w-2xl">
            <h1 class="text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
              Organize. Learn.
              <span class="block bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
                Build. Grow.
              </span>
            </h1>

            <p class="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-300/80 sm:text-base">
              Your focused personal productivity and developer workspace. Plan daily work, track
              weighted goals, log technical learning, and store clean code in one place.
            </p>

            <div class="mt-8 flex justify-center">
              <a
                routerLink="/login"
                class="group inline-flex items-center gap-2 rounded-lg border border-cyan-200/35 bg-white/[0.05] px-6 py-3 text-sm font-medium text-white shadow-[0_0_30px_rgba(56,189,248,0.18)] backdrop-blur-sm transition-all hover:border-cyan-300/75 hover:bg-cyan-400/15 hover:shadow-[0_0_36px_rgba(56,189,248,0.32)]"
              >
                <span>Get Started</span>
                <lucide-icon
                  [img]="chevronIcon"
                  class="h-4 w-4 text-cyan-300 transition-transform group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>

          <!-- Bottom Architectural Wireframe Visual -->
          <div class="pointer-events-none relative mt-12 w-full max-w-3xl pt-4">
            <div
              class="mx-auto h-px w-4/5 bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent"
            ></div>
            <svg
              viewBox="0 0 720 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              class="mx-auto w-full opacity-80"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="deskGlow" cx="50%" cy="65%" r="50%">
                  <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.32" />
                  <stop offset="100%" stop-color="#03080d" stop-opacity="0" />
                </radialGradient>
                <linearGradient id="wireStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.7" />
                  <stop offset="100%" stop-color="#0284c7" stop-opacity="0.2" />
                </linearGradient>
              </defs>
              <ellipse cx="360" cy="145" rx="280" ry="52" fill="url(#deskGlow)" />
              <!-- Perspective Grid Surface -->
              <path d="M80 175 L220 115 L500 115 L640 175" stroke="url(#wireStroke)" stroke-opacity="0.35" />
              <path d="M140 175 L250 115 M220 175 L290 115 M300 175 L330 115 M420 175 L390 115 M500 175 L430 115 M580 175 L470 115" stroke="#38bdf8" stroke-opacity="0.16" />
              <line x1="175" y1="138" x2="545" y2="138" stroke="#38bdf8" stroke-opacity="0.18" />
              <line x1="125" y1="158" x2="595" y2="158" stroke="#38bdf8" stroke-opacity="0.14" />
              <!-- Wireframe Laptop Screen -->
              <rect x="275" y="28" width="170" height="92" rx="6" fill="#061521" fill-opacity="0.9" stroke="url(#wireStroke)" stroke-width="1.2" />
              <path d="M292 48 H350 M292 62 H428 M292 76 H395 M292 92 H360" stroke="#67e8f9" stroke-opacity="0.45" stroke-width="1.2" />
              <rect x="372" y="46" width="54" height="36" rx="3" stroke="#22d3ee" stroke-opacity="0.45" />
              <!-- Laptop Base -->
              <path d="M275 120 L250 145 H470 L445 120 Z" fill="#071926" fill-opacity="0.9" stroke="url(#wireStroke)" stroke-width="1.1" />
              <!-- Floating Glass Cube Accent -->
              <rect x="545" y="88" width="26" height="26" rx="4" transform="rotate(-12 545 88)" fill="#082436" fill-opacity="0.7" stroke="#67e8f9" stroke-opacity="0.5" />
            </svg>
          </div>
        </section>

        <!-- Modules Overview -->
        <section id="modules" class="mt-20">
          <div class="text-center">
            <p class="text-xs font-medium uppercase tracking-[0.2em] text-cyan-300/80">
              Core Workspace
            </p>
            <h2 class="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Five focused modules. Zero clutter.
            </h2>
          </div>

          <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (item of modules; track item.title) {
              <article
                class="rounded-2xl border border-white/10 bg-[#06111a]/75 p-6 transition-colors hover:border-cyan-400/35"
              >
                <div
                  class="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300"
                >
                  <lucide-icon [img]="item.icon" class="h-4 w-4" />
                </div>
                <h3 class="mt-4 text-sm font-semibold text-white">{{ item.title }}</h3>
                <p class="mt-1.5 text-xs leading-relaxed text-slate-400">{{ item.description }}</p>
              </article>
            }
          </div>
        </section>

        <!-- Workflow / About -->
        <section
          id="workflow"
          class="mt-16 grid gap-6 rounded-2xl border border-white/10 bg-[#051019]/75 p-6 sm:grid-cols-3 sm:p-8"
        >
          <div>
            <span class="font-mono text-xs text-cyan-300">01 / Plan</span>
            <h3 class="mt-2 text-sm font-semibold text-white">Daily Execution</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-400">
              Structure tasks with Markdown notes, priorities, and manual rescheduling so nothing
              falls through the cracks.
            </p>
          </div>
          <div>
            <span class="font-mono text-xs text-cyan-300">02 / Track</span>
            <h3 class="mt-2 text-sm font-semibold text-white">Milestones & Skills</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-400">
              Measure long-term goals by milestone weight and monitor progress across technologies
              and topics.
            </p>
          </div>
          <div id="about">
            <span class="font-mono text-xs text-cyan-300">03 / Retain</span>
            <h3 class="mt-2 text-sm font-semibold text-white">Code Vault & Reports</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-400">
              Browse syntax-highlighted snippets in read-only Monaco Editor and review dynamic
              weekly productivity charts.
            </p>
          </div>
        </section>
      </main>

      <!-- Footer -->
      <footer class="relative z-10 border-t border-white/10 px-6 py-8">
        <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <img
            src="/images/lifestack-logo.jpg"
            alt="LifeStack"
            class="h-6 w-auto object-contain mix-blend-lighten"
          />
          <p class="text-xs text-slate-400">
            Private Developer Productivity Workspace · Organize. Learn. Build. Grow.
          </p>
        </div>
      </footer>
    </div>
  `
})
export class LandingComponent {
  readonly chevronIcon = ChevronRight;

  readonly modules = [
    {
      title: 'Dashboard Overview',
      icon: BarChart3,
      description: 'Live daily task completion, active goals, learning progress, and weekly metrics.'
    },
    {
      title: 'Daily Tasks',
      icon: CheckSquare,
      description: 'Date-wise task management with Markdown notes, priorities, and manual rescheduling.'
    },
    {
      title: 'Goals & Milestones',
      icon: Target,
      description: 'Long-term objectives scored dynamically by weighted milestone completion.'
    },
    {
      title: 'Learning Tracker',
      icon: BookOpen,
      description: 'Track technologies and topic checklists with automatic completion bars.'
    },
    {
      title: 'Code Vault',
      icon: Code2,
      description: 'Nested folders and read-only Monaco Editor viewer with copy and download.'
    },
    {
      title: 'Weekly Progress Report',
      icon: BarChart3,
      description: 'Interactive Apache ECharts productivity trends derived directly from your work.'
    }
  ];
}
