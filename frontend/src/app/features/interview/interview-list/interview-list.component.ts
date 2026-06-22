import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { InterviewService } from '../../../core/services/interview.service';
import { Interview } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interview-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule,
            MatProgressSpinnerModule, MatPaginatorModule],
  template: `
    <div class="list-container">
      <div class="page-header">
        <div><h1>My Interviews</h1><p>Track all your interview sessions</p></div>
        <button mat-raised-button color="primary" routerLink="/interviews/create" class="new-btn">
          <mat-icon>add</mat-icon> New Interview
        </button>
      </div>

      @if (loading) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (interviews.length === 0) {
        <div class="empty-state">
          <mat-icon>assignment</mat-icon>
          <h3>No interviews yet</h3>
          <p>Start your first AI-powered interview session</p>
          <button mat-raised-button color="primary" routerLink="/interviews/create">
            Start Interview
          </button>
        </div>
      } @else {
        <div class="interview-grid">
          @for (interview of interviews; track interview.id) {
            <div class="interview-card" [routerLink]="['/interviews', interview.id]">
              <div class="card-header">
                <div class="type-badge" [class]="'type-' + interview.type.toLowerCase()">
                  <mat-icon>{{getIcon(interview.type)}}</mat-icon>
                  <span>{{interview.type}}</span>
                </div>
                <span class="status-badge" [class]="'status-' + interview.status.toLowerCase()">
                  {{interview.status}}
                </span>
              </div>

              <h3 class="interview-title">{{interview.title}}</h3>
              @if (interview.jobRole) {
                <p class="job-role"><mat-icon>work</mat-icon> {{interview.jobRole}}</p>
              }

              <div class="progress-row">
                <span>{{interview.answeredQuestions}}/{{interview.totalQuestions}} questions</span>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="getProgress(interview)"></div>
                </div>
              </div>

              @if (interview.overallScore) {
                <div class="score-row">
                  <span>Overall Score</span>
                  <span class="score-val" [class]="getScoreClass(interview.overallScore)">
                    {{interview.overallScore | number:'1.1-1'}}/10
                  </span>
                </div>
              }

              <div class="card-footer">
                <span class="date">{{interview.createdAt | date:'mediumDate'}}</span>
                @if (interview.status === 'SCHEDULED' || interview.status === 'IN_PROGRESS') {
                  <button mat-raised-button color="primary" class="action-btn"
                          [routerLink]="['/interviews', interview.id, 'conduct']"
                          (click)="$event.stopPropagation()">
                    <mat-icon>play_arrow</mat-icon>
                    {{interview.status === 'IN_PROGRESS' ? 'Resume' : 'Start'}}
                  </button>
                } @else if (interview.status === 'COMPLETED') {
                  <button mat-stroked-button class="action-btn"
                          [routerLink]="['/interviews', interview.id, 'report']"
                          (click)="$event.stopPropagation()">
                    <mat-icon>assessment</mat-icon> Report
                  </button>
                }
              </div>
            </div>
          }
        </div>

        <mat-paginator [length]="totalElements" [pageSize]="pageSize"
                       [pageSizeOptions]="[9, 18, 36]"
                       (page)="onPageChange($event)" aria-label="Select page">
        </mat-paginator>
      }
    </div>
  `,
  styles: [`
    .list-container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 28px;
      flex-wrap: wrap;
      gap: 12px;
      
      h1 { font-size: 28px; font-weight: 800; margin: 0; color: #0f172a; letter-spacing: -0.5px; }
      p { color: #64748b; margin: 4px 0 0; font-size: 14px; font-weight: 500; }
    }
    
    .new-btn {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
      color: white !important;
      border-radius: 10px !important;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      font-weight: 600;
    }
    
    .loading { display: flex; justify-content: center; padding: 60px; }
    
    .empty-state {
      text-align: center;
      padding: 60px;
      
      mat-icon { font-size: 64px; width: 64px; height: 64px; color: #cbd5e1; }
      h3 { color: #1e293b; margin: 16px 0 8px; font-weight: 700; }
      p { color: #94a3b8; margin-bottom: 24px; font-weight: 500; }
    }
    
    .interview-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
      margin-bottom: 28px;
    }
    
    .interview-card {
      background: white;
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid #f1f5f9;
      
      &:hover {
        box-shadow: 0 8px 25px rgba(59, 130, 246, 0.12);
        transform: translateY(-2px);
        border-color: #3b82f6;
      }
    }
    
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    
    .type-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      
      &.type-technical { background: #eff6ff; color: #3b82f6; }
      &.type-hr { background: #ecfdf5; color: #059669; }
      &.type-coding { background: #fffbeb; color: #d97706; }
      &.type-behavioral { background: #f5f3ff; color: #7c3aed; }
      &.type-full { background: #fef2f2; color: #dc2626; }
    }
    
    .status-badge {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 750;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      
      &.status-completed { background: #ecfdf5; color: #059669; }
      &.status-in_progress { background: #eff6ff; color: #3b82f6; }
      &.status-scheduled { background: #fffbeb; color: #d97706; }
      &.status-cancelled, &.status-expired { background: #f1f5f9; color: #475569; }
    }
    
    .interview-title {
      font-size: 16px;
      font-weight: 700;
      margin: 0 0 8px;
      color: #0f172a;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      letter-spacing: -0.2px;
    }
    
    .job-role {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #475569;
      margin: 0 0 16px;
      font-weight: 500;
      
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: #64748b; }
    }
    
    .progress-row {
      margin-bottom: 12px;
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
    }
    
    .progress-bar {
      height: 6px;
      background: #f1f5f9;
      border-radius: 3px;
      margin-top: 6px;
      overflow: hidden;
      
      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #06b6d4);
        border-radius: 3px;
        transition: width 0.3s;
      }
    }
    
    .score-row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: #64748b;
      margin-bottom: 16px;
      font-weight: 600;
      padding-top: 12px;
      border-top: 1px dashed #f1f5f9;
      
      .score-val {
        font-weight: 800;
        
        &.excellent { color: #10b981; }
        &.good { color: #3b82f6; }
        &.average { color: #f59e0b; }
        &.poor { color: #ef4444; }
      }
    }
    
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 4px;
      
      .date { font-size: 12px; color: #94a3b8; font-weight: 500; }
    }
    
    .action-btn {
      font-size: 12px !important;
      height: 34px !important;
      border-radius: 8px !important;
      font-weight: 600 !important;
      
      &[color="primary"] {
        background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
        box-shadow: 0 3px 8px rgba(59, 130, 246, 0.25);
      }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .empty-state {
        h3 { color: #f1f5f9; }
        p { color: #64748b; }
      }
      .interview-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        
        &:hover {
          border-color: #3b82f6;
          box-shadow: 0 8px 30px rgba(59, 130, 246, 0.15);
        }
      }
      .interview-title { color: #f8fafc; }
      .job-role {
        color: #cbd5e1;
        mat-icon { color: #94a3b8; }
      }
      .progress-row, .score-row { color: #94a3b8; }
      .progress-bar { background: #1e293b; }
      .score-row { border-top-color: #1e293b; }
      .status-badge {
        &.status-cancelled, &.status-expired { background: #1e293b; color: #94a3b8; }
      }
    }
  `]
})
export class InterviewListComponent implements OnInit {
  interviews: Interview[] = [];
  loading = true;
  totalElements = 0;
  pageSize = 9;
  currentPage = 0;

  constructor(private interviewService: InterviewService) {}

  ngOnInit(): void { this.loadInterviews(); }

  loadInterviews(): void {
    this.loading = true;
    this.interviewService.getMyInterviews(this.currentPage, this.pageSize).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) { this.interviews = res.data.content; this.totalElements = res.data.totalElements; }
      },
      error: () => { this.loading = false; }
    });
  }

  onPageChange(event: PageEvent): void { this.currentPage = event.pageIndex; this.pageSize = event.pageSize; this.loadInterviews(); }
  getIcon(type: string): string { const m: Record<string,string> = {TECHNICAL:'computer',HR:'people',CODING:'code',BEHAVIORAL:'psychology',FULL:'assignment'}; return m[type] || 'assignment'; }
  getProgress(i: Interview): number { return i.totalQuestions ? Math.round((i.answeredQuestions / i.totalQuestions) * 100) : 0; }
  getScoreClass(score: number): string { if (score >= 8) return 'excellent'; if (score >= 6) return 'good'; if (score >= 4) return 'average'; return 'poor'; }
}
