import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Resume } from '../models/resume.model';

interface ApiResponse<T> { success: boolean; data: T; message?: string; error?: string; }

@Injectable({ providedIn: 'root' })
export class ResumeService {
  private readonly apiUrl = `${environment.apiUrl}/resumes`;

  constructor(private http: HttpClient) {}

  uploadResume(file: File): Observable<ApiResponse<Resume>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<Resume>>(`${this.apiUrl}/upload`, formData);
  }

  getMyResumes(): Observable<ApiResponse<Resume[]>> {
    return this.http.get<ApiResponse<Resume[]>>(`${this.apiUrl}/my`);
  }

  getResume(id: string): Observable<ApiResponse<Resume>> {
    return this.http.get<ApiResponse<Resume>>(`${this.apiUrl}/${id}`);
  }

  reanalyzeResume(id: string): Observable<ApiResponse<Resume>> {
    return this.http.post<ApiResponse<Resume>>(`${this.apiUrl}/${id}/reanalyze`, {});
  }
}
