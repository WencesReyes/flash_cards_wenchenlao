# Arquitectura

## Forma General

La app esta dividida en un frontend Angular y un backend Express pequeno. El frontend consume endpoints bajo `/api`; durante desarrollo Angular usa `proxy.conf.json` para reenviar esas llamadas a `localhost:3000`.

```mermaid
flowchart LR
  User["Usuario"] --> Angular["Angular + PrimeNG"]
  Angular --> Api["Express API"]
  Api --> Json["server/data/decks.json"]
  Api --> SQLite["server/lexi-cards.sqlite"]
  Angular --> Speech["Web Speech API"]
```

## Frontend

Angular usa componentes standalone y rutas lazy-loaded:

- `DeckListComponent`: muestra decks, filtros por tipo y progreso agregado.
- `DeckDetailComponent`: muestra cartas, metricas, boton de estudiar y reset de progreso.
- `StudySessionComponent`: maneja carta activa, flip, audio, traduccion y calificacion.
- `SessionSummaryComponent`: muestra conteo de elecciones de la sesion.

El servicio central es `FlashcardApiService`:

- `decksResource`: carga `/api/decks`.
- `deckResource`: carga `/api/decks/:deckId`.
- `deckId`: signal con el deck activo.
- `sessionSummary`: signal local para el resumen de la sesion actual.
- `review(...)`: guarda una dificultad por carta.
- `resetDeckProgress(...)`: borra progreso de un deck.
- `refresh()`: recarga lista y detalle.

El audio vive en `SpeechService`, que usa `window.speechSynthesis` y soporta `en-US` y `en-GB`.

## Backend

`server/index.js` hace tres trabajos:

1. Carga el contenido educativo desde `server/data/decks.json`.
2. Gestiona progreso de cartas en SQLite.
3. Expone endpoints REST y sirve el build Angular si existe.

La tabla SQLite principal es `card_progress`. No se guardan decks ni cards en SQLite por ahora; el contenido vive en JSON y el progreso en base de datos.

## Estado De Sesion

La cola de estudio se congela al iniciar `StudySessionComponent` con `sessionCards`. Esto evita que al elegir `HARD`, `MEDIUM` o `EASY` la carta desaparezca de la cola actual por cambios en `dueAt`. El progreso se actualiza en backend, pero el recorrido de la sesion actual permanece estable.

## Estilos

No hay estilos inline en templates. Los estilos globales y clases reutilizables viven en `src/styles.css`.

PrimeNG se configura en `src/main.ts` con el tema Aura.
