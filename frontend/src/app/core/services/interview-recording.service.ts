import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InterviewRecordingService {
  isRecording = signal(false);

  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];

  startRecording(stream: MediaStream): boolean {
    if (typeof MediaRecorder === 'undefined') {
      return false;
    }
    if (this.mediaRecorder?.state === 'recording') {
      return true;
    }

    const mimeType = this.getSupportedMimeType();
    if (!mimeType) {
      return false;
    }

    try {
      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(stream, { mimeType });
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };
      this.mediaRecorder.start(5000);
      this.isRecording.set(true);
      return true;
    } catch {
      this.isRecording.set(false);
      return false;
    }
  }

  stopRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        this.isRecording.set(false);
        resolve(this.chunks.length ? new Blob(this.chunks, { type: this.getSupportedMimeType() || 'video/webm' }) : null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const mimeType = this.mediaRecorder?.mimeType || 'video/webm';
        this.isRecording.set(false);
        this.mediaRecorder = null;
        resolve(this.chunks.length ? new Blob(this.chunks, { type: mimeType }) : null);
      };

      this.mediaRecorder.stop();
    });
  }

  private getSupportedMimeType(): string | null {
    const types = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4'
    ];
    return types.find(type => MediaRecorder.isTypeSupported(type)) || null;
  }
}
