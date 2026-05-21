import { Injectable, signal } from '@angular/core';
import { Accent } from './models';

@Injectable({ providedIn: 'root' })
export class SpeechService {
  readonly accent = signal<Accent>('en-US');

  speak(text: string): void {
    if (!('speechSynthesis' in window)) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this.accent();
    utterance.rate = 0.92;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }

  setAccent(accent: Accent): void {
    this.accent.set(accent);
  }
}
