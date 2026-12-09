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
      class="relative flex min-h-screen flex-col justify-between overflow-hidden bg-canvas px-4 py-8 text-ink selection:bg-accent/25 selection:text-ink"
    >
      <!-- Subtle Matte Depth (Dark Mode Only) -->
      <div class="pointer-events-none fixed inset-0 hidden overflow-hidden dark:block">
        <div
          class="absolute left-1/2 top-1/2 h-[440px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]"
          style="background: radial-gradient(circle, rgba(61, 125, 143, 0.05), transparent 75%);"
        ></div>
      </div>

      <!-- Top Header Pushed to Edges -->
      <header class="relative z-10 flex w-full items-center justify-between px-2 sm:px-6">
        <a routerLink="/" class="inline-flex items-center gap-2 focus:outline-none">
          <img
            src="/images/lifestack-logo.png"
            alt="LifeStack"
            class="hidden h-8 w-auto object-contain transition-transform duration-300 hover:scale-[1.03] dark:block sm:h-9"
          />
          <span class="flex items-center gap-2 dark:hidden">
            <img
              src="/images/lifestack-mark.png"
              alt=""
              class="h-7 w-7 object-contain"
            />
            <span class="text-lg font-semibold tracking-tight text-ink">
              Life<span class="text-accent">stack</span>
            </span>
          </span>
        </a>

        <a
          routerLink="/"
          class="group inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <lucide-icon [img]="backIcon" class="h-3.5 w-3.5 text-accent-hover transition-transform group-hover:-translate-x-0.5" />
          <span>Home</span>
        </a>
      </header>

      <!-- Login Card -->
      <main
        class="relative z-10 mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-sm dark:shadow-none sm:p-8"
      >
        <div
          class="pointer-events-none absolute left-0 top-1/2 hidden h-24 w-px bg-gradient-to-b from-transparent via-accent/25 to-transparent ls-edge-beam dark:block"
        ></div>
        <div
          class="pointer-events-none absolute right-0 top-1/2 hidden h-24 w-px bg-gradient-to-b from-transparent via-accent/25 to-transparent ls-edge-beam dark:block"
        ></div>

        <div class="flex items-center gap-2 text-accent-hover">
          <lucide-icon [img]="lockIcon" class="h-4 w-4" />
          <span class="text-xs font-medium uppercase tracking-wider">Private Workspace</span>
        </div>

        <h1 class="mt-3 text-2xl font-semibold tracking-tight text-ink">Sign in to LifeStack</h1>
        <p class="mt-1.5 text-sm text-ink-muted">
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
            <label for="email" class="block text-xs font-medium text-ink-muted">Email</label>
            <input
              id="email"
              name="lifestack_email"
              type="email"
              formControlName="email"
              autocomplete="off"
              placeholder="Enter your email"
              class="mt-1.5 w-full rounded-lg border border-border bg-elevated px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent-border focus:outline-none"
            />
          </div>

          <div>
            <label for="password" class="block text-xs font-medium text-ink-muted">Password</label>
            <input
              id="password"
              name="lifestack_password"
              type="password"
              formControlName="password"
              autocomplete="new-password"
              placeholder="Enter your password"
              class="mt-1.5 w-full rounded-lg border border-border bg-elevated px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent-border focus:outline-none"
            />
          </div>

          <button
            type="submit"
            [disabled]="submitting() || form.invalid"
            class="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-lg border border-accent-border bg-accent-soft px-4 py-2.5 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-hover hover:bg-accent/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              class="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            ></span>
            <span class="relative">{{ submitting() ? 'Signing in...' : 'Sign In' }}</span>
          </button>
        </form>

        @if (googleEnabled()) {
          <div class="my-5 flex items-center gap-3">
            <div class="h-px flex-1 bg-border"></div>
            <span class="text-[11px] uppercase tracking-wider text-ink-faint">or</span>
            <div class="h-px flex-1 bg-border"></div>
          </div>

          <a
            [href]="googleLoginUrl"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-elevated px-4 py-2.5 text-sm font-medium text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-border hover:bg-accent-soft"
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

      <p class="relative z-10 text-center text-xs text-ink-faint">Organize. Learn. Build. Grow.</p>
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
