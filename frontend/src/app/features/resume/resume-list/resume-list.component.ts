import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ResumeService } from '../../../core/services/resume.service';
import { Resume } from '../../../core/models/resume.model';

@Component({
  selector: 'app-resume-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="container">
      <div class="page-header">
        <div><h1>My Resumes</h1><p>Manage your uploaded resumes</p></div>
        <button mat-raised-button color="primary" routerLink="/resumes/upload" class="upload-btn">
          <mat-icon>upload</mat-icon> Upload Resume
        </button>
      </div>

      @if (loading) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (resumes.length === 0) {
        <div class="empty-state">
          <mat-icon>description</mat-icon>
          <h3>No resumes uploaded</h3>
          <p>Upload your first resume to get AI-powered analysis</p>
          <button mat-raised-button color="primary" routerLink="/resumes/upload">Upload Resume</button>
        </div>
      } @else {
        <div class="resume-grid">
          @for (resume of resumes; track resume.id) {
            <div class="resume-card" [routerLink]="['/resumes', resume.id]">
              <div class="card-top">
                <div class="file-icon-wrap">
                  <mat-icon class="file-icon">picture_as_pdf</mat-icon>
                </div>
                <span class="status" [class]="'status-' + resume.status.toLowerCase()">{{resume.status}}</span>
              </div>
              <div class="file-name">{{resume.originalFileName}}</div>
              <div class="file-meta">{{resume.uploadedAt | date:'mediumDate'}} · {{(resume.fileSize / 1024) | number:'1.0-0'}} KB</div>

              @if (resume.currentRole) {
                <div class="current-role"><mat-icon>work</mat-icon>{{resume.currentRole}}</div>
              }
              @if (resume.skills && resume.skills.length > 0) {
                <div class="skills">
                  @for (skill of resume.skills.slice(0, 4); track skill) {
                    <span class="skill-tag">{{skill}}</span>
                  }
                  @if (resume.skills.length > 4) {
                    <span class="skill-more">+{{resume.skills.length - 4}}</span>
                  }
                </div>
              }

              <div class="card-footer">
                @if (resume.yearsOfExperience) {
                  <span class="exp">{{resume.yearsOfExperience}} yrs exp</span>
                }
                <button mat-icon-button (click)="reanalyze(resume, $event)" matTooltip="Re-analyze">
                  <mat-icon>refresh</mat-icon>
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    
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
    
    .upload-btn {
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
    
    .resume-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }
    
    .resume-card {
      background: white;
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid #f1f5f9;
      
      &:hover {
        border-color: #3b82f6;
        box-shadow: 0 8px 25px rgba(59, 130, 246, 0.12);
        transform: translateY(-2px);
      }
    }
    
    .card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
    
    .file-icon-wrap {
      width: 48px;
      height: 48px;
      background: #fef2f2;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      .file-icon { color: #ef4444; font-size: 28px; width: 28px; height: 28px; }
    }
    
    .status {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      
      &.status-analyzed { background: #ecfdf5; color: #059669; }
      &.status-analyzing { background: #eff6ff; color: #3b82f6; }
      &.status-pending { background: #fffbeb; color: #d97706; }
      &.status-failed { background: #fef2f2; color: #dc2626; }
    }
    
    .file-name { font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .file-meta { font-size: 12px; color: #94a3b8; margin-bottom: 12px; font-weight: 500; }
    
    .current-role {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #475569;
      margin-bottom: 12px;
      font-weight: 500;
      
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: #64748b; }
    }
    
    .skills { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 12px; }
    
    .skill-tag {
      background: #eff6ff;
      color: #1d4ed8;
      padding: 2px 8px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
    }
    
    .skill-more {
      background: #f1f5f9;
      color: #64748b;
      padding: 2px 8px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
    }
    
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 6px;
      padding-top: 12px;
      border-top: 1px dashed #f1f5f9;
      
      .exp {
        font-size: 12px;
        color: #475569;
        background: #f1f5f9;
        padding: 4px 8px;
        border-radius: 6px;
        font-weight: 600;
      }
      
      button {
        color: #64748b;
        &:hover { color: #3b82f6; }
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
      .resume-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        
        &:hover {
          border-color: #3b82f6;
          box-shadow: 0 8px 30px rgba(59, 130, 246, 0.15);
        }
      }
      .file-name { color: #f1f5f9; }
      .current-role {
        color: #cbd5e1;
        mat-icon { color: #94a3b8; }
      }
      .skill-tag {
        background: rgba(59, 130, 246, 0.1);
        color: #60a5fa;
      }
      .skill-more {
        background: #1e293b;
        color: #94a3b8;
      }
      .card-footer {
        border-top-color: #1e293b;
        .exp {
          background: #1e293b;
          color: #cbd5e1;
        }
        button {
          color: #94a3b8;
          &:hover { color: #38bdf8; }
        }
      }
    }
  `]
})
export class ResumeListComponent implements OnInit {
  resumes: Resume[] = [];
  loading = true;

  constructor(private resumeService: ResumeService) {}

  ngOnInit(): void {
    this.resumeService.getMyResumes().subscribe({
      next: (res) => { this.loading = false; if (res.success) this.resumes = res.data; },
      error: () => { this.loading = false; }
    });
  }

  reanalyze(resume: Resume, event: Event): void {
    event.stopPropagation();
    this.resumeService.reanalyzeResume(resume.id).subscribe({
      next: () => {
        const idx = this.resumes.findIndex(r => r.id === resume.id);
        if (idx >= 0) this.resumes[idx] = { ...resume, status: 'ANALYZING' };
      }
    });
  }
}
