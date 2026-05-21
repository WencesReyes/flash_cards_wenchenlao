import { Component, OnInit, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { FlashcardApiService } from '../../core/flashcard-api.service';

@Component({
  selector: 'app-session-summary',
  imports: [ButtonModule, RouterLink, TagModule],
  templateUrl: './session-summary.component.html'
})
export class SessionSummaryComponent implements OnInit {
  readonly deckId = input.required<string>();
  private readonly api = inject(FlashcardApiService);
  readonly deck = this.api.currentDeck;
  readonly summary = this.api.sessionSummary;

  ngOnInit(): void {
    this.api.setDeck(this.deckId());
  }
}
