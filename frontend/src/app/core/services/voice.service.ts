import { Injectable, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VoiceService {
  private recognition: any;
  private synthesis = window.speechSynthesis;

  // Signals
  isRecording = signal(false);
  isSpeaking = signal(false);
  transcript = signal('');
  liveTranscript = signal(''); // interim (live) transcript
  micLevel = signal(0);       // 0-100 mic volume level

  // Observables
  private transcriptSubject = new Subject<string>();
  private speakEndSubject = new Subject<void>();
  private liveTranscriptSubject = new Subject<string>();

  // Audio context for mic level
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private ownsMicStream = false;
  private levelInterval: any = null;

  constructor() {
    this.initSpeechRecognition();
  }

  private initSpeechRecognition(): void {
    const SpeechRecognition = (window as any).SpeechRecognition ||
                               (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += t;
          } else {
            interimTranscript += t;
          }
        }

        // Update live (interim) transcript
        if (interimTranscript) {
          this.liveTranscript.set(this.transcript() + ' ' + interimTranscript);
          this.liveTranscriptSubject.next(this.liveTranscript());
        }

        // Append finalized transcript
        if (finalTranscript) {
          const current = this.transcript();
          this.transcript.set((current + ' ' + finalTranscript).trim());
          this.liveTranscript.set(this.transcript());
          this.transcriptSubject.next(this.transcript());
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        this.isRecording.set(false);
        this.stopMicLevel();
      };

      this.recognition.onend = () => {
        this.isRecording.set(false);
        this.stopMicLevel();
      };
    }
  }

  startRecording(sharedMediaStream?: MediaStream | null): void {
    if (this.recognition && !this.isRecording()) {
      this.transcript.set('');
      this.liveTranscript.set('');
      this.recognition.start();
      this.isRecording.set(true);
      this.startMicLevel(sharedMediaStream);
    }
  }

  stopRecording(): string {
    if (this.recognition) {
      this.recognition.stop();
      this.isRecording.set(false);
      this.stopMicLevel();
    }
    return this.transcript();
  }

  speak(text: string): Observable<void> {
    return new Observable(observer => {
      if (!this.synthesis) {
        observer.next();
        observer.complete();
        return;
      }
      this.synthesis.cancel();
      this.isSpeaking.set(true);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.88;
      utterance.pitch = 1.05;
      utterance.volume = 1.0;
      utterance.lang = 'en-US';

      // Select best available voice
      const voices = this.synthesis.getVoices();
      const preferred =
        voices.find(v => v.name.includes('Google') && v.lang === 'en-US') ||
        voices.find(v => v.name.toLowerCase().includes('natural') && v.lang.startsWith('en')) ||
        voices.find(v => v.lang === 'en-US') ||
        voices.find(v => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;

      utterance.onend = () => {
        this.isSpeaking.set(false);
        this.speakEndSubject.next();
        observer.next();
        observer.complete();
      };
      utterance.onerror = (e) => {
        this.isSpeaking.set(false);
        observer.error(e);
      };

      this.synthesis.speak(utterance);
    });
  }

  stopSpeaking(): void {
    this.synthesis?.cancel();
    this.isSpeaking.set(false);
  }

  /** Emits once each time TTS finishes speaking */
  get speakEnd$(): Observable<void> {
    return this.speakEndSubject.asObservable();
  }

  /** Emits live (interim) transcript updates */
  get liveTranscript$(): Observable<string> {
    return this.liveTranscriptSubject.asObservable();
  }

  /** Emits finalized transcript segments */
  transcript$(): Observable<string> {
    return this.transcriptSubject.asObservable();
  }

  // ── Mic Level (for visualizer) ──────────────────────────────────────────
  private async startMicLevel(sharedMediaStream?: MediaStream | null): Promise<void> {
    this.stopMicLevel();

    try {
      let streamForAnalyser: MediaStream;

      if (sharedMediaStream?.getAudioTracks().length) {
        streamForAnalyser = sharedMediaStream;
        this.ownsMicStream = false;
      } else {
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamForAnalyser = this.micStream;
        this.ownsMicStream = true;
      }

      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      const source = this.audioContext.createMediaStreamSource(streamForAnalyser);
      source.connect(this.analyser);

      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.levelInterval = setInterval(() => {
        this.analyser!.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        this.micLevel.set(Math.min(100, Math.round(avg * 2)));
      }, 80);
    } catch {
      // mic access may already be granted through video stream
    }
  }

  private stopMicLevel(): void {
    if (this.levelInterval) {
      clearInterval(this.levelInterval);
      this.levelInterval = null;
    }
    if (this.ownsMicStream) {
      this.micStream?.getTracks().forEach(track => track.stop());
    }
    this.micStream = null;
    this.ownsMicStream = false;
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.analyser = null;
    this.micLevel.set(0);
  }

  get isSupported(): boolean {
    return !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
  }

  get isSynthesisSupported(): boolean {
    return !!window.speechSynthesis;
  }
}
