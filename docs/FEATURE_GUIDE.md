# Guia Para Nuevas Funcionalidades

## Antes De Cambiar Codigo

1. Revisa `docs/CONTEXT.md`.
2. Identifica si el cambio afecta contenido, progreso, UI o API.
3. Mantén versiones exactas en `package.json`; no usar `^` ni `~`.
4. Usa `pnpm`.
5. No agregar estilos inline; usa clases en CSS.

## Patrones Existentes

### Cargar Datos

Usa `FlashcardApiService` como fuente unica del frontend. Si agregas un endpoint:

1. Define el tipo en `src/app/core/models.ts`.
2. Agrega metodo en `src/app/core/flashcard-api.service.ts`.
3. Refresca resources con `api.refresh()` cuando cambie progreso.

### Componentes

Los componentes son standalone. Si agregas una pantalla:

1. Crea carpeta en `src/app/features/<feature>`.
2. Crea `.component.ts` y `.component.html`.
3. Registra ruta lazy en `src/app/app.routes.ts`.
4. Usa PrimeNG para controles.

### Estilos

Usa `src/styles.css` para clases compartidas. Evita crear estilos inline en templates. Si el estilo es muy especifico de una feature, aun asi prefiere una clase clara y reusable.

### Contenido De Cartas

Para agregar o editar decks:

1. Edita `server/data/decks.json`.
2. Mantén `id` estable para no perder progreso existente.
3. Cada deck debe tener maximo 20 cartas.
4. Cada carta debe tener `phrase`, `description`, `imageUrl`, `example`, `spanish`, `sourceUrl`.
5. Usa fuentes como Cambridge Dictionary o WordReference en `sourceUrl`.

Si una imagen remota falla, preferir asset local en `src/assets/cards`.

### Progreso

El progreso se guarda por `card_id`. Cambiar el `id` de una carta equivale a crear una carta nueva desde el punto de vista del progreso.

Para borrar progreso usa el endpoint existente:

```http
DELETE /api/decks/:deckId/progress
```

## Ideas De Features Futuras

### Historial De Sesiones

Actualmente el resumen vive en memoria. Para persistir historial:

- Crear tabla `study_sessions`.
- Crear tabla `study_session_reviews`.
- Guardar cada review con `session_id`.
- Exponer `GET /api/decks/:deckId/sessions`.

### Importador De Decks

Ruta sugerida: `/decks/import`.

Backend:

- Validar JSON con schema.
- Rechazar decks de mas de 20 cartas.
- Guardar en archivo o migrar decks a SQLite.

### Busqueda Y Filtros

Se puede agregar filtro por:

- Categoria.
- Complejidad.
- Estado de progreso.
- Cartas due.

El filtro actual por tipo esta en `DeckListComponent`.

### Practica Inversa

Nuevo modo: mostrar palabra/frase al frente y pedir descripcion o traduccion.

Sugerencia:

- Agregar query param `mode=reverse`.
- Reusar `StudySessionComponent`.
- Cambiar template segun mode.

### Autenticacion

Si se agregan usuarios:

- `card_progress` debe incluir `user_id`.
- El endpoint de reset debe borrar por `deck_id` y `user_id`.
- No mezclar progreso global con progreso por usuario.

## Checklist De Verificacion

Despues de cambios:

```powershell
pnpm build
```

Si el backend cambia:

```powershell
pnpm api
```

Probar endpoints principales:

```powershell
Invoke-RestMethod http://localhost:3000/api/decks
```

Si se toca progreso:

- Probar `POST /api/reviews`.
- Probar `DELETE /api/decks/:deckId/progress`.
- Confirmar que el detalle del deck refleja cambios tras `api.refresh()`.
