import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  JobApplicationItem,
  JobApplicationListResponse,
  JobPlatform
} from '../models/lifestack.models';

export interface SaveJobApplicationPayload {
  companyName: string;
  appliedOn: JobPlatform;
  appliedDate: string;
  notes?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class JobApplicationApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/job-applications`;

  list(filters?: {
    date?: string;
    startDate?: string;
    endDate?: string;
    platform?: JobPlatform;
    clientDate?: string;
  }): Observable<JobApplicationListResponse> {
    let params = new HttpParams();
    if (filters?.date) params = params.set('date', filters.date);
    if (filters?.startDate) params = params.set('startDate', filters.startDate);
    if (filters?.endDate) params = params.set('endDate', filters.endDate);
    if (filters?.platform) params = params.set('platform', filters.platform);
    if (filters?.clientDate) params = params.set('clientDate', filters.clientDate);

    return this.http
      .get<ApiResponse<JobApplicationListResponse>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  create(payload: SaveJobApplicationPayload): Observable<JobApplicationItem> {
    return this.http
      .post<ApiResponse<JobApplicationItem>>(this.baseUrl, payload)
      .pipe(map((res) => res.data));
  }

  update(id: string, payload: SaveJobApplicationPayload): Observable<JobApplicationItem> {
    return this.http
      .put<ApiResponse<JobApplicationItem>>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.baseUrl}/${id}`)
      .pipe(map(() => undefined));
  }
}
