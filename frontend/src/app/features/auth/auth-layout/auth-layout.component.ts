import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-left">
        <div class="auth-branding">
          <div class="brand-icon">
            <span class="material-icons">psychology</span>
          </div>
          <h1>InterviewAI</h1>
          <p class="tagline">Intelligent Hiring, Powered by AI</p>

          <div class="feature-list">
            <div class="feature-item">
              <span class="material-icons">auto_awesome</span>
              <span>AI-powered resume analysis</span>
            </div>
            <div class="feature-item">
              <span class="material-icons">record_voice_over</span>
              <span>Voice interview support</span>
            </div>
            <div class="feature-item">
              <span class="material-icons">code</span>
              <span>Live coding challenges</span>
            </div>
            <div class="feature-item">
              <span class="material-icons">analytics</span>
              <span>Comprehensive evaluation reports</span>
            </div>
          </div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-card">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
    }

    .auth-left {
      flex: 1;
      background: linear-gradient(135deg, #090d16 0%, #1e293b 50%, #1d4ed8 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        width: 150%;
        height: 150%;
        background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 60%);
        top: -20%;
        left: -20%;
        pointer-events: none;
      }

      @media (max-width: 768px) { display: none; }
    }

    .auth-branding {
      color: white;
      max-width: 440px;
      position: relative;
      z-index: 2;

      .brand-icon {
        width: 72px;
        height: 72px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 28px;
        box-shadow: 0 8px 30px rgba(59, 130, 246, 0.2);

        .material-icons { font-size: 38px; color: #38bdf8; }
      }

      h1 {
        font-size: 46px;
        font-weight: 850;
        margin: 0 0 12px;
        letter-spacing: -1.5px;
        background: linear-gradient(135deg, #ffffff 0%, #94a3b8 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .tagline {
        font-size: 18px;
        color: #94a3b8;
        margin: 0 0 48px;
        font-weight: 500;
      }
    }

    .feature-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 14px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      padding: 14px 18px;
      border-radius: 12px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      .material-icons { font-size: 22px; color: #38bdf8; }
      span:last-child { font-size: 15px; color: #e2e8f0; font-weight: 500; }

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        transform: translateX(6px);
        border-color: rgba(56, 189, 248, 0.3);
      }
    }

    .auth-right {
      width: 500px;
      background: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 32px;
      border-left: 1px solid #e2e8f0;
      transition: background-color 0.3s, border-color 0.3s;

      @media (max-width: 768px) {
        width: 100%;
        padding: 24px 16px;
        border-left: none;
      }
    }

    .auth-card {
      background: white;
      border-radius: 20px;
      padding: 48px 40px;
      box-shadow: 0 20px 40px rgba(15, 23, 42, 0.06);
      border: 1px solid #e2e8f0;
      width: 100%;
      max-width: 420px;
      transition: background-color 0.3s, border-color 0.3s, box-shadow 0.3s;
    }

    // Dark Theme Overrides
    :host-context(.dark-theme) {
      .auth-right {
        background: #090d16;
        border-left-color: #1e293b;
      }
      .auth-card {
        background: #131c30;
        border-color: #1e293b;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
      }
    }
  `]
})
export class AuthLayoutComponent {}
