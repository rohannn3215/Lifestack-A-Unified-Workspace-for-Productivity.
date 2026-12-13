import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthStateService } from '../auth/auth-state.service';
import { AuthTokenStore } from '../auth/auth-token.store';
import { CsrfTokenStore } from '../auth/csrf-token.store';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const csrfStore = inject(CsrfTokenStore);
  const authState = inject(AuthStateService);
  const authTokenStore = inject(AuthTokenStore);
  const router = inject(Router);

  const headers: Record<string, string> = {};
  const bearerToken = authTokenStore.getValidToken();
  if (bearerToken) {
    headers['Authorization'] = `Bearer ${bearerToken}`;
  }
  const csrfToken = csrfStore.token();
  if (csrfToken && MUTATING_METHODS.has(req.method.toUpperCase())) {
    headers[csrfStore.headerName()] = csrfToken;
  }

  const updatedReq = req.clone({
    withCredentials: true,
    ...(Object.keys(headers).length > 0 ? { setHeaders: headers } : {})
  });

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
        authTokenStore.clear();
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
