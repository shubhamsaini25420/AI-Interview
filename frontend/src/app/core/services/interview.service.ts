import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Interview, CreateInterviewRequest, Question,
  SubmitAnswerRequest, CodeExecutionRequest, CodeExecutionResponse
} from '../models/interview.model';

interface ApiResponse<T> { success: boolean; data: T; message?: string; }
interface PageResponse<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number; }

@Injectable({ providedIn: 'root' })
export class InterviewService {
  private readonly apiUrl = `${environment.apiUrl}/interviews`;
  private readonly codeUrl = `${environment.apiUrl}/code`;

  constructor(private http: HttpClient) {}

  createInterview(request: CreateInterviewRequest): Observable<ApiResponse<Interview>> {
    return this.http.post<ApiResponse<Interview>>(this.apiUrl, request);
  }

  startInterview(id: string): Observable<ApiResponse<Interview>> {
    return this.http.post<ApiResponse<Interview>>(`${this.apiUrl}/${id}/start`, {});
  }

  getCurrentQuestion(interviewId: string): Observable<ApiResponse<Question>> {
    return this.http.get<ApiResponse<Question>>(`${this.apiUrl}/${interviewId}/current-question`);
  }

  submitAnswer(interviewId: string, questionId: string, request: SubmitAnswerRequest): Observable<ApiResponse<Question>> {
    return this.http.post<ApiResponse<Question>>(
      `${this.apiUrl}/${interviewId}/questions/${questionId}/answer`, request);
  }

  getInterview(id: string): Observable<ApiResponse<Interview>> {
    return this.http.get<ApiResponse<Interview>>(`${this.apiUrl}/${id}`);
  }

  getMyInterviews(page = 0, size = 10): Observable<ApiResponse<PageResponse<Interview>>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', 'createdAt,desc');
    return this.http.get<ApiResponse<PageResponse<Interview>>>(`${this.apiUrl}/my`, { params });
  }

  getInterviewQuestions(id: string): Observable<ApiResponse<Question[]>> {
    return this.http.get<ApiResponse<Question[]>>(`${this.apiUrl}/${id}/questions`);
  }

  executeCode(request: CodeExecutionRequest): Observable<ApiResponse<CodeExecutionResponse>> {
    return this.http.post<ApiResponse<CodeExecutionResponse>>(`${this.codeUrl}/execute`, request);
  }

  uploadRecording(interviewId: string, blob: Blob, durationSeconds: number): Observable<ApiResponse<Interview>> {
    const formData = new FormData();
    formData.append('file', blob, `interview-${interviewId}.webm`);
    formData.append('durationSeconds', String(durationSeconds));
    return this.http.post<ApiResponse<Interview>>(`${this.apiUrl}/${interviewId}/recording`, formData);
  }

  getRecordingUrl(interviewId: string): string {
    return `${this.apiUrl}/${interviewId}/recording`;
  }

  getAllInterviews(page = 0, size = 20): Observable<ApiResponse<PageResponse<Interview>>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', 'createdAt,desc');
    return this.http.get<ApiResponse<PageResponse<Interview>>>(`${environment.apiUrl}/admin/interviews`, { params });
  }
}
