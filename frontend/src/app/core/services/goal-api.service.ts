import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { GoalItem, GoalStatus, MilestoneItem } from '../models/lifestack.models';

export interface GoalPayload {
  title: string;
  description: string | null;
  targetDate: string | null;
  status: GoalStatus;
}

@Injectable({
  providedIn: 'root'
})
export class GoalApiService {
  private readonly http = inject(HttpClient);
  private readonly goalsUrl = `${environment.apiUrl}/goals`;
  private readonly milestonesUrl = `${environment.apiUrl}/milestones`;

  getGoals(status?: GoalStatus): Observable<GoalItem[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<GoalItem[]>>(this.goalsUrl, { params })
      .pipe(map((res) => res.data));
  }

  getGoalById(id: string): Observable<GoalItem> {
    return this.http
      .get<ApiResponse<GoalItem>>(`${this.goalsUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  createGoal(payload: GoalPayload): Observable<GoalItem> {
    return this.http
      .post<ApiResponse<GoalItem>>(this.goalsUrl, payload)
      .pipe(map((res) => res.data));
  }

  updateGoal(id: string, payload: GoalPayload): Observable<GoalItem> {
    return this.http
      .put<ApiResponse<GoalItem>>(`${this.goalsUrl}/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  deleteGoal(id: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.goalsUrl}/${id}`)
      .pipe(map(() => undefined));
  }

  addMilestone(goalId: string, payload: { title: string; weight: number }): Observable<MilestoneItem> {
    return this.http
      .post<ApiResponse<MilestoneItem>>(`${this.goalsUrl}/${goalId}/milestones`, payload)
      .pipe(map((res) => res.data));
  }

  updateMilestone(
    milestoneId: string,
    payload: { title?: string; weight?: number; isCompleted?: boolean }
  ): Observable<MilestoneItem> {
    return this.http
      .patch<ApiResponse<MilestoneItem>>(`${this.milestonesUrl}/${milestoneId}`, payload)
      .pipe(map((res) => res.data));
  }

  deleteMilestone(milestoneId: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.milestonesUrl}/${milestoneId}`)
      .pipe(map(() => undefined));
  }
}
