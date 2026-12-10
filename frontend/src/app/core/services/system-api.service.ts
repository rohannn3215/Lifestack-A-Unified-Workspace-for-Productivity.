import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { BackupStatus } from '../models/lifestack.models';

@Injectable({
  providedIn: 'root'
})
export class SystemApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/system`;

  getBackupStatus(): Observable<BackupStatus> {
    return this.http
      .get<ApiResponse<BackupStatus>>(`${this.baseUrl}/backup-status`)
      .pipe(map((res) => res.data));
  }

  triggerBackupSync(): Observable<BackupStatus> {
    return this.http
      .post<ApiResponse<BackupStatus>>(`${this.baseUrl}/backup-sync`, {})
      .pipe(map((res) => res.data));
  }
}
