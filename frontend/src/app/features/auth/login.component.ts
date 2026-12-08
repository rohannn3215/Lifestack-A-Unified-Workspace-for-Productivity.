import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Layers, Lock, LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeSwitcherComponent } from '../../shared/components/theme-switcher.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ThemeSwitcherComponent],
  template: `
    <div class="flex min-h-screen flex-col justify-between bg-canvas px-4 py-8 text-ink">
      <div class="mx-auto flex w-full max-w-md items-center justify-between">
        <div class="flex items-center gap-2">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-md border border-accent-border bg-accent-soft text-accent"
          >
            <lucide-icon [img]="brandIcon" class="h-4 w-4" />
          </div>
          <span class="text-sm font-semibold tracking-tight">LifeStack</span>
        </div>
        <app-theme-switcher />
      </div>

      <main class="mx-auto w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">
        <div class="flex items-center gap-2 text-accent">
          <lucide-icon [img]="lockIcon" class="h-4 w-4" />
          <span class="text-xs font-medium uppercase tracking-wider">Private Workspace</span>
        </div>

        <h1 class="mt-3 text-xl font-semibold tracking-tight text-ink">Sign in to LifeStack</h1>
        <p class="mt-1.5 text-sm text-ink-muted">
          Enter your authorized account credentials to access your workspace.
        </p>

        @if (errorMessage()) {
          <div
            role="alert"
            class="mt-4 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
          >
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" class="mt-5 space-y-4">
          <div>
            <label for="email" class="block text-xs font-medium text-ink-muted">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              autocomplete="email"
              placeholder="owner@lifestack.local"
              class="mt-1.5 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label for="password" class="block text-xs font-medium text-ink-muted">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              autocomplete="current-password"
              placeholder="••••••••••••"
              class="mt-1.5 w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            [disabled]="submitting() || form.invalid"
            class="inline-flex w-full items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ submitting() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
      </main>

      <p class="text-center text-xs text-ink-faint">Organize. Learn. Build. Grow.</p>
    </div>
  `
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly brandIcon = Layers;
  readonly lockIcon = Lock;

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.authService.ensureCsrfToken().subscribe({ error: () => undefined });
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
