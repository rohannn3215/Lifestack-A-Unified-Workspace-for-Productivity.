import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { CodeBrowserResponse, CodeFileDetail, CodeNode } from '../models/lifestack.models';

export interface CreateCodeFilePayload {
  name: string;
  parentId: string | null;
  language: string;
  content: string;
  githubUrl: string | null;
}

export interface UpdateCodeNodePayload {
  name?: string;
  parentId?: string | null;
  moveParent?: boolean;
  language?: string;
  content?: string;
  githubUrl?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class CodeApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/code`;

  browse(parentId?: string | null, search?: string): Observable<CodeBrowserResponse> {
    let params = new HttpParams();
    if (parentId) params = params.set('parentId', parentId);
    if (search && search.trim()) params = params.set('search', search.trim());

    return this.http
      .get<ApiResponse<CodeBrowserResponse>>(`${this.baseUrl}/files`, { params })
      .pipe(map((res) => res.data));
  }

  createFolder(name: string, parentId: string | null): Observable<CodeNode> {
    return this.http
      .post<ApiResponse<CodeNode>>(`${this.baseUrl}/folders`, { name, parentId })
      .pipe(map((res) => res.data));
  }

  createFile(payload: CreateCodeFilePayload): Observable<CodeFileDetail> {
    return this.http
      .post<ApiResponse<CodeFileDetail>>(`${this.baseUrl}/files`, payload)
      .pipe(map((res) => res.data));
  }

  getFileById(id: string): Observable<CodeFileDetail> {
    return this.http
      .get<ApiResponse<CodeFileDetail>>(`${this.baseUrl}/files/${id}`)
      .pipe(map((res) => res.data));
  }

  update(id: string, payload: UpdateCodeNodePayload): Observable<CodeFileDetail> {
    return this.http
      .put<ApiResponse<CodeFileDetail>>(`${this.baseUrl}/files/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.baseUrl}/files/${id}`)
      .pipe(map(() => undefined));
  }
}
