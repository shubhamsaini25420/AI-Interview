import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { environment } from '../../../../environments/environment';
import { InterviewReport } from '../../../core/models/interview.model';

interface ApiResponse<T> { success: boolean; data: T; error?: string; message?: string; }

@Component({
  selector: 'app-interview-report',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule,
            MatProgressSpinnerModule, MatCardModule],
  template: `
    <div class="report-page">
      @if (loading) {
        <div class="state-panel">
          <mat-spinner diameter="56"></mat-spinner>
          <h2>Generating Your Report</h2>
          <p>AI is analyzing your interview answers. This may take a few seconds.</p>
        </div>
      } @else if (errorMessage) {
        <div class="state-panel error">
          <div class="state-icon"><mat-icon>error_outline</mat-icon></div>
          <h2>Could Not Load Report</h2>
          <p>{{ errorMessage }}</p>
          <div class="state-actions">
            <button mat-raised-button color="primary" (click)="generateReport()">Try Again</button>
            <button mat-stroked-button routerLink="/interviews">Back to Interviews</button>
          </div>
        </div>
      } @else if (report) {
        <div class="report-container">
          <div class="report-header">
            <div class="header-left">
              <div class="logo"><mat-icon>psychology</mat-icon><span>InterviewAI</span></div>
              <h1>Interview Assessment Report</h1>
              @if (report.candidateSummary) {
                <p class="candidate-line">{{ report.candidateSummary }}</p>
              }
              <p class="date-line">{{ report.generatedAt | date:'longDate' }}</p>
            </div>
            <div class="header-right">
              <button mat-raised-button class="download-btn" (click)="downloadPdf()">
                <mat-icon>download</mat-icon> Download PDF
              </button>
              <button mat-stroked-button [routerLink]="['/interviews', interviewId]">
                <mat-icon>arrow_back</mat-icon> Back
              </button>
            </div>
          </div>

          <div class="recommendation-banner" [class]="getRecClass(report.recommendationType)">
            <mat-icon>{{ getRecIcon(report.recommendationType) }}</mat-icon>
            <div>
              <div class="rec-type">{{ formatRecType(report.recommendationType) }}</div>
              <div class="rec-text">{{ report.recommendation }}</div>
            </div>
          </div>

          @if (report.completionStatus && report.completionStatus !== 'COMPLETE') {
            <div class="completion-alert" [class.incomplete]="report.completionStatus === 'INCOMPLETE'">
              <mat-icon>{{ report.completionStatus === 'INCOMPLETE' ? 'warning' : 'info' }}</mat-icon>
              <div>
                <strong>
                  @if (report.completionStatus === 'INCOMPLETE') {
                    Interview Incomplete
                  } @else {
                    Partially Completed
                  }
                </strong>
                <p>
                  {{ report.answeredQuestions ?? 0 }} answered · {{ report.skippedQuestions ?? 0 }} skipped
                  · {{ report.totalQuestions ?? 0 }} total
                  @if (report.completionStatus === 'INCOMPLETE') {
                    — Score is 0 because no questions were answered.
                  }
                </p>
              </div>
            </div>
          }

          <div class="scores-section">
            <h2>Evaluation Scores</h2>
            <div class="scores-grid">
              <div class="score-card">
                <div class="circle-score" [class]="getScoreClass(report.technicalScore)">{{ report.technicalScore | number:'1.1-1' }}</div>
                <div>Technical Knowledge</div>
              </div>
              <div class="score-card">
                <div class="circle-score" [class]="getScoreClass(report.communicationScore)">{{ report.communicationScore | number:'1.1-1' }}</div>
                <div>Communication</div>
              </div>
              <div class="score-card">
                <div class="circle-score" [class]="getScoreClass(report.confidenceScore)">{{ report.confidenceScore | number:'1.1-1' }}</div>
                <div>Confidence</div>
              </div>
              <div class="score-card">
                <div class="circle-score" [class]="getScoreClass(report.problemSolvingScore)">{{ report.problemSolvingScore | number:'1.1-1' }}</div>
                <div>Problem Solving</div>
              </div>
            </div>

            <div class="overall-score">
              <div class="overall-label">Overall Score</div>
              <div class="overall-value" [class]="getScoreClass(report.overallScore)">
                {{ report.overallScore | number:'1.1-1' }} / 10
              </div>
              <div class="score-bar">
                <div class="score-fill" [style.width.%]="(report.overallScore || 0) * 10"></div>
              </div>
            </div>
          </div>

          <div class="info-sections">
            @if (report.interviewSummary) {
              <div class="info-card">
                <h3><mat-icon>summarize</mat-icon> Interview Summary</h3>
                <p>{{ report.interviewSummary }}</p>
              </div>
            }
            @if (report.strengths) {
              <div class="info-card strengths">
                <h3><mat-icon>thumb_up</mat-icon> Strengths</h3>
                <p>{{ report.strengths }}</p>
              </div>
            }
            @if (report.areasForImprovement) {
              <div class="info-card improvements">
                <h3><mat-icon>trending_up</mat-icon> Areas for Improvement</h3>
                <p>{{ report.areasForImprovement }}</p>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .report-page {
      min-height: calc(100vh - 64px);
      padding: clamp(20px, 4vw, 40px);
      background: #f8fafc;
    }

    .state-panel {
      max-width: 560px;
      margin: 10vh auto 0;
      text-align: center;
      background: white;
      border-radius: 24px;
      padding: clamp(40px, 6vw, 56px) clamp(28px, 5vw, 40px);
      box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08);
      border: 1px solid #e2e8f0;

      h2 {
        font-size: clamp(1.5rem, 4vw, 1.875rem);
        font-weight: 800;
        margin: 24px 0 12px;
        color: #0f172a;
      }

      p {
        color: #64748b;
        font-size: 1.0625rem;
        line-height: 1.6;
        margin: 0;
      }

      &.error .state-icon mat-icon {
        font-size: 56px;
        width: 56px;
        height: 56px;
        color: #ef4444;
      }
    }

    .state-actions {
      display: flex;
      gap: 14px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 28px;

      button {
        min-height: 48px;
        min-width: 150px;
        font-size: 1rem;
        font-weight: 600;
        border-radius: 12px !important;
      }
    }

    .report-container {
      max-width: 1100px;
      margin: 0 auto;
    }

    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      flex-wrap: wrap;
      gap: 20px;
    }

    .header-left {
      .logo {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
        mat-icon { color: #3b82f6; font-size: 28px; width: 28px; height: 28px; }
        span { font-size: 1.25rem; font-weight: 800; color: #0f172a; }
      }
      h1 {
        font-size: clamp(1.75rem, 4vw, 2.25rem);
        font-weight: 800;
        margin: 0;
        color: #0f172a;
      }
      .candidate-line {
        color: #334155;
        margin: 10px 0 0;
        font-size: 1.0625rem;
        font-weight: 600;
      }
      .date-line {
        color: #64748b;
        margin: 6px 0 0;
        font-size: 1rem;
      }
    }

    .header-right {
      display: flex;
      gap: 14px;
      flex-wrap: wrap;

      button {
        min-height: 48px;
        border-radius: 12px !important;
        font-weight: 600;
        font-size: 0.9375rem;
      }
    }

    .download-btn {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
      color: white !important;
      box-shadow: 0 4px 14px rgba(59, 130, 246, 0.35);
    }

    .recommendation-banner {
      display: flex;
      align-items: flex-start;
      gap: 20px;
      padding: clamp(24px, 4vw, 32px);
      border-radius: 18px;
      margin-bottom: 32px;
      border-left: 8px solid;

      mat-icon { font-size: 36px; width: 36px; height: 36px; flex-shrink: 0; }
      .rec-type { font-size: 0.9375rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
      .rec-text { font-size: 1.0625rem; line-height: 1.65; font-weight: 500; }

      &.recommend, &.strongly_recommend { background: #ecfdf5; border-color: #10b981; color: #065f46; mat-icon { color: #10b981; } }
      &.neutral { background: #fffbeb; border-color: #f59e0b; color: #92400e; mat-icon { color: #f59e0b; } }
      &.not_recommend, &.strongly_not_recommend { background: #fef2f2; border-color: #ef4444; color: #991b1b; mat-icon { color: #ef4444; } }
    }

    .completion-alert {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 20px 24px;
      border-radius: 14px;
      margin-bottom: 28px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      color: #92400e;

      mat-icon { font-size: 28px; width: 28px; height: 28px; flex-shrink: 0; color: #d97706; }
      strong { display: block; font-size: 1rem; margin-bottom: 6px; }
      p { margin: 0; font-size: 0.9375rem; line-height: 1.5; }

      &.incomplete {
        background: #fef2f2;
        border-color: #fecaca;
        color: #991b1b;
        mat-icon { color: #ef4444; }
      }
    }

    .scores-section {
      background: white;
      border-radius: 18px;
      padding: clamp(24px, 4vw, 36px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.04);
      margin-bottom: 28px;
      border: 1px solid #e2e8f0;

      h2 { font-size: 1.375rem; font-weight: 800; margin: 0 0 28px; color: #0f172a; }
    }

    .scores-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
      text-align: center;
      font-size: 0.9375rem;
      color: #64748b;
      font-weight: 600;
    }

    .circle-score {
      width: 88px;
      height: 88px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.625rem;
      font-weight: 800;
      margin: 0 auto 12px;

      &.excellent { background: #ecfdf5; color: #059669; }
      &.good { background: #eff6ff; color: #3b82f6; }
      &.average { background: #fffbeb; color: #d97706; }
      &.poor { background: #fef2f2; color: #dc2626; }
    }

    .overall-score {
      border-top: 1px dashed #e2e8f0;
      padding-top: 28px;
      text-align: center;

      .overall-label { font-size: 1rem; color: #64748b; margin-bottom: 10px; font-weight: 600; }
      .overall-value {
        font-size: clamp(2.5rem, 6vw, 3.5rem);
        font-weight: 850;
        margin-bottom: 18px;
        letter-spacing: -1px;

        &.excellent { color: #10b981; }
        &.good { color: #3b82f6; }
        &.average { color: #f59e0b; }
        &.poor { color: #ef4444; }
      }
    }

    .score-bar {
      height: 10px;
      background: #f1f5f9;
      border-radius: 5px;
      max-width: 420px;
      margin: 0 auto;
      overflow: hidden;

      .score-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #10b981);
        border-radius: 5px;
        transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
      }
    }

    .info-sections { display: flex; flex-direction: column; gap: 24px; }

    .info-card {
      background: white;
      border-radius: 18px;
      padding: clamp(24px, 4vw, 32px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.04);
      border: 1px solid #e2e8f0;

      h3 {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.125rem;
        font-weight: 700;
        margin: 0 0 16px;
        color: #0f172a;

        mat-icon { font-size: 22px; width: 22px; height: 22px; color: #3b82f6; }
      }
      p { color: #475569; line-height: 1.75; margin: 0; font-size: 1.0625rem; }

      &.strengths h3 mat-icon { color: #10b981; }
      &.improvements h3 mat-icon { color: #f59e0b; }
    }

    @media (max-width: 768px) {
      .header-right { width: 100%; }
      .header-right button { flex: 1; }
      .state-actions button { width: 100%; }
    }

    :host-context(.dark-theme) {
      .report-page { background: #0f172a; }
      .state-panel {
        background: #131c30;
        border-color: #1e293b;
        h2 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .header-left {
        .logo span, h1 { color: #f8fafc; }
        .candidate-line { color: #cbd5e1; }
        .date-line { color: #94a3b8; }
      }
      .scores-section, .info-card {
        background: #131c30;
        border-color: #1e293b;
        h2, h3 { color: #f8fafc; }
        p { color: #cbd5e1; }
      }
      .scores-grid { color: #cbd5e1; }
      .overall-score .overall-label { color: #cbd5e1; }
      .score-bar { background: #1e293b; }
    }
  `]
})
export class InterviewReportComponent implements OnInit {
  interviewId = '';
  report: InterviewReport | null = null;
  loading = true;
  errorMessage = '';

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit(): void {
    this.interviewId = this.route.snapshot.paramMap.get('id') || '';
    this.generateReport();
  }

  generateReport(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.post<ApiResponse<InterviewReport>>(
      `${environment.apiUrl}/reports/generate/${this.interviewId}`, {}
    ).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          this.report = res.data;
        } else {
          this.errorMessage = res.error || res.message || 'Failed to generate report.';
        }
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = this.extractError(err);
      }
    });
  }

  downloadPdf(): void {
    this.http.get(`${environment.apiUrl}/reports/${this.interviewId}/pdf`, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `interview-report-${this.interviewId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => {
        this.errorMessage = 'Failed to download PDF report. Please try again.';
      }
    });
  }

  private extractError(err: HttpErrorResponse): string {
    if (typeof err.error === 'object' && err.error?.error) {
      return err.error.error;
    }
    if (typeof err.error === 'string' && err.error.length < 300) {
      return err.error;
    }
    if (err.status === 0) {
      return 'Unable to reach the server. Please check your connection.';
    }
    if (err.message?.includes('JSON')) {
      return 'Report data could not be loaded. Please try again.';
    }
    return err.message || 'Failed to generate report.';
  }

  formatRecType(type?: string): string {
    return type ? type.replace(/_/g, ' ') : 'PENDING';
  }

  getScoreClass(score?: number): string {
    if (score == null || score === 0) return 'poor';
    if (score >= 8) return 'excellent';
    if (score >= 6) return 'good';
    if (score >= 4) return 'average';
    return 'poor';
  }

  getRecClass(type?: string): string {
    if (!type) return '';
    return type.toLowerCase().replace('strongly_', '');
  }

  getRecIcon(type?: string): string {
    if (!type) return 'info';
    if (type.includes('RECOMMEND') && !type.includes('NOT')) return 'thumb_up';
    if (type.includes('NOT')) return 'thumb_down';
    return 'thumbs_up_down';
  }
}
