import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { InterviewService } from '../../../core/services/interview.service';
import { ResumeService } from '../../../core/services/resume.service';
import { Resume } from '../../../core/models/resume.model';
import { InterviewType } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interview-create',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule,
    MatSelectModule, MatCardModule, MatSlideToggleModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="create-container">
      <div class="page-header">
        <button mat-icon-button routerLink="/interviews">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <div>
          <h1>Start New Interview</h1>
          <p>Configure your interview session</p>
        </div>
      </div>

      <div class="content-layout">
        <!-- Interview Type Cards -->
        <div class="type-section">
          <h3>Select Interview Type</h3>
          <div class="type-grid">
            @for (type of interviewTypes; track type.value) {
              <div class="type-card" [class.selected]="selectedType === type.value"
                   (click)="selectType(type.value)">
                <div class="type-icon" [style.background]="type.bg">
                  <mat-icon [style.color]="type.color">{{type.icon}}</mat-icon>
                </div>
                <div class="type-info">
                  <div class="type-name">{{type.label}}</div>
                  <div class="type-desc">{{type.description}}</div>
                  <div class="type-duration">~{{type.duration}} mins</div>
                </div>
                @if (selectedType === type.value) {
                  <mat-icon class="check-icon">check_circle</mat-icon>
                }
              </div>
            }
          </div>
        </div>

        <!-- Configuration Form -->
        <div class="config-section">
          <div class="form-card">
            <h3>Interview Configuration</h3>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Interview Title</mat-label>
                <input matInput formControlName="title" placeholder="e.g. Senior Developer Technical Round">
                <mat-icon matSuffix>title</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Target Job Role</mat-label>
                <input matInput formControlName="jobRole" placeholder="e.g. Senior Software Engineer">
                <mat-icon matSuffix>work</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Job Description (optional)</mat-label>
                <textarea matInput formControlName="jobDescription"
                          placeholder="Paste job description for more targeted questions..."
                          rows="4"></textarea>
              </mat-form-field>

              @if (resumes.length > 0) {
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Select Resume</mat-label>
                  <mat-select formControlName="resumeId">
                    <mat-option value="">Use Latest Resume</mat-option>
                    @for (resume of resumes; track resume.id) {
                      <mat-option [value]="resume.id">
                        {{resume.originalFileName}} ({{resume.status}})
                      </mat-option>
                    }
                  </mat-select>
                  <mat-hint>Each question is generated from your resume skills, projects, and experience.</mat-hint>
                </mat-form-field>
              } @else {
                <div class="resume-hint">
                  <mat-icon>info</mat-icon>
                  Upload a resume for personalized interview questions tailored to your profile.
                </div>
              }

              <div class="toggle-section">
                <div class="toggle-item">
                  <div class="toggle-info">
                    <mat-icon>mic</mat-icon>
                    <div>
                      <div class="toggle-label">Voice Interview</div>
                      <div class="toggle-desc">AI will speak questions, you answer by voice</div>
                    </div>
                  </div>
                  <mat-slide-toggle formControlName="voiceEnabled" color="primary"></mat-slide-toggle>
                </div>
              </div>

              @if (errorMessage) {
                <div class="error-alert">
                  <mat-icon>error_outline</mat-icon>
                  {{errorMessage}}
                </div>
              }

              <button mat-raised-button color="primary" type="submit"
                      [disabled]="loading || form.invalid" class="submit-btn">
                @if (loading) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  <span class="flex-btn-content">
                    <mat-icon>play_arrow</mat-icon>
                    Start Interview
                  </span>
                }
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .create-container { padding: 24px; max-width: 1100px; margin: 0 auto; }
 
    .page-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 28px;
      
      button { color: #64748b; }
      h1 { font-size: 28px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
      p { color: #64748b; margin: 4px 0 0; font-size: 14px; font-weight: 500; }
    }
 
    .content-layout {
      display: grid;
      grid-template-columns: 1fr 420px;
      gap: 24px;
      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }
 
    h3 { font-size: 16px; font-weight: 700; color: #0f172a; margin: 0 0 16px; }
 
    .type-grid { display: flex; flex-direction: column; gap: 12px; }
 
    .type-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px;
      background: white;
      border: 2px solid #e2e8f0;
      border-radius: 14px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
 
      &:hover {
        border-color: #3b82f6;
        box-shadow: 0 4px 15px rgba(59, 130, 246, 0.08);
      }
 
      &.selected {
        border-color: #3b82f6;
        background: #eff6ff;
        box-shadow: 0 4px 20px rgba(59, 130, 246, 0.1);
      }
 
      .type-icon {
        width: 52px;
        height: 52px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        mat-icon { font-size: 26px; width: 26px; height: 26px; }
      }
 
      .type-info { flex: 1; }
      .type-name { font-size: 15px; font-weight: 700; color: #0f172a; }
      .type-desc { font-size: 13px; color: #64748b; margin-top: 2px; font-weight: 500; }
      .type-duration { font-size: 12px; color: #94a3b8; margin-top: 4px; font-weight: 600; }
 
      .check-icon { color: #3b82f6; position: absolute; right: 18px; }
    }
 
    .form-card {
      background: white;
      border-radius: 14px;
      padding: 28px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      border: 1px solid #f1f5f9;
    }
 
    .full-width { width: 100%; margin-bottom: 4px; }
 
    .resume-hint {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 14px;
      margin-bottom: 12px;
      border-radius: 10px;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 13px;
      border: 1px solid #bfdbfe;
 
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }
 
    .toggle-section { margin: 12px 0 20px; }
 
    .submit-btn { margin: 8px 0 20px; }
 
    .toggle-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
 
      .toggle-info {
        display: flex;
        align-items: center;
        gap: 12px;
        mat-icon { color: #3b82f6; }
      }
 
      .toggle-label { font-size: 14px; font-weight: 700; color: #0f172a; }
      .toggle-desc { font-size: 12px; color: #64748b; font-weight: 500; margin-top: 1px; }
    }
 
    .error-alert {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      background: #fef2f2;
      color: #991b1b;
      border-radius: 10px;
      margin-bottom: 16px;
      font-size: 14px;
      font-weight: 500;
      border: 1px solid #fee2e2;
    }
 
    .submit-btn {
      width: 100%;
      height: 48px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 10px !important;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
      color: white !important;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35);
      
      &:disabled { opacity: 0.6; box-shadow: none; }
    }

    .flex-btn-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      height: 100%;
    }
 
    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
        button { color: #94a3b8; }
      }
      h3 { color: #f8fafc; }
      .type-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        
        .type-icon {
          background: rgba(255,255,255,0.05) !important;
          mat-icon { color: #38bdf8 !important; }
        }
        
        &:hover { border-color: #3b82f6; }
        
        &.selected {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.1);
        }
        .type-name { color: #f8fafc; }
        .type-desc { color: #cbd5e1; }
        .type-duration { color: #94a3b8; }
        .check-icon { color: #38bdf8; }
      }
      .form-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
      }
      .toggle-item {
        background: #1e293b;
        border-color: #334155;
        .toggle-label { color: #f1f5f9; }
        .toggle-desc { color: #cbd5e1; }
        .toggle-info mat-icon { color: #38bdf8; }
      }
      .error-alert {
        background: rgba(239, 68, 68, 0.1);
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.2);
      }
    }
  `]
})
export class InterviewCreateComponent implements OnInit, OnDestroy {
  form: FormGroup;
  selectedType: InterviewType = 'TECHNICAL';
  loading = false;
  errorMessage = '';
  resumes: Resume[] = [];
  private subs: Subscription[] = [];

  interviewTypes = [
    {
      value: 'TECHNICAL' as InterviewType,
      label: 'Technical Round',
      description: 'Programming, algorithms, system design',
      icon: 'computer',
      bg: '#ebf4ff',
      color: '#1e3c72',
      duration: 45
    },
    {
      value: 'HR' as InterviewType,
      label: 'HR Round',
      description: 'Culture fit, motivation, salary expectations',
      icon: 'people',
      bg: '#d1fae5',
      color: '#065f46',
      duration: 30
    },
    {
      value: 'CODING' as InterviewType,
      label: 'Coding Round',
      description: 'Live coding challenges with test cases',
      icon: 'code',
      bg: '#fef3c7',
      color: '#92400e',
      duration: 60
    },
    {
      value: 'BEHAVIORAL' as InterviewType,
      label: 'Behavioral Round',
      description: 'Past experiences, leadership, teamwork',
      icon: 'psychology',
      bg: '#ede9fe',
      color: '#5b21b6',
      duration: 30
    },
    {
      value: 'FULL' as InterviewType,
      label: 'Full Interview',
      description: 'All rounds combined - HR + Technical + Coding + Behavioral',
      icon: 'assignment',
      bg: '#fee2e2',
      color: '#991b1b',
      duration: 120
    }
  ];

  constructor(
    private fb: FormBuilder,
    private interviewService: InterviewService,
    private resumeService: ResumeService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      jobRole: [''],
      jobDescription: [''],
      resumeId: [''],
      voiceEnabled: [false]
    });
  }

  ngOnInit(): void {
    // Pre-select type from query params
    this.subs.push(
      this.route.queryParams.subscribe(params => {
        if (params['type']) {
          this.selectedType = params['type'];
        }
      })
    );

    this.subs.push(
      this.resumeService.getMyResumes().subscribe(res => {
        if (res.success) this.resumes = res.data;
      })
    );

    // Set default title based on type
    this.updateDefaultTitle();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  selectType(type: InterviewType): void {
    this.selectedType = type;
    this.updateDefaultTitle();
  }

  updateDefaultTitle(): void {
    const typeLabel = this.interviewTypes.find(t => t.value === this.selectedType)?.label || '';
    this.form.patchValue({ title: `${typeLabel} - ${new Date().toLocaleDateString()}` });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const request = {
      ...this.form.value,
      type: this.selectedType,
      resumeId: this.form.value.resumeId || undefined
    };

    this.subs.push(
      this.interviewService.createInterview(request).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.router.navigate(['/interviews', res.data.id, 'conduct']);
          }
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.error || 'Failed to create interview';
        }
      })
    );
  }
}
