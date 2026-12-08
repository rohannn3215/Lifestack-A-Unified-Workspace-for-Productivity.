import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { DashboardOverview, TaskListResponse, WeeklyReport } from '../models/lifestack.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/dashboard`;

  getOverview(date?: string): Observable<DashboardOverview> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http
      .get<ApiResponse<DashboardOverview>>(`${this.baseUrl}/overview`, { params })
      .pipe(map((res) => res.data));
  }

  getToday(date?: string): Observable<TaskListResponse> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http
      .get<ApiResponse<TaskListResponse>>(`${this.baseUrl}/today`, { params })
      .pipe(map((res) => res.data));
  }

  getWeekly(date?: string): Observable<WeeklyReport> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http
      .get<ApiResponse<WeeklyReport>>(`${this.baseUrl}/weekly`, { params })
      .pipe(map((res) => res.data));
  }
}
