import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  TaskItem,
  TaskListResponse,
  TaskPriority,
  TaskStatus
} from '../models/lifestack.models';

export interface CreateTaskPayload {
  title: string;
  description: string | null;
  taskDate: string;
  priority: TaskPriority;
  isDaily?: boolean;
}

export interface UpdateTaskPayload extends CreateTaskPayload {
  status: TaskStatus;
}

@Injectable({
  providedIn: 'root'
})
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/tasks`;

  getTasks(filters?: {
    date?: string;
    startDate?: string;
    endDate?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
  }): Observable<TaskListResponse> {
    let params = new HttpParams();
    if (filters?.date) params = params.set('date', filters.date);
    if (filters?.startDate) params = params.set('startDate', filters.startDate);
    if (filters?.endDate) params = params.set('endDate', filters.endDate);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.priority) params = params.set('priority', filters.priority);

    return this.http
      .get<ApiResponse<TaskListResponse>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  getToday(date?: string): Observable<TaskListResponse> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http
      .get<ApiResponse<TaskListResponse>>(`${this.baseUrl}/today`, { params })
      .pipe(map((res) => res.data));
  }

  create(payload: CreateTaskPayload): Observable<TaskItem> {
    return this.http
      .post<ApiResponse<TaskItem>>(this.baseUrl, payload)
      .pipe(map((res) => res.data));
  }

  update(id: string, payload: UpdateTaskPayload): Observable<TaskItem> {
    return this.http
      .put<ApiResponse<TaskItem>>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  updateStatus(id: string, status: TaskStatus, clientDate?: string): Observable<TaskItem> {
    return this.http
      .patch<ApiResponse<TaskItem>>(`${this.baseUrl}/${id}/status`, {
        status,
        ...(clientDate ? { clientDate } : {})
      })
      .pipe(map((res) => res.data));
  }

  reschedule(id: string, taskDate: string): Observable<TaskItem> {
    return this.http
      .patch<ApiResponse<TaskItem>>(`${this.baseUrl}/${id}/reschedule`, { taskDate })
      .pipe(map((res) => res.data));
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.baseUrl}/${id}`)
      .pipe(map(() => undefined));
  }
}
