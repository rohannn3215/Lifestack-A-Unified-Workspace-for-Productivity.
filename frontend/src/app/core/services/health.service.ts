import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, map, of } from 'rxjs';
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

  checkHealth(): void {
    this.status.set('checking');
    this.http
      .get<ApiResponse<HealthPayload>>(`${environment.apiUrl}/health`)
      .pipe(
        map((res) => res.data),
        catchError(() => of(null)),
        finalize(() => {
          if (this.status() === 'checking') {
            this.status.set('offline');
          }
        })
      )
      .subscribe((payload) => {
        if (payload?.status === 'UP') {
          this.status.set('online');
          this.serviceName.set(payload.service);
          this.lastCheckedAt.set(payload.timestamp);
        } else {
          this.status.set('offline');
        }
      });
  }
}
