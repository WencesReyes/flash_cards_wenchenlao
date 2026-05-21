# Datos Y API

## Decks

Los decks viven en `server/data/decks.json`. Actualmente hay 10 decks y cada deck tiene 6 cartas, por debajo del limite funcional de 20 cartas por deck.

Cada deck tiene:

```ts
{
  id: string;
  name: string;
  category: string;
  type: "Vocabulary" | "Collocations" | "Phrasal Verbs";
  complexity: "A2-B1" | "B1-B2" | "B2-C1";
  description: string;
  cards: Card[];
}
```

Cada carta tiene:

```ts
{
  id: string;
  phrase: string;
  description: string;
  imageUrl: string;
  example: string;
  spanish: string;
  sourceUrl: string;
}
```

En las respuestas API, el backend agrega `deckId`, `category`, `type` y `progress` a cada carta.

## Progreso SQLite

Tabla: `card_progress`

Campos:

- `card_id`: id unico de carta.
- `deck_id`: id del deck.
- `difficulty`: `EASY`, `MEDIUM`, `HARD` o `NULL`.
- `repetitions`: repeticiones acumuladas.
- `interval_days`: intervalo calculado.
- `easiness`: factor simplificado.
- `due_at`: proxima fecha de repaso.
- `last_reviewed_at`: ultima fecha de revision.

Si no existe fila para una carta, se considera nueva:

```ts
{
  difficulty: null,
  repetitions: 0,
  intervalDays: 0,
  easiness: 2.5,
  dueAt: null,
  lastReviewedAt: null
}
```

## SM-2 Simplificado

La logica esta en `calculateSm2(previous, difficulty)` dentro de `server/index.js`.

- `EASY`: suma repeticion, sube `easiness`, usa intervalo inicial de 4 dias, luego 9, luego crecimiento largo.
- `MEDIUM`: suma repeticion, baja un poco `easiness`, usa intervalo inicial de 2 dias y crecimiento medio.
- `HARD`: reinicia `repetitions` a 0, pone `easiness` en 2 e intervalo de 1 dia.

## Endpoints

### `GET /api/decks`

Devuelve lista de decks con progreso agregado.

Uso en frontend:

- `FlashcardApiService.decksResource`
- Pantalla: lista de decks

### `GET /api/decks/:deckId`

Devuelve detalle de deck con cartas y progreso por carta.

Uso en frontend:

- `FlashcardApiService.deckResource`
- Pantallas: detalle, sesion y resumen

### `POST /api/reviews`

Guarda una calificacion de dificultad.

Body:

```json
{
  "deckId": "travel-vocabulary",
  "cardId": "travel-vocab-itinerary",
  "difficulty": "EASY"
}
```

Respuesta:

```ts
{
  progress: CardProgress;
  deckProgress: DeckProgress;
}
```

### `DELETE /api/decks/:deckId/progress`

Resetea el progreso completo de un deck. Borra todas las filas de `card_progress` con ese `deck_id`.

Respuesta:

```ts
{
  deckId: string;
  progress: DeckProgress;
}
```

Despues de llamar este endpoint, el frontend debe ejecutar `api.refresh()`.

## Imagenes

Las cartas pueden usar URLs remotas o assets locales. Para assets locales, guardar en:

```text
src/assets/cards/
```

Ejemplo actual:

```text
/assets/cards/luggage.svg
```
