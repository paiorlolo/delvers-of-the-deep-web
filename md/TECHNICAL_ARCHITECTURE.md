# Technical Architecture
Confirmado: web desktop, rewrite, prototipo, persistencia local, sin backend, estética y mecánicas en paralelo. Stack delegado a Claude: comparar opciones y justificar antes de elegir. React + TypeScript sin motor gráfico es una propuesta previa, no mandato.
Recomendaciones: separar dominio puro, presentación, comandos/flujo, contenido e infraestructura (RNG y persistencia). Definiciones estáticas separadas de instancias runtime; IDs estables para Bitácora. RNG inyectable/seedable para tests y simulaciones. Guardado local versionado, distinguir estado Session de progreso permanente; no asumir política de reanudación pendiente.
Motor extensible de Effects, Conditions, Triggers, Target Selectors, Modifiers y Events; evaluar composición antes de herencia. Debe admitir efectos complejos y sinergias, no imponer lista cerrada. Previews no mutan estado real. Históricamente Godot usaba Resources .tres, Character/Hero/Monster, Attachment y subtipos, Bonus con owner, clone(), Traits, Decorator, Event System, door_opening. Son referencias conceptuales, no requisitos ni código a portar.
Tests sugeridos: checks extremos 0/100%, Party Checks heterogéneos, alternancia desigual, muerte antes de activación, capacidad y requisitos, compra y descartes, Time máximo/fracaso, orden de Encounters, curación al Hall, estados de Bitácora y persistencia. Definir casos ambiguos con diseñador antes de fijar comportamiento.

## Stack (aprobado 2026-12-15)
El juego es por turnos y con mucha interfaz (tarjetas, paneles, tooltips, números, previews), sin física ni animación en tiempo real. Por eso conviene una UI declarativa sobre DOM/SVG antes que un motor de sprites.
- **TypeScript strict**: el motor de efectos y las definiciones de contenido se benefician mucho del tipado (uniones discriminadas para Effects/Triggers).
- **Vite**: build rápido y servidor de desarrollo; `base` configurado para GitHub Pages.
- **Vitest**: tests del dominio puro, sin navegador.
- **React** para la presentación: componentes para tarjetas y paneles, estado derivado del dominio vía `useSyncExternalStore`, sin librería de estado adicional.
- **Arte**: SVG generado por código (contornos orgánicos con jitter seedable, paletas planas, desregistro como offset de capa de color) y textura de papel/gouache con filtros SVG (`feTurbulence`) aplicados con moderación. Sin assets raster de terceros.
- **Deploy**: GitHub Actions compila y publica en Pages (reemplaza la publicación directa desde `main`).
Descartados: Phaser/Pixi (pensados para sprites y tiempo real, UI débil); Canvas puro (texto, layout y accesibilidad costosos); vanilla DOM sin framework (viable, pero la UI de tarjetas y paneles crece mucho y se vuelve difícil de mantener).

## Arquitectura (propuesta 2026-12-15; se valida en Etapa 1)
Capas (dependencias solo hacia adentro):
1. `content/`: definiciones estáticas con ID estable (`hero.warrior.xxx`, `att.item.xxx`), datos puros; cada una con `provisional: true` mientras no esté aprobada.
2. `domain/`: estado de Session y de combate, reglas puras y deterministas. Sin DOM, sin `Math.random`, sin `Date`.
3. `engine/effects/`: motor de efectos (ver abajo).
4. `app/commands`: comandos del jugador (`Attack`, `ActivateAttachment`, `ChooseHero`...) que se validan, se resuelven y emiten Events; el estado solo cambia por comandos.
5. `infra/`: RNG seedable (con estado serializable dentro del estado de juego), persistencia versionada (más adelante).
6. `ui/` y `art/`: React, kit de primitivas UPA y tokens de paleta.

Motor de efectos (composición, datos antes que herencia):
- **Stats derivados**: nunca se mutan los Stats base. `getStat(unit, attr)` = base + Modifiers activos (de Attachments, Curses, efectos temporales), aplicados por capas con orden determinista (p. ej. sumas a N, luego a Accuracy; clamp final según regla aprobada).
- **Modifier**: `{ source, target, attribute, field: 'N' | 'accuracy' | 'maxHp' ..., op, value, condition?, duration? }`.
- **Effect** (dato): `{ trigger, conditions[], target: TargetSelector, actions[] }`. Triggers: `passive`, `onActivate`, `onEvent(<tipo>)`. Las Actions son claves registradas en un registry (`dealDamage`, `heal`, `addModifier`, `modifyCheck`...): agregar un efecto nuevo es agregar un handler, no tocar el motor.
- **Events + interceptores**: el dominio emite Events (`CheckRequested`, `CheckRolled`, `DamageDealt`, `UnitDied`, `ActivationStarted`...). Los efectos reaccionan después (sinergias) o interceptan antes (modificar un Check antes de tirar). La cola de resolución tiene orden estable y un límite de profundidad contra bucles infinitos.
- **Escape hatch**: para efectos que no entren en el modelo declarativo, un handler en código con la misma interfaz, testeado individualmente.
- **Previews**: Expected Hits y distribución binomial calculados de forma analítica sobre Stats derivados; las simulaciones corren sobre una copia del estado con un RNG forkeado, nunca sobre el real.
- **Reglas pendientes como configuración**: valores todavía no definidos (Time por acción, Depth, etc.) viven en `domain/rules/config.ts`, enlazados a OPEN_QUESTIONS, y nunca se asumen en silencio.

## Implementación de Etapa 1 (2026-12-15)
Mapa de código: `src/content/provisional.ts` (definiciones), `src/domain/` (`rng`, `checks`, `combat`), `src/engine/` (`modifiers`: Stats derivados con desglose; `resolver`: registry de Actions, cola de Events y Triggers, límite de 256 Events por comando), `src/art/` (kit UPA), `src/ui/` (React).
Decisiones técnicas (no de diseño):
- Cada intento de un Check tira un d100; éxito si la tirada ≤ Accuracy. La UI muestra cada intento como ✓/✗ dibujado a pincel; el número de la tirada queda solo en el tooltip (decisión de Rodrigo, 2026-12-15).
- El estado de combate es inmutable hacia afuera: cada comando clona el estado (`structuredClone`) y devuelve uno nuevo. El RNG vive dentro del estado.
- Escenario fijo de 1920×1080 escalado con letterbox a la ventana (resolución mínima: pendiente).
- Textura de papel: ruido SVG (`feTurbulence`) en multiply sobre todo el escenario; bordes gouache con `feDisplacementMap` en los retratos.
- Sin fuentes externas: Georgia y Trebuchet MS del sistema (licencia de Germania One pendiente).
- Deploy: GitHub Actions (`.github/workflows/deploy.yml`) corre los tests, compila y publica `dist/`.
Comportamientos provisionales que dependen de preguntas abiertas (revisar al decidirlas):
- Un estado con el mismo ID no se acumula en la misma unidad (Marked no se apila). Ver "duración/stacking de efectos".
- Los requisitos de Attachments (Spell/Prayer) no se validan durante el combate porque no hay equipamiento; un test verifica que el loadout inicial los cumple con Stats base.


## Habilidades pasivas en el motor (2026-12-15)
- `PassiveDef` (en `domain/types.ts`) combina piezas declarativas, todas opcionales:
  - `incoming`: Modifiers sobre los Checks dirigidos a la unidad (Shield Wall, Skitter).
  - `outgoing`: Modifiers sobre los Checks propios si el objetivo cumple una condición (`damaged`, `hasStatus`).
  - `aura`: Modifiers sobre los Stats de los demás aliados vivos (Bone Rattle).
  - `triggers`: los mismos Triggers que los Attachments (Shepherd con `roundStarted`, Ravenous con `unitDied` filtrado por side).
- Los Stats derivados reciben la lista de unidades (`derivedStat(units, unit, attr)`, `checkStat(units, actor, attr, target)`) para poder calcular auras.
- Orden de Modifiers en un Check: Attachments propios → auras de aliados → pasiva condicional del actor → pasiva entrante del objetivo → estados del objetivo. N tiene piso en 0 y Accuracy clamp 0–100 %.
- Orden de Triggers por Event: unidades en orden de estado; en cada una, primero la pasiva y después los Attachments en orden de equipamiento. Las unidades muertas no disparan.
- `roundStarted` ahora dispara Triggers (antes se descartaba), incluso el de la ronda 1.
- Nueva Action `healLowestAlly` (empate al azar con el RNG del estado).
- Tests: un test por pasiva, más unicidad de iconos y de pasivas por entidad.


## Reproducción paso a paso en la UI (2026-12-15)
- El dominio sigue resolviendo cada comando de una vez. La UI (`ui/playback.ts`) guarda el estado previo y los Events nuevos, y muestra un estado proyectado (`project`) que aplica los Events de a uno.
- Cada Event tiene su pausa (`holdAfter`): un Check espera según su cantidad de intentos; daño, curación y estados ~1 s; ronda nueva 1,2 s.
- Mientras se reproduce no se aceptan órdenes y los Monsters no actúan; la pantalla de fin aparece al terminar la reproducción.
- Test: con 0 Events la proyección coincide con el estado previo; con todos, con el final.

## Pantallas, Session y Bitácora (2026-12-15)
- `ui/App.tsx` navega entre pantallas: `MainMenu`, `BitacoraScreen`, `EntranceScreen` y `CombatScreen` (el combate de prueba de Etapa 1, al que se llega desde un enlace discreto del menú). `ui/Stage.tsx` envuelve el escenario de 1920×1080.
- `domain/session.ts`: `createSession(seed)` elige el Hero al azar con el RNG seedable y después un Attachment al azar del tipo de su clase (`STARTING_TYPE`), Time 5 y Bag vacía. `partyUnits` convierte la Party en `Unit` para reutilizar las cartas del combate. `heroUnit`/`monsterUnit` (en `combat.ts`) crean las instancias runtime.
- `domain/shop.ts` (2026-12-18): compra de Attachments en el Inn (`drawAttachments`, `choosePurchase`, `placePurchase`; la compra pendiente vive en `SessionState.purchase`) y movimientos de la Bag (`equipFromBag`, `unequipToBag`). `heroBlocker` valida slot libre y requisito de Stats. UI: `ui/BagPanel.tsx` (contador de la barra y panel).
- `domain/bitacora.ts`: progreso permanente separado de la Session. `entries` guarda solo Seen/Registered por ID estable; ausente = Unknown. `markSeen`/`markRegistered` nunca bajan de estado. `catalog()` arma las pestañas desde el contenido.
- `infra/storage.ts`: la Bitácora se guarda en `localStorage` (`delvers.bitacora.v1`, con campo `version`); datos inválidos o de otra versión se descartan. El estado de Session no se guarda (reanudación pendiente).
- Tests nuevos (`domain/session.test.ts`): Hero inicial con un Attachment del tipo de su clase, sorteo que alcanza a todo el pool de ese tipo, determinismo por semilla, cobertura del pool, requisitos, estados que no retroceden y guardado/carga.

## Roster y piezas nuevas del motor (2026-12-17)
- Contenido: `content/roster.ts` (65 Heroes y sus pasivas), generado desde el Excel; `content/provisional.ts` une `HEROES = TEST_HEROES + ROSTER_HEROES`. El combate de prueba usa solo `TEST_HEROES`.
- Piezas declarativas nuevas de `PassiveDef`: `dice` (dados de color; scope self/others/all; por HP perdido, Items equipados u otros Mages; condición "solo"), `allyMaxHp`, `attackDamage`, `monsterAttackCap`, `cheatDeath`, `assist`, `actsFirst`, `extraActionAfterSpell`, `wardAllies`, `vengeance`, `ordersMonsters` y `unimplemented` (nota sin efecto).
- `ModifierLine.field` admite `dice` (con `diceAccuracy`) y `mult`. Orden en `finalize`: suma de N y Accuracy → clamp → dados (promedio ponderado, redondeo a 5) → multiplicador.
- `dealDamage(…, attack)`: tope por Attack de Monster → reducción de aliados (Check propio) → daño → Vengeance → muerte evitable (`cheatDeath`) → muerte. Events nuevos: `damagePrevented`, `deathAverted`, `maxHpChanged`.
- Turnos: `CombatState.priority` fuerza qué Hero actúa (First Flame al empezar la ronda; Quickcast tras un Spell) y `extraUsed` limita la acción extra a una por ronda. `activatableHeroes` es la fuente de verdad para la UI. `monsterAct` acepta `monsterUid` si hay un Hero con Command.
- Max HP de aliados: `withAllyMaxHp` lo suma al armar la Party (`partyUnits` y el combate de prueba) y guarda `hpBonus`; al morir quien lo da se resta. La Session guarda el HP sin bonus.
- Tests: `domain/roster.test.ts` (conversión de dados, cada habilidad implementada, retratos y emblemas únicos).

## Mapa de descenso (prototipo, 2026-12-18)
- `domain/descentMap.ts`: el mapa no se guarda nodo por nodo. `mapRows(seed, fila)` genera las filas en orden con un RNG por fila y las guarda en un cache por semilla (no cambian una vez generadas). Cada fila nueva elige su ancho (2–4) y arma las salidas como una escalera monótona de (0,0) a (n-1,m-1): en cada paso avanza el lugar de arriba, el de abajo o ambos, con tope de 3 salidas y sin salidas muy corridas; así no hay cruces y todos quedan conectados. Un pasadizo (`corridor`) tiene una sola salida y `openExits` lo atraviesa. Cada Crypt guarda `encounters` según `encounterRange(fila)`. El estado es `{ seed, current, resolved, path }`: `enterNode` solo acepta una salida abierta del nodo actual ya resuelto; `resolveNode` abre las salidas; `isReachable` recorre las salidas desde la Party.
- `domain/session.ts`: `SessionState.map` se crea en `enterMap` (semilla del RNG de la Session) y se conserva al volver al Inn. `winCrypt` suma XP, retira muertos y sube el Threat sin curar; `healParty` cura; `returnToInn` cura y quita la roca. `returnFromCombat` = `returnToInn(winCrypt(...))`.
- `ui/MapScreen.tsx` dibuja las filas hasta 6 debajo de la Party; `ui/SessionStats.tsx` es la barra de contadores compartida con la entrada.
- `domain/crypt.ts` (2026-12-18): `SessionState.crypt` guarda los Encounters ordenados, el paso actual y el resultado del último Check. `openCrypt` sortea con el RNG de la Session (`rollEncounters`); `rollCurse`/`assignCurse`, `rollTrap`, `winMonsters` y `takeTreasure` resuelven cada paso; al terminar, `raiseThreat` y `resolveNode`. Curses y Treasures ocupan slots: `getAttachment` los adapta (`type` `curse`/`treasure`, `maxHp`) para que el motor los lea como un Attachment. Las penalidades de Traps se guardan en `PartyMember.penalties` y llegan a `Unit.penalties` (Modifiers hasta el Inn). `returnToInn` quita Curses y penalidades. UI: `ui/CryptScreen.tsx`.
- Tests: `domain/descentMap.test.ts`, `domain/crypt.test.ts`.
