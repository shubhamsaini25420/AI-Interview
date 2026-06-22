import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatCardModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>My Profile</h1>
        <p>Manage your account details</p>
      </div>
      <div class="profile-card">
        <div class="avatar">{{initials}}</div>
        <div class="info">
          <h2>{{user()?.firstName}} {{user()?.lastName}}</h2>
          <p>{{user()?.email}}</p>
          <span class="role-badge">{{user()?.role}}</span>
        </div>
      </div>
      <div class="actions-section">
        <button mat-raised-button color="primary" routerLink="/resumes/upload">
          <mat-icon>upload</mat-icon> Upload Resume
        </button>
        <button mat-raised-button routerLink="/interviews/create">
          <mat-icon>play_arrow</mat-icon> Start Interview
        </button>
        <button mat-stroked-button color="warn" (click)="logout()">
          <mat-icon>logout</mat-icon> Logout
        </button>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 24px; max-width: 640px; margin: 0 auto; }

    .page-header {
      margin-bottom: 28px;
      h1 { font-size: 28px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
      p { color: #64748b; margin: 4px 0 0; font-size: 14px; font-weight: 500; }
    }

    .profile-card {
      background: white;
      border-radius: 16px;
      padding: 36px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      display: flex;
      align-items: center;
      gap: 24px;
      margin-bottom: 28px;
      border: 1px solid #f1f5f9;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        box-shadow: 0 8px 30px rgba(0,0,0,0.06);
      }
    }

    .avatar {
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #3b82f6, #06b6d4);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      font-weight: 800;
      color: white;
      flex-shrink: 0;
      box-shadow: 0 6px 20px rgba(59, 130, 246, 0.3);
    }

    .info {
      h2 {
        font-size: 22px;
        font-weight: 800;
        margin: 0 0 4px;
        color: #0f172a;
        letter-spacing: -0.3px;
      }
      p {
        color: #64748b;
        margin: 0 0 12px;
        font-weight: 500;
      }
    }

    .role-badge {
      background: linear-gradient(135deg, #eff6ff, #dbeafe);
      color: #1d4ed8;
      padding: 5px 14px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .actions-section {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;

      button {
        border-radius: 12px;
        font-weight: 700;
        font-size: 13px;
        letter-spacing: 0.3px;
        padding: 0 20px;
        height: 44px;
        transition: all 0.2s;
      }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .profile-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);

        &:hover { box-shadow: 0 8px 35px rgba(0,0,0,0.4); }
      }
      .info {
        h2 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .role-badge {
        background: rgba(59, 130, 246, 0.12);
        color: #60a5fa;
      }
    }
  `]
})
export class ProfileComponent {
  user = this.authService.currentUser;
  get initials(): string {
    const u = this.user();
    return u ? `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase() : '?';
  }
  constructor(private authService: AuthService) {}
  logout(): void { this.authService.logout(); }
}
