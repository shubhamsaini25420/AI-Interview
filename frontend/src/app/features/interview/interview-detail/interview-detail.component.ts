import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { InterviewService } from '../../../core/services/interview.service';
import { Interview, Question } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interview-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule,
            MatProgressSpinnerModule, MatTabsModule, MatExpansionModule],
  template: `
    <div class="detail-container">
      @if (loading) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (interview) {
        <div class="page-header">
          <button mat-icon-button routerLink="/interviews"><mat-icon>arrow_back</mat-icon></button>
          <div class="header-info">
            <h1>{{interview.title}}</h1>
            <div class="header-meta">
              <span class="type-chip">{{interview.type}}</span>
              <span class="status-chip" [class]="'status-' + interview.status.toLowerCase()">{{interview.status}}</span>
            </div>
          </div>
          <div class="header-actions">
            @if (interview.status === 'SCHEDULED' || interview.status === 'IN_PROGRESS') {
              <button mat-raised-button color="primary" [routerLink]="['/interviews', interview.id, 'conduct']">
                <mat-icon>play_arrow</mat-icon> {{interview.status === 'IN_PROGRESS' ? 'Resume' : 'Start'}}
              </button>
            } @else if (interview.status === 'COMPLETED') {
              <button mat-raised-button color="primary" [routerLink]="['/interviews', interview.id, 'report']">
                <mat-icon>assessment</mat-icon> View Report
              </button>
            }
          </div>
        </div>

        @if (interview.status === 'COMPLETED') {
          <div class="scores-grid">
            <div class="score-card"><div class="score-num" [class]="getScoreClass(interview.technicalScore)">{{interview.technicalScore | number:'1.1-1'}}</div><div class="score-label">Technical</div></div>
            <div class="score-card"><div class="score-num" [class]="getScoreClass(interview.communicationScore)">{{interview.communicationScore | number:'1.1-1'}}</div><div class="score-label">Communication</div></div>
            <div class="score-card"><div class="score-num" [class]="getScoreClass(interview.confidenceScore)">{{interview.confidenceScore | number:'1.1-1'}}</div><div class="score-label">Confidence</div></div>
            <div class="score-card"><div class="score-num" [class]="getScoreClass(interview.problemSolvingScore)">{{interview.problemSolvingScore | number:'1.1-1'}}</div><div class="score-label">Problem Solving</div></div>
            <div class="score-card overall"><div class="score-num overall-score" [class]="getScoreClass(interview.overallScore)">{{interview.overallScore | number:'1.1-1'}}</div><div class="score-label">Overall</div></div>
          </div>

          @if (interview.hasRecording) {
            <div class="recording-section">
              <h3><mat-icon>videocam</mat-icon> Interview Recording</h3>
              @if (recordingLoading) {
                <div class="loading"><mat-spinner diameter="28"></mat-spinner></div>
              } @else if (recordingUrl) {
                <video [src]="recordingUrl" controls playsinline class="recording-player"></video>
                @if (interview.recordingDurationSeconds) {
                  <p class="recording-meta">Duration: {{formatRecordingDuration(interview.recordingDurationSeconds)}}</p>
                }
              }
            </div>
          }
        }

        <!-- Q&A List -->
        <div class="qa-section">
          <h3>Questions & Answers</h3>
          @if (questionsLoading) {
            <div class="loading"><mat-spinner diameter="32"></mat-spinner></div>
          } @else {
            @for (q of questions; track q.id) {
              <mat-expansion-panel class="qa-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <span class="q-num">Q{{q.questionOrder}}</span>
                    <span class="q-text">{{q.questionText | slice:0:80}}{{q.questionText.length > 80 ? '...' : ''}}</span>
                  </mat-panel-title>
                  <mat-panel-description>
                    @if (q.score) {
                      <span class="q-score" [class]="getScoreClass(q.score)">{{q.score}}/10</span>
                    }
                  </mat-panel-description>
                </mat-expansion-panel-header>

                <div class="qa-content">
                  <div class="qa-question"><strong>Question:</strong> {{q.questionText}}</div>
                  @if (q.candidateAnswer) {
                    <div class="qa-answer"><strong>Answer:</strong> {{q.candidateAnswer}}</div>
                  }
                  @if (q.aiEvaluation) {
                    <div class="qa-evaluation">
                      <strong>AI Evaluation:</strong>
                      <p>{{q.aiEvaluation}}</p>
                    </div>
                  }
                </div>
              </mat-expansion-panel>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-container { padding: 24px; max-width: 1000px; margin: 0 auto; }
    .loading { display: flex; justify-content: center; padding: 60px; }
    .page-header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 24px; }
    .header-info { flex: 1; h1 { font-size: 22px; font-weight: 700; margin: 0; } }
    .header-meta { display: flex; gap: 8px; margin-top: 8px; }
    .type-chip, .status-chip { padding: 4px 10px; border-radius: 8px; font-size: 12px; font-weight: 600; background: #ebf4ff; color: #1e3c72; }
    .status-chip { &.status-completed { background: #d1fae5; color: #065f46; } &.status-in_progress { background: #dbeafe; color: #1e40af; } &.status-scheduled { background: #fef3c7; color: #92400e; } }
    .scores-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 24px; @media(max-width:768px){grid-template-columns:repeat(2,1fr);} }
    .score-card { background: white; border-radius: 10px; padding: 16px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.06); .score-num { font-size: 28px; font-weight: 700; &.excellent{color:#10b981} &.good{color:#3b82f6} &.average{color:#f59e0b} &.poor{color:#ef4444} } .score-label { font-size: 12px; color: #718096; margin-top: 4px; } &.overall { border: 2px solid #1e3c72; } .overall-score { font-size: 32px; } }
    .qa-section { h3 { font-size: 16px; font-weight: 600; margin-bottom: 12px; color: #1a202c; } }
    .qa-panel { margin-bottom: 8px !important; border-radius: 8px !important; }
    .q-num { background: #1e3c72; color: white; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-weight: 600; margin-right: 10px; flex-shrink: 0; }
    .q-text { font-size: 14px; color: #1a202c; }
    .q-score { font-weight: 700; font-size: 14px; &.excellent{color:#10b981} &.good{color:#3b82f6} &.average{color:#f59e0b} &.poor{color:#ef4444} }
    .qa-content { padding: 8px 0; }
    .qa-question { margin-bottom: 10px; font-size: 14px; line-height: 1.6; }
    .qa-answer { background: #f7fafc; padding: 10px 14px; border-radius: 8px; font-size: 14px; line-height: 1.6; margin-bottom: 10px; }
    .qa-evaluation { background: #f0fdf4; padding: 10px 14px; border-radius: 8px; font-size: 13px; border-left: 3px solid #10b981; p { margin: 4px 0 0; color: #374151; } }
    .recording-section {
      background: white;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);

      h3 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 16px;
        font-size: 16px;
        font-weight: 600;
        color: #1a202c;
      }
    }
    .recording-player {
      width: 100%;
      max-height: 420px;
      border-radius: 10px;
      background: #000;
    }
    .recording-meta { margin: 10px 0 0; color: #718096; font-size: 13px; }
  `]
})
export class InterviewDetailComponent implements OnInit, OnDestroy {
  interview: Interview | null = null;
  questions: Question[] = [];
  loading = true;
  questionsLoading = false;
  recordingLoading = false;
  recordingUrl: string | null = null;
  interviewId = '';

  constructor(
    private route: ActivatedRoute,
    private interviewService: InterviewService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.interviewId = this.route.snapshot.paramMap.get('id') || '';
    this.loadInterview();
  }

  loadInterview(): void {
    this.interviewService.getInterview(this.interviewId).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.interview = res.data;
          this.loadQuestions();
          if (res.data.hasRecording) {
            this.loadRecording();
          }
        }
      },
      error: () => { this.loading = false; }
    });
  }

  loadRecording(): void {
    this.recordingLoading = true;
    this.http.get(this.interviewService.getRecordingUrl(this.interviewId), { responseType: 'blob' }).subscribe({
      next: (blob) => {
        this.recordingUrl = URL.createObjectURL(blob);
        this.recordingLoading = false;
      },
      error: () => { this.recordingLoading = false; }
    });
  }

  ngOnDestroy(): void {
    if (this.recordingUrl) {
      URL.revokeObjectURL(this.recordingUrl);
    }
  }

  formatRecordingDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  loadQuestions(): void {
    this.questionsLoading = true;
    this.interviewService.getInterviewQuestions(this.interviewId).subscribe({
      next: (res) => { this.questionsLoading = false; if (res.success) this.questions = res.data; },
      error: () => { this.questionsLoading = false; }
    });
  }

  getScoreClass(score?: number): string {
    if (!score) return '';
    if (score >= 8) return 'excellent';
    if (score >= 6) return 'good';
    if (score >= 4) return 'average';
    return 'poor';
  }
}
