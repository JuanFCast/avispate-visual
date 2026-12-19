# Avíspate — guía para trabajar en este repo

Juego diario de agilidad visual sobre Celo (avispate.fun), listado en MiniPay
desde el 2026-12-03. Next.js 15 (app router) + wagmi/viem + Privy + Supabase.
El README explica el juego y la economía; aquí va lo que hace falta para
cambiar código sin romper nada.

⚠️ **Este repositorio es público.** Nada de claves, correos, códigos de
atribución ni wallets personales en archivos versionados.

## Reglas que no se rompen

- **`push` a `main` publica en producción** (Vercel). Nada de commit ni push
  sin que Juan lo pida. Los mensajes de commit van en inglés.
- **Ninguna dirección de wallet en pantalla, ni recortada.** Es regla de
  MiniPay y, desde 2026-12-19, de toda la app nueva. Los avisos de pago tienen
  versión sin dirección (`*_plain`).
- **No inventar cifras:** si un dato no se leyó (pozo, boletos, reloj), se
  muestra "…" o nada, nunca un número supuesto.
- El cobro, el contrato, el sorteo y la base de datos son terreno delicado:
  `lib/pay.ts`, `lib/pay-guard.ts`, `lib/lobby-cta.ts`, `lib/draw*.ts`,
  `contracts/`, `supabase/`. Un cambio de diseño no los toca.
- MiniPay congela contratos, firmas de método y dominio: cambiarlos exige
  volver a pasar su revisión.

## Comandos

```bash
npx next build                 # build de producción (también revisa tipos)
npx tsc --noEmit               # tipos (no hay ESLint configurado)
node scripts/verify-<x>.ts     # pruebas: se corren con node, NO con tsx
```

- Los 44 `scripts/verify-*.ts` son las pruebas. Se importan con extensión
  (`../lib/x.ts`) y una regla pura no puede vivir en un módulo que importe
  `next/server`. `verify-room-code.ts` falla ~1 de cada 537 corridas por azar:
  si falla solo él, repetir.
- `.claude/launch.json` tiene `avispate-prod` (`next start` en el puerto 3000,
  el único que acepta Privy). `next dev` es muy lento en esta máquina: probar
  sobre el build.
- `.next` viejo puede dejar tipos de páginas borradas: `tsc` falla con
  "Cannot find module app/…/page.js" hasta el siguiente build. No es el código.

## Idiomas

`lib/i18n/dictionary.ts`: `en` define las claves y `es` está obligado por el
tipo. **El inglés es el idioma por defecto** (base de MiniPay); se detecta en el
servidor (`Accept-Language` + cookie `avispate_lang`). Ninguna API devuelve
frases: devuelven códigos y la pantalla traduce.

## La boleta: inicio y resultado (2026-12-19)

Diseño **"B · Panal"**, elegido por Juan entre tres maquetas para subir la
conversión a pago (medida antes del cambio: **8,1 %** de los jugadores de cada
día pagaba tras su gratis, 11–18 dic; nerdos.fun ~57 %).

- `components/lobby/PrizeTicket.tsx` es **la misma pieza** en las dos
  pantallas: boleta de tinta con textura de panal, el pozo del mazo en una
  celda de miel, el reloj del cierre y los boletos en juego a los lados, una
  perforación, y el talón (`children`).
- Inicio (`DailyChallengeCard`): el selector de modos con el "?" del tutorial, la boleta con los
  mazos en celdas (`DeckSelector`), el botón y una línea debajo: la escala de
  boletos (`TicketLadder`, sale de `lib/draw-rules.ts`) si se paga, la nota de
  la gratis, o la frase del estado de `decideLobbyCta`.
- Resultado (`ResultsPanel`): medalla hexagonal con el promedio por carta,
  tiempo/errores/récord, la boleta con los boletos ganados (pagada) o los que
  habría ganado (gratis) y **"Jugar otra"** de un toque: mismo mazo, mismo
  `handleStart` que el inicio. Abajo "Cambiar de mazo" y "Ver ranking".
- `PlayButton` acepta `price`: el precio va en su ficha dentro del botón.
- **Regla de alto:** en 360×640 (mínimo de MiniPay), con cabecera y barra de
  abajo (que empieza en y = 570), el botón de jugar se ve sin scroll, también
  para un jugador nuevo. Medido: inicio 463–521 px (con el selector de modos),
  resultado 458–516 px, en es y en. Si algo crece encima del botón, volver a
  medir.

### Los dos modos arriba (`components/ModeSwitch.tsx`, 2026-12-19)

En la grabación del iPhone de Juan la Arena quedaba casi dos pantallas abajo,
debajo del ranking, y "se perdía". Ahora arriba del inicio y de `/arena` hay un
selector de dos pestañas, siempre a la vista: **Reto diario** — "Todos contra el
reloj" y **Arena** — "En vivo, contra otros". Los dos modos son contra otras
personas; lo que cambia es el cuándo (cada uno a su hora con el mismo mazo, o en
vivo en la misma mesa). El modo actual no es enlace; el otro sí. La tarjeta
ilustrada de la Arena sigue más abajo en el inicio.
- Se quitaron a propósito las luces y el acebo de la tarjeta del inicio (ocupaban
  alto). El gorro del logo y la nieve siguen.

### Cómo verificarlo con el botón de pago a la vista

Página temporal (`app/tmp-…/page.tsx`, **borrarla al terminar**) que antes de
`<GameShell/>` pinta un `<script>` con un `window.ethereum` falso:
`isMiniPay: true`, `eth_accounts` → una wallet de prueba, lecturas a forno, y
**toda firma rechazada con 4001** (`eth_sendTransaction`, `personal_sign`,
`eth_signTypedData*`, `wallet_sendCalls`…). Así se recorre el cobro hasta la
firma sin pagar ni escribir nada: la sesión de wallet solo se crea DESPUÉS de
un hash. Para ver el estado "ya usó la gratis" se intercepta `fetch` y se
responde `false` a `hasFreePlayToday(10, …)`, también dentro del `aggregate3`
de multicall3. Marcar en `localStorage` `avispate:how-to-play:v1` y
`avispate:draw-explainer:v1` para que no tapen la pantalla. Con el panel del
navegador oculto las animaciones no avanzan: terminarlas con
`document.getAnimations()` antes de la captura.

### Cómo medir la conversión

Eventos `Played(player, deck, toPot, commission, wasFree)` del `AvispatePot`;
el día UTC es la ronda. Por día: de las wallets con una gratis, cuántas tienen
una pagada después. Blockscout `getLogs` se cae por límite; funciona
`eth_getLogs` contra forno/drpc en tramos de 5000 bloques (Celo L2 hace un
bloque por segundo: timestamp = cabeza − diferencia de bloques).

## Intro navideña (`components/SplashFiestas.tsx`, `lib/season.ts`)

Rehecha el 2026-12-19 con la receta de TypeRush, después de medir cuadro a
cuadro una grabación del iPhone de Juan en MiniPay (59,4 fps):

- MiniPay tapa la app con su carga: fondo `#F1EFEE` y el logo centrado en la
  zona web (50 % / 50 %), que late entre 72 y 96 px. Empieza a irse a los
  1,92 s de abrir y ya no está a los 2,14 s, aunque la página haya cargado. La
  intro vieja arrancaba al pintar (~0,5 s) y se veía ya terminada.
- Tres tiempos (`data-splash`): `"1"` quieta, idéntica a esa carga (fondo y
  logo de 72 px); `"run"` cuando la página cargó (+250 ms) **y** pasaron
  `SPLASH_START_MIN_MS` = 2200 ms desde que se abrió la app (tope 7 s); `"out"`
  2,2 s después. `scripts/verify-season.ts` corre el script real del `<head>`
  con un reloj falso y fija ese orden.
- En `"run"` cae el gorro sobre el logo, el logo se aplasta al recibirlo y
  "¡Felices fiestas!" sube debajo, pequeño. El gorro (`public/navidad/gorro.webp`)
  está recortado del logo navideño sobre el MISMO lienzo de 256 px, así que en
  reposo queda justo en la cabeza.
- Lo que se mueve son `<span>`, nunca un `<svg>` (en iPhone Safari un `<svg>`
  animado solo cambia de opacidad). Nada se pausa y se reanuda
  (`animation-play-state`): las animaciones existen solo desde `"run"`.
- Si algo falla solo en el teléfono: pedir una grabación de pantalla y medir
  cuadro por cuadro ANTES de cambiar código (OpenCV en Python lee el .mp4; no
  hay ffmpeg en esta máquina).
