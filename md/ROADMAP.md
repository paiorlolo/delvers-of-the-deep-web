# Roadmap — propuesta, no compromiso
1. Acordar stack y resolver preguntas bloqueantes; crear shell visual UPA y dominio testeable.
2. Implementar Checks, Heroes, HP, XP, Time, Hall, reclutamiento y compras con contenido de prueba.
3. Implementar motor de efectos y combate; validar sinergias y alternancia.
4. Implementar Rooms lineales, Curses, Traps, Monsters y Treasures, retorno y Depth.
5. Implementar extracción, fracaso, Bitácora de tres estados y persistencia local.
6. Playtesting, simulaciones de balance, pulido visual y expansión de contenido.
En cada etapa desarrollar UI y reglas en paralelo; registrar decisiones, no cerrar preguntas de diseño sin aprobación.

## Etapa 1 — "Combat Slice" (aprobada 2026-12-15)
Objetivo: prototipo jugable de un combate en una Room que valide en simultáneo el motor de efectos (riesgo técnico mayor) y la dirección artística UPA. Reordena el Roadmap: el combate (punto 3) se adelanta al Hall (punto 2), porque el Hall casi no se puede jugar sin reglas de entrenamiento, Decks y XP inicial que siguen pendientes.
Incluye:
- Proyecto TypeScript + Vite + Vitest, deploy a GitHub Pages con GitHub Actions.
- Dominio puro: Checks (N/Accuracy), Party Check, Expected Hits, RNG seedable, Heroes/Monsters, HP, muerte, XP por Monster.
- Combate: alternancia M/H con agotamiento de activaciones, orden de Heroes elegido por el jugador, Attack o activar Attachment, victoria/derrota.
- Motor de efectos v1: Modifiers pasivos, efectos activables, una sinergia por Trigger/Event.
- Contenido de prueba PROVISIONAL (marcado como tal), aprobado antes de usarse.
- UI UPA: tarjetas de Hero/Monster, iconos de atributos, HP, Attachments, visualización de tirada (intento por intento) y Expected Hits, log de combate.
- Tests de dominio (casos de TECHNICAL_ARCHITECTURE aplicables).
Excluye: Hall, Inn, compras, entrenamiento, Rooms múltiples, Curses, Traps, Treasures, Bitácora y persistencia.
**Estado (2026-12-15):** implementada y publicada. 26 tests de dominio. Pendiente: playtesting de Rodrigo y revisión visual.

## Menú principal, entrada de la cueva y Bitácora (2026-12-15)
**Estado:** implementado. Adelanta parte del punto 5 (Bitácora de tres estados y persistencia local de la Bitácora) y el inicio de Session del punto 2. Todavía faltan el Hall, el descenso, la extracción (que registra) y el guardado de la Session.
**2026-12-17:** barra superior de la entrada con Time, Attachments (x/10), Party (x/5), XP (empieza en 30) y descubrimientos nuevos.
**2026-12-17:** la entrada es una escena interactiva. Funcionan la manivela (5 XP → 1 Time) y la puerta de salida (extracción: registra en la Bitácora). La escalera lleva directo al combate de prueba con la Party de la partida; al ganar se vuelve sola a la entrada (provisional hasta la navegación por Rooms). Los 4 objetos de Deck están dibujados, sin acción todavía. Sin botón de abandonar: se sale por la puerta. La Party aparece abajo en cartas colapsadas.
**2026-12-17:** el tablón recluta: muestra 3 Heroes del pool en cartas completas (desde el 2026-12-18 sin Attachment: se sortea uno de su mazo al elegirlo); hay que elegir uno (sin cancelar) y se suma a la Party por 1 Time. Mazos de prueba: 30 Items, 30 Tactics, 30 Spells y 30 Prayers con icono propio.
**2026-12-17:** botón de debug en la Bitácora para revelar todas las entidades y volver al estado real (solo vista).
**2026-12-18:** roca en la puerta de salida: no se puede salir hasta descender al menos una vez y volver; al volver, un mensaje avisa que la roca ya no está. Flujo de descenso del diagrama de Rodrigo documentado en GAME_RULES (sin implementar). Threat visible en el Inn y en la Crypt; sube 1 por combate ganado (sin Cryptmaster Roll todavía).
**2026-12-18:** 30 Traps, 30 Curses y 30 Treasures de prueba con emblema y carta propios, visibles en la Bitácora. Desde el 2026-12-18 salen en las Crypts.
**2026-12-18:** Cryptmaster Roll antes de cada Crypt (d5 contra el Threat) y los 24 Cryptmaster Events de la lista de Rodrigo, con lecturas de trabajo en GAME_RULES y dudas en OPEN_QUESTIONS. Los eventos tienen pestaña Events en la Bitácora, con emblema y carta propios (rojo sangre), y la tira de pestañas tiene flechas para ciclar.
**2026-12-18:** compra de Attachments en el Inn: los 4 mazos de la escena venden por 1 XP (1 al azar) o 1 Time (dado 2–4, elegir 1); lo comprado se equipa o va a la Bag. La Bag (3) se abre desde la barra superior en el Inn, el mapa, la Crypt y el combate (en combate, solo lectura).
**2026-12-17:** bestiario de prueba: 30 Monsters con retrato, pasiva y emblema propios. Descender sortea 3 Monsters que todavía no se enfrentaron en la partida (regla provisional).

## Roster de Heroes (2026-12-17)
**Estado:** 65 Heroes del Excel en el pool con retrato y emblema propios; 19 habilidades implementadas (3 de ellas parcialmente) y el resto documentadas sin efecto. 77 tests.

## Mapa de descenso (prototipo, 2026-12-18)
**Estado:** prototipo jugable para evaluar (Rodrigo). Descender lleva al mapa; desde el 2026-12-18 cada Crypt sortea sus Encounters (Curses, Traps, Monsters y Treasures) y se resuelven en orden en su pantalla; al terminarla sube el Threat y se vuelve al mapa con las salidas abiertas; los lugares de curación y de Regreso al Inn funcionan; Subir de nivel no tiene efecto todavía. Pendientes en OPEN_QUESTIONS (Mapa de descenso).

**2026-12-18:** distintivo en la esquina de las cartas de entidad creadas por Claude (salvo Cryptmaster Events), para diferenciarlas de las sugeridas por Rodrigo.
