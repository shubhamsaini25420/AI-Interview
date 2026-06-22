import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  adminOnly?: boolean;
  badge?: number;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatSidenavModule, MatToolbarModule, MatIconModule, MatButtonModule,
    MatListModule, MatTooltipModule, MatMenuModule, MatDividerModule, MatBadgeModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container" [class.dark-theme]="isDark">
      <!-- Sidebar -->
      <mat-sidenav #sidenav class="sidenav" mode="side" [opened]="sidenavOpen">
        <!-- Logo -->
        <div class="sidebar-logo" routerLink="/dashboard">
          <div class="logo-icon">
            <mat-icon>psychology</mat-icon>
          </div>
          <div class="logo-text" *ngIf="sidenavOpen">
            <span class="logo-title">InterviewAI</span>
            <span class="logo-subtitle">Smart Hiring</span>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Navigation Items -->
        <nav class="nav-list">
          @for (item of filteredNavItems(); track item.route) {
            <a mat-list-item [routerLink]="item.route" routerLinkActive="active"
               [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
               class="nav-item" [matTooltip]="!sidenavOpen ? item.label : ''" matTooltipPosition="right">
              <mat-icon matListItemIcon>{{item.icon}}</mat-icon>
              <span matListItemTitle *ngIf="sidenavOpen">{{item.label}}</span>
              @if (item.badge && sidenavOpen) {
                <span class="nav-badge">{{item.badge}}</span>
              }
            </a>
          }
        </nav>

        <div class="sidebar-bottom">
          <mat-divider></mat-divider>
          <!-- User Info -->
          <div class="user-section" *ngIf="sidenavOpen">
            <div class="user-avatar">{{userInitials}}</div>
            <div class="user-info">
              <span class="user-name">{{user()?.firstName}} {{user()?.lastName}}</span>
              <span class="user-role">{{user()?.role}}</span>
            </div>
          </div>
        </div>
      </mat-sidenav>

      <!-- Main Content -->
      <mat-sidenav-content class="main-content">
        <!-- Top Toolbar -->
        <mat-toolbar class="top-toolbar" color="primary">
          <button mat-icon-button (click)="sidenavOpen = !sidenavOpen" class="menu-toggle">
            <mat-icon>{{sidenavOpen ? 'menu_open' : 'menu'}}</mat-icon>
          </button>

          <span class="toolbar-spacer"></span>

          <div class="toolbar-actions">
            <!-- Theme Toggle -->
            <button mat-icon-button (click)="toggleTheme()" [matTooltip]="isDark ? 'Light mode' : 'Dark mode'">
              <mat-icon>{{isDark ? 'light_mode' : 'dark_mode'}}</mat-icon>
            </button>

            <!-- User Menu -->
            <button mat-button [matMenuTriggerFor]="userMenu" class="user-menu-btn">
              <div class="toolbar-avatar">{{userInitials}}</div>
              <span class="toolbar-username" *ngIf="!isMobile">
                {{user()?.firstName}} {{user()?.lastName}}
              </span>
              <mat-icon>arrow_drop_down</mat-icon>
            </button>

            <mat-menu #userMenu="matMenu">
              <button mat-menu-item routerLink="/profile">
                <mat-icon>person</mat-icon>
                <span>My Profile</span>
              </button>
              <button mat-menu-item routerLink="/interviews">
                <mat-icon>assignment</mat-icon>
                <span>My Interviews</span>
              </button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="logout()" class="logout-item">
                <mat-icon>logout</mat-icon>
                <span>Logout</span>
              </button>
            </mat-menu>
          </div>
        </mat-toolbar>

        <!-- Page Content -->
        <div class="page-content">
          <router-outlet />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100vh; }
 
    .sidenav {
      width: 260px;
      border-right: 1px solid rgba(255,255,255,0.05);
      background: #0f172a;
      color: white;
      transition: width 0.3s ease;
 
      &.collapsed { width: 64px; }
    }
 
    .sidebar-logo {
      display: flex;
      align-items: center;
      padding: 24px 16px;
      cursor: pointer;
      gap: 12px;
 
      .logo-icon {
        width: 42px;
        height: 42px;
        background: linear-gradient(135deg, #3b82f6, #06b6d4);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
 
        mat-icon { color: white; font-size: 24px; width: 24px; height: 24px; }
      }
 
      .logo-text {
        display: flex;
        flex-direction: column;
 
        .logo-title {
          font-size: 18px;
          font-weight: 800;
          color: white;
          letter-spacing: -0.5px;
        }
 
        .logo-subtitle {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 500;
        }
      }
    }
 
    .nav-list {
      padding: 12px 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
 
    .nav-item {
      margin: 2px 12px;
      border-radius: 10px;
      color: #94a3b8;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      height: 48px;
      display: flex;
      align-items: center;
 
      &:hover {
        background: rgba(255,255,255,0.05);
        color: #f8fafc;
      }
 
      &.active {
        background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35);
 
        mat-icon {
          color: white !important;
        }
      }
 
      mat-icon {
        color: #64748b;
        transition: color 0.2s ease;
      }
    }
 
    .nav-badge {
      background: #ef4444;
      color: white;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 8px;
      margin-left: auto;
    }
 
    .sidebar-bottom {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: #0f172a;
    }
 
    .user-section {
      display: flex;
      align-items: center;
      padding: 20px 16px;
      gap: 12px;
 
      .user-avatar {
        width: 38px;
        height: 38px;
        background: linear-gradient(135deg, #4f46e5, #06b6d4);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        font-weight: 700;
        color: white;
        flex-shrink: 0;
        box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3);
      }
 
      .user-info {
        display: flex;
        flex-direction: column;
 
        .user-name {
          font-size: 13px;
          font-weight: 600;
          color: #f8fafc;
        }
 
        .user-role {
          font-size: 11px;
          color: #64748b;
          font-weight: 500;
          margin-top: 1px;
        }
      }
    }
 
    .top-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: white !important;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
      color: #0f172a !important;
      height: 64px;
      transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease;
    }
 
    .menu-toggle { color: #64748b; }
    .toolbar-spacer { flex: 1; }
 
    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
 
    .toolbar-avatar {
      width: 34px;
      height: 34px;
      background: linear-gradient(135deg, #3b82f6, #06b6d4);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: white;
      box-shadow: 0 3px 8px rgba(59, 130, 246, 0.3);
    }
 
    .user-menu-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #475569;
      border-radius: 10px;
      padding: 6px 12px !important;
      height: 46px;
      transition: all 0.2s;
 
      &:hover {
        background: #f1f5f9;
      }
 
      .toolbar-username {
        font-size: 14px;
        font-weight: 600;
      }
    }
 
    .logout-item { color: #ef4444; }
 
    .main-content { background: #f8fafc; }
 
    .page-content {
      min-height: calc(100vh - 64px);
      padding: 0;
    }
 
    // Dark theme specific styles for layout
    .dark-theme {
      .sidenav {
        background: #090d16;
        border-right: 1px solid #1e293b;
      }
      .sidebar-bottom {
        background: #090d16;
      }
      .top-toolbar {
        background: #0f172a !important;
        border-bottom: 1px solid #1e293b;
        color: #f8fafc !important;
      }
      .menu-toggle { color: #94a3b8; }
      .user-menu-btn {
        color: #cbd5e1;
        &:hover { background: #1e293b; }
      }
      .main-content { background: #0b111e; }
    }
  `]
})
export class MainLayoutComponent {
  sidenavOpen = true;
  isMobile = false;

  user = this.authService.currentUser;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'My Resumes', icon: 'description', route: '/resumes' },
    { label: 'Interviews', icon: 'assignment', route: '/interviews' },
    { label: 'Profile', icon: 'person', route: '/profile' },
    { label: 'Admin Dashboard', icon: 'admin_panel_settings', route: '/admin/dashboard', adminOnly: true },
    { label: 'Candidates', icon: 'people', route: '/admin/candidates', adminOnly: true },
    { label: 'All Interviews', icon: 'list_alt', route: '/admin/interviews', adminOnly: true },
    { label: 'Audit Logs', icon: 'history', route: '/admin/audit-logs', adminOnly: true },
  ];

  filteredNavItems = computed(() => {
    const isAdmin = this.authService.isAdmin();
    return this.navItems.filter(item => !item.adminOnly || isAdmin);
  });

  get isDark(): boolean {
    return this.themeService.isDark;
  }

  get userInitials(): string {
    const u = this.user();
    if (!u) return '?';
    return `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();
  }

  constructor(
    private authService: AuthService,
    private themeService: ThemeService,
    private router: Router
  ) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}
