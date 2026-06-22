import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { environment } from '../../../../environments/environment';

interface ApiResponse<T> { success: boolean; data: T; }

@Component({
  selector: 'app-candidate-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatPaginatorModule, MatTooltipModule],
  template: `
    <div class="container">
      <div class="page-header"><h1>Candidates</h1><p>Manage registered candidates</p></div>
      @if (loading) { <div class="loading"><mat-spinner diameter="40"></mat-spinner></div> }
      @else {
        <div class="table-card">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              @for (user of users; track user.id) {
                <tr>
                  <td><div class="name-cell"><div class="avatar">{{(user.firstName?.[0] || '') + (user.lastName?.[0] || '')}}</div>{{user.firstName}} {{user.lastName}}</div></td>
                  <td>{{user.email}}</td>
                  <td><span class="chip role">{{user.role}}</span></td>
                  <td><span class="chip" [class]="user.enabled ? 'active' : 'inactive'">{{user.enabled ? 'Active' : 'Disabled'}}</span></td>
                  <td>{{user.createdAt | date:'mediumDate'}}</td>
                  <td>
                    <button mat-icon-button (click)="toggleStatus(user)" [matTooltip]="user.enabled ? 'Disable' : 'Enable'">
                      <mat-icon>{{user.enabled ? 'block' : 'check_circle'}}</mat-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <mat-paginator [length]="total" [pageSize]="20" (page)="onPage($event)"></mat-paginator>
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
    
    .table-card {
      background: white;
      border-radius: 14px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      overflow: hidden;
      margin-bottom: 16px;
      border: 1px solid #f1f5f9;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      th {
        text-align: left;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        color: #64748b;
        padding: 14px 16px;
        background: #f8fafc;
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
    
    .name-cell { display: flex; align-items: center; gap: 12px; }
    
    .avatar {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #3b82f6, #06b6d4);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
      box-shadow: 0 3px 8px rgba(59, 130, 246, 0.25);
    }
    
    .chip {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      
      &.role { background: #eff6ff; color: #1d4ed8; }
      &.active { background: #ecfdf5; color: #059669; }
      &.inactive { background: #fef2f2; color: #dc2626; }
    }
    
    button {
      color: #64748b;
      &:hover { color: #3b82f6; }
    }

    // Dark Mode overrides
    :host-context(.dark-theme) {
      .page-header {
        h1 { color: #f8fafc; }
        p { color: #94a3b8; }
      }
      .table-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 4px 20px rgba(0,0,0,0.25);
      }
      table {
        th { background: #0f172a; border-bottom-color: #1e293b; color: #94a3b8; }
        td { color: #cbd5e1; border-bottom-color: #1e293b; }
      }
      .chip.role {
        background: rgba(59, 130, 246, 0.1);
        color: #60a5fa;
      }
      button {
        color: #cbd5e1;
        &:hover { color: #38bdf8; }
      }
    }
  `]
})
export class CandidateListComponent implements OnInit {
  users: any[] = [];
  total = 0;
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.load(0); }

  load(page: number): void {
    this.loading = true;
    const params = new HttpParams().set('page', page).set('size', 20);
    this.http.get<ApiResponse<any>>(`${environment.apiUrl}/admin/users`, { params }).subscribe({
      next: (res) => { this.loading = false; if (res.success) { this.users = res.data.content; this.total = res.data.totalElements; } },
      error: () => { this.loading = false; }
    });
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex); }

  toggleStatus(user: any): void {
    this.http.put<ApiResponse<any>>(`${environment.apiUrl}/admin/users/${user.id}/toggle-status`, {}).subscribe({
      next: (res) => { if (res.success) user.enabled = res.data.enabled; }
    });
  }
}
