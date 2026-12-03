# Planning — habbit-tracker

Estado al 2026-12-03: en producción en https://habit.sito8943.com (Firebase Hosting,
`sito-focus-habit`). Objetivo: que la web sea la versión de escritorio de la app Android
FocusHabit (`mobile/FocusHabit`). Diseño: sistema de diseño
https://claude.ai/artifact/JeGmkQgD4axPYpVW8GKxxz y canvas de escritorio
https://claude.ai/artifact/Kyh39GjVpPwZ6qUPiTrto5. Una vista por PR.

## Hecho

- #8 logo e iconos, #10 títulos en Bebas Neue.
- #11 sito-auth, #12 Firebase Hosting, #13 API `servers/habits` (sin Supabase).
- #14 tokens + `@sito/ui`, #17 pantallas de auth, #16 modo invitado, #18 splash.
- #19 sidebar (como el del deck: highlight que se desliza, cajón en móvil) + vista Today a dos
  columnas (semana, progreso con heatmap, filas de hábitos, tarjeta del hábito elegido).

## Siguiente

1. Calendar según el canvas.
2. Detalle del hábito ("Open details" en la tarjeta de Today).
3. Diálogo Nuevo/editar hábito: botón "New habit" en la cabecera de Today; quitar el formulario
   rápido que hoy está bajo la lista.

## Después

- Al iniciar sesión, pasar los hábitos del modo invitado a la cuenta.
- Splash estático en `index.html` (antes de que cargue React).
- Funciones de la app móvil, en este orden:
  1. editar hábito y fecha de inicio;
  2. frecuencia (días de la semana, cada N días, veces por semana/mes) en rachas y progreso;
     hoy las rachas cuentan días seguidos para todos;
  3. tipo y meta: hábitos de dejar ("No sugar": días limpios, recaída), meta, rachas por tipo;
  4. iconos y categorías: icono propio en cada fila (hoy uno genérico), Today agrupado por
     categoría, ordenar ("Sort");
  5. ajustes (sección Settings en el sidebar).

## Pendientes de revisar

- **GitHub Actions en Node 20.** `actions/checkout@v4` y `actions/setup-node@v4` en
  `.github/workflows/ci.yml` avisan de que Node 20 está obsoleto (GitHub los fuerza a Node 24).
  Subir a la versión mayor que ya use Node 24 y revisar también
  `FirebaseExtended/action-hosting-deploy@v0`.
- **Heatmap en móvil.** Con 26 semanas no cabe y su scroll empieza por la semana más antigua;
  mostrar las recientes primero o menos semanas en pantallas estrechas.
- **Salir del modo invitado.** El deck tiene "Exit guest mode" aparte de "Sign in"; aquí los dos
  llevan a la misma pantalla y solo está "Sign in". Añadirlo solo si llegan a ser distintos.
- **Pie del sidebar.** El deck tiene copyright, novedades y enlaces legales; añadirlo cuando
  existan esas páginas.
