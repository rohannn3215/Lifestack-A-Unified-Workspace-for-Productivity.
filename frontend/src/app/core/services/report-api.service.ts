import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { WeeklyReport } from '../models/lifestack.models';

@Injectable({
  providedIn: 'root'
})
export class ReportApiService {
  private readonly http = inject(HttpClient);

  getWeeklyReport(weekStart?: string): Observable<WeeklyReport> {
    let params = new HttpParams();
    if (weekStart) params = params.set('weekStart', weekStart);
    return this.http
      .get<ApiResponse<WeeklyReport>>(`${environment.apiUrl}/reports/weekly`, { params })
      .pipe(map((res) => res.data));
  }
}
