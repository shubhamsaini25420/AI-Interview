import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatCheckboxModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="login-container">
      <div class="login-header">
        <h2>Welcome back</h2>
        <p>Sign in to your account to continue</p>
      </div>

      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email Address</mat-label>
          <input matInput formControlName="email" type="email" placeholder="you@example.com">
          <mat-icon matSuffix>email</mat-icon>
          @if (loginForm.get('email')?.hasError('required') && loginForm.get('email')?.touched) {
            <mat-error>Email is required</mat-error>
          }
          @if (loginForm.get('email')?.hasError('email')) {
            <mat-error>Enter a valid email</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Password</mat-label>
          <input matInput formControlName="password" [type]="showPassword ? 'text' : 'password'">
          <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword">
            <mat-icon>{{showPassword ? 'visibility' : 'visibility_off'}}</mat-icon>
          </button>
          @if (loginForm.get('password')?.hasError('required') && loginForm.get('password')?.touched) {
            <mat-error>Password is required</mat-error>
          }
        </mat-form-field>

        @if (errorMessage) {
          <div class="error-alert">
            <mat-icon>error_outline</mat-icon>
            {{errorMessage}}
          </div>
        }

        <button mat-raised-button color="primary" type="submit" class="submit-btn"
                [disabled]="loading || loginForm.invalid">
          @if (loading) {
            <mat-spinner diameter="20"></mat-spinner>
          } @else {
            Sign In
          }
        </button>

        @if (!isProduction) {
          <div class="divider">
            <span>Demo Credentials</span>
          </div>

          <div class="demo-credentials">
            <div class="demo-card" (click)="fillDemo('admin@interview.ai', 'Admin@123')">
              <mat-icon>admin_panel_settings</mat-icon>
              <span>Admin</span>
            </div>
            <div class="demo-card" (click)="fillDemo('candidate@interview.ai', 'Demo@123')">
              <mat-icon>person</mat-icon>
              <span>Candidate</span>
            </div>
            <div class="demo-card" (click)="fillDemo('hr@interview.ai', 'Hr@123456')">
              <mat-icon>business_center</mat-icon>
              <span>HR</span>
            </div>
          </div>
        }

        <p class="register-link">
          Don't have an account?
          <a routerLink="/auth/register">Create one</a>
        </p>
      </form>
    </div>
  `,
  styles: [`
    .login-container {
      .login-header {
        margin-bottom: 28px;
        h2 { font-size: 26px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
        p { color: #64748b; margin: 6px 0 0; font-size: 14px; font-weight: 500; }
      }
    }

    .full-width { width: 100%; margin-bottom: 4px; }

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

      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    .submit-btn {
      width: 100%;
      height: 48px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 10px !important;
      margin-top: 12px;
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%) !important;
      color: white !important;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35);
      transition: all 0.2s;

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 6px 20px rgba(59, 130, 246, 0.45);
      }

      &:disabled {
        opacity: 0.6;
        box-shadow: none;
      }

      mat-spinner { margin: 0 auto; }
    }

    .divider {
      text-align: center;
      margin: 24px 0 16px;
      position: relative;
      color: #94a3b8;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;

      &::before, &::after {
        content: '';
        position: absolute;
        top: 50%;
        width: 30%;
        height: 1px;
        background: #e2e8f0;
      }
      &::before { left: 0; }
      &::after { right: 0; }
    }

    .demo-credentials {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
    }

    .demo-card {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      gap: 6px;

      mat-icon { font-size: 20px; color: #3b82f6; width: 20px; height: 20px; }

      &:hover {
        background: #eff6ff;
        border-color: #3b82f6;
        color: #1d4ed8;
      }
    }

    .register-link {
      text-align: center;
      color: #64748b;
      font-size: 14px;
      margin: 0;
      font-weight: 500;

      a { color: #3b82f6; font-weight: 600; text-decoration: none; }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .login-container {
        .login-header {
          h2 { color: #f8fafc; }
          p { color: #94a3b8; }
        }
      }
      .error-alert {
        background: rgba(239, 68, 68, 0.1);
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.2);
      }
      .divider {
        color: #475569;
        &::before, &::after { background: #334155; }
      }
      .demo-card {
        background: #1e293b;
        border-color: #334155;
        color: #94a3b8;

        mat-icon { color: #38bdf8; }

        &:hover {
          background: #1e3a8a;
          border-color: #3b82f6;
          color: #f8fafc;
        }
      }
      .register-link {
        color: #94a3b8;
        a { color: #38bdf8; }
      }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  showPassword = false;
  errorMessage = '';
  isProduction = environment.production;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  fillDemo(email: string, password: string): void {
    this.loginForm.patchValue({ email, password });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          const role = res.data.role;
          this.router.navigate([role === 'ADMIN' ? '/admin/dashboard' : '/dashboard']);
        } else {
          this.errorMessage = res.error || res.message || 'Login failed';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.error || 'Invalid email or password';
      }
    });
  }
}
