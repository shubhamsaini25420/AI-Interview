import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  OnDestroy,
  Output,
  ViewChild,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { WebcamService } from '../../../core/services/webcam.service';

@Component({
  selector: 'app-webcam-preview',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="preview-shell">
      <video #videoEl class="preview-video" autoplay muted playsinline></video>

      @if (showOverlay()) {
        <div class="preview-overlay" [class.error]="webcam.status() === 'error'">
          @if (webcam.status() === 'starting') {
            <mat-spinner diameter="36"></mat-spinner>
            <p>Connecting camera...</p>
          } @else if (webcam.status() === 'error') {
            <mat-icon>videocam_off</mat-icon>
            <p>{{ webcam.errorMessage() || 'Camera unavailable' }}</p>
            <button mat-stroked-button type="button" (click)="retry()">Allow Camera</button>
          }
        </div>
      }

      <div class="preview-overlay-content">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      min-height: 280px;
    }

    .preview-shell {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 280px;
      background: #000;
      overflow: hidden;
    }

    .preview-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transform: scaleX(-1);
      background: #000;
      z-index: 1;
    }

    .preview-overlay,
    .preview-overlay-content {
      position: absolute;
      inset: 0;
      z-index: 2;
    }

    .preview-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(10, 18, 32, 0.88);
      color: #94a3b8;
      gap: 12px;
      pointer-events: auto;

      p {
        margin: 0;
        font-size: 14px;
        text-align: center;
        padding: 0 16px;
      }

      mat-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
      }
    }

    .preview-overlay-content {
      z-index: 3;
      pointer-events: none;
    }

    .preview-overlay-content > * {
      pointer-events: auto;
    }
  `]
})
export class WebcamPreviewComponent implements AfterViewInit, OnDestroy {
  @ViewChild('videoEl') videoEl!: ElementRef<HTMLVideoElement>;
  @Output() streamReady = new EventEmitter<MediaStream>();
  @Output() streamError = new EventEmitter<string>();

  private live = signal(false);
  private destroyed = false;

  constructor(
    public webcam: WebcamService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      if (!this.destroyed) {
        void this.connect();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
  }

  showOverlay(): boolean {
    return !this.live() || this.webcam.status() === 'starting' || this.webcam.status() === 'error';
  }

  retry(): void {
    this.live.set(false);
    void this.connect(true);
  }

  private async connect(force = false): Promise<void> {
    const video = this.videoEl?.nativeElement;
    if (!video) {
      return;
    }

    try {
      const stream = await this.webcam.ensureStarted(force);
      await this.webcam.attachPreview(video, stream);

      this.ngZone.run(() => {
        this.live.set(true);
        this.streamReady.emit(stream);
        this.cdr.markForCheck();
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Camera unavailable';
      this.ngZone.run(() => {
        this.live.set(false);
        this.streamError.emit(message);
        this.cdr.markForCheck();
      });
    }
  }
}
