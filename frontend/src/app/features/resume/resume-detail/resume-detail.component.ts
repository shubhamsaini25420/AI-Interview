import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ResumeService } from '../../../core/services/resume.service';
import { Resume } from '../../../core/models/resume.model';

@Component({
  selector: 'app-resume-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="container">
      @if (loading) { <div class="loading"><mat-spinner diameter="40"></mat-spinner></div> }
      @else if (resume) {
        <div class="page-header">
          <button mat-icon-button routerLink="/resumes"><mat-icon>arrow_back</mat-icon></button>
          <div class="header-info">
            <h1>{{resume.originalFileName}}</h1>
            <span class="status-badge" [class]="'status-' + resume.status.toLowerCase()">{{resume.status}}</span>
          </div>
          <div class="actions">
            <button mat-stroked-button (click)="reanalyze()"><mat-icon>refresh</mat-icon> Re-analyze</button>
            <button mat-raised-button color="primary" routerLink="/interviews/create">
              <mat-icon>play_arrow</mat-icon> Start Interview
            </button>
          </div>
        </div>

        @if (resume.summary) {
          <div class="info-card">
            <h3><mat-icon>summarize</mat-icon> Summary</h3>
            <p>{{resume.summary}}</p>
          </div>
        }

        <div class="two-col">
          @if (resume.skills && resume.skills.length > 0) {
            <div class="info-card">
              <h3><mat-icon>build</mat-icon> Skills</h3>
              <div class="tags-wrap">@for (s of resume.skills; track s) { <span class="tag skill-tag">{{s}}</span> }</div>
            </div>
          }
          @if (resume.technologies && resume.technologies.length > 0) {
            <div class="info-card">
              <h3><mat-icon>code</mat-icon> Technologies</h3>
              <div class="tags-wrap">@for (t of resume.technologies; track t) { <span class="tag tech-tag">{{t}}</span> }</div>
            </div>
          }
        </div>

        <div class="two-col">
          @if (resume.strengths && resume.strengths.length > 0) {
            <div class="info-card strengths">
              <h3><mat-icon>thumb_up</mat-icon> Strengths</h3>
              <ul>@for (s of resume.strengths; track s) { <li>{{s}}</li> }</ul>
            </div>
          }
          @if (resume.weaknesses && resume.weaknesses.length > 0) {
            <div class="info-card weaknesses">
              <h3><mat-icon>trending_up</mat-icon> Areas to Improve</h3>
              <ul>@for (w of resume.weaknesses; track w) { <li>{{w}}</li> }</ul>
            </div>
          }
        </div>

        @if (resume.aiAnalysis) {
          <div class="info-card">
            <h3><mat-icon>auto_awesome</mat-icon> AI Analysis</h3>
            <p>{{resume.aiAnalysis}}</p>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .container { padding: 24px; max-width: 1000px; margin: 0 auto; }
    
    .loading { display: flex; justify-content: center; padding: 60px; }
    
    .page-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 28px;
      flex-wrap: wrap;
      
      button { color: #64748b; }
    }
    
    .header-info {
      flex: 1;
      
      h1 { font-size: 24px; font-weight: 800; margin: 0 0 8px; color: #0f172a; letter-spacing: -0.5px; }
    }
    
    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: inline-block;
      
      &.status-analyzed { background: #ecfdf5; color: #059669; }
      &.status-analyzing { background: #eff6ff; color: #3b82f6; }
      &.status-pending { background: #fffbeb; color: #d97706; }
      &.status-failed { background: #fef2f2; color: #dc2626; }
    }
    
    .actions {
      display: flex;
      gap: 12px;
      
      button {
        height: 44px;
        border-radius: 10px !important;
        font-weight: 600;
        
        &[color="primary"] {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
          color: white !important;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }
      }
    }
    
    .info-card {
      background: white;
      border-radius: 14px;
      padding: 24px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      margin-bottom: 20px;
      border: 1px solid #f1f5f9;
      
      h3 {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 16px;
        font-weight: 700;
        margin: 0 0 16px;
        color: #0f172a;
        
        mat-icon { font-size: 20px; width: 20px; height: 20px; color: #3b82f6; }
      }
      
      p { color: #475569; line-height: 1.7; margin: 0; font-size: 14px; font-weight: 500; }
      
      ul {
        margin: 0;
        padding-left: 20px;
        
        li { color: #475569; font-size: 14px; line-height: 1.8; font-weight: 500; }
      }
      
      &.strengths h3 mat-icon { color: #10b981; }
      &.weaknesses h3 mat-icon { color: #f59e0b; }
    }
    
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 0;
      
      @media(max-width:700px){ grid-template-columns: 1fr; }
    }
    
    .tags-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
    
    .tag {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    
    .skill-tag { background: #eff6ff; color: #1d4ed8; }
    .tech-tag { background: #fffbeb; color: #d97706; }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        button { color: #94a3b8; }
      }
      .header-info {
        h1 { color: #f8fafc; }
      }
      .info-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        
        h3 { color: #f8fafc; }
        p, ul li { color: #cbd5e1; }
      }
      .skill-tag { background: rgba(59, 130, 246, 0.1); color: #60a5fa; }
      .tech-tag { background: rgba(245, 158, 11, 0.1); color: #fbbf24; }
    }
  `]
})
export class ResumeDetailComponent implements OnInit {
  resume: Resume | null = null;
  loading = true;

  constructor(private route: ActivatedRoute, private resumeService: ResumeService) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.resumeService.getResume(id).subscribe({
      next: (res) => { this.loading = false; if (res.success) this.resume = res.data; },
      error: () => { this.loading = false; }
    });
  }

  reanalyze(): void {
    if (!this.resume) return;
    this.resumeService.reanalyzeResume(this.resume.id).subscribe({
      next: (res) => { if (res.success) this.resume = res.data; }
    });
  }
}
