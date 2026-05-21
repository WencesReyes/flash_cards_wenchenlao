import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { Deck, DeckDetail, ResetDeckProgressResult, ReviewPayload, ReviewResult, SessionSummary } from './models';

@Injectable({ providedIn: 'root' })
export class FlashcardApiService {
  private readonly http = inject(HttpClient);
  readonly deckId = signal<string | null>(null);
  readonly sessionSummary = signal<SessionSummary>({ reviewed: 0, easy: 0, medium: 0, hard: 0 });

  readonly decksResource = rxResource<Deck[], void>({
    defaultValue: [],
    stream: () => this.http.get<Deck[]>('/api/decks')
  });

  readonly deckResource = rxResource<DeckDetail | undefined, { deckId: string | null }>({
    params: () => ({ deckId: this.deckId() }),
    stream: ({ params }) => params.deckId ? this.http.get<DeckDetail>(`/api/decks/${params.deckId}`) : of(undefined)
  });

  readonly decks = computed(() => this.decksResource.value());
  readonly currentDeck = computed(() => this.deckResource.value());

  setDeck(deckId: string): void {
    this.deckId.set(deckId);
  }

  review(payload: ReviewPayload) {
    return this.http.post<ReviewResult>('/api/reviews', payload);
  }

  resetDeckProgress(deckId: string) {
    return this.http.delete<ResetDeckProgressResult>(`/api/decks/${deckId}/progress`);
  }

  resetSessionSummary(): void {
    this.sessionSummary.set({ reviewed: 0, easy: 0, medium: 0, hard: 0 });
  }

  recordSessionChoice(difficulty: ReviewPayload['difficulty']): void {
    this.sessionSummary.update((summary) => ({
      reviewed: summary.reviewed + 1,
      easy: summary.easy + (difficulty === 'EASY' ? 1 : 0),
      medium: summary.medium + (difficulty === 'MEDIUM' ? 1 : 0),
      hard: summary.hard + (difficulty === 'HARD' ? 1 : 0)
    }));
  }

  refresh(): void {
    this.decksResource.reload();
    this.deckResource.reload();
  }
}
