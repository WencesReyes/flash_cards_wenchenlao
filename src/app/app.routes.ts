import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/decks/deck-list.component').then((m) => m.DeckListComponent)
  },
  {
    path: 'decks/:deckId',
    loadComponent: () => import('./features/deck-detail/deck-detail.component').then((m) => m.DeckDetailComponent)
  },
  {
    path: 'decks/:deckId/study',
    loadComponent: () => import('./features/study-session/study-session.component').then((m) => m.StudySessionComponent)
  },
  {
    path: 'decks/:deckId/summary',
    loadComponent: () => import('./features/session-summary/session-summary.component').then((m) => m.SessionSummaryComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
