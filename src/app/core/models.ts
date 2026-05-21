export type LinguisticType = 'Vocabulary' | 'Collocations' | 'Phrasal Verbs';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | null;
export type Accent = 'en-US' | 'en-GB';

export interface FlashCard {
  id: string;
  deckId: string;
  phrase: string;
  description: string;
  imageUrl: string;
  example: string;
  spanish: string;
  category: string;
  type: LinguisticType;
  sourceUrl: string;
}

export interface DeckProgress {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  unreviewed: number;
  due: number;
  memorized: boolean;
}

export interface Deck {
  id: string;
  name: string;
  category: string;
  type: LinguisticType;
  complexity: 'A2-B1' | 'B1-B2' | 'B2-C1';
  description: string;
  cardCount: number;
  progress: DeckProgress;
}

export interface CardProgress {
  cardId: string;
  difficulty: Difficulty;
  repetitions: number;
  intervalDays: number;
  easiness: number;
  dueAt: string | null;
  lastReviewedAt: string | null;
}

export interface StudyCard extends FlashCard {
  progress: CardProgress;
}

export interface DeckDetail extends Deck {
  cards: StudyCard[];
}

export interface ReviewPayload {
  deckId: string;
  cardId: string;
  difficulty: Exclude<Difficulty, null>;
}

export interface ReviewResult {
  progress: CardProgress;
  deckProgress: DeckProgress;
}

export interface ResetDeckProgressResult {
  deckId: string;
  progress: DeckProgress;
}

export interface SessionSummary {
  reviewed: number;
  easy: number;
  medium: number;
  hard: number;
}
