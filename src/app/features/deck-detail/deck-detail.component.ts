import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { FlashcardApiService } from '../../core/flashcard-api.service';

@Component({
  selector: 'app-deck-detail',
  imports: [ButtonModule, DialogModule, ProgressBarModule, RouterLink, TagModule],
  templateUrl: './deck-detail.component.html'
})
export class DeckDetailComponent implements OnInit {
  readonly deckId = input.required<string>();
  private readonly api = inject(FlashcardApiService);
  readonly deck = this.api.currentDeck;
  readonly loading = this.api.deckResource.isLoading;
  readonly resetDialogVisible = signal(false);
  readonly resetting = signal(false);
  readonly memorizedPercent = computed(() => {
    const deck = this.deck();
    return deck ? Math.round((deck.progress.easy / deck.progress.total) * 100) : 0;
  });

  ngOnInit(): void {
    this.api.setDeck(this.deckId());
  }

  openResetDialog(): void {
    this.resetDialogVisible.set(true);
  }

  closeResetDialog(): void {
    if (!this.resetting()) {
      this.resetDialogVisible.set(false);
    }
  }

  resetProgress(): void {
    const deck = this.deck();
    if (!deck) {
      return;
    }

    this.resetting.set(true);
    this.api.resetDeckProgress(deck.id).subscribe({
      next: () => {
        this.api.refresh();
        this.resetDialogVisible.set(false);
        this.resetting.set(false);
      },
      error: () => {
        this.resetting.set(false);
      }
    });
  }
}
