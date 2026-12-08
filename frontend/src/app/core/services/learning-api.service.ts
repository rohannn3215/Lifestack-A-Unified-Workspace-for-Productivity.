import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  LearningOverview,
  TechnologyItem,
  TechnologyLevel,
  TopicItem,
  TopicStatus
} from '../models/lifestack.models';

export interface TechnologyPayload {
  name: string;
  category: string;
  level: TechnologyLevel;
}

@Injectable({
  providedIn: 'root'
})
export class LearningApiService {
  private readonly http = inject(HttpClient);
  private readonly techUrl = `${environment.apiUrl}/technologies`;
  private readonly topicsUrl = `${environment.apiUrl}/topics`;

  getOverview(): Observable<LearningOverview> {
    return this.http
      .get<ApiResponse<LearningOverview>>(this.techUrl)
      .pipe(map((res) => res.data));
  }

  getById(id: string): Observable<TechnologyItem> {
    return this.http
      .get<ApiResponse<TechnologyItem>>(`${this.techUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  createTechnology(payload: TechnologyPayload): Observable<TechnologyItem> {
    return this.http
      .post<ApiResponse<TechnologyItem>>(this.techUrl, payload)
      .pipe(map((res) => res.data));
  }

  updateTechnology(id: string, payload: TechnologyPayload): Observable<TechnologyItem> {
    return this.http
      .put<ApiResponse<TechnologyItem>>(`${this.techUrl}/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  deleteTechnology(id: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.techUrl}/${id}`)
      .pipe(map(() => undefined));
  }

  addTopic(technologyId: string, title: string): Observable<TopicItem> {
    return this.http
      .post<ApiResponse<TopicItem>>(`${this.techUrl}/${technologyId}/topics`, { title })
      .pipe(map((res) => res.data));
  }

  updateTopic(topicId: string, payload: { title?: string; status?: TopicStatus }): Observable<TopicItem> {
    return this.http
      .patch<ApiResponse<TopicItem>>(`${this.topicsUrl}/${topicId}`, payload)
      .pipe(map((res) => res.data));
  }

  deleteTopic(topicId: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.topicsUrl}/${topicId}`)
      .pipe(map(() => undefined));
  }
}
