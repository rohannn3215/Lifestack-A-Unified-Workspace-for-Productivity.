import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AuthUser, CsrfPayload } from '../models/lifestack.models';
import { PortalLoaderService } from '../services/portal-loader.service';
import { AuthStateService } from './auth-state.service';
import { AuthTokenStore } from './auth-token.store';
import { CsrfTokenStore } from './csrf-token.store';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly authState = inject(AuthStateService);
  private readonly csrfStore = inject(CsrfTokenStore);
  private readonly tokenStore = inject(AuthTokenStore);
  private readonly portalLoader = inject(PortalLoaderService);

  readonly currentUser = this.authState.currentUser;
  readonly isOwner = computed(() => {
    const user = this.authState.currentUser();
    return user?.role === 'OWNER' && user?.email?.toLowerCase() === 'rohanjadhav41247@gmail.com';
  });

  getProviders(): Observable<{ googleEnabled: boolean }> {
    return this.http
      .get<ApiResponse<{ googleEnabled: boolean }>>(`${environment.apiUrl}/auth/providers`)
      .pipe(
        map((res) => res.data),
        catchError(() => of({ googleEnabled: false }))
      );
  }

  getGoogleLoginUrl(): string {
    const backendBase = environment.apiUrl.replace(/\/api\/v1\/?$/, '');
    return `${backendBase}/oauth2/authorization/google`;
  }

  ensureCsrfToken(): Observable<string> {
    const existing = this.csrfStore.token();
    if (existing) {
      return of(existing);
    }
    return this.http.get<ApiResponse<CsrfPayload>>(`${environment.apiUrl}/auth/csrf`).pipe(
      map((res) => res.data),
      tap((payload) => {
        this.csrfStore.token.set(payload.token);
        if (payload.headerName) {
          this.csrfStore.headerName.set(payload.headerName);
        }
      }),
      map((payload) => payload.token)
    );
  }

  ensureSessionLoaded(): Observable<AuthUser | null> {
    const capturedFromHash = this.tokenStore.captureFromUrlHash();

    if (!capturedFromHash && this.authState.sessionChecked()) {
      return of(this.authState.currentUser());
    }

    const fromGooglePortalInit =
      typeof window !== 'undefined' && window.location.search.includes('portal_init=1');
    if (fromGooglePortalInit) {
      this.portalLoader.show('Preparing your workspace...');
    }

    return this.http.get<ApiResponse<AuthUser>>(`${environment.apiUrl}/auth/me`).pipe(
      map((res) => res.data),
      switchMap((user) => this.ensureCsrfToken().pipe(map(() => user))),
      tap((user) => this.applyAuthenticatedUser(user, false)),
      catchError((err) => {
        if (err?.status === 401 || err?.status === 403) {
          this.tokenStore.clear();
        }
        this.authState.currentUser.set(null);
        this.authState.sessionChecked.set(true);
        if (fromGooglePortalInit) {
          this.portalLoader.hideAfterMinDelay(0);
        }
        return of(null);
      })
    );
  }

  register(email: string, password: string, displayName?: string): Observable<AuthUser> {
    return this.ensureCsrfToken().pipe(
      switchMap(() =>
        this.http.post<ApiResponse<AuthUser>>(`${environment.apiUrl}/auth/register`, {
          email,
          password,
          ...(displayName?.trim() ? { displayName: displayName.trim() } : {})
        })
      ),
      map((res) => res.data),
      tap((user) => this.applyAuthenticatedUser(user, true))
    );
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.ensureCsrfToken().pipe(
      switchMap(() =>
        this.http.post<ApiResponse<AuthUser>>(`${environment.apiUrl}/auth/login`, {
          email,
          password
        })
      ),
      map((res) => res.data),
      tap((user) => this.applyAuthenticatedUser(user, true))
    );
  }

  logout(): void {
    this.tokenStore.clear();
    this.ensureCsrfToken()
      .pipe(
        switchMap(() =>
          this.http.post<ApiResponse<void>>(`${environment.apiUrl}/auth/logout`, {})
        ),
        catchError(() => of(null))
      )
      .subscribe(() => {
        this.authState.currentUser.set(null);
        this.authState.sessionChecked.set(true);
        this.csrfStore.token.set(null);
        void this.router.navigate(['/login']);
      });
  }

  private applyAuthenticatedUser(user: AuthUser, showWorkspaceLoader: boolean): void {
    this.authState.currentUser.set({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role
    });
    this.authState.sessionChecked.set(true);
    if (user.csrfToken) {
      this.csrfStore.token.set(user.csrfToken);
    }
    if (user.accessToken) {
      this.tokenStore.saveToken(user.accessToken, user.expiresAt);
    }
    if (showWorkspaceLoader) {
      this.portalLoader.show('Preparing your workspace...');
    }
  }
}
