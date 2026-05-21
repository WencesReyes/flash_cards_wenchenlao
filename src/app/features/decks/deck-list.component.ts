import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { FlashcardApiService } from '../../core/flashcard-api.service';
import { LinguisticType } from '../../core/models';

@Component({
  selector: 'app-deck-list',
  imports: [ButtonModule, CardModule, FormsModule, ProgressBarModule, RouterLink, SelectModule, TagModule],
  templateUrl: './deck-list.component.html'
})
export class DeckListComponent {
  private readonly api = inject(FlashcardApiService);
  readonly typeFilterOptions: Array<{ label: string; value: LinguisticType | 'All' }> = [
    { label: 'All types', value: 'All' },
    { label: 'Vocabulary', value: 'Vocabulary' },
    { label: 'Collocations', value: 'Collocations' },
    { label: 'Phrasal Verbs', value: 'Phrasal Verbs' }
  ];
  readonly selectedType = signal<LinguisticType | 'All'>('All');

  readonly loading = this.api.decksResource.isLoading;
  readonly decks = computed(() => {
    const decks = this.api.decks();
    const selectedType = this.selectedType();
    return selectedType === 'All' ? decks : decks.filter((deck) => deck.type === selectedType);
  });

  memorizedPercent(total: number, easy: number): number {
    return total === 0 ? 0 : Math.round((easy / total) * 100);
  }
}
