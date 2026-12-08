import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ArrowLeft, Lock, LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div
      class="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#03080d] px-4 py-8 text-slate-100 selection:bg-cyan-400/25 selection:text-white"
    >
      <!-- Matching Animated Cyan/Teal Background Glows -->
      <div class="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          class="absolute inset-0 ls-grid-animated [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,black_25%,transparent_100%)]"
        ></div>
        <div
          class="absolute left-1/2 top-1/2 h-[480px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full ls-aurora-1 blur-[110px]"
          style="background: radial-gradient(circle, rgba(14, 116, 144, 0.34), rgba(6, 78, 107, 0.14) 55%, transparent 80%);"
        ></div>
      </div>

      <!-- Top Header with Logo -->
      <header class="relative z-10 mx-auto flex w-full max-w-md items-center justify-between">
        <a routerLink="/" class="focus:outline-none">
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="h-8 w-auto object-contain transition-transform duration-300 hover:scale-[1.03]"
          />
        </a>

        <a
          routerLink="/"
          class="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:-translate-x-0.5 hover:border-cyan-300/40 hover:text-white"
        >
          <lucide-icon [img]="backIcon" class="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Home</span>
        </a>
      </header>

      <!-- Login Card -->
      <main
        class="relative z-10 mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#050e16]/85 p-6 shadow-[0_0_60px_rgba(8,145,178,0.16)] backdrop-blur-md sm:p-8"
      >
        <div
          class="pointer-events-none absolute left-0 top-1/2 h-28 w-[1.5px] bg-gradient-to-b from-transparent via-cyan-300/80 to-transparent ls-edge-beam"
        ></div>
        <div
          class="pointer-events-none absolute right-0 top-1/2 h-28 w-[1.5px] bg-gradient-to-b from-transparent via-cyan-300/80 to-transparent ls-edge-beam"
        ></div>

        <div class="flex items-center gap-2 text-cyan-300">
          <lucide-icon [img]="lockIcon" class="h-4 w-4" />
          <span class="text-xs font-medium uppercase tracking-wider">Private Workspace</span>
        </div>

        <h1 class="mt-3 text-2xl font-semibold tracking-tight text-white">Sign in to LifeStack</h1>
        <p class="mt-1.5 text-sm text-slate-400">
          Enter your authorized account credentials to access your workspace.
        </p>

        @if (errorMessage()) {
          <div
            role="alert"
            class="mt-4 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          >
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" autocomplete="off" class="mt-6 space-y-4">
          <div>
            <label for="email" class="block text-xs font-medium text-slate-300">Email</label>
            <input
              id="email"
              name="lifestack_email"
              type="email"
              formControlName="email"
              autocomplete="off"
              class="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081520] px-3.5 py-2.5 text-sm text-white transition-colors focus:border-cyan-400/60 focus:outline-none"
            />
          </div>

          <div>
            <label for="password" class="block text-xs font-medium text-slate-300">Password</label>
            <input
              id="password"
              name="lifestack_password"
              type="password"
              formControlName="password"
              autocomplete="new-password"
              class="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081520] px-3.5 py-2.5 text-sm text-white transition-colors focus:border-cyan-400/60 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            [disabled]="submitting() || form.invalid"
            class="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-lg border border-cyan-200/35 bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-sky-400 hover:shadow-[0_0_32px_rgba(34,211,238,0.38)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              class="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            ></span>
            <span class="relative">{{ submitting() ? 'Signing in...' : 'Sign In' }}</span>
          </button>
        </form>

        @if (googleEnabled()) {
          <div class="my-5 flex items-center gap-3">
            <div class="h-px flex-1 bg-white/10"></div>
            <span class="text-[11px] uppercase tracking-wider text-slate-500">or</span>
            <div class="h-px flex-1 bg-white/10"></div>
          </div>

          <a
            [href]="googleLoginUrl"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:shadow-[0_0_24px_rgba(34,211,238,0.16)]"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            <span>Continue with Google</span>
          </a>
        }
      </main>

      <p class="relative z-10 text-center text-xs text-slate-500">Organize. Learn. Build. Grow.</p>
    </div>
  `
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly backIcon = ArrowLeft;
  readonly lockIcon = Lock;

  readonly googleLoginUrl = this.authService.getGoogleLoginUrl();
  readonly googleEnabled = signal(false);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    const errorParam = this.route.snapshot.queryParamMap.get('error');
    if (errorParam === 'unauthorized') {
      this.errorMessage.set('This Google account is not authorized for LifeStack.');
    }

    this.authService.ensureCsrfToken().subscribe({ error: () => undefined });
    this.authService.getProviders().subscribe((res) => {
      this.googleEnabled.set(res.googleEnabled);
    });
  }

  submit(): void {
    if (this.form.invalid || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set(null);

    const { email, password } = this.form.getRawValue();
    this.authService.login(email, password).subscribe({
      next: () => {
        this.submitting.set(false);
        void this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set(
          err.error?.message || 'Unable to sign in. Verify your credentials and backend connection.'
        );
      }
    });
  }
}
