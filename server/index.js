import cors from 'cors';
import Database from 'better-sqlite3';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT ?? 3000);
const dbPath = process.env.SQLITE_PATH ?? path.join(__dirname, 'lexi-cards.sqlite');
const dataPath = path.join(__dirname, 'data', 'decks.json');
const decks = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const db = new Database(dbPath);

app.use(cors());
app.use(express.json());

db.exec(`
  CREATE TABLE IF NOT EXISTS card_progress (
    card_id TEXT PRIMARY KEY,
    deck_id TEXT NOT NULL,
    difficulty TEXT,
    repetitions INTEGER NOT NULL DEFAULT 0,
    interval_days INTEGER NOT NULL DEFAULT 0,
    easiness REAL NOT NULL DEFAULT 2.5,
    due_at TEXT,
    last_reviewed_at TEXT
  );
`);

const progressByCard = db.prepare('SELECT * FROM card_progress WHERE card_id = ?');
const deleteProgressByDeck = db.prepare('DELETE FROM card_progress WHERE deck_id = ?');
const upsertProgress = db.prepare(`
  INSERT INTO card_progress (card_id, deck_id, difficulty, repetitions, interval_days, easiness, due_at, last_reviewed_at)
  VALUES (@cardId, @deckId, @difficulty, @repetitions, @intervalDays, @easiness, @dueAt, @lastReviewedAt)
  ON CONFLICT(card_id) DO UPDATE SET
    difficulty = excluded.difficulty,
    repetitions = excluded.repetitions,
    interval_days = excluded.interval_days,
    easiness = excluded.easiness,
    due_at = excluded.due_at,
    last_reviewed_at = excluded.last_reviewed_at
`);

function toCamelProgress(row, cardId, deckId) {
  return {
    cardId,
    deckId,
    difficulty: row?.difficulty ?? null,
    repetitions: row?.repetitions ?? 0,
    intervalDays: row?.interval_days ?? 0,
    easiness: row?.easiness ?? 2.5,
    dueAt: row?.due_at ?? null,
    lastReviewedAt: row?.last_reviewed_at ?? null
  };
}

function getProgress(cardId, deckId) {
  return toCamelProgress(progressByCard.get(cardId), cardId, deckId);
}

function getDeck(deckId) {
  return decks.find((deck) => deck.id === deckId);
}

function flatCards(deck) {
  return deck.cards.map((card) => ({
    ...card,
    deckId: deck.id,
    category: deck.category,
    type: deck.type
  }));
}

function deckProgress(deck) {
  const now = Date.now();
  const progressItems = deck.cards.map((card) => getProgress(card.id, deck.id));
  const easy = progressItems.filter((item) => item.difficulty === 'EASY').length;
  const medium = progressItems.filter((item) => item.difficulty === 'MEDIUM').length;
  const hard = progressItems.filter((item) => item.difficulty === 'HARD').length;
  const unreviewed = progressItems.filter((item) => item.difficulty === null).length;
  const due = progressItems.filter((item) => !item.dueAt || Date.parse(item.dueAt) <= now).length;

  return {
    total: deck.cards.length,
    easy,
    medium,
    hard,
    unreviewed,
    due,
    memorized: easy === deck.cards.length
  };
}

function publicDeck(deck) {
  return {
    id: deck.id,
    name: deck.name,
    category: deck.category,
    type: deck.type,
    complexity: deck.complexity,
    description: deck.description,
    cardCount: deck.cards.length,
    progress: deckProgress(deck)
  };
}

function calculateSm2(previous, difficulty) {
  let repetitions = previous.repetitions;
  let intervalDays = previous.intervalDays;
  let easiness = previous.easiness;

  if (difficulty === 'EASY') {
    repetitions += 1;
    easiness = Math.min(3, easiness + 0.15);
    intervalDays = repetitions === 1 ? 4 : repetitions === 2 ? 9 : Math.round(intervalDays * easiness * 1.8);
  }

  if (difficulty === 'MEDIUM') {
    repetitions += 1;
    easiness = Math.max(1.7, easiness - 0.05);
    intervalDays = repetitions === 1 ? 2 : Math.max(2, Math.round(intervalDays * 1.4));
  }

  if (difficulty === 'HARD') {
    repetitions = 0;
    easiness = 2;
    intervalDays = 1;
  }

  const now = new Date();
  const dueAt = new Date(now);
  dueAt.setDate(now.getDate() + intervalDays);

  return {
    difficulty,
    repetitions,
    intervalDays,
    easiness,
    dueAt: dueAt.toISOString(),
    lastReviewedAt: now.toISOString()
  };
}

app.get('/api/decks', (_request, response) => {
  response.json(decks.map(publicDeck));
});

app.get('/api/decks/:deckId', (request, response) => {
  const deck = getDeck(request.params.deckId);
  if (!deck) {
    response.status(404).json({ message: 'Deck not found' });
    return;
  }

  response.json({
    ...publicDeck(deck),
    cards: flatCards(deck).map((card) => ({
      ...card,
      progress: getProgress(card.id, deck.id)
    }))
  });
});

app.post('/api/reviews', (request, response) => {
  const { deckId, cardId, difficulty } = request.body;
  const deck = getDeck(deckId);
  const card = deck?.cards.find((item) => item.id === cardId);

  if (!deck || !card || !['EASY', 'MEDIUM', 'HARD'].includes(difficulty)) {
    response.status(400).json({ message: 'Invalid review payload' });
    return;
  }

  const previous = getProgress(cardId, deckId);
  const next = {
    cardId,
    deckId,
    ...calculateSm2(previous, difficulty)
  };

  upsertProgress.run(next);

  response.json({
    progress: getProgress(cardId, deckId),
    deckProgress: deckProgress(deck)
  });
});

app.delete('/api/decks/:deckId/progress', (request, response) => {
  const deck = getDeck(request.params.deckId);
  if (!deck) {
    response.status(404).json({ message: 'Deck not found' });
    return;
  }

  deleteProgressByDeck.run(deck.id);

  response.json({
    deckId: deck.id,
    progress: deckProgress(deck)
  });
});

const browserDist = path.join(__dirname, '..', 'dist', 'lexi-cards', 'browser');
if (fs.existsSync(browserDist)) {
  app.use(express.static(browserDist));
  app.get('*splat', (_request, response) => {
    response.sendFile(path.join(browserDist, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`Lexi Cards API listening on http://localhost:${port}`);
});
