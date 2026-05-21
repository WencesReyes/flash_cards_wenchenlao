# Lexi Cards

Angular 20 + PrimeNG flash-card app for memorizing English vocabulary, collocations, and phrasal verbs with a simplified SM-2 spaced-repetition schedule.

## Stack

- Angular 20 standalone components, Signals, and `rxResource`
- PrimeNG 20 components and PrimeIcons
- Express 5 API
- SQLite via `better-sqlite3`
- Web Speech API for in-browser audio, configurable as `en-US` or `en-GB`
- `pnpm` workspace

## Run locally

```bash
pnpm install
pnpm dev
```

The Angular dev server runs with `proxy.conf.json` and forwards `/api` to the Express server on port `3000`.

## Production-style run

```bash
pnpm install
pnpm build
pnpm serve:prod
```

The Express server serves the Angular build from `dist/lexi-cards/browser` when it exists.

## Data and progress

Card content lives in `server/data/decks.json`. Each card includes a source URL from Cambridge Dictionary or WordReference, an image URL, example sentence, English description, and Spanish translation. User progress is stored in `server/lexi-cards.sqlite`, which is intentionally ignored by git.

The simplified SM-2 schedule is implemented in `server/index.js`:

- Easy: longer interval and increased easiness
- More or less: medium interval and slight easiness reduction
- Hard: short interval and repetition reset

## Project context

Future agents and developers should start with:

- `docs/CONTEXT.md`
- `docs/ARCHITECTURE.md`
- `docs/DATA_AND_API.md`
- `docs/UX_FLOWS.md`
- `docs/FEATURE_GUIDE.md`
