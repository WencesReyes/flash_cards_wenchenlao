import { Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { FlashcardApiService } from '../../core/flashcard-api.service';
import { SpeechService } from '../../core/speech.service';
import { Accent, ReviewPayload, StudyCard } from '../../core/models';

@Component({
  selector: 'app-study-session',
  imports: [ButtonModule, DialogModule, FormsModule, RouterLink, SelectButtonModule, TagModule],
  templateUrl: './study-session.component.html'
})
export class StudySessionComponent implements OnInit {
  readonly deckId = input.required<string>();
  private readonly api = inject(FlashcardApiService);
  private readonly router = inject(Router);
  readonly speech = inject(SpeechService);

  readonly deck = this.api.currentDeck;
  readonly loading = this.api.deckResource.isLoading;
  readonly cardIndex = signal(0);
  readonly flipped = signal(false);
  readonly showSpanish = signal(false);
  readonly showCompleteModal = signal(false);
  readonly sessionCards = signal<StudyCard[]>([]);

  readonly accentOptions: Array<{ label: string; value: Accent }> = [
    { label: 'en-US', value: 'en-US' },
    { label: 'en-GB', value: 'en-GB' }
  ];

  readonly studyCards = computed(() => this.sessionCards());

  readonly activeCard = computed<StudyCard | null>(() => this.studyCards()[this.cardIndex()] ?? null);

  constructor() {
    effect(() => {
      const deck = this.deck();
      if (!deck || this.sessionCards().length > 0) {
        return;
      }

      const dueCards = deck.cards.filter((card) => !card.progress.dueAt || new Date(card.progress.dueAt) <= new Date());
      this.sessionCards.set(dueCards.length > 0 ? dueCards : deck.cards.filter((card) => card.progress.difficulty !== 'EASY'));
    });
  }

  ngOnInit(): void {
    this.api.setDeck(this.deckId());
    this.api.resetSessionSummary();
  }

  toggleFlip(): void {
    this.flipped.update((value) => !value);
  }

  speakWord(event: MouseEvent, card: StudyCard): void {
    event.stopPropagation();
    this.speech.speak(card.phrase);
  }

  speakDescription(event: MouseEvent, card: StudyCard): void {
    event.stopPropagation();
    this.speech.speak(card.description);
  }

  toggleSpanish(event: MouseEvent): void {
    event.stopPropagation();
    this.showSpanish.update((value) => !value);
  }

  chooseDifficulty(difficulty: ReviewPayload['difficulty']): void {
    const card = this.activeCard();
    const deck = this.deck();
    if (!card || !deck) {
      return;
    }

    this.api.review({ deckId: deck.id, cardId: card.id, difficulty }).subscribe((result) => {
      this.api.recordSessionChoice(difficulty);
      this.api.refresh();

      if (result.deckProgress.memorized) {
        this.showCompleteModal.set(true);
        return;
      }

      this.nextCard();
    });
  }

  nextCard(): void {
    const nextIndex = this.cardIndex() + 1;
    if (nextIndex >= this.studyCards().length) {
      this.router.navigate(['/decks', this.deckId(), 'summary']);
      return;
    }

    this.cardIndex.set(nextIndex);
    this.flipped.set(false);
    this.showSpanish.set(false);
  }

  finishDeck(): void {
    this.showCompleteModal.set(false);
    this.router.navigate(['/decks', this.deckId(), 'summary']);
  }
}
