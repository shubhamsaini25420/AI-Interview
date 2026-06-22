import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'interviews/:id/conduct',
    loadComponent: () => import('./features/interview/interview-conduct/interview-conduct.component').then(m => m.InterviewConductComponent),
    canActivate: [authGuard],
    title: 'Interview Session - LIVE'
  },
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard - AI Interview Platform'
      },
      {
        path: 'resumes',
        loadComponent: () => import('./features/resume/resume-list/resume-list.component').then(m => m.ResumeListComponent),
        title: 'My Resumes'
      },
      {
        path: 'resumes/upload',
        loadComponent: () => import('./features/resume/resume-upload/resume-upload.component').then(m => m.ResumeUploadComponent),
        title: 'Upload Resume'
      },
      {
        path: 'resumes/:id',
        loadComponent: () => import('./features/resume/resume-detail/resume-detail.component').then(m => m.ResumeDetailComponent),
        title: 'Resume Details'
      },
      {
        path: 'interviews',
        loadComponent: () => import('./features/interview/interview-list/interview-list.component').then(m => m.InterviewListComponent),
        title: 'My Interviews'
      },
      {
        path: 'interviews/create',
        loadComponent: () => import('./features/interview/interview-create/interview-create.component').then(m => m.InterviewCreateComponent),
        title: 'Start Interview'
      },
      {
        path: 'interviews/:id',
        loadComponent: () => import('./features/interview/interview-detail/interview-detail.component').then(m => m.InterviewDetailComponent),
        title: 'Interview Details'
      },
      {
        path: 'interviews/:id/report',
        loadComponent: () => import('./features/interview/interview-report/interview-report.component').then(m => m.InterviewReportComponent),
        title: 'Interview Report'
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        title: 'My Profile'
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
          {
            path: 'dashboard',
            loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
            title: 'Admin Dashboard'
          },
          {
            path: 'candidates',
            loadComponent: () => import('./features/admin/candidate-list/candidate-list.component').then(m => m.CandidateListComponent),
            title: 'Candidates'
          },
          {
            path: 'interviews',
            loadComponent: () => import('./features/admin/all-interviews/all-interviews.component').then(m => m.AllInterviewsComponent),
            title: 'All Interviews'
          },
          {
            path: 'audit-logs',
            loadComponent: () => import('./features/admin/audit-logs/audit-logs.component').then(m => m.AuditLogsComponent),
            title: 'Audit Logs'
          }
        ]
      }
    ]
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
