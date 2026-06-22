import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../core/services/auth.service';
import { InterviewService } from '../../core/services/interview.service';
import { ResumeService } from '../../core/services/resume.service';
import { Interview } from '../../core/models/interview.model';
import { Resume } from '../../core/models/resume.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatCardModule, MatButtonModule,
    MatIconModule, MatChipsModule, MatProgressBarModule
  ],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1>Welcome back, {{user()?.firstName}}! 👋</h1>
          <p>Here's your interview progress overview</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button color="primary" routerLink="/interviews/create" class="primary-btn">
            <mat-icon>add</mat-icon>
            Start New Interview
          </button>
          <button mat-stroked-button routerLink="/resumes/upload" class="secondary-btn">
            <mat-icon>upload</mat-icon>
            Upload Resume
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card stat-primary">
          <div class="stat-icon"><mat-icon>assignment</mat-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{stats.totalInterviews}}</div>
            <div class="stat-label">Total Interviews</div>
          </div>
        </div>
        <div class="stat-card stat-success">
          <div class="stat-icon"><mat-icon>check_circle</mat-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{stats.completedInterviews}}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>
        <div class="stat-card stat-warning">
          <div class="stat-icon"><mat-icon>star</mat-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{stats.avgScore | number:'1.1-1'}}</div>
            <div class="stat-label">Avg Score</div>
          </div>
        </div>
        <div class="stat-card stat-info">
          <div class="stat-icon"><mat-icon>description</mat-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{stats.totalResumes}}</div>
            <div class="stat-label">Resumes</div>
          </div>
        </div>
      </div>

      <div class="content-grid">
        <!-- Recent Interviews -->
        <div class="section-card">
          <div class="section-header">
            <h3>Recent Interviews</h3>
            <a routerLink="/interviews" class="view-all">View all</a>
          </div>

          @if (recentInterviews.length > 0) {
            <div class="interview-list">
              @for (interview of recentInterviews; track interview.id) {
                <div class="interview-item" [routerLink]="['/interviews', interview.id]">
                  <div class="interview-icon" [class]="'type-' + interview.type.toLowerCase()">
                    <mat-icon>{{getTypeIcon(interview.type)}}</mat-icon>
                  </div>
                  <div class="interview-details">
                    <div class="interview-title">{{interview.title}}</div>
                    <div class="interview-meta">
                      <span class="badge" [class]="getStatusClass(interview.status)">
                        {{interview.status}}
                      </span>
                      <span class="type-label">{{interview.type}}</span>
                    </div>
                  </div>
                  <div class="interview-score" *ngIf="interview.overallScore">
                    <div class="score-circle" [class]="getScoreClass(interview.overallScore)">
                      {{interview.overallScore | number:'1.1-1'}}
                    </div>
                  </div>
                  <mat-icon class="arrow-icon">chevron_right</mat-icon>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <mat-icon>assignment</mat-icon>
              <p>No interviews yet</p>
              <button mat-raised-button color="primary" routerLink="/interviews/create">
                Start First Interview
              </button>
            </div>
          }
        </div>

        <!-- Resume Status / Quick Actions -->
        <div class="right-column">
          <!-- Latest Resume -->
          @if (latestResume) {
            <div class="section-card resume-card">
              <div class="section-header">
                <h3>Latest Resume</h3>
                <a routerLink="/resumes" class="view-all">Manage</a>
              </div>
              <div class="resume-info">
                <div class="resume-file">
                  <mat-icon class="file-icon">picture_as_pdf</mat-icon>
                  <div>
                    <div class="file-name">{{latestResume.originalFileName}}</div>
                    <div class="file-meta">{{latestResume.uploadedAt | date:'mediumDate'}}</div>
                  </div>
                </div>
                <div class="resume-status">
                  <span class="badge" [class]="getResumeStatusClass(latestResume.status)">
                    {{latestResume.status}}
                  </span>
                </div>
              </div>

              @if (latestResume.skills && latestResume.skills.length > 0) {
                <div class="skills-section">
                  <div class="skills-label">Top Skills</div>
                  <div class="skills-chips">
                    @for (skill of latestResume.skills.slice(0, 6); track skill) {
                      <span class="skill-chip">{{skill}}</span>
                    }
                  </div>
                </div>
              }
            </div>
          }

          <!-- Quick Actions -->
          <div class="section-card quick-actions">
            <h3>Quick Actions</h3>
            <div class="action-grid">
              <button class="action-btn" routerLink="/interviews/create"
                      [queryParams]="{type: 'TECHNICAL'}">
                <mat-icon>computer</mat-icon>
                <span>Technical Interview</span>
              </button>
              <button class="action-btn" routerLink="/interviews/create"
                      [queryParams]="{type: 'HR'}">
                <mat-icon>people</mat-icon>
                <span>HR Interview</span>
              </button>
              <button class="action-btn" routerLink="/interviews/create"
                      [queryParams]="{type: 'CODING'}">
                <mat-icon>code</mat-icon>
                <span>Coding Round</span>
              </button>
              <button class="action-btn" routerLink="/interviews/create"
                      [queryParams]="{type: 'BEHAVIORAL'}">
                <mat-icon>psychology</mat-icon>
                <span>Behavioral</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; max-width: 1200px; margin: 0 auto; }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 28px;
      gap: 16px;
      flex-wrap: wrap;

      h1 { font-size: 28px; font-weight: 800; margin: 0; color: #0f172a; letter-spacing: -0.5px; }
      p { color: #64748b; margin: 4px 0 0; font-size: 14px; font-weight: 500; }

      .header-actions { display: flex; gap: 12px; }
    }

    .primary-btn {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
      color: white !important;
      border-radius: 10px !important;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      font-weight: 600;
    }

    .secondary-btn { border-radius: 10px !important; font-weight: 600; }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 28px;

      @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); }
    }

    .stat-card {
      background: white;
      border-radius: 14px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      border-left: 5px solid;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &.stat-primary { border-color: #3b82f6; .stat-icon { background: #eff6ff; color: #3b82f6; } }
      &.stat-success { border-color: #10b981; .stat-icon { background: #ecfdf5; color: #10b981; } }
      &.stat-warning { border-color: #f59e0b; .stat-icon { background: #fffbeb; color: #f59e0b; } }
      &.stat-info { border-color: #06b6d4; .stat-icon { background: #ecfeff; color: #06b6d4; } }

      &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 25px rgba(15, 23, 42, 0.08);
      }

      .stat-icon {
        width: 52px;
        height: 52px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        mat-icon { font-size: 26px; width: 26px; height: 26px; }
      }

      .stat-value { font-size: 28px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
      .stat-label { font-size: 13px; color: #64748b; margin-top: 2px; font-weight: 500; }
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 20px;
      @media (max-width: 1024px) { grid-template-columns: 1fr; }
    }

    .right-column { display: flex; flex-direction: column; gap: 20px; }

    .section-card {
      background: white;
      border-radius: 14px;
      padding: 24px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      h3 { font-size: 16px; font-weight: 700; margin: 0; color: #0f172a; }
      .view-all { font-size: 13px; color: #3b82f6; text-decoration: none; font-weight: 600; }
    }

    .interview-list { display: flex; flex-direction: column; gap: 8px; }

    .interview-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px;
      border-radius: 12px;
      border: 1px solid #f1f5f9;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
        transform: translateX(4px);
      }

      .interview-icon {
        width: 42px;
        height: 42px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        &.type-technical { background: #eff6ff; color: #3b82f6; }
        &.type-hr { background: #ecfdf5; color: #059669; }
        &.type-coding { background: #fffbeb; color: #d97706; }
        &.type-behavioral { background: #f5f3ff; color: #7c3aed; }
        &.type-full { background: #fef2f2; color: #dc2626; }
      }

      .interview-details { flex: 1; }
      .interview-title { font-size: 14px; font-weight: 600; color: #1e293b; }
      .interview-meta { display: flex; align-items: center; gap: 8px; margin-top: 3px; }
      .type-label { font-size: 12px; color: #64748b; font-weight: 500; }

      .interview-score {
        .score-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 800;

          &.excellent { background: #d1fae5; color: #065f46; }
          &.good { background: #dbeafe; color: #1e40af; }
          &.average { background: #fef3c7; color: #92400e; }
          &.poor { background: #fee2e2; color: #991b1b; }
        }
      }

      .arrow-icon { color: #94a3b8; font-size: 18px; }
    }

    .empty-state {
      text-align: center;
      padding: 32px 16px;
      mat-icon { font-size: 48px; width: 48px; height: 48px; color: #cbd5e1; }
      p { color: #94a3b8; margin: 8px 0 16px; font-weight: 500; }
    }

    .badge {
      display: inline-flex;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;

      &.badge-success { background: #d1fae5; color: #065f46; }
      &.badge-warning { background: #fef3c7; color: #92400e; }
      &.badge-error { background: #fee2e2; color: #991b1b; }
      &.badge-info { background: #dbeafe; color: #1e40af; }
      &.badge-gray { background: #f3f4f6; color: #374151; }
    }

    // Resume card
    .resume-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .resume-file {
      display: flex;
      align-items: center;
      gap: 12px;
      .file-icon { color: #ef4444; font-size: 30px; width: 30px; height: 30px; }
      .file-name { font-size: 14px; font-weight: 600; color: #1e293b; }
      .file-meta { font-size: 12px; color: #64748b; font-weight: 500; }
    }

    .skills-label { font-size: 12px; color: #64748b; margin-bottom: 8px; font-weight: 600; }
    .skills-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .skill-chip {
      background: #eff6ff;
      color: #1d4ed8;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
    }

    .action-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .action-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      font-size: 12px;
      font-weight: 600;
      color: #475569;

      mat-icon { font-size: 24px; width: 24px; height: 24px; color: #3b82f6; transition: transform 0.2s; }

      &:hover {
        background: #eff6ff;
        border-color: #3b82f6;
        color: #1d4ed8;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        mat-icon { transform: scale(1.1); }
      }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .stat-card {
        background: #131c30;
        box-shadow: 0 4px 25px rgba(0,0,0,0.25);
        .stat-value { color: #f8fafc; }
        .stat-label { color: #94a3b8; }

        &.stat-primary { .stat-icon { background: rgba(59, 130, 246, 0.1); color: #60a5fa; } }
        &.stat-success { .stat-icon { background: rgba(16, 185, 129, 0.1); color: #34d399; } }
        &.stat-warning { .stat-icon { background: rgba(245, 158, 11, 0.1); color: #fbbf24; } }
        &.stat-info { .stat-icon { background: rgba(6, 182, 212, 0.1); color: #22d3ee; } }

        &:hover {
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
        }
      }
      .section-card {
        background: #131c30;
        box-shadow: 0 4px 25px rgba(0,0,0,0.25);
      }
      .section-header {
        h3 { color: #f8fafc; }
        .view-all { color: #38bdf8; }
      }
      .interview-item {
        border-color: #1e293b;
        .interview-title { color: #f1f5f9; }
        .type-label { color: #94a3b8; }
        .arrow-icon { color: #475569; }

        &:hover {
          background: #1e293b;
          border-color: #3b82f6;
        }
      }
      .resume-file {
        .file-name { color: #f1f5f9; }
        .file-meta { color: #94a3b8; }
      }
      .skill-chip {
        background: rgba(59, 130, 246, 0.1);
        color: #60a5fa;
      }
      .action-btn {
        background: #1e293b;
        border-color: #334155;
        color: #cbd5e1;

        mat-icon { color: #38bdf8; }

        &:hover {
          background: #1e3a8a;
          border-color: #3b82f6;
          color: #f8fafc;
        }
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  user = this.authService.currentUser;
  recentInterviews: Interview[] = [];
  latestResume: Resume | null = null;
  stats = { totalInterviews: 0, completedInterviews: 0, avgScore: 0, totalResumes: 0 };

  constructor(
    private authService: AuthService,
    private interviewService: InterviewService,
    private resumeService: ResumeService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.interviewService.getMyInterviews(0, 5).subscribe(res => {
      if (res.success) {
        this.recentInterviews = res.data.content;
        this.stats.totalInterviews = res.data.totalElements;
        this.stats.completedInterviews = res.data.content.filter(i => i.status === 'COMPLETED').length;
        const scores = res.data.content.filter(i => i.overallScore).map(i => i.overallScore!);
        this.stats.avgScore = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      }
    });

    this.resumeService.getMyResumes().subscribe(res => {
      if (res.success && res.data.length > 0) {
        this.latestResume = res.data[0];
        this.stats.totalResumes = res.data.length;
      }
    });
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      TECHNICAL: 'computer', HR: 'people', CODING: 'code',
      BEHAVIORAL: 'psychology', FULL: 'assignment'
    };
    return icons[type] || 'assignment';
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      COMPLETED: 'badge-success', IN_PROGRESS: 'badge-info',
      SCHEDULED: 'badge-warning', CANCELLED: 'badge-error',
      EXPIRED: 'badge-gray'
    };
    return classes[status] || 'badge-gray';
  }

  getScoreClass(score: number): string {
    if (score >= 8) return 'excellent';
    if (score >= 6) return 'good';
    if (score >= 4) return 'average';
    return 'poor';
  }

  getResumeStatusClass(status: string): string {
    const classes: Record<string, string> = {
      ANALYZED: 'badge-success', ANALYZING: 'badge-info',
      PENDING: 'badge-warning', FAILED: 'badge-error'
    };
    return classes[status] || 'badge-gray';
  }
}
