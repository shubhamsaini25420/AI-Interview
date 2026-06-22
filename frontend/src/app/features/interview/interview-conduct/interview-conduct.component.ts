import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { Subscription } from 'rxjs';
import { InterviewService } from '../../../core/services/interview.service';
import { VoiceService } from '../../../core/services/voice.service';
import { InterviewRecordingService } from '../../../core/services/interview-recording.service';
import { WebcamService } from '../../../core/services/webcam.service';
import { WebcamPreviewComponent } from '../../../shared/components/webcam-preview/webcam-preview.component';
import { Interview, Question, SubmitAnswerRequest, CodeExecutionRequest } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interview-conduct',
  standalone: true,
  providers: [WebcamService],
  imports: [
    CommonModule, FormsModule, RouterModule,
    MatButtonModule, MatIconModule, MatProgressBarModule,
    MatSnackBarModule, MatProgressSpinnerModule,
    MonacoEditorModule,
    WebcamPreviewComponent
  ],
  template: `
    <div class="vc-root">

      <!-- ── LOADING ── -->
      @if (loading()) {
        <div class="vc-loading">
          <div class="loading-ring"></div>
          <p>Preparing your AI Interview...</p>
        </div>
      }

      <!-- ── COMPLETION ── -->
      @else if (completed) {
        <div class="vc-complete">
          <div class="complete-card">
            <div class="complete-emoji">🎉</div>
            <h2>Interview Complete!</h2>
            <p>Your answers have been submitted for AI evaluation. Great job!</p>
            @if (interview) {
              <div class="stat-row">
                <span>Questions Answered</span>
                <strong>{{interview.answeredQuestions}} / {{interview.totalQuestions}}</strong>
              </div>
            }
            @if (uploadingRecording) {
              <p class="upload-status"><mat-spinner diameter="20"></mat-spinner> Saving interview recording...</p>
            } @else if (recordingSaved) {
              <p class="upload-status success"><mat-icon>check_circle</mat-icon> Interview recording saved</p>
            }
            <div class="complete-actions">
              <button mat-raised-button color="primary" [routerLink]="['/interviews', interviewId, 'report']">
                <mat-icon>assessment</mat-icon> View Report
              </button>
              <button mat-stroked-button routerLink="/interviews">
                Back to Interviews
              </button>
            </div>
          </div>
        </div>
      }

      <!-- ── VIDEO CALL ── -->
      @else if (interview) {
        <!-- Top Bar -->
        <div class="vc-topbar">
          <div class="topbar-left">
            <span class="live-badge">
              <span class="live-dot"></span> LIVE
            </span>
            @if (sessionRecording.isRecording()) {
              <span class="session-rec-badge">
                <span class="rec-dot"></span> REC
              </span>
            }
            <span class="session-title">{{interview.title}}</span>
          </div>
          <div class="topbar-center">
            @if (currentQuestion) {
              <div class="question-progress">
                <span class="q-label">Question</span>
                <span class="q-num">{{currentQuestion.questionOrder}}</span>
                <span class="q-sep">of</span>
                <span class="q-total">{{interview.totalQuestions}}</span>
              </div>
              <mat-progress-bar mode="determinate" [value]="progressPercent" class="vc-progress"></mat-progress-bar>
            }
          </div>
          <div class="topbar-right">
            <span class="vc-timer" [class.warning]="elapsedSeconds > 120">
              <mat-icon>schedule</mat-icon>{{formatTime(elapsedSeconds)}}
            </span>
          </div>
        </div>

        <!-- Video Grid -->
        <div class="vc-grid">

          <!-- AI Interviewer Panel -->
          <div class="vc-panel ai-panel" [class.speaking]="isSpeaking()">
            <!-- Zoom-style Name Tag -->
            <div class="vc-name-tag">
              <mat-icon>account_circle</mat-icon>
              <span>Sophia (AI Recruiter)</span>
            </div>

            <!-- Sophia Recruiter Avatar Video Feed -->
            <div class="ai-video-feed">
              <svg class="Sophia-avatar" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="office-bg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#1e293b" />
                    <stop offset="50%" stop-color="#0f172a" />
                    <stop offset="100%" stop-color="#020617" />
                  </linearGradient>
                  <linearGradient id="skin-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#ffebd5" />
                    <stop offset="100%" stop-color="#fddbbb" />
                  </linearGradient>
                  <linearGradient id="suit-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#1e3a8a" />
                    <stop offset="50%" stop-color="#2563eb" />
                    <stop offset="100%" stop-color="#1e3a8a" />
                  </linearGradient>
                  <radialGradient id="bokeh-1" cx="20%" cy="30%" r="35%">
                    <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.12" />
                    <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
                  </radialGradient>
                  <radialGradient id="bokeh-2" cx="80%" cy="20%" r="30%">
                    <stop offset="0%" stop-color="#10b981" stop-opacity="0.08" />
                    <stop offset="100%" stop-color="#10b981" stop-opacity="0" />
                  </radialGradient>
                </defs>

                <!-- Soft blurred meeting room webcam feed simulation -->
                <rect x="0" y="0" width="200" height="200" fill="url(#office-bg)" />
                <circle cx="40" cy="50" r="70" fill="url(#bokeh-1)" />
                <circle cx="160" cy="40" r="60" fill="url(#bokeh-2)" />
                <path d="M 0,30 L 60,15 L 60,110 L 0,95 Z" fill="#1e293b" opacity="0.25" />
                <path d="M 200,45 L 150,35 L 150,115 L 200,125 Z" fill="#1e293b" opacity="0.15" />

                <!-- Character Model: Sophia -->
                <!-- Hair Back -->
                <path d="M 68,80 Q 100,28 132,80 Q 146,110 136,130 Q 130,138 120,128 L 80,128 Q 70,138 64,130 Q 54,110 68,80 Z" fill="#291a0c" />

                <!-- Suit & Body -->
                <path d="M 45,165 Q 45,138 75,138 L 125,138 Q 155,138 155,165 L 168,200 L 32,200 Z" fill="url(#suit-gradient)" />
                <path d="M 86,138 L 100,158 L 114,138 Z" fill="#ffffff" /> <!-- Shirt Collar -->
                <path d="M 91,133 L 100,150 L 109,133 Z" fill="url(#skin-gradient)" /> <!-- Collar neck shadow -->

                <!-- Neck -->
                <rect x="91" y="112" width="18" height="24" fill="url(#skin-gradient)" rx="3" />

                <!-- Face -->
                <ellipse cx="100" cy="85" rx="27" ry="33" fill="url(#skin-gradient)" />

                <!-- Hair Front/Fringe -->
                <path d="M 68,76 Q 100,44 132,76 Q 138,58 122,53 Q 100,48 80,53 Q 62,58 68,76 Z" fill="#291a0c" />
                <path d="M 70,71 Q 90,56 102,68" stroke="#170f07" stroke-width="1.8" fill="none" stroke-linecap="round" />

                <!-- Eyebrows -->
                <path d="M 78,71 Q 86,67 92,71" stroke="#291a0c" stroke-width="2.2" fill="none" stroke-linecap="round" />
                <path d="M 108,71 Q 114,67 122,71" stroke="#291a0c" stroke-width="2.2" fill="none" stroke-linecap="round" />

                <!-- Eyes (With CSS Blinking) -->
                <g class="blink-eyes">
                  <ellipse class="eye-pupil" cx="85" cy="78" rx="4.2" ry="4.2" fill="#1e293b" />
                  <ellipse class="eye-pupil" cx="115" cy="78" rx="4.2" ry="4.2" fill="#1e293b" />
                  <circle cx="83.5" cy="76.2" r="1.3" fill="#ffffff" />
                  <circle cx="113.5" cy="76.2" r="1.3" fill="#ffffff" />
                </g>

                <!-- Glasses -->
                <g class="glasses" stroke="#0f172a" stroke-width="1.6" fill="none">
                  <circle cx="85" cy="78" r="11.5" />
                  <circle cx="115" cy="78" r="11.5" />
                  <path d="M 96.5,78 L 103.5,78" /> <!-- Bridge -->
                  <path d="M 73.5,77 L 68,79" /> <!-- Left arm -->
                  <path d="M 126.5,77 L 132,79" /> <!-- Right arm -->
                </g>

                <!-- Nose -->
                <path d="M 100,81 L 98.5,92 L 101.5,92" stroke="#c2410c" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5" />

                <!-- Smile / Mouth (Animate open-close during talking) -->
                <path class="sophia-mouth" d="M 90,103 Q 100,109 110,103" stroke="#be123c" stroke-width="3.5" fill="none" stroke-linecap="round" />
              </svg>

              <!-- Sound wave visualizer when speaking -->
              @if (isSpeaking()) {
                <div class="sound-wave-overlay">
                  <span class="bar b1"></span>
                  <span class="bar b2"></span>
                  <span class="bar b3"></span>
                  <span class="bar b4"></span>
                  <span class="bar b5"></span>
                </div>
              }
            </div>

            <!-- Glassmorphic Live Subtitles/Captions -->
            @if (currentQuestion) {
              <div class="vc-captions-overlay">
                @if (aiState === 'thinking') {
                  <div class="thinking-dots">
                    <span></span><span></span><span></span>
                  </div>
                } @else {
                  <div class="caption-text-wrap">
                    <p class="caption-text">{{currentQuestion.questionText}}</p>
                  </div>
                }
              </div>
            } @else {
              <div class="vc-captions-overlay">
                <div class="thinking-dots">
                  <span></span><span></span><span></span>
                </div>
              </div>
            }

            <!-- Floating Replay Action -->
            @if (currentQuestion) {
              <button class="replay-floating-btn" (click)="replayQuestion()" [disabled]="isSpeaking()" title="Replay Question">
                <mat-icon>replay</mat-icon>
              </button>
            }
          </div>

          <!-- Candidate Webcam Panel -->
          <div class="vc-panel candidate-panel" [class.recording]="isRecording()">
            <!-- Zoom-style Name Tag -->
            <div class="vc-name-tag">
              <mat-icon>person</mat-icon>
              <span>You (Candidate)</span>
            </div>

            <app-webcam-preview
              class="webcam-wrap"
              (streamReady)="onWebcamStreamReady($event)"
              (streamError)="onWebcamStreamError($event)">

              @if (isRecording() && cameraReady) {
                <div class="mic-visualizer">
                  @for (bar of micBars; track $index) {
                    <div class="mic-bar" [style.height.px]="getMicBarHeight($index)"></div>
                  }
                </div>
              }

              @if (cameraReady) {
                <div class="candidate-status">
                  @if (aiState === 'countdown') {
                    <div class="countdown-badge">
                      <span>Mic activates in</span>
                      <strong class="countdown-num">{{countdown}}</strong>
                    </div>
                  } @else if (isRecording()) {
                    <div class="rec-badge">
                      <span class="rec-dot"></span> Recording your answer...
                    </div>
                  } @else if (aiState === 'waiting') {
                    <div class="waiting-badge">
                      <mat-icon>mic</mat-icon> Ready to record
                    </div>
                  }
                </div>
              }
            </app-webcam-preview>
          </div>
        </div>

        <!-- Live Transcript Bar -->
        <div class="vc-transcript-bar">
          <div class="transcript-content">
            <mat-icon class="transcript-icon">{{isRecording() ? 'record_voice_over' : 'chat_bubble_outline'}}</mat-icon>
            <span class="transcript-text" [class.live]="isRecording()">
              @if (liveTranscript()) {
                {{liveTranscript()}}
              } @else if (aiState === 'speaking') {
                AI is speaking your question...
              } @else if (aiState === 'countdown') {
                Get ready to answer...
              } @else if (isRecording()) {
                Listening... speak your answer
              } @else {
                Your transcript will appear here as you speak
              }
            </span>
          </div>

          <!-- Zoom-style Floating Controls -->
          @if (currentQuestion) {
            <div class="vc-controls">
              @if (currentQuestion.type === 'CODING') {
                <button class="ctrl-btn code-btn" (click)="showCodeEditor = !showCodeEditor" title="Toggle Code Editor">
                  <mat-icon>code</mat-icon>
                  {{showCodeEditor ? 'Hide' : 'Open'}} Code Editor
                </button>
              }

              @if (!isRecording() && aiState === 'waiting') {
                <button class="ctrl-btn mic-btn" (click)="startManualRecording()">
                  <mat-icon>mic</mat-icon> Start Answering
                </button>
              }

              @if (isRecording()) {
                <button class="ctrl-btn stop-btn" (click)="stopAndSubmit()">
                  <mat-icon>stop</mat-icon> Done Answering
                </button>
              }

              <button class="ctrl-btn skip-btn" (click)="skipQuestion()" [disabled]="submitting">
                Skip
              </button>

              <button class="ctrl-btn submit-btn" (click)="submitCurrentAnswer()" [disabled]="!canSubmitAnswer()">
                @if (submitting) {
                  <mat-spinner diameter="18"></mat-spinner>
                } @else {
                  <mat-icon>send</mat-icon>
                  {{currentQuestion.isLast ? 'Finish Interview' : 'Next Question'}}
                }
              </button>
            </div>
          }
        </div>

        <!-- Code Editor Overlay -->
        @if (currentQuestion && showCodeEditor && currentQuestion.type === 'CODING') {
          <div class="code-overlay">
            <div class="code-overlay-header">
              <span>Code Editor</span>
              <select [(ngModel)]="selectedLanguage" (change)="onLanguageChange()" class="lang-select">
                <option value="java">Java</option>
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
              </select>
              <button class="run-code-btn" (click)="runCode()" [disabled]="executingCode">
                <mat-icon>play_arrow</mat-icon> Run
              </button>
              <button class="close-overlay" (click)="showCodeEditor = false">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <div style="height: 350px;">
              <ngx-monaco-editor style="height:100%;width:100%;display:block;"
                [options]="editorOptions" [(ngModel)]="codeAnswer">
              </ngx-monaco-editor>
            </div>
            @if (codeOutput) {
              <div class="code-output" [class.error]="!codeSuccess">
                <pre>{{codeOutput}}</pre>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    * { box-sizing: border-box; }

    .vc-root {
      width: 100vw;
      height: 100vh;
      background: #070d1a;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-family: 'Inter', 'Segoe UI', sans-serif;
      color: #f1f5f9;
    }

    /* ── Loading ── */
    .vc-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      gap: 24px;

      p { color: #94a3b8; font-size: 16px; letter-spacing: 0.3px; }
    }

    .loading-ring {
      width: 56px; height: 56px;
      border: 3px solid #1e293b;
      border-top-color: #3b82f6;
      border-radius: 50%;
      animation: spin 0.9s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Complete ── */
    .vc-complete {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      width: 100%;
      padding: 32px 24px;
      background: radial-gradient(ellipse at center, #0f172a 0%, #070d1a 100%);
    }

    .complete-card {
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 28px;
      padding: clamp(40px, 6vw, 64px) clamp(32px, 5vw, 56px);
      max-width: min(640px, 92vw);
      width: 100%;
      text-align: center;
      box-shadow: 0 24px 80px rgba(0,0,0,0.55);

      .complete-emoji { font-size: clamp(72px, 12vw, 96px); margin-bottom: 24px; line-height: 1; }
      h2 { font-size: clamp(2rem, 5vw, 2.5rem); font-weight: 800; margin: 0 0 16px; color: #f8fafc; }
      p { color: #94a3b8; margin: 0 0 32px; line-height: 1.65; font-size: clamp(1rem, 2.5vw, 1.125rem); }
    }

    .stat-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #1e293b;
      border-radius: 14px;
      padding: 18px 22px;
      margin-bottom: 32px;
      font-size: 1rem;

      span { color: #94a3b8; font-weight: 500; }
      strong { color: #3b82f6; font-size: 1.375rem; font-weight: 800; }
    }

    .upload-status {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 0.9375rem;
      color: #94a3b8;
      margin-bottom: 24px;

      &.success { color: #34d399; }
    }

    .complete-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;

      button {
        min-height: 52px;
        min-width: 180px;
        padding: 0 28px;
        border-radius: 12px !important;
        font-weight: 700;
        font-size: 1rem;
      }
      [color="primary"] {
        background: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
        box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
      }
    }

    @media (max-width: 600px) {
      .complete-actions button {
        width: 100%;
        min-width: unset;
      }
    }

    /* ── Top Bar ── */
    .vc-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 24px;
      background: #0a1220;
      border-bottom: 1px solid #1e293b;
      flex-shrink: 0;
      gap: 16px;
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 180px;
    }

    .live-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(239,68,68,0.15);
      border: 1px solid rgba(239,68,68,0.3);
      color: #ef4444;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .live-dot {
      width: 7px; height: 7px;
      background: #ef4444;
      border-radius: 50%;
      animation: pulse-red 1.2s infinite;
    }

    @keyframes pulse-red {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.7); }
    }

    .session-rec-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(239,68,68,0.2);
      border: 1px solid rgba(239,68,68,0.35);
      color: #fca5a5;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;

      .rec-dot {
        width: 7px;
        height: 7px;
        background: #ef4444;
        border-radius: 50%;
        animation: pulse-red 1.2s infinite;
      }
    }

    .upload-status {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #94a3b8;
      font-size: 14px;
      margin-top: 8px;

      &.success { color: #22c55e; }
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    .session-title {
      font-size: 14px;
      font-weight: 600;
      color: #e2e8f0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 200px;
    }

    .topbar-center {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }

    .question-progress {
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-size: 13px;

      .q-label { color: #64748b; }
      .q-num { color: #3b82f6; font-size: 20px; font-weight: 800; }
      .q-sep { color: #475569; }
      .q-total { color: #94a3b8; font-weight: 700; }
    }

    .vc-progress {
      width: 240px;
      height: 4px !important;
      border-radius: 4px;

      ::ng-deep .mdc-linear-progress__buffer-bar { background: #1e293b; }
      ::ng-deep .mdc-linear-progress__bar-inner { border-color: #3b82f6 !important; }
    }

    .topbar-right {
      min-width: 100px;
      display: flex;
      justify-content: flex-end;
    }

    .vc-timer {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 15px;
      font-weight: 700;
      color: #94a3b8;
      font-variant-numeric: tabular-nums;

      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &.warning { color: #ef4444; }
    }

    /* ── Video Grid ── */
    .vc-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px;
      background: #0d1525;
      overflow: hidden;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        grid-template-rows: 1fr 1fr;
      }
    }

    .vc-panel {
      position: relative;
      display: flex;
      flex-direction: column;
      background: #0a1628;
      min-height: 0;
      height: 100%;
      overflow: hidden;
      transition: box-shadow 0.3s;
      border: 1px solid #1e293b;

      &.speaking {
        box-shadow: inset 0 0 0 3px rgba(59,130,246,0.45);
      }

      &.recording {
        box-shadow: inset 0 0 0 3px rgba(34,197,94,0.45);
      }
    }

    /* Zoom-style Name Tag */
    .vc-name-tag {
      position: absolute;
      top: 16px;
      left: 16px;
      z-index: 10;
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(8px);
      padding: 6px 12px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      pointer-events: none;
      
      span {
        font-size: 13px;
        font-weight: 600;
        color: #e2e8f0;
      }
      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
        color: #3b82f6;
      }
    }

    /* ── AI Video Feed ── */
    .ai-video-feed {
      flex: 1;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0a1220;
      position: relative;
    }

    .Sophia-avatar {
      width: 100%;
      height: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    /* Eye Blinking & Mouth Lip Sync Animation */
    @keyframes eye-blink {
      0%, 90%, 100% { transform: scaleY(1); }
      93%, 95% { transform: scaleY(0.1); }
    }
    .blink-eyes {
      animation: eye-blink 4.5s infinite;
      transform-origin: 100px 78px;
    }

    @keyframes mouth-talk {
      0%, 100% { transform: scaleY(1); }
      50% { transform: scaleY(0.35) scaleX(0.92); }
    }
    .speaking .sophia-mouth {
      animation: mouth-talk 0.22s infinite alternate;
      transform-origin: 100px 103px;
    }

    /* Floating Replay Action */
    .replay-floating-btn {
      position: absolute;
      top: 16px;
      right: 16px;
      z-index: 10;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(30, 41, 59, 0.75);
      backdrop-filter: blur(8px);
      color: #94a3b8;
      border: 1px solid rgba(255, 255, 255, 0.08);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      
      mat-icon { font-size: 20px; width: 20px; height: 20px; }

      &:hover:not(:disabled) {
        color: #3b82f6;
        background: rgba(30, 41, 59, 0.95);
        border-color: rgba(59, 130, 246, 0.4);
      }

      &:disabled {
        opacity: 0.3;
        cursor: not-allowed;
      }
    }

    /* Sound wave overlay when speaking */
    .sound-wave-overlay {
      position: absolute;
      bottom: 105px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 4px;
      align-items: flex-end;
      height: 38px;
      padding: 8px 16px;
      background: rgba(59, 130, 246, 0.15);
      border: 1px solid rgba(59, 130, 246, 0.3);
      border-radius: 20px;
      backdrop-filter: blur(6px);
      z-index: 11;
    }

    .bar {
      width: 4px;
      background: #3b82f6;
      border-radius: 2px;
      animation: sound-wave 0.6s ease-in-out infinite alternate;
    }
    .b1 { height: 8px; animation-delay: 0s; }
    .b2 { height: 16px; animation-delay: 0.1s; }
    .b3 { height: 24px; animation-delay: 0.2s; }
    .b4 { height: 16px; animation-delay: 0.3s; }
    .b5 { height: 8px; animation-delay: 0.4s; }

    @keyframes sound-wave {
      from { transform: scaleY(0.3); }
      to { transform: scaleY(1); }
    }

    /* Sleek Captions Overlay */
    .vc-captions-overlay {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      width: 88%;
      max-width: 580px;
      z-index: 10;
      background: rgba(15, 23, 42, 0.78);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 14px 22px;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 64px;
      text-align: center;
    }

    .caption-text-wrap {
      width: 100%;
    }

    .caption-text {
      font-size: 14.5px;
      line-height: 1.6;
      color: #f8fafc;
      font-weight: 500;
      margin: 0;
    }

    .thinking-dots {
      display: flex;
      gap: 8px;

      span {
        width: 10px; height: 10px;
        background: #3b82f6;
        border-radius: 50%;
        animation: bounce 1.2s infinite;

        &:nth-child(2) { animation-delay: 0.2s; }
        &:nth-child(3) { animation-delay: 0.4s; }
      }
    }

    @keyframes bounce {
      0%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-12px); }
    }

    /* ── Webcam ── */
    .candidate-panel {
      padding: 0;
      gap: 0;
      align-items: stretch;
      justify-content: stretch;
      overflow: hidden;
    }

    .webcam-wrap {
      flex: 1;
      width: 100%;
      min-height: 280px;
      height: 100%;
      display: block;
    }

    /* Mic visualizer bars */
    .mic-visualizer {
      position: absolute;
      bottom: 72px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 3px;
      align-items: flex-end;
      height: 32px;
      padding: 6px 12px;
      background: rgba(0, 0, 0, 0.45);
      border-radius: 999px;
      backdrop-filter: blur(4px);
    }

    .mic-bar {
      width: 5px;
      background: #22c55e;
      border-radius: 3px;
      min-height: 4px;
      transition: height 0.08s ease;
    }

    /* Candidate status badges */
    .candidate-status {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 4;
      display: flex;
      align-items: center;
      pointer-events: none;
    }

    .countdown-badge {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(245,158,11,0.15);
      border: 1px solid rgba(245,158,11,0.3);
      color: #f59e0b;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;

      .countdown-num {
        font-size: 22px;
        font-weight: 900;
        animation: count-pulse 1s ease-in-out infinite;
      }
    }

    @keyframes count-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.25); }
    }

    .rec-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(34,197,94,0.15);
      border: 1px solid rgba(34,197,94,0.3);
      color: #22c55e;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
    }

    .rec-dot {
      width: 8px; height: 8px;
      background: #22c55e;
      border-radius: 50%;
      animation: pulse-green 1s infinite;
    }

    @keyframes pulse-green {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }

    .waiting-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 13px;

      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    /* ── Transcript Bar ── */
    .vc-transcript-bar {
      background: #0a1220;
      border-top: 1px solid #1e293b;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      flex-shrink: 0;
      min-height: 70px;
    }

    .transcript-content {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;

      mat-icon { color: #475569; flex-shrink: 0; }
    }

    .transcript-icon { color: #475569; }

    .transcript-text {
      font-size: 14px;
      color: #64748b;
      font-style: italic;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &.live {
        color: #e2e8f0;
        font-style: normal;
        font-weight: 500;
      }
    }

    /* ── Controls ── */
    .vc-controls {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }

    .ctrl-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      height: 40px;
      padding: 0 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
      white-space: nowrap;

      mat-icon { font-size: 18px; width: 18px; height: 18px; }

      &:disabled { opacity: 0.5; cursor: not-allowed; }
    }

    .mic-btn {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: white;
      box-shadow: 0 4px 12px rgba(59,130,246,0.35);
      &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(59,130,246,0.45); }
    }

    .stop-btn {
      background: rgba(239,68,68,0.15);
      color: #ef4444;
      border: 1px solid rgba(239,68,68,0.3);
      &:hover:not(:disabled) { background: rgba(239,68,68,0.25); }
    }

    .skip-btn {
      background: #1e293b;
      color: #94a3b8;
      &:hover:not(:disabled) { background: #2d3f5a; color: #e2e8f0; }
    }

    .submit-btn {
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: white;
      box-shadow: 0 4px 12px rgba(34,197,94,0.3);
      &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(34,197,94,0.4); }
    }

    .code-btn {
      background: #1e293b;
      color: #94a3b8;
      border: 1px solid #334155;
      &:hover { background: #2d3f5a; color: #e2e8f0; }
    }

    /* ── Code Overlay ── */
    .code-overlay {
      position: fixed;
      bottom: 80px;
      right: 20px;
      width: 560px;
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0,0,0,0.6);
      z-index: 100;
    }

    .code-overlay-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 16px;
      background: #0a1220;
      border-bottom: 1px solid #1e293b;
      font-weight: 700;
      font-size: 13px;
      color: #e2e8f0;
    }

    .lang-select {
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
    }

    .run-code-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      background: #22c55e;
      color: white;
      border: none;
      padding: 5px 12px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 12px;
      cursor: pointer;

      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &:disabled { opacity: 0.5; }
    }

    .close-overlay {
      margin-left: auto;
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      display: flex;
      align-items: center;

      &:hover { color: #e2e8f0; }
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
    }

    .code-output {
      background: #020812;
      padding: 12px 16px;
      border-top: 1px solid #1e293b;

      pre { color: #22c55e; font-family: monospace; font-size: 12px; margin: 0; }
      &.error pre { color: #ef4444; }
    }
  `]
})
export class InterviewConductComponent implements OnInit, OnDestroy {
  interviewId = '';
  interview: Interview | null = null;
  currentQuestion: Question | null = null;
  loading = signal(true);
  completed = false;
  submitting = false;
  uploadingRecording = false;
  recordingSaved = false;

  // AI state machine
  aiState: 'thinking' | 'speaking' | 'countdown' | 'waiting' | 'recording' = 'thinking';
  countdown = 3;
  private countdownInterval: any = null;

  // Voice
  isSpeaking = this.voiceService.isSpeaking;
  isRecording = this.voiceService.isRecording;
  liveTranscript = this.voiceService.liveTranscript;

  // Answer data
  textAnswer = '';
  voiceTranscript = '';
  codeAnswer = '';
  selectedLanguage = 'java';
  codeOutput = '';
  codeSuccess = false;
  executingCode = false;
  showCodeEditor = false;

  // Webcam
  cameraError = false;
  cameraReady = false;
  private videoStream: MediaStream | null = null;

  // Timer
  elapsedSeconds = 0;
  questionStartTime = Date.now();
  private timer: any = null;

  // Mic bars (10 bars for visualizer)
  micBars = Array(10).fill(0);

  editorOptions = { theme: 'vs-dark', language: 'java', fontSize: 14, minimap: { enabled: false }, automaticLayout: true };

  private subs: Subscription[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private interviewService: InterviewService,
    public voiceService: VoiceService,
    public sessionRecording: InterviewRecordingService,
    private webcamService: WebcamService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.interviewId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.interviewId) {
      this.router.navigate(['/interviews']);
      return;
    }
    this.startTimer();
    this.startInterview();
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    this.voiceService.stopSpeaking();
    this.voiceService.stopRecording();
    if (!this.completed) {
      this.sessionRecording.stopRecording();
    }
    this.stopWebcam();
    this.subs.forEach(s => s.unsubscribe());
  }

  // ── Webcam ────────────────────────────────────────────────────────────────
  onWebcamStreamReady(stream: MediaStream): void {
    this.videoStream = stream;
    this.cameraReady = true;
    this.cameraError = false;

    if (!this.sessionRecording.isRecording()) {
      this.sessionRecording.startRecording(stream);
    }
  }

  onWebcamStreamError(message: string): void {
    this.cameraError = true;
    this.cameraReady = false;
    this.snackBar.open(message, 'Close', { duration: 5000 });
  }

  private stopWebcam(): void {
    this.webcamService.stop();
    this.videoStream = null;
    this.cameraReady = false;
  }

  private async saveInterviewRecording(): Promise<void> {
    this.uploadingRecording = true;
    this.recordingSaved = false;

    try {
      const blob = await this.sessionRecording.stopRecording();
      this.stopWebcam();
      if (!blob || blob.size === 0) {
        this.uploadingRecording = false;
        return;
      }

      this.subs.push(
        this.interviewService.uploadRecording(this.interviewId, blob, this.elapsedSeconds).subscribe({
          next: () => {
            this.uploadingRecording = false;
            this.recordingSaved = true;
          },
          error: () => {
            this.uploadingRecording = false;
            this.snackBar.open('Could not save interview recording', 'Close', { duration: 4000 });
          }
        })
      );
    } catch {
      this.uploadingRecording = false;
    }
  }

  // ── Timer ─────────────────────────────────────────────────────────────────
  startTimer(): void {
    this.timer = setInterval(() => this.elapsedSeconds++, 1000);
  }

  // ── Interview Flow ────────────────────────────────────────────────────────
  startInterview(): void {
    this.subs.push(
      this.interviewService.startInterview(this.interviewId).subscribe({
        next: (res) => {
          this.interview = res.data;
          this.loading.set(false);
          this.loadCurrentQuestion();
        },
        error: () => {
          this.snackBar.open('Failed to start interview', 'Close', { duration: 3000 });
          this.loading.set(false);
        }
      })
    );
  }

  loadCurrentQuestion(): void {
    this.subs.push(
      this.interviewService.getCurrentQuestion(this.interviewId).subscribe({
        next: (res) => {
          this.loading.set(false);
          this.handleQuestionAdvance(res.data, false);
        },
        error: () => {
          this.loading.set(false);
          this.snackBar.open('Failed to load question', 'Close', { duration: 3000 });
        }
      })
    );
  }

  private handleQuestionAdvance(nextQuestion: Question | null | undefined, incrementAnswered = true): void {
    this.showCodeEditor = false;
    this.voiceService.stopRecording();
    this.voiceService.stopSpeaking();
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }

    if (nextQuestion?.isLast && !nextQuestion?.id) {
      this.completed = true;
      if (this.interview && incrementAnswered) {
        this.interview.answeredQuestions = (this.interview.answeredQuestions || 0) + 1;
      }
      this.saveInterviewRecording();
      return;
    }

    if (!nextQuestion?.id) {
      this.aiState = 'thinking';
      this.subs.push(
        this.interviewService.getCurrentQuestion(this.interviewId).subscribe({
          next: (res) => this.handleQuestionAdvance(res.data, false),
          error: () => this.snackBar.open('Failed to load next question', 'Close', { duration: 3000 })
        })
      );
      return;
    }

    if (this.currentQuestion?.id === nextQuestion.id) {
      this.subs.push(
        this.interviewService.getCurrentQuestion(this.interviewId).subscribe({
          next: (res) => this.handleQuestionAdvance(res.data, false),
          error: () => this.snackBar.open('Failed to load next question', 'Close', { duration: 3000 })
        })
      );
      return;
    }

    if (this.interview && incrementAnswered) {
      this.interview.answeredQuestions = (this.interview.answeredQuestions || 0) + 1;
    }

    this.currentQuestion = nextQuestion;
    this.resetAnswerState();
    this.aiState = 'thinking';
    setTimeout(() => this.speakCurrentQuestion(), 400);
  }

  private resetAnswerState(): void {
    this.textAnswer = '';
    this.voiceTranscript = '';
    this.voiceService.transcript.set('');
    this.voiceService.liveTranscript.set('');
    this.codeAnswer = this.currentQuestion?.starterCode || this.getDefaultStarterCode();
    this.codeOutput = '';
    this.codeSuccess = false;
    this.showCodeEditor = this.currentQuestion?.type === 'CODING';
    this.selectedLanguage = this.resolveLanguage(this.currentQuestion?.programmingLanguage);
    this.editorOptions = { ...this.editorOptions, language: this.selectedLanguage };
    this.questionStartTime = Date.now();
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  private getDefaultStarterCode(): string {
    return this.resolveLanguage() === 'python'
      ? '# Write your solution here\n\ndef solve():\n    pass\n'
      : this.resolveLanguage() === 'javascript'
        ? '// Write your solution here\n\nfunction solve() {\n  \n}\n'
        : 'public class Solution {\n    // Write your solution here\n\n    public static void main(String[] args) {\n        \n    }\n}\n';
  }

  private resolveLanguage(language?: string | null): string {
    const lang = (language || this.selectedLanguage || 'java').toLowerCase();
    if (lang.includes('python')) return 'python';
    if (lang.includes('javascript') || lang === 'js') return 'javascript';
    return 'java';
  }

  canSubmitAnswer(): boolean {
    if (this.submitting || !this.currentQuestion) return false;
    if (this.currentQuestion.type === 'CODING') {
      return !!this.codeAnswer?.trim();
    }
    return !!(
      this.liveTranscript()?.trim() ||
      this.textAnswer?.trim() ||
      this.voiceService.transcript()?.trim()
    );
  }

  // ── AI Speaks Question ────────────────────────────────────────────────────
  speakCurrentQuestion(): void {
    if (!this.currentQuestion) return;

    if (this.currentQuestion.type === 'CODING') {
      this.aiState = 'waiting';
      this.showCodeEditor = true;
      if (this.interview && !this.interview.voiceEnabled) {
        return;
      }
      this.aiState = 'speaking';
      this.subs.push(
        this.voiceService.speak(this.currentQuestion.questionText).subscribe({
          next: () => { this.aiState = 'waiting'; },
          error: () => { this.aiState = 'waiting'; }
        })
      );
      return;
    }

    if (this.interview && !this.interview.voiceEnabled) {
      this.aiState = 'waiting';
      return;
    }
    this.aiState = 'speaking';

    this.subs.push(
      this.voiceService.speak(this.currentQuestion.questionText).subscribe({
        next: () => this.startCountdown(),
        error: () => this.startCountdown()
      })
    );
  }

  replayQuestion(): void {
    if (this.isSpeaking()) return;
    this.voiceService.stopRecording();
    this.aiState = 'speaking';
    if (this.countdownInterval) clearInterval(this.countdownInterval);

    this.subs.push(
      this.voiceService.speak(this.currentQuestion?.questionText || '').subscribe({
        next: () => this.startCountdown(),
        error: () => this.startCountdown()
      })
    );
  }

  // ── Countdown → Auto-Record ───────────────────────────────────────────────
  private startCountdown(): void {
    this.countdown = 3;
    this.aiState = 'countdown';

    this.countdownInterval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(this.countdownInterval);
        this.countdownInterval = null;
        this.startAutoRecording();
      }
    }, 1000);
  }

  private startAutoRecording(): void {
    if (this.interview && !this.interview.voiceEnabled) {
      this.aiState = 'waiting';
      return;
    }
    this.aiState = 'recording';
    this.voiceService.startRecording(this.videoStream);
  }

  startManualRecording(): void {
    this.aiState = 'recording';
    this.voiceService.startRecording(this.videoStream);
  }

  stopAndSubmit(): void {
    this.voiceTranscript = this.voiceService.stopRecording();
    this.textAnswer = this.voiceTranscript;
    this.aiState = 'waiting';
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  submitCurrentAnswer(): void {
    if (!this.currentQuestion || !this.canSubmitAnswer()) return;

    if (this.isRecording()) {
      this.voiceTranscript = this.voiceService.stopRecording();
    }

    const finalText = this.voiceTranscript || this.voiceService.transcript() || this.textAnswer || '';
    this.submitting = true;
    this.voiceService.stopSpeaking();
    this.showCodeEditor = false;

    const duration = Math.round((Date.now() - this.questionStartTime) / 1000);
    const request: SubmitAnswerRequest = {
      answer: this.currentQuestion.type !== 'CODING' ? (finalText || 'No answer provided') : undefined,
      voiceTranscript: this.voiceTranscript || undefined,
      codeSubmission: this.currentQuestion.type === 'CODING' ? this.codeAnswer.trim() : undefined,
      programmingLanguage: this.currentQuestion.type === 'CODING' ? this.selectedLanguage : undefined,
      answerDurationSeconds: duration
    };

    const submittedQuestionId = this.currentQuestion.id;

    this.subs.push(
      this.interviewService.submitAnswer(this.interviewId, submittedQuestionId, request).subscribe({
        next: (res) => {
          this.submitting = false;
          this.handleQuestionAdvance(res.data);
        },
        error: (err) => {
          this.submitting = false;
          const msg = err?.error?.message || err?.error?.error || 'Failed to submit answer. Please try again.';
          this.snackBar.open(msg, 'Close', { duration: 4000 });
        }
      })
    );
  }

  skipQuestion(): void {
    if (!this.currentQuestion) return;
    this.voiceService.stopRecording();
    this.voiceService.stopSpeaking();
    this.showCodeEditor = false;
    const request: SubmitAnswerRequest = { skipped: true };

    this.subs.push(
      this.interviewService.submitAnswer(this.interviewId, this.currentQuestion.id, request).subscribe({
        next: (res) => this.handleQuestionAdvance(res.data),
        error: () => {
          this.snackBar.open('Failed to skip question', 'Close', { duration: 3000 });
        }
      })
    );
  }

  // ── Code Runner ───────────────────────────────────────────────────────────
  onLanguageChange(): void {
    this.editorOptions = { ...this.editorOptions, language: this.selectedLanguage };
  }

  runCode(): void {
    if (!this.codeAnswer.trim()) return;
    this.executingCode = true;
    this.codeOutput = '';

    const request: CodeExecutionRequest = { code: this.codeAnswer, language: this.selectedLanguage };
    this.subs.push(
      this.interviewService.executeCode(request).subscribe({
        next: (res) => {
          this.executingCode = false;
          if (res.success) {
            this.codeSuccess = res.data.success;
            this.codeOutput = res.data.output || res.data.error || 'No output';
          }
        },
        error: () => {
          this.executingCode = false;
          this.codeOutput = 'Code execution failed';
          this.codeSuccess = false;
        }
      })
    );
  }

  // ── Mic bar heights ───────────────────────────────────────────────────────
  getMicBarHeight(index: number): number {
    const level = this.voiceService.micLevel();
    const center = 5;
    const dist = Math.abs(index - center);
    const base = Math.max(4, level * 0.4 * (1 - dist / 6));
    return base + Math.random() * (level * 0.15);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  get progressPercent(): number {
    if (!this.interview) return 0;
    return Math.round((this.interview.answeredQuestions / this.interview.totalQuestions) * 100);
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }
}
