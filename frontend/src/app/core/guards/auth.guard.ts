import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { from, map, switchMap } from 'rxjs';
import { AuthStateService } from '../auth/auth-state.service';
import { AuthService } from '../auth/auth.service';
import { HealthService } from '../services/health.service';
import { ServerWakeupService } from '../services/server-wakeup.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const authState = inject(AuthStateService);
  const healthService = inject(HealthService);
  const serverWakeup = inject(ServerWakeupService);
  const router = inject(Router);

  const fromOAuthRedirect =
    typeof window !== 'undefined' &&
    (window.location.search.includes('portal_init=1') || window.location.hash.includes('token='));

  if (!authState.sessionChecked() && !healthService.isRecentlyOnline() && !fromOAuthRedirect) {
    return from(
      serverWakeup.ensureServerAwake({
        allowCancel: false,
        readyMessage: 'Server is up! Loading workspace...'
      })
    ).pipe(
      switchMap(() => authService.ensureSessionLoaded()),
      map((user) => (user ? true : router.createUrlTree(['/login'])))
    );
  }

  return authService.ensureSessionLoaded().pipe(
    map((user) => (user ? true : router.createUrlTree(['/login'])))
  );
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.ensureSessionLoaded().pipe(
    map((user) => (user ? router.createUrlTree(['/dashboard']) : true))
  );
};
