import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { environment } from '../../../../environments/environment';

interface ApiResponse<T> { success: boolean; data: T; }

@Component({
  selector: 'app-all-interviews',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatPaginatorModule],
  template: `
    <div class="container">
      <div class="page-header"><h1>All Interviews</h1><p>Overview of all platform interviews</p></div>
      @if (loading) { <div class="loading"><mat-spinner diameter="40"></mat-spinner></div> }
      @else {
        <div class="table-card">
          <table>
            <thead><tr><th>Candidate</th><th>Title</th><th>Type</th><th>Status</th><th>Score</th><th>Date</th><th></th></tr></thead>
            <tbody>
              @for (i of interviews; track i.id) {
                <tr>
                  <td>{{i.candidateName}}</td>
                  <td>{{i.title | slice:0:40}}{{i.title.length > 40 ? '...' : ''}}</td>
                  <td><span class="chip type">{{i.type}}</span></td>
                  <td><span class="chip" [class]="'s-' + i.status.toLowerCase()">{{i.status}}</span></td>
                  <td>{{i.overallScore ? (i.overallScore | number:'1.1-1') + '/10' : '—'}}</td>
                  <td>{{i.createdAt | date:'mediumDate'}}</td>
                  <td><a [routerLink]="['/interviews', i.id]" class="view-link">View</a></td>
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

    .chip {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;

      &.type { background: #eff6ff; color: #1d4ed8; }
      &.s-completed { background: #ecfdf5; color: #059669; }
      &.s-in_progress { background: #dbeafe; color: #2563eb; }
      &.s-scheduled { background: #fffbeb; color: #d97706; }
      &.s-cancelled, &.s-expired { background: #f1f5f9; color: #64748b; }
    }

    .view-link {
      color: #3b82f6;
      font-weight: 700;
      font-size: 13px;
      text-decoration: none;
      transition: all 0.2s;

      &:hover {
        color: #1d4ed8;
        text-decoration: underline;
      }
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
      .chip {
        &.type { background: rgba(59, 130, 246, 0.12); color: #60a5fa; }
        &.s-completed { background: rgba(16, 185, 129, 0.12); color: #34d399; }
        &.s-in_progress { background: rgba(37, 99, 235, 0.12); color: #60a5fa; }
        &.s-scheduled { background: rgba(217, 119, 6, 0.12); color: #fbbf24; }
        &.s-cancelled, &.s-expired { background: rgba(100, 116, 139, 0.12); color: #94a3b8; }
      }
      .view-link {
        color: #38bdf8;
        &:hover { color: #7dd3fc; }
      }
    }
  `]
})
export class AllInterviewsComponent implements OnInit {
  interviews: any[] = [];
  total = 0;
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.load(0); }

  load(page: number): void {
    this.loading = true;
    const params = new HttpParams().set('page', page).set('size', 20).set('sort', 'createdAt,desc');
    this.http.get<ApiResponse<any>>(`${environment.apiUrl}/admin/interviews`, { params }).subscribe({
      next: (res) => { this.loading = false; if (res.success) { this.interviews = res.data.content; this.total = res.data.totalElements; } },
      error: () => { this.loading = false; }
    });
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex); }
}
