import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="register-container">
      <div class="register-header">
        <h2>Create Account</h2>
        <p>Join the AI Interview Platform today</p>
      </div>

      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
        <div class="name-row">
          <mat-form-field appearance="outline">
            <mat-label>First Name</mat-label>
            <input matInput formControlName="firstName">
            @if (f['firstName'].touched && f['firstName'].hasError('required')) {
              <mat-error>Required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Last Name</mat-label>
            <input matInput formControlName="lastName">
            @if (f['lastName'].touched && f['lastName'].hasError('required')) {
              <mat-error>Required</mat-error>
            }
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email Address</mat-label>
          <input matInput formControlName="email" type="email">
          <mat-icon matSuffix>email</mat-icon>
          @if (f['email'].touched && f['email'].hasError('email')) {
            <mat-error>Enter a valid email</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Phone (optional)</mat-label>
          <input matInput formControlName="phone" type="tel">
          <mat-icon matSuffix>phone</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Password</mat-label>
          <input matInput formControlName="password" [type]="showPwd ? 'text' : 'password'">
          <button mat-icon-button matSuffix type="button" (click)="showPwd = !showPwd">
            <mat-icon>{{showPwd ? 'visibility' : 'visibility_off'}}</mat-icon>
          </button>
          @if (f['password'].touched && f['password'].hasError('minlength')) {
            <mat-error>Minimum 8 characters required</mat-error>
          }
        </mat-form-field>

        @if (errorMessage) {
          <div class="error-alert">
            <mat-icon>error_outline</mat-icon>
            {{errorMessage}}
          </div>
        }

        @if (successMessage) {
          <div class="success-alert">
            <mat-icon>check_circle</mat-icon>
            {{successMessage}}
          </div>
        }

        <button mat-raised-button color="primary" type="submit" class="submit-btn"
                [disabled]="loading || registerForm.invalid">
          @if (loading) {
            <mat-spinner diameter="20"></mat-spinner>
          } @else {
            Create Account
          }
        </button>

        <p class="login-link">
          Already have an account?
          <a routerLink="/auth/login">Sign in</a>
        </p>
      </form>
    </div>
  `,
  styles: [`
    .register-header {
      margin-bottom: 24px;
      h2 { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
      p { color: #64748b; margin: 6px 0 0; font-size: 14px; font-weight: 500; }
    }

    .name-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      mat-form-field { width: 100%; }
    }

    .full-width { width: 100%; }

    .error-alert, .success-alert {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border-radius: 10px;
      margin-bottom: 16px;
      font-size: 14px;
      font-weight: 500;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    .error-alert { background: #fef2f2; color: #991b1b; border: 1px solid #fee2e2; }
    .success-alert { background: #ecfdf5; color: #065f46; border: 1px solid #d1fae5; }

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
    }

    .login-link {
      text-align: center;
      color: #64748b;
      font-size: 14px;
      margin-top: 20px;
      font-weight: 500;
      a { color: #3b82f6; font-weight: 600; text-decoration: none; }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .register-header {
        h2 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .error-alert {
        background: rgba(239, 68, 68, 0.1);
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.2);
      }
      .success-alert {
        background: rgba(16, 185, 129, 0.1);
        color: #34d399;
        border-color: rgba(16, 185, 129, 0.2);
      }
      .login-link {
        color: #94a3b8;
        a { color: #38bdf8; }
      }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  showPwd = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  get f() { return this.registerForm.controls; }

  onSubmit(): void {
    if (this.registerForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    this.authService.register(this.registerForm.value).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.error || 'Registration failed. Please try again.';
      }
    });
  }
}
