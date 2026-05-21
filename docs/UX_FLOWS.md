# Flujos De UX

## Lista De Decks

Ruta: `/`

Objetivo: el usuario escoge un deck antes de estudiar.

Muestra:

- Nombre del deck.
- Categoria semantica.
- Tipo linguistico.
- Complejidad.
- Cantidad de cartas.
- Progreso por dificultad: Easy, More or less, Hard, Unreviewed.
- Filtro por tipo.

Entrada principal:

- Boton `Open deck`.

## Detalle Del Deck

Ruta: `/decks/:deckId`

Objetivo: revisar contenido y estado antes de estudiar.

Muestra:

- Categoria y tipo.
- Descripcion.
- Lista de cartas.
- Dificultad actual por carta o `NEW`.
- Metricas del progreso.
- Cartas due hoy.

Acciones:

- `Back`: vuelve a lista.
- `Start study`: inicia sesion.
- `Reset progress`: abre modal de confirmacion y borra progreso del deck.

## Reset De Progreso

Desde el detalle del deck:

1. Usuario presiona `Reset progress`.
2. Aparece modal `Reset deck progress`.
3. Usuario confirma con `Reset pack`.
4. Frontend llama `DELETE /api/decks/:deckId/progress`.
5. Frontend ejecuta `api.refresh()`.
6. Todas las cartas vuelven a `NEW` y el progreso agregado vuelve a `unreviewed = total`.

Esta accion no borra cartas ni decks; solo progreso del usuario.

## Sesion De Estudio

Ruta: `/decks/:deckId/study`

Objetivo: repasar carta por carta.

Frente de carta:

- Imagen o asset.
- Descripcion en ingles.
- Boton para escuchar descripcion.

Reverso:

- Palabra o frase.
- Ejemplo en oracion.
- Boton para escuchar palabra.
- Boton para mostrar traduccion al espanol.

Controles:

- `Easy`
- `More or less`
- `Hard`
- Selector de acento `en-US` / `en-GB`

Comportamiento importante:

- Click en carta alterna entre frente y reverso.
- La cola de sesion se congela al cargar el deck.
- Elegir dificultad guarda progreso pero no reordena ni elimina cartas de la sesion actual.
- Si todo el deck queda en `EASY`, aparece modal de deck memorizado.

## Resumen

Ruta: `/decks/:deckId/summary`

Muestra conteos de la sesion actual:

- Reviewed
- Easy
- More or less
- Hard

Nota: este resumen es local de la sesion actual en memoria, no una tabla historica persistida.
