import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

interface ApiResponse<T> { success: boolean; data: T; }

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Admin Dashboard</h1>
        <p>Platform overview and statistics</p>
      </div>

      @if (loading) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (stats) {
        <div class="stats-grid">
          <div class="stat-card blue"><mat-icon>people</mat-icon><div class="val">{{stats.totalCandidates}}</div><div class="lbl">Total Candidates</div></div>
          <div class="stat-card green"><mat-icon>assignment</mat-icon><div class="val">{{stats.totalInterviews}}</div><div class="lbl">Total Interviews</div></div>
          <div class="stat-card orange"><mat-icon>check_circle</mat-icon><div class="val">{{stats.completedInterviews}}</div><div class="lbl">Completed</div></div>
          <div class="stat-card purple"><mat-icon>description</mat-icon><div class="val">{{stats.totalResumes}}</div><div class="lbl">Resumes</div></div>
          <div class="stat-card teal"><mat-icon>person_add</mat-icon><div class="val">{{stats.newCandidatesThisWeek}}</div><div class="lbl">New This Week</div></div>
          <div class="stat-card red"><mat-icon>schedule</mat-icon><div class="val">{{stats.scheduledInterviews}}</div><div class="lbl">Scheduled</div></div>
        </div>

        <div class="quick-nav">
          <a routerLink="/admin/candidates" class="nav-card">
            <mat-icon>people</mat-icon><span>Manage Candidates</span><mat-icon class="arrow">chevron_right</mat-icon>
          </a>
          <a routerLink="/admin/interviews" class="nav-card">
            <mat-icon>assignment</mat-icon><span>All Interviews</span><mat-icon class="arrow">chevron_right</mat-icon>
          </a>
          <a routerLink="/admin/audit-logs" class="nav-card">
            <mat-icon>history</mat-icon><span>Audit Logs</span><mat-icon class="arrow">chevron_right</mat-icon>
          </a>
        </div>

        @if (stats.recentInterviews?.length > 0) {
          <div class="recent-section">
            <h3>Recent Interviews</h3>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Candidate</th><th>Type</th><th>Status</th><th>Score</th><th>Date</th></tr></thead>
                <tbody>
                  @for (i of stats.recentInterviews; track i.id) {
                    <tr>
                      <td>{{i.candidateName}}</td>
                      <td><span class="chip">{{i.type}}</span></td>
                      <td><span class="chip" [class]="'s-' + i.status.toLowerCase()">{{i.status}}</span></td>
                      <td>{{i.overallScore ? (i.overallScore | number:'1.1-1') + '/10' : 'N/A'}}</td>
                      <td>{{i.createdAt | date:'mediumDate'}}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    
    .page-header {
      margin-bottom: 28px;
      h1 { font-size: 28px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
      p { color: #64748b; margin: 4px 0 0; font-size: 14px; font-weight: 500; }
    }
    
    .loading { display: flex; justify-content: center; padding: 60px; }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 16px;
      margin-bottom: 28px;
      
      @media(max-width:900px){ grid-template-columns: repeat(3, 1fr); }
      @media(max-width:600px){ grid-template-columns: repeat(2, 1fr); }
    }
    
    .stat-card {
      background: white;
      border-radius: 14px;
      padding: 20px;
      text-align: center;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      border-top: 4px solid;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      
      mat-icon { font-size: 28px; width: 28px; height: 28px; margin-bottom: 8px; }
      .val { font-size: 28px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
      .lbl { font-size: 12px; color: #64748b; margin-top: 4px; font-weight: 600; }
      
      &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 25px rgba(15, 23, 42, 0.08);
      }
      
      &.blue { border-color: #3b82f6; mat-icon { color: #3b82f6; } }
      &.green { border-color: #10b981; mat-icon { color: #10b981; } }
      &.orange { border-color: #f59e0b; mat-icon { color: #f59e0b; } }
      &.purple { border-color: #8b5cf6; mat-icon { color: #8b5cf6; } }
      &.teal { border-color: #06b6d4; mat-icon { color: #06b6d4; } }
      &.red { border-color: #ef4444; mat-icon { color: #ef4444; } }
    }
    
    .quick-nav {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 28px;
      
      @media(max-width:600px){ grid-template-columns: 1fr; }
    }
    
    .nav-card {
      background: white;
      border-radius: 14px;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      text-decoration: none;
      color: #0f172a;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid #f1f5f9;
      
      mat-icon { color: #3b82f6; }
      span { flex: 1; font-weight: 700; font-size: 14px; }
      .arrow { color: #cbd5e1; }
      
      &:hover {
        box-shadow: 0 8px 25px rgba(59, 130, 246, 0.12);
        border-color: #3b82f6;
        transform: translateY(-2px);
        
        .arrow { color: #3b82f6; }
      }
    }
    
    .recent-section {
      background: white;
      border-radius: 14px;
      padding: 24px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      border: 1px solid #f1f5f9;
      
      h3 { font-size: 16px; font-weight: 750; margin: 0 0 20px; color: #0f172a; }
    }
    
    .table-wrap { overflow-x: auto; }
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      th {
        text-align: left;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        color: #64748b;
        padding: 12px 16px;
        border-bottom: 1px solid #e2e8f0;
        letter-spacing: 0.5px;
      }
      
      td {
        padding: 14px 16px;
        font-size: 14px;
        color: #475569;
        border-bottom: 1px solid #f1f5f9;
        font-weight: 500;
      }
    }
    
    .chip {
      padding: 3px 8px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: #eff6ff;
      color: #1d4ed8;
      
      &.s-completed { background: #ecfdf5; color: #059669; }
      &.s-in_progress { background: #eff6ff; color: #3b82f6; }
      &.s-scheduled { background: #fffbeb; color: #d97706; }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .stat-card {
        background: #131c30;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        .val { color: #f8fafc; }
        .lbl { color: #94a3b8; }
        
        &:hover { box-shadow: 0 8px 30px rgba(0,0,0,0.4); }
      }
      .nav-card {
        background: #131c30;
        border-color: #1e293b;
        color: #cbd5e1;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        
        &:hover {
          background: #1e293b;
          border-color: #3b82f6;
          color: #f8fafc;
        }
      }
      .recent-section {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        
        h3 { color: #f8fafc; }
      }
      table {
        th { border-bottom-color: #1e293b; color: #94a3b8; }
        td { color: #cbd5e1; border-bottom-color: #1e293b; }
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats: any = null;
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<ApiResponse<any>>(`${environment.apiUrl}/admin/dashboard/stats`).subscribe({
      next: (res) => { this.loading = false; if (res.success) this.stats = res.data; },
      error: () => { this.loading = false; }
    });
  }
}
