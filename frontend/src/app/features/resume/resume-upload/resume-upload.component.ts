import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ResumeService } from '../../../core/services/resume.service';
import { Resume } from '../../../core/models/resume.model';
import { interval, Subscription, switchMap, takeWhile, timeout, catchError, of } from 'rxjs';

@Component({
  selector: 'app-resume-upload',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule,
            MatProgressBarModule, MatProgressSpinnerModule],
  template: `
    <div class="upload-container page-container">
      <div class="page-header">
        <button mat-icon-button routerLink="/resumes" aria-label="Back to resumes">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <div>
          <h1>Upload Resume</h1>
          <p>AI will analyze your resume and personalize your interview questions</p>
        </div>
      </div>

      @if (!uploaded) {
        <div class="upload-area"
             [class.drag-over]="isDragOver"
             [class.has-file]="!!selectedFile"
             role="button"
             tabindex="0"
             aria-label="Upload resume file"
             (keydown.enter)="fileInput.click()"
             (keydown.space)="fileInput.click(); $event.preventDefault()"
             (dragover)="onDragOver($event)"
             (dragleave)="isDragOver=false"
             (drop)="onDrop($event)"
             (click)="fileInput.click()">
          <input #fileInput type="file" accept=".pdf,.docx,.doc" (change)="onFileSelect($event)" hidden>

          @if (!selectedFile) {
            <div class="upload-placeholder">
              <div class="upload-icon"><mat-icon>cloud_upload</mat-icon></div>
              <h3>Drop your resume here</h3>
              <p>or tap / click to browse files</p>
              <div class="file-types">PDF, DOCX, DOC · Max 10MB</div>
            </div>
          } @else {
            <div class="file-selected" (click)="$event.stopPropagation()">
              <mat-icon class="file-icon">description</mat-icon>
              <div class="file-info">
                <div class="file-name">{{ selectedFile.name }}</div>
                <div class="file-size">{{ (selectedFile.size / 1024) | number:'1.0-0' }} KB</div>
              </div>
              <button mat-icon-button type="button" aria-label="Remove file" (click)="clearFile($event)">
                <mat-icon>close</mat-icon>
              </button>
            </div>
          }
        </div>

        @if (selectedFile) {
          <div class="upload-actions">
            <button mat-raised-button color="primary"
                    type="button"
                    (click)="uploadResume(); $event.stopPropagation()"
                    [disabled]="uploading"
                    class="upload-btn">
              @if (uploading) {
                <mat-spinner diameter="20"></mat-spinner>
                {{ analyzing ? 'Analyzing resume...' : 'Uploading...' }}
              } @else {
                <span class="flex-btn-content">
                  <mat-icon>upload</mat-icon>
                  Upload & Analyze
                </span>
              }
            </button>
          </div>
        }

        @if (uploading) {
          <mat-progress-bar mode="indeterminate" class="progress-bar"></mat-progress-bar>
        }

        @if (errorMessage) {
          <div class="error-msg" role="alert">
            <mat-icon>error_outline</mat-icon>
            <span>{{ errorMessage }}</span>
          </div>
        }

        <div class="tips-section">
          <h3>Tips for a Better Analysis</h3>
          <div class="tips-grid">
            <div class="tip"><mat-icon>check_circle</mat-icon><span>Include specific technologies and tools</span></div>
            <div class="tip"><mat-icon>check_circle</mat-icon><span>List measurable achievements</span></div>
            <div class="tip"><mat-icon>check_circle</mat-icon><span>Include all relevant work experience</span></div>
            <div class="tip"><mat-icon>check_circle</mat-icon><span>Add projects with tech stacks used</span></div>
          </div>
        </div>
      } @else {
        <div class="success-state">
          <div class="success-icon-wrap">
            <mat-icon>check_circle</mat-icon>
          </div>
          <h2>Resume Ready!</h2>
          <p>AI analysis complete. Your interview questions will be personalized from this resume.</p>

          @if (analyzedResume?.skills?.length) {
            <div class="skills-preview">
              <span class="skills-label">Detected skills</span>
              <div class="skills-chips">
                @for (skill of analyzedResume!.skills!.slice(0, 8); track skill) {
                  <span class="skill-chip">{{ skill }}</span>
                }
              </div>
            </div>
          }

          <div class="success-actions">
            <button mat-raised-button color="primary" routerLink="/interviews/create">Start Interview</button>
            <button mat-stroked-button routerLink="/resumes">View My Resumes</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .upload-container {
      max-width: 1200px;
      padding-top: 16px;
      padding-bottom: 32px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 28px;

      button { color: #64748b; margin-top: 4px; flex-shrink: 0; }
      h1 { font-size: clamp(1.75rem, 5vw, 2.25rem); font-weight: 800; margin: 0; color: #0f172a; letter-spacing: -0.75px; }
      p { color: #64748b; margin: 8px 0 0; font-size: clamp(0.95rem, 2.5vw, 1.05rem); line-height: 1.6; }
    }

    .upload-area {
      border: 2.5px dashed #cbd5e1;
      border-radius: 20px;
      padding: clamp(48px, 10vw, 80px) 40px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      background: white;
      min-height: 380px;
      display: flex;
      align-items: center;
      justify-content: center;

      &:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
      }

      &:hover, &.drag-over, &.has-file {
        border-color: #3b82f6;
        background: #f8fafc;
        box-shadow: 0 10px 30px rgba(59, 130, 246, 0.08);
        transform: translateY(-2px);
      }
    }

    .upload-placeholder {
      width: 100%;

      .upload-icon {
        width: 100px;
        height: 100px;
        background: #eff6ff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 20px;
        transition: transform 0.2s ease;

        mat-icon { font-size: 48px; width: 48px; height: 48px; color: #3b82f6; }
      }

      &:hover .upload-icon {
        transform: scale(1.08);
      }

      h3 { font-size: clamp(1.25rem, 3.5vw, 1.5rem); font-weight: 800; color: #0f172a; margin: 0 0 10px; letter-spacing: -0.25px; }
      p { color: #64748b; margin: 0 0 20px; font-size: 15px; font-weight: 500; }

      .file-types {
        font-size: 13px;
        color: #475569;
        background: #e2e8f0;
        padding: 8px 20px;
        border-radius: 20px;
        display: inline-block;
        font-weight: 600;
      }
    }

    .file-selected {
      display: flex;
      align-items: center;
      gap: 16px;
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      padding: 16px 24px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.03);

      .file-icon { font-size: 44px; width: 44px; height: 44px; color: #ef4444; flex-shrink: 0; }
      .file-info {
        flex: 1;
        text-align: left;
        min-width: 0;

        .file-name {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .file-size { font-size: 14px; color: #64748b; font-weight: 500; margin-top: 2px; }
      }

      button { color: #64748b; flex-shrink: 0; }
    }

    .upload-actions {
      margin-top: 28px;
      display: flex;
      justify-content: center;

      .upload-btn {
        width: 100%;
        max-width: 400px;
        min-height: 52px;
        font-size: 16px;
        border-radius: 12px !important;
        background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
        color: white !important;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        box-shadow: 0 4px 15px rgba(59, 130, 246, 0.35);
        font-weight: 600;
        transition: all 0.2s ease;

        &:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.45);
        }

        &:disabled { opacity: 0.7; box-shadow: none; }
      }
    }

    .flex-btn-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      height: 100%;
    }

    .progress-bar { margin-top: 16px; border-radius: 4px; }

    .error-msg {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 14px 20px;
      background: #fef2f2;
      color: #991b1b;
      border-radius: 12px;
      margin: 20px auto 0;
      font-size: 15px;
      font-weight: 500;
      border: 1px solid #fee2e2;
      line-height: 1.5;
      max-width: 600px;

      mat-icon { font-size: 20px; width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }
    }

    .tips-section {
      margin-top: 28px;
      background: white;
      border-radius: 14px;
      padding: clamp(16px, 4vw, 24px);
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);

      h3 { font-size: 15px; font-weight: 700; margin: 0 0 16px; color: #0f172a; }
    }

    .tips-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }

    .tip {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13px;
      color: #475569;
      font-weight: 500;
      line-height: 1.45;

      mat-icon { font-size: 18px; width: 18px; height: 18px; color: #10b981; flex-shrink: 0; }
    }

    .success-state {
      text-align: center;
      padding: clamp(32px, 8vw, 60px) 16px;

      .success-icon-wrap {
        width: 72px;
        height: 72px;
        margin: 0 auto 20px;
        background: #ecfdf5;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon { font-size: 44px; width: 44px; height: 44px; color: #10b981; }
      }

      h2 { font-size: clamp(1.35rem, 4vw, 1.625rem); font-weight: 800; color: #0f172a; margin: 0 0 10px; }
      p { color: #64748b; margin-bottom: 24px; font-weight: 500; line-height: 1.5; max-width: 480px; margin-left: auto; margin-right: auto; }

      .skills-preview {
        margin-bottom: 28px;

        .skills-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          margin-bottom: 10px;
        }

        .skills-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;
        }

        .skill-chip {
          background: #eff6ff;
          color: #1d4ed8;
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
        }
      }

      .success-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        justify-content: center;

        button {
          min-height: 44px;
          min-width: 140px;
          border-radius: 10px !important;
          font-weight: 600;

          &[color="primary"] {
            background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
          }
        }
      }
    }

    @media (max-width: 600px) {
      .page-header {
        flex-direction: column;
        gap: 8px;
      }

      .success-actions button {
        width: 100%;
      }
    }

    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
        button { color: #94a3b8; }
      }
      .upload-area {
        background: #131c30;
        border-color: #334155;

        &:hover, &.drag-over, &.has-file {
          background: #1e293b;
          border-color: #3b82f6;
        }
      }
      .upload-placeholder {
        .upload-icon { background: rgba(59, 130, 246, 0.1); mat-icon { color: #38bdf8; } }
        h3 { color: #f8fafc; }
        p { color: #94a3b8; }
        .file-types { background: #1e293b; color: #cbd5e1; }
      }
      .file-selected {
        .file-name { color: #f8fafc; }
        .file-size { color: #94a3b8; }
      }
      .error-msg {
        background: rgba(239, 68, 68, 0.1);
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.2);
      }
      .tips-section {
        background: #131c30;
        h3 { color: #f8fafc; }
      }
      .tip { color: #cbd5e1; }
      .success-state {
        h2 { color: #f8fafc; }
        p { color: #94a3b8; }
        .success-icon-wrap { background: rgba(16, 185, 129, 0.15); }
        .skill-chip { background: rgba(59, 130, 246, 0.15); color: #93c5fd; }
      }
    }
  `]
})
export class ResumeUploadComponent implements OnDestroy {
  selectedFile: File | null = null;
  isDragOver = false;
  uploading = false;
  analyzing = false;
  uploaded = false;
  errorMessage = '';
  analyzedResume: Resume | null = null;
  private subs: Subscription[] = [];

  constructor(private resumeService: ResumeService) {}

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    const file = event.dataTransfer?.files[0];
    if (file) this.setFile(file);
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.setFile(file);
  }

  setFile(file: File): void {
    const allowedExtensions = ['pdf', 'docx', 'doc'];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';

    if (!allowedExtensions.includes(extension)) {
      this.errorMessage = 'Unsupported file type. Please upload PDF or DOCX.';
      this.selectedFile = null;
      return;
    }
    if (file.size === 0) {
      this.errorMessage = 'Selected file is empty. Please choose a valid resume file.';
      this.selectedFile = null;
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.errorMessage = 'File size exceeds 10MB limit.';
      this.selectedFile = null;
      return;
    }

    this.selectedFile = file;
    this.errorMessage = '';
  }

  clearFile(event: Event): void {
    event.stopPropagation();
    this.selectedFile = null;
    this.errorMessage = '';
  }

  uploadResume(): void {
    if (!this.selectedFile || this.uploading) return;

    this.uploading = true;
    this.analyzing = false;
    this.errorMessage = '';
    this.subs.forEach(s => s.unsubscribe());
    this.subs = [];

    this.subs.push(
      this.resumeService.uploadResume(this.selectedFile).subscribe({
        next: (res) => {
          if (!res.success || !res.data?.id) {
            this.uploading = false;
            this.errorMessage = res.error || 'Upload failed. Please try again.';
            return;
          }

          const resume = res.data;
          if (resume.status === 'ANALYZED') {
            this.finishSuccess(resume);
            return;
          }

          this.analyzing = true;
          this.pollAnalysisStatus(resume.id);
        },
        error: (err) => {
          this.uploading = false;
          this.analyzing = false;
          this.errorMessage = this.extractError(err);
        }
      })
    );
  }

  private pollAnalysisStatus(resumeId: string): void {
    const sub = interval(2000).pipe(
      switchMap(() => this.resumeService.getResume(resumeId)),
      takeWhile(res => {
        const status = res.data?.status;
        return status === 'PENDING' || status === 'ANALYZING';
      }, true),
      timeout(60000),
      catchError(() => of(null))
    ).subscribe({
      next: (res) => {
        if (!res?.success || !res.data) return;

        if (res.data.status === 'ANALYZED') {
          this.finishSuccess(res.data);
        } else if (res.data.status === 'FAILED') {
          this.uploading = false;
          this.analyzing = false;
          this.errorMessage = 'Resume uploaded but analysis failed. Please try re-analyzing from My Resumes.';
        }
      },
      complete: () => {
        if (this.uploading && !this.uploaded) {
          this.uploading = false;
          this.analyzing = false;
          this.errorMessage = 'Analysis is taking longer than expected. Check My Resumes in a moment.';
        }
      }
    });
    this.subs.push(sub);
  }

  private finishSuccess(resume: Resume): void {
    this.uploading = false;
    this.analyzing = false;
    this.uploaded = true;
    this.analyzedResume = resume;
    this.subs.forEach(s => s.unsubscribe());
    this.subs = [];
  }

  private extractError(err: any): string {
    return err?.error?.error
      || err?.error?.message
      || err?.message
      || 'Upload failed. Please check your connection and try again.';
  }
}
