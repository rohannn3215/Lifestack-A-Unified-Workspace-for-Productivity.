import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, HealthPayload } from '../models/api-response.model';

export type BackendStatus = 'checking' | 'online' | 'offline';

@Injectable({
  providedIn: 'root'
})
export class HealthService {
  private readonly http = inject(HttpClient);

  readonly status = signal<BackendStatus>('checking');
  readonly lastCheckedAt = signal<string | null>(null);
  readonly serviceName = signal<string>('LifeStack API');
  readonly lastHealthyAt = signal<number>(0);

  private preWarmInFlight = false;

  isRecentlyOnline(withinMs = 45_000): boolean {
    return this.status() === 'online' && Date.now() - this.lastHealthyAt() < withinMs;
  }

  pingOnce(timeoutMs = 7000): Observable<boolean> {
    return this.http
      .get<ApiResponse<HealthPayload>>(`${environment.apiUrl}/health`)
      .pipe(
        timeout(timeoutMs),
        map((res) => res?.data ?? null),
        tap((payload) => {
          if (payload?.status === 'UP') {
            this.status.set('online');
            this.serviceName.set(payload.service || 'LifeStack API');
            this.lastCheckedAt.set(payload.timestamp);
            this.lastHealthyAt.set(Date.now());
          } else {
            this.status.set('offline');
          }
        }),
        map((payload) => payload?.status === 'UP'),
        catchError(() => {
          this.status.set('offline');
          return of(false);
        })
      );
  }

  checkHealth(): void {
    this.status.set('checking');
    this.pingOnce(8000).subscribe();
  }

  /**
   * Fires a silent non-blocking probe on landing page load so sleeping
   * Render instances begin booting while the user views the hero page.
   */
  preWarm(): void {
    if (this.isRecentlyOnline(45_000) || this.preWarmInFlight) {
      return;
    }
    this.preWarmInFlight = true;
    this.pingOnce(15_000).subscribe({
      complete: () => {
        this.preWarmInFlight = false;
      },
      error: () => {
        this.preWarmInFlight = false;
      }
    });
  }
}
