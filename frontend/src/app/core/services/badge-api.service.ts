import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { BadgesOverview } from '../models/lifestack.models';
import { toLocalIsoDate } from '../utils/date.utils';

@Injectable({
  providedIn: 'root'
})
export class BadgeApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/badges`;

  readonly overview = signal<BadgesOverview | null>(null);
  readonly goldenCount = computed(() => this.overview()?.totalGoldenBadges ?? 0);
  readonly platinumCount = computed(() => this.overview()?.totalPlatinumBadges ?? 0);

  getOverview(date?: string): Observable<BadgesOverview> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    return this.http.get<ApiResponse<BadgesOverview>>(this.baseUrl, { params }).pipe(
      map((res) => res.data),
      tap((data) => this.overview.set(data))
    );
  }

  refresh(date = toLocalIsoDate()): void {
    this.getOverview(date).subscribe({ error: () => undefined });
  }
}
