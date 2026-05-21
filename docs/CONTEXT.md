# Lexi Cards Context

Este documento es el punto de entrada para cualquier agente o desarrollador que vaya a agregar funcionalidades a Lexi Cards.

## Resumen Del Producto

Lexi Cards es una app web para memorizar palabras, collocations y phrasal verbs en ingles. El usuario elige un deck, estudia cartas una por una, escucha audio generado por el navegador y califica su recuerdo con tres niveles:

- `EASY`: intervalo largo.
- `MEDIUM`: intervalo medio.
- `HARD`: intervalo corto y reinicio de repeticiones.

El progreso se guarda por carta en SQLite. Si un deck se resetea, se eliminan todos sus registros de progreso y queda como si nunca se hubiera estudiado.

## Stack

- Angular `20.3.x`, standalone components.
- PrimeNG `20.4.0`.
- Angular Signals y `rxResource`.
- Express `5.2.1`.
- SQLite con `better-sqlite3`.
- Web Speech API para audio.
- `pnpm` con versiones exactas en `package.json`.

## Estructura Principal

- `src/app/app.routes.ts`: rutas lazy-loaded de las 4 pantallas.
- `src/app/core/models.ts`: contratos compartidos del frontend.
- `src/app/core/flashcard-api.service.ts`: cliente HTTP, resources, signals y acciones de progreso.
- `src/app/core/speech.service.ts`: wrapper de `SpeechSynthesis`.
- `src/app/features/decks`: listado de decks.
- `src/app/features/deck-detail`: detalle del deck, progreso y reset.
- `src/app/features/study-session`: flujo carta por carta.
- `src/app/features/session-summary`: resumen de sesion.
- `server/index.js`: API Express, SQLite y SM-2 simplificado.
- `server/data/decks.json`: contenido local de decks y cartas.
- `src/assets/cards`: assets locales de cartas.

## Pantallas

1. Lista de decks: `/`
2. Detalle/inicio de deck: `/decks/:deckId`
3. Sesion de estudio: `/decks/:deckId/study`
4. Resumen de sesion: `/decks/:deckId/summary`

## Comandos Manuales

Desde la raiz del proyecto:

```powershell
cd C:\Users\wence\Documents\projects\Codex
pnpm install
pnpm dev
```

Backend y frontend separados:

```powershell
pnpm api
pnpm start
```

Build:

```powershell
pnpm build
```

## Puertos

- API Express: `http://localhost:3000`
- Angular dev server: `http://localhost:4200`
- Produccion local: Express sirve `dist/lexi-cards/browser` si existe.

## Documentos Relacionados

- [Arquitectura](./ARCHITECTURE.md)
- [Datos y API](./DATA_AND_API.md)
- [Flujos de UX](./UX_FLOWS.md)
- [Guia Para Nuevas Funcionalidades](./FEATURE_GUIDE.md)
