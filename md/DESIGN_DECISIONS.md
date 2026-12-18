# Design Decisions
Decisiones de diciembre 2026 prevalecen sobre conversaciones anteriores. Godot reemplazado por web desde cero; stack delegado. Runas verde 3/8, azul 5/8, rojo 7/8 reemplazadas por N + Accuracy. Mapa ramificado reemplazado por secuencia lineal. Compra Time ofrece 1–4, se obtiene solo 1 del Deck elegido. Regresar al Hall no termina partida: mantiene estado y Depth, cura HP y Curses. Solo salir por puerta consolida registro. Fracaso deja siluetas Seen, no elimina descubrimientos previos. Gold fuera de alcance. Traits únicos no obligatorios (reemplazado 2026-12-15: cada Hero y Monster tiene su habilidad pasiva propia). Bitácora solo colección por ahora. Game Session/Expedition son nombres provisionales. No hay reglas de balance adicionales aprobadas.

## 2026-12-15 — aprobadas por Rodrigo
- **Stack**: TypeScript strict + Vite + React + Vitest; arte en SVG generado por código; deploy a GitHub Pages con GitHub Actions. Detalle en TECHNICAL_ARCHITECTURE.
- **Etapa 1 = Combat Slice** (adelanta el combate al Hall). Alcance en ROADMAP.
- **AI provisional de Monsters (solo prototipo)**: cada Monster ataca con Attack Check al Hero vivo de menor Current HP. Desempate y orden de activación de Monsters: pendientes (propuesta en CONTENT_DESIGN).
- **Contenido de prueba**: lo propone Claude, marcado PROVISIONAL; no se implementa sin aprobación.
- **Entidades únicas**: ninguna entidad se repite en todo el juego. No puede haber dos instancias de la misma definición (por ejemplo, dos Skeletons). Aplica a Heroes, Monsters, Attachments, Traps, Curses y Treasures. Interpretación de trabajo: la unicidad es por Game Session; confirmar si se extiende más allá. Consecuencia técnica: cada definición tiene a lo sumo una instancia viva por Session, y los Decks y pools no tienen duplicados.
- **Contenido de prueba de Etapa 1 aprobado** (CONTENT_DESIGN), con el Encounter corregido para respetar la unicidad.
- **Habilidad pasiva propia** (Rodrigo, 2026-12-15): cada Hero y cada Monster tiene su propia habilidad pasiva. **Reemplaza** "Traits únicos no obligatorios". Las pasivas de cada entidad se definen como contenido y requieren aprobación.
- **Monsters en gris** (Rodrigo, 2026-12-15): el hue de todos los Monsters es siempre gris, así como cada clase de Hero tiene el suyo. Alcance exacto (marco o también figura): ver ART_DIRECTION.
- **Pasivas del contenido de prueba aprobadas** (Rodrigo, 2026-12-15): Shield Wall, Opportunist, Arcane Sight, Shepherd, Ravenous, Bone Rattle y Skitter (detalle en CONTENT_DESIGN).
- **Monsters con Attachments** (Rodrigo, 2026-12-15): los Monsters también pueden tener Attachments. Sus Modifiers y Triggers funcionan igual que en un Hero. Pendiente: ver OPEN_QUESTIONS.
- **Retratos: vuelta al UPA clásico** (Rodrigo, 2026-12-15): las ilustraciones de Heroes y Monsters vuelven al estilo UPA plano de la iteración anterior; se descarta el cartoon tipo Orc para retratos. Se mantienen las cartas de papel, los popovers y las ilustraciones de Attachments.
- **Cartas colapsables** (Rodrigo, 2026-12-15): solo una carta a la vez se muestra expandida; el resto aparece colapsado con la información más relevante.
- **Reglas de Attachments de Monsters** (Rodrigo, 2026-12-15):
  - Por defecto un Monster no tiene Attachments; solo los obtiene si algún efecto lo equipa.
  - Su carta muestra 5 lugares, igual que un Hero (los vacíos con borde punteado). Con más de 5, pendiente cómo expandirla.
  - La AI no activa Attachments activables: los Monsters solo atacan. Sus Attachments aportan Modifiers y Triggers.
  - Al morir, el Monster pierde todos sus Attachments, igual que un Hero. No hay botín.
  - Los Monsters de prueba no llevan Attachments.
- **Monsters siempre expandidos** (Rodrigo, 2026-12-15): las cartas de Monster se muestran siempre completas; solo los Heroes se colapsan (uno expandido a la vez).
- **Resolución paso a paso** (Rodrigo, 2026-12-15): cada acción se muestra en secuencia con pausas (quién actúa, a quién, cada intento, éxitos, daño, muertes, XP) en lugar de todo a la vez.
- **Registro como cajón lateral** (Rodrigo, 2026-12-15): el Registro se oculta o se muestra entero desde la derecha; al ocultarlo, las cartas se agrandan.
- **Menú principal y entrada de la cueva** (Rodrigo, 2026-12-15):
  - El juego abre en un menú principal con dos opciones: **Nueva partida** y **Ver Bitácora**.
  - Nueva partida lleva a la **entrada de la cueva** y asigna automáticamente un Hero con su Attachment inicial correspondiente.
  - **Attachment inicial sorteado por tipo** (Rodrigo, 2026-12-15): se sortea entre todos los Attachments del tipo de su clase (Warrior/Item, Rogue/Tactic, Mage/Spell, Cleric/Prayer), como dice GAME_RULES. El `startingAttachment` fijo del contenido de prueba solo se usa en el combate de prueba de Etapa 1.
  - La **Bitácora** tiene una pestaña por tipo de entidad (Heroes, Items, Tactics, Spells, Prayers, Monsters, Traps, Curses, Treasures). Las habilidades pasivas no tienen pestaña.
  - **Debug: revelar todo** (Rodrigo, 2026-12-17): botón de la Bitácora, rayado para distinguirlo de las acciones del juego, que muestra todas las entidades como Registered. Es solo una vista: no se guarda ni modifica el progreso, y al apagarlo cada entrada vuelve a su estado real. Dura mientras la pestaña esté abierta.
  - Cada pestaña muestra todas las entidades existentes: Registered en color, Seen como silueta (sombra), Unknown con signo de pregunta.

## 2026-12-17 — aprobadas por Rodrigo
- **XP inicial**: cada partida nueva empieza con 30 XP.
- **Máximo de Attachments de la Party**: 10 en total, sumando los de la Bag y los equipados por todos los Heroes.
- **Barra superior de la entrada de la cueva**: muestra Time (actual/máx.), Attachments de la Party (actual/10), Heroes de la Party (actual/5), XP y cantidad de descubrimientos nuevos.
- **Descubrimientos nuevos**: lo que se escribiría en la Bitácora como conocido si se saliera de la partida con éxito en ese momento, descontando lo que ya está registrado. Interpretación de trabajo: "ya escrito" = Registered; lo que está solo Seen de partidas anteriores sigue contando como nuevo.
- **Entrada de la cueva como escena interactiva**: en el centro, una ilustración donde cada objeto es a la vez dibujo y botón de una acción:
  - **Puerta de salida al exterior** (centro): dos hojas que se abren o cierran horizontalmente según el Time de la Party (abiertas del todo con Time 9, cerradas con 0). Hacer click es salir definitivamente: confirma, registra los descubrimientos en la Bitácora y termina la partida con éxito.
  - **Manivela** al lado de la puerta: gastar XP para ganar 1 Time (5 XP por 1 Time, según GAME_RULES). La puerta se abre un poco más.
  - **Escalera hacia abajo**: descender a las profundidades de la cripta. Los escalones se hunden en un pozo bajo el arco (la escalera baja, no sube).
  - **Cuatro objetos de Deck** (todavía no hacen nada): libro de hechizos (Spells), cofre del tesoro (Items), altar (Prayers) y, para Tactics, una mesa de mapas con una daga clavada (propuesta de Claude, a confirmar).
  - **Tablón de corcho** con carteles de Heroes buscados y aventuras: reclutamiento. Al hacer clic muestra 3 Heroes del pool, sin Attachment, y hay que elegir 1 para sumarlo a la Party: no se puede cancelar porque ya se reveló información (Rodrigo, 2026-12-17). **Attachment al elegir** (Rodrigo, 2026-12-18): el Attachment del mazo de su clase se le sortea al Hero recién cuando se lo elige, no al mostrar la oferta. Detalle en GAME_RULES (Inn).
- **Heroes abajo**: la Party se muestra en una fila horizontal abajo de todo, con las cartas en su vista colapsada (como en el combate).
- **Descender, provisional** (Rodrigo, 2026-12-17): mientras no exista la navegación por Rooms, la escalera lleva directo a la pantalla de combate, con la Party de la partida (su HP y sus Attachments). **Encounter provisional** (Rodrigo, 2026-12-17): 3 Monsters al azar entre los que todavía no se enfrentaron en la partida; si quedan menos de 3, salen los que queden, y sin ninguno la escalera se deshabilita. El combate de prueba del menú sigue con su Encounter fijo. Al ganar se vuelve automáticamente a la entrada de la cueva tras una pausa con el cartel de victoria. (Desde el 2026-12-18 la escalera lleva al mapa de descenso y al ganar se vuelve al mapa; ver abajo.) Si cae toda la Party, la partida fracasa (GAME_RULES) y se vuelve al menú.
- **Sin botón de abandonar** (Rodrigo, 2026-12-17): la entrada no tiene botón "Abandonar partida"; la única salida es la puerta de la cripta. En el combate de la partida tampoco hay botón de menú.

## 2026-12-17 — roster de Heroes (Rodrigo)
- **Roster del Excel**: se agregan los personajes del Excel de Rodrigo al pool de Heroes, con Stats y HP del Excel (HP 2–5). Detalle en CONTENT_DESIGN.
- **Nombres y habilidades originales**: los nombres de los Heroes y de sus habilidades se reemplazan por propios.
- **Conversión de dados de color a Checks + Accuracy**: verde 30 %, azul 50 %, rojo 70 %. Checks = suma de dados; Accuracy = promedio ponderado redondeado al múltiplo de 5 más cercano. Los colores son solo referencia para convertir contenido; los Checks se resuelven siempre con N y una sola Accuracy (GAME_RULES: Checks).
- **Multiclase**: cada Hero tiene una sola clase, la de su atributo más alto.
- **Zartoch**: queda uno solo y su habilidad se reemplaza (Coven, propuesta de Claude).
- **Habilidades sin equivalente**: las que dependen de Move, acciones "Turn", reclutamiento, cartas del Inn o de Decks, CM u otros jugadores quedan con el texto del Excel y sin implementación, con una nota. Se resolverán más adelante.

## 2026-12-18 — flujo de descenso y salida (Rodrigo)
- **Roca en la puerta de salida**: al empezar la partida la puerta está atascada por una roca y no se puede salir. Se va al volver al Hall después de haber descendido al menos una vez, con un mensaje que avisa que ya se puede salir o seguir descendiendo. Motivo: sin esto se podía crear una partida y salir enseguida, registrando el Hero inicial y su Attachment, y farmear así todo el roster y los mazos.
- **Terminología**: en el diagrama de Rodrigo, Inn = Hall (la entrada de la cueva), Tomb = la cueva y Crypt = Room. Confirma que la entrada de la cueva es el Hall.
- **Flujo de una Crypt**: Curses → Traps → Monsters → Treasures → Heal Party o Level Up Hero (uno de los dos) → Preparation Phase (reacomodar equipamiento) → seguir o volver al Inn. Detalle en GAME_RULES (Flujo de descenso).
- **Threat y Cryptmaster Event**: Threat 0–5, +1 por Crypt terminada; probabilidad T/5 de evento antes de la Crypt siguiente; tras un evento vuelve a 0. Se conserva al volver al Inn. La tirada se hace antes de cada Crypt, incluida la primera de cada descenso (la primera de la partida nunca dispara). Los eventos perjudican a la Party y cambian la dinámica de toda la Room.
- **Bank Treasure** = canjear el Treasure por XP en el momento (en la Crypt o en el Inn). **Equip Treasure** = equiparlo a un Hero o guardarlo en la Bag. Equipado tiene efecto propio (Rodrigo, 2026-12-18).
- **Draw Card**: dos modos, elegir 1 entre 1–4 cartas sorteadas o robar 1 directamente.
- **Vuelta al Inn**: cura total y elimina Curses automáticamente, sin XP por las Curses.
- **Muerte total**: termina la partida; nada queda descubierto (Registered), lo visto queda Seen.
- **Threat en pantalla**: la barra superior del Inn (entrada de la cueva) y de la Crypt (combate) muestra el Threat actual/5 con un ojo rojo (icono propuesto por Claude).
- **Sin huida**: no se puede huir de un combate.
- Todo lo anterior salvo la roca queda **documentado, no implementado**; se consulta antes de implementar cada parte.

## 2026-12-18 — mapa de descenso ramificado (Rodrigo, prototipo)
- **Propuesta**: Rodrigo pide prototipar un mapa de caminos que se bifurcan (género de mapas de nodos), con la Party bajando por una escalerita desde arriba y el mapa scrolleando hacia abajo sin fin. Los regresos al Inn, curar a los Heroes y subir de nivel son lugares del mapa, igual que las Crypts. Al resolver una Crypt se abren las salidas siguientes.
- **Revisa** la decisión anterior "Mapa ramificado reemplazado por secuencia lineal" y "Mapas ramificados históricos descartados" (ART_DIRECTION). Mientras Rodrigo no lo confirme, el mapa es un prototipo para evaluar; las reglas en GAME_RULES (Mapa de descenso) son interpretaciones de trabajo.
- **Orden dentro de una Crypt** (Rodrigo, 2026-12-18): una Crypt puede tener cualquier combinación de Encounters, pero siempre se resuelven en el mismo orden; los Monsters siempre se enfrentan todos juntos. Ejemplo: 1 Trap y 2 Monsters = primero la Trap, después los 2 Monsters juntos. Crypt y Room son sinónimos.
- **Forma del mapa** (Rodrigo, 2026-12-18): como máximo 2 o 3 opciones por paso; el árbol no puede crecer exponencialmente. Primero se implementó con tres carriles fijos; Rodrigo pidió después (2026-12-18) un mapa más variado, no homogéneo, con atajos y sin crecer exponencialmente: filas de 2 a 4 lugares, 1 a 3 salidas por lugar sin cruces y pasadizos que saltan una fila. Detalle en GAME_RULES (Mapa de descenso).
- **Encounters visibles** (Rodrigo, 2026-12-18): se aprueba la idea 1 de BRAINSTORMING: cada Crypt muestra su cantidad de Encounters, de un rango que crece al bajar. Reemplaza "cada incremento de Depth suma un Encounter".

## 2026-12-18 — pulido de registro y Bitácora (Rodrigo)
- **Registro**: los nombres de las entidades van en negrita y en el color de su carta (Hero según su clase, Monster gris).
- **Bitácora**: el detalle de la derecha se elige con click y queda fijo; el hover ya no lo cambia.
- **Nombres largos** en la carta de Hero o Monster: máximo 2 líneas, sin cortar palabras; si no entra, se achica la fuente lo mínimo necesario (se mide en pantalla, no se estima por cantidad de letras).
- **Pasiva centrada**: en la carta expandida, el nombre y el icono de la pasiva se centran juntos en su espacio.
- **XP del Monster abajo**: en la carta expandida, el XP pasa a un pie bajo los Attachments, como en los Treasures, para que se lea bien.
- **Distintivo de contenido creado por Claude** (Rodrigo, 2026-12-18): las cartas de entidad que generó Claude llevan un destello naranja de ocho puntas sobre disco de tinta en la esquina superior derecha, para diferenciarlas de las que sugirió Rodrigo. Marcadas: contenido de prueba de Etapa 1 (4 Heroes, 3 Monsters, 7 Attachments), los 120 Attachments de los mazos, los 30 Monsters del bestiario, el Generic Zombie y las 90 Traps, Curses y Treasures. Sin marca: los 65 Heroes del roster (Excel de Rodrigo, aunque Claude haya puesto nombres o habilidades, como Coven de Morvath), los Heroes levantados como No-muertos y los Cryptmaster Events. Las cartas de habilidad pasiva tampoco llevan marca. Lista en `CLAUDE_MADE` (`content/provisional.ts`).
- **Threat con flavour** (Rodrigo, 2026-12-18): la Cryptmaster Roll no se describe como "se tiró un dado". En la Crypt y en el cartel del evento se muestra una frase de ambientación según el Threat previo y si el Cryptmaster intervino; el tooltip del contador de Threat describe el ánimo del Cryptmaster y la probabilidad. La mecánica no cambia. Textos en `ui/threatFlavour.ts`.
- **Prioridad explicada en combate** (2026-12-18): cuando solo un Hero puede actuar (First Flame, Quickcast, Advanced Tactics), el panel lo dice con el motivo. Rodrigo lo reportó como bug ("solo me deja atacar con Ormund"): era First Flame funcionando, sin explicación en pantalla.
- **Popovers fijos** (bug, 2026-12-18): al expandir o colapsar una carta, el popover de un Attachment o pasiva quedaba visible porque el icono se desmontaba sin `mouseleave`. Ahora se cierra al cambiar la carta y al salir de ella.
- **Orden de combate confirmado** (Rodrigo, 2026-12-18): se mantiene la alternancia empezando por un Monster en cada ronda (salvo pasivas como First Flame). Se descartaron empezar con los Heroes y sortear quién arranca.
