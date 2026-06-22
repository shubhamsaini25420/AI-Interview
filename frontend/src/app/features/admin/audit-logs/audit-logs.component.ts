import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { environment } from '../../../../environments/environment';

interface ApiResponse<T> { success: boolean; data: T; }

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, MatPaginatorModule],
  template: `
    <div class="container">
      <div class="page-header"><h1>Audit Logs</h1><p>System activity and security events</p></div>
      @if (loading) { <div class="loading"><mat-spinner diameter="40"></mat-spinner></div> }
      @else {
        <div class="table-card">
          <table>
            <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
            <tbody>
              @for (log of logs; track log.id) {
                <tr>
                  <td class="time">{{log.createdAt | date:'short'}}</td>
                  <td>{{log.userEmail || '—'}}</td>
                  <td><span class="action-chip">{{log.action}}</span></td>
                  <td>{{log.entityType || '—'}}</td>
                  <td class="details">{{log.details || '—'}}</td>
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

    .time {
      white-space: nowrap;
      color: #64748b;
      font-variant-numeric: tabular-nums;
      font-size: 13px;
    }

    .action-chip {
      background: linear-gradient(135deg, #eff6ff, #e0f2fe);
      color: #1d4ed8;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      font-family: 'Roboto Mono', monospace;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .details {
      max-width: 220px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      color: #94a3b8;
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
      .time { color: #94a3b8; }
      .action-chip {
        background: rgba(59, 130, 246, 0.12);
        color: #60a5fa;
      }
      .details { color: #64748b; }
    }
  `]
})
export class AuditLogsComponent implements OnInit {
  logs: any[] = [];
  total = 0;
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.load(0); }

  load(page: number): void {
    this.loading = true;
    const params = new HttpParams().set('page', page).set('size', 20);
    this.http.get<ApiResponse<any>>(`${environment.apiUrl}/admin/audit-logs`, { params }).subscribe({
      next: (res) => { this.loading = false; if (res.success) { this.logs = res.data.content; this.total = res.data.totalElements; } },
      error: () => { this.loading = false; }
    });
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex); }
}
