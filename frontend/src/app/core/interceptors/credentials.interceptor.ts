import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthStateService } from '../auth/auth-state.service';
import { CsrfTokenStore } from '../auth/csrf-token.store';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const csrfStore = inject(CsrfTokenStore);
  const authState = inject(AuthStateService);
  const router = inject(Router);

  let updatedReq = req.clone({ withCredentials: true });
  const csrfToken = csrfStore.token();
  if (csrfToken && MUTATING_METHODS.has(req.method.toUpperCase())) {
    updatedReq = updatedReq.clone({
      setHeaders: {
        [csrfStore.headerName()]: csrfToken
      }
    });
  }

  return next(updatedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthCheck =
        req.url.endsWith('/auth/me') ||
        req.url.endsWith('/auth/login') ||
        req.url.endsWith('/auth/csrf') ||
        req.url.endsWith('/health');

      if (error.status === 401 && !isAuthCheck) {
        authState.currentUser.set(null);
        authState.sessionChecked.set(true);
        csrfStore.token.set(null);
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
