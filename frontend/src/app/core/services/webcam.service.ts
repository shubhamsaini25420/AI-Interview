import { Injectable, signal } from '@angular/core';

@Injectable()
export class WebcamService {
  readonly stream = signal<MediaStream | null>(null);
  readonly status = signal<'idle' | 'starting' | 'live' | 'error'>('idle');
  readonly errorMessage = signal<string | null>(null);

  private startPromise: Promise<MediaStream> | null = null;

  async ensureStarted(force = false): Promise<MediaStream> {
    const current = this.stream();
    if (!force && current?.getVideoTracks().some(track => track.readyState === 'live')) {
      return current;
    }

    if (this.startPromise && !force) {
      return this.startPromise;
    }

    this.startPromise = this.startCamera(force);
    try {
      return await this.startPromise;
    } finally {
      this.startPromise = null;
    }
  }

  attachPreview(video: HTMLVideoElement, stream: MediaStream): Promise<void> {
    const videoTrack = stream.getVideoTracks()[0];
    if (!videoTrack) {
      return Promise.reject(new Error('No camera video track available'));
    }

    const previewStream = new MediaStream([videoTrack]);
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.controls = false;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('muted', '');

    if (video.srcObject !== previewStream) {
      video.srcObject = previewStream;
    }

    return this.playVideo(video).then(() => this.waitForFrames(video));
  }

  stop(): void {
    this.stream()?.getTracks().forEach(track => track.stop());
    this.stream.set(null);
    this.status.set('idle');
    this.errorMessage.set(null);
  }

  private async startCamera(force: boolean): Promise<MediaStream> {
    if (force) {
      this.stop();
    }

    this.status.set('starting');
    this.errorMessage.set(null);

    try {
      const stream = await this.acquireMediaStream();
      stream.getVideoTracks().forEach(track => {
        track.enabled = true;
        track.onended = () => {
          if (this.stream() === stream) {
            this.status.set('error');
            this.errorMessage.set('Camera disconnected');
          }
        };
      });
      stream.getAudioTracks().forEach(track => {
        track.enabled = true;
      });

      this.stream.set(stream);
      this.status.set('live');
      return stream;
    } catch (error) {
      this.status.set('error');
      this.errorMessage.set(this.toMessage(error));
      throw error;
    }
  }

  private async acquireMediaStream(): Promise<MediaStream> {
    const attempts: MediaStreamConstraints[] = [
      { video: true, audio: true },
      { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true },
      { video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: true },
      { video: true, audio: false },
      { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }
    ];

    let lastError: unknown;
    for (const constraints of attempts) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (stream.getVideoTracks().length === 0) {
          stream.getTracks().forEach(track => track.stop());
          continue;
        }
        return stream;
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError ?? new Error('Unable to access camera');
  }

  private playVideo(video: HTMLVideoElement): Promise<void> {
    return video.play().catch(async () => {
      await new Promise(resolve => setTimeout(resolve, 150));
      return video.play();
    });
  }

  private waitForFrames(video: HTMLVideoElement, timeoutMs = 10000): Promise<void> {
    return new Promise((resolve, reject) => {
      const started = performance.now();

      const check = () => {
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          resolve();
          return;
        }

        if (performance.now() - started > timeoutMs) {
          reject(new Error('Camera opened but no live video frames were received'));
          return;
        }

        requestAnimationFrame(check);
      };

      check();
    });
  }

  private toMessage(error: unknown): string {
    if (error instanceof DOMException) {
      if (error.name === 'NotAllowedError') {
        return 'Camera permission denied. Allow camera access and retry.';
      }
      if (error.name === 'NotFoundError') {
        return 'No camera device was found on this computer.';
      }
      if (error.name === 'NotReadableError') {
        return 'Camera is already in use by another application.';
      }
      return error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'Unable to access camera';
  }
}
