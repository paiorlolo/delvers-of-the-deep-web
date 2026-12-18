# Open Design Questions
No resolver silenciosamente. Priorizar las que bloqueen la siguiente implementación.
- ~~XP inicial~~ (resuelto 2026-12-17: 30), Level inicial, incrementos y máximo de Level, HP al entrenar.
- Time de descenso/avance y fórmula de regreso; cuándo se puede comprar Time; resolución al llegar a cero durante acciones.
- Depth inicial, incremento al volver a descender, cantidad inicial y distribución de Encounters; límite de Monsters (5 histórico).
- Decks: reposición, (duplicados: resuelto, no existen; ver DESIGN_DECISIONS), descarte, agotamiento, distribución de dado 1–4; ~~reclutas con Starting Attachment o no~~ (resuelto 2026-12-17: sí, uno del mazo de su clase; desde el 2026-12-18 se sortea al elegirlo, no en la oferta), reemplazo (duplicados: resuelto, no existen).
- Equipamiento: timing de intercambio, capacidad llena, Curse obligatoria sin slot, Treasure ocupa slot o no, Bag llena, requisitos por Stats base o modificados y pérdida de requisito.
- Combate: AI/orden de Monsters, acciones especiales, activación de muertos, pasar turno, timing y asignación de resultados, duración/stacking de efectos.
- Traps: cantidad exacta vs máxima de participantes, falta de elegibles, penalidades y XP; Curses: recompensas y efectos.
- Treasures: valores, canje, descarte. ~~Curación al Hall: confirmar recuperación total~~ (resuelto 2026-12-18: cura total y quita Curses sin XP).
- Bitácora: qué significa visto (ofertas no elegidas, contenido no resuelto), rareza, desbloqueos, anti-farming (parcial 2026-12-18: roca en la puerta hasta el primer descenso), exclusividad por Depth. Guardado/reanudación de Session y política de reset.
- Catálogo de contenido, balance, stack, nomenclatura definitiva y assets.

## Detectadas en revisión del 2026-12-15 (Claude)
Contradicciones o ambigüedades encontradas al cruzar documentos. Ninguna está resuelta.
- **Depth vs Room**: no queda claro si avanzar a la siguiente Room incrementa Depth o si Depth solo cambia al descender desde el Hall. Afecta la cantidad de Encounters por Room y el costo de regreso.
- **Hall: "abrir puerta" vs "salir definitivamente"**: GAME_RULES lista ambas acciones. ¿Son la misma acción (extracción) o "abrir puerta" es otra cosa?
- **Límite de Monsters vs Encounters crecientes**: si cada Depth suma un Encounter, ¿qué pasa cuando habría más de 5 Monsters (límite histórico)?
- **Accuracy modificada**: los modificadores pueden llevar Accuracy fuera de 0–100 % o fuera de múltiplos de 5. ¿Clamp, redondeo, o los efectos solo usan múltiplos de 5?
- **N negativo**: ¿un modificador puede bajar Potential Hits por debajo de 0? (propuesta técnica: piso en 0).
- **Reactivación de Attachments**: "no se consumen al activar"; ¿pueden activarse en cada activación del Hero, o hay cooldown o límite por combate?
- **Pasar activación**: ¿un Hero puede no hacer nada?
- **Muerte antes de activar**: ¿un Monster o Hero muerto antes de su activación pierde su activación? ¿Se recalcula la alternancia M/H?
- **Bag en combate**: ¿se puede intercambiar entre Bag y slots durante el combate? Implementado (2026-12-18): la Bag se puede mirar en combate pero no intercambiar; fuera del combate sí.
- **Starting Hero vs requisitos**: un Mage o Cleric aleatorio con Magic/Holiness N = 0 no podría usar su Starting Attachment. Restricción de contenido o regla.
- **Capacidad de Attachments** "posiblemente vinculada a Level": ¿5 fijo para el prototipo?
- **Compra con Time con Time = 1**: comprar puede llevar Time a 0 dentro del Hall. ¿Fracaso inmediato o se permite?
- **Time máximo 9**: ¿canjear XP por Time estando en 9 está prohibido o se pierde?
- **UI 1920×1080**: ¿resolución mínima soportada y si se escala (letterbox) o es responsive?

## Attachments de Monsters (2026-12-15)
- ~~Cantidad de slots, AI, muerte y contenido de prueba~~: resueltas el 2026-12-15 (ver DESIGN_DECISIONS).
- ¿Cómo se muestra un Monster con más de 5 Attachments? Hoy la carta agrega lugares extra (Rodrigo: "veremos cómo expandirlo").
- ¿Qué efectos hacen que un Monster se equipe Attachments? Todavía no hay ninguno definido.

## Menú, entrada de la cueva y Bitácora (2026-12-15)
- ~~Attachment inicial: fijo o aleatorio~~: resuelta el 2026-12-15, se sortea por tipo (ver DESIGN_DECISIONS).
- **¿El Hero inicial cuenta como visto?** Implementado provisionalmente: al empezar la partida, el Hero inicial y su Attachment quedan Seen en la Bitácora. Forma parte de "qué significa visto".
- **¿Qué muestra una entrada Seen?** Implementado: silueta y nombre; sin Stats ni efecto. ¿Se oculta también el nombre?
- ~~**Entrada de la cueva vs Hall**~~ (resuelto 2026-12-18: la entrada es el Hall, que el diagrama llama Inn). Desde el 2026-12-17 la entrada reúne las acciones del Hall (reclutar, comprar, canjear Time, descender, salir). Interpretación de trabajo: la entrada **es** el Hall; confirmar. Entrenar todavía no tiene objeto en la escena.

## Barra de la entrada (2026-12-17)
- **Máximo 10 Attachments vs capacidades anteriores**: con 5 slots por Hero y Bag de 3, 5 Heroes llegarían a 28. ¿El tope de 10 reemplaza a la Bag de 3 o conviven (la Bag sigue limitada a 3 dentro del total)? ¿Qué pasa al llegar a 10 con un Treasure o una Curse obligatoria (¿las Curses cuentan para el tope?)?
- **Descubrimientos nuevos**: ¿cuentan las entidades ya Seen de partidas anteriores? Implementado: sí, solo se descuentan las Registered.

## Escena de la entrada (2026-12-17)
- **Objeto de Tactics**: implementado como mesa de mapas con una daga clavada (propuesta de Claude). Confirmar o reemplazar.
- **Manivela con Time 9**: queda deshabilitada (no se canjea) mientras no se decida si se prohíbe o se pierde el Time (ver "Time máximo 9" arriba). También queda deshabilitada con menos de 5 XP.
- **Entrenar**: ¿qué objeto de la escena lo representa?
- **Reclutamiento (implementación provisional)**: con Time 1 el tablón queda bloqueado, como la compra con Time 1 (pendiente). Los Heroes ofrecidos quedan Seen, y el Attachment sorteado al reclutar también; los no elegidos vuelven al pool y pueden salir en otra oferta. Un Hero o Attachment que estuvo en la Party (vivo o muerto) no vuelve a salir. El Time se paga al elegir; como no se puede cancelar, da lo mismo que pagarlo al abrir. Confirmar estos criterios.
- **Bestiario de prueba (2026-12-17)**: los 30 Monsters nuevos salen en los Encounters de Descender con la regla provisional de 3 al azar no enfrentados (Rodrigo, 2026-12-17). Sigue pendiente la regla definitiva (cantidad según Depth, distribución, límite de 5 Monsters). Unyielding (Crypt Knight) puede esquivar la muerte en cada caída, igual que Second Breath.
- **Mazos de prueba**: 120 Attachments provisionales (30 por tipo) armados solo con efectos que el motor ya tiene. Varios repiten mecánica con otros valores; no son contenido final ni están balanceados.
- **Volver del combate (implementación provisional)**: al ganar se suma el XP del combate, los Heroes muertos salen de la Party con sus Attachments y los sobrevivientes se curan del todo (como en el regreso al Hall). Los Monsters enfrentados quedan Seen y cuentan como descubrimientos. Descender no consume Time todavía. Desde el 2026-12-17 cada descenso sortea 3 Monsters no enfrentados (ver DESIGN_DECISIONS), así que se respeta la unicidad por Session.

## Roster de Heroes (2026-12-17)
- **Habilidades sin implementar** (Rodrigo: "lo resolveremos más adelante"): Move, acciones "Turn", cartas del Inn, CM y otros jugadores o Parties, descartar Attachments, reclutamiento y Rooms. La lista completa está en CONTENT_DESIGN (columna "Implementada").
- **Elección de objetivo** en habilidades de combate (Nyssa Fen, Osric Mildhand, Penitent, Squire Hob, Malric the Cruel, Acolyte Teodor, Brother Calix): ¿elige el jugador o una regla automática (por ejemplo, la de Shepherd: el de menos HP)?
- **Corvin the Herald**: ¿qué son "sus dados verdes" en el sistema de Checks?
- **Craven**: ¿qué significa huir del combate (volver al Hall con toda la Party)?
- **Rowan Blackfox**: ¿el jugador elige qué intentos repetir?
- **Hollis Spellbreaker**: los Treasures solo dan XP, así que la habilidad no tiene efecto. Hay que rediseñarla.
- **Father Lucian Vell**: usar un Prayer y un Spell en la misma acción contradice "ataca o activa un Attachment".
- **Heroes de prueba en el pool**: siguen junto al roster (Warrior, Rogue, Mage, Cleric). ¿Se quitan del pool de Nueva partida?
- **Balance**: con HP 2–5 un Hero solo contra el Encounter de prueba (Ghoul 5 HP, Skeleton y Crypt Rat) suele caer rápido.
- **Interpretaciones de trabajo**: Lone Zealot cuenta solo a los Heroes vivos del combate; Ward of Faith tira por cada daño recibido, también para Ansel; Second Breath se puede repetir en cada caída; Quickcast da la acción extra solo si la acción fue un Spell.

## Flujo de descenso (2026-12-18)
Surgen del diagrama y las respuestas de Rodrigo (GAME_RULES: Flujo de descenso). Ninguna está resuelta.
- ~~**Threat entre descensos**~~ (resuelto 2026-12-18: se conserva al volver al Inn). Cryptmaster Roll antes de cada Crypt, también la primera de cada descenso (resuelto 2026-12-18).
- ~~**Cryptmaster Events**: catálogo~~ (resuelto 2026-12-18: lista de 24 de Rodrigo; ver la sección propia abajo).
- **Heal Party vs Level Up Hero**: ¿Heal Party cura del todo y quita Curses? ¿Level Up cuesta XP o es gratis? ¿Qué mejora el Level (pendiente desde antes)?
- **Bank Treasure**: XP por Treasure (¿valor propio de cada uno?). ¿Un Treasure equipado ocupa slot y cuenta para el tope de 10 Attachments?
- ~~**Draw Card**: ¿cuál de los dos modos cuesta XP y cuál Time?~~ (resuelto 2026-12-18: 1 XP roba 1 al azar; 1 Time tira para ver 2–4 y elegir 1).
- **Roca**: ~~huir de un combate~~ (resuelto 2026-12-18: no se puede huir de un combate). Sigue abierto: ¿volver al Inn sin haber terminado ninguna Crypt cuenta como "haber descendido"? Implementado: hoy volver del único combate de Descender quita la roca.
- **Craven** (roster): su habilidad habla de huir del combate, lo que choca con la regla nueva. ¿Se reemplaza la habilidad?
- **Time**: costo de Open Crypt, de seguir a la próxima y de volver al Inn (ya pendiente arriba).

## Mapa de descenso (2026-12-18)
Prototipo de la propuesta de Rodrigo. Ninguna está resuelta; el prototipo usa las interpretaciones de GAME_RULES (Mapa de descenso).
- **¿Reemplaza a la secuencia lineal de Rooms?** Y si es así, ¿Heal Party / Level Up dejan de ser una elección después de cada Crypt (diagrama) y pasan a ser solo lugares del mapa?
- **Volver al Inn**: ¿solo desde un lugar de Regreso al Inn (prototipo) o también desde la Preparation Phase de cualquier Crypt (diagrama)?
- **Volver a descender**: ¿la Party sigue desde donde volvió al Inn (prototipo) o empieza un mapa nuevo desde arriba? ¿Qué pasa con Depth?
- ~~**Depth vs fila del mapa**: ¿la cantidad de Encounters de una Crypt crece con la fila?~~ (resuelto 2026-12-18: sí, rango que sube al bajar). Abiertas: cada cuántas filas sube el rango (hoy 3) y si tiene techo. ~~Composición~~ (resuelto 2026-12-18: al azar; ver Crypts con Encounters aleatorios). ¿Se muestra en el mapa solo el total o también el tipo?
- **Pasadizos**: frecuencia (hoy 30 % de las filas desde la fila 3) y si el atajo tiene algún costo o riesgo.
- **Información visible**: ¿se ve antes de entrar qué Encounters tiene una Crypt? ¿El Cryptmaster Event se anuncia en el mapa?
- **Mezcla de lugares**: frecuencia de cada tipo (hoy ~55 % Crypts y 15 % de cada descanso), si dos descansos pueden ir seguidos (hoy no) y desde qué fila aparece el Inn (hoy 3).
- **Fuente de curación**: ¿cura todo el HP (prototipo)? ¿Quita Curses, y con o sin XP?
- **Subir de nivel**: depende de las reglas de Level (pendientes desde antes). ¿Elige el jugador qué Hero sube?
- **Time**: ¿cuesta moverse por el mapa o entrar a un lugar?
- **HP entre Crypts**: el prototipo no cura al ganar una Crypt. Confirmar.

## Traps, Curses y Treasures de prueba (2026-12-18)
Contenido provisional (CONTENT_DESIGN). Ninguna está resuelta; el contenido usa estas interpretaciones de trabajo.
- ~~**¿Un Treasure equipado tiene efecto?**~~ (resuelto 2026-12-18: sí, mientras está equipado; ver GAME_RULES). Sigue abierto: rediseñar Hollis Spellbreaker con esta regla.
- **Participantes de una Trap**: el número se lee como "hasta N" o "exactamente N" (sigue abierto). Con restricción de clase, ¿qué pasa si no hay Heroes elegibles?
- **Penalidades de Trap**: se usaron daño, Modifier negativo hasta volver al Inn, perder Time y perder XP. ¿Perder XP puede dejar la Party en negativo? ¿Perder Time puede llevarlo a 0 (fracaso)?
- **Curses**: efectos solo de Stats y Max HP. ¿Quién elige qué Hero recibe la Curse (jugador o azar)? ¿Hay otra forma de quitarla, que sí dé su XP? ("no ganan su xp eliminándolas de esta forma" sugiere que sí.)
- **Valores**: TN, XP y efectos son una primera pasada sin balance.

## Crypts con Encounters aleatorios (2026-12-18)
Rodrigo pidió que cada Encounter de una Crypt sea al azar Monster, Trap, Curse o Treasure, resuelto en orden, y que el Threat suba 1 por Crypt. Lo implementado usa estas interpretaciones de trabajo (GAME_RULES: Crypt con Encounters aleatorios). Ninguna está confirmada.
- **Pesos del sorteo**: hoy 25 % cada tipo. ¿Más Monsters que el resto? ¿Puede haber Crypts sin Monsters?
- ~~**Qué se ve antes**~~ (resuelto 2026-12-18: no se muestran los Encounters futuros, solo que hay algo después).
- **Curse**: elige el jugador quién la recibe; se asigna aunque el Hero no tenga slots libres; ¿cuenta para el tope de 10 Attachments? (hoy sí cuenta en el contador, pero no impide recibirla).
- **Trap**: "hasta N" participantes; sin elegibles fracasa sola; perder Time no baja de 1 (evita el fracaso por Time, pendiente); habilidades de combate (p. ej. esquivar la muerte) no actúan en Traps.
- **Treasure**: ocupa slot y cuenta para el tope de 10; desde la Bag no tiene efecto. Bank en el Inn todavía no está implementado.
- ~~**Threat**: sigue con tope 5 y sin Cryptmaster Roll, así que no baja.~~ (2026-12-18: Cryptmaster Roll implementada.)

## Cryptmaster Events (2026-12-18)
Rodrigo pasó la lista de 24 eventos y pidió implementarlos. Lo implementado usa las lecturas de GAME_RULES (Cryptmaster Events). Ninguna está confirmada salvo lo dicho por Rodrigo.
- ~~**Frecuencia**~~ (resuelto 2026-12-18: cada vez en toda la Crypt; Regeneration y The Dead Live, una vez).
- **Duración y aviso**: el evento dura la Crypt que se abre y se anuncia al entrar. ¿Se debería ver antes, en el mapa?
- **Repetición**: el evento se sortea entre los 24 cada vez; ¿se evita repetir el mismo en la Session?
- **Breath Weapon**: "roll one monster's magic dice": se usa el Monster con más Magic. ¿O el que va a atacar (muchos tienen Magic 0)?
- **Darkfate's Allegiance**: "7B" se leyó como 7 dados azules. ¿La curación puede salvar al Monster de morir (implementado)?
- **King's Hoard**: "the party immediately gains the attached treasure": como no se puede huir, todos los Treasures se saquean igual al final; el efecto real es el bonus de Stats en los Monsters. ¿Al matar al Monster se debería resolver su Treasure en ese momento?
- **Dungeon Plans**: se leyó como perder el mejor Treasure a cambio del peor de la Crypt. Confirmar quién elige y qué pasa con el de la Party.
- **Dwarven Doors**: "loses X time": se usó 1 Time. ¿Cuánto? ¿Volver al Inn cuenta como "haber descendido" para la roca? (hoy sí, como cualquier regreso).
- **Planned Strike**: el Cryptmaster manda todo al Hero con más Attack. ¿Otro criterio (el de menos HP ya es la AI normal)?
- **Traitor y Hex** no tienen nombre en la lista (números 9 y 22); nombres provisionales de Claude.
- **Traitor**: ¿cada ronda (implementado) o solo una vez? ¿A quién ataca?
- **Entrapment**: ¿el atrapado también queda fuera de las Traps? ¿Con un solo Hero no tiene efecto?
- **Reanimation / Raise from the Dead**: XP de un Hero no-muerto (hoy 2) y si conserva su pasiva (hoy no). Generic Zombie: Stats provisionales.
- **Advanced Tactics**: ¿el orden al azar es por turno (implementado) o se sortea al empezar la ronda y se muestra?

## Compra de Attachments (2026-12-18)
Lecturas de trabajo de Claude al implementar la compra en el Inn (GAME_RULES: Compra de Attachments y Bag). A confirmar.
- **Cartas descartadas**: las no elegidas en la compra con Time ¿vuelven al mazo o se pierden en la Session? Implementado: se pierden (los Attachments son únicos y quedan Seen).
- **Cancelar**: se puede cancelar al elegir el modo; una vez pagado, no (como el tablón).
- **Dado 2–4**: uniforme (1/3 cada resultado).
- **Sin lugar**: con la Bag llena y ningún Hero que pueda llevarlo, la compra queda bloqueada. ¿Debería poder descartarse algo para hacer lugar?
- **Requisito**: se mira con los Stats modificados actuales (no los base) al equipar; qué pasa si después se pierde el requisito sigue pendiente.

## Quién empieza el combate (2026-12-18)
GAME_RULES dice que las activaciones alternan empezando por un Monster (salvo pasivas como First Flame). Rodrigo comentó que "en combate contra monstruos siempre juegan primero los monstruos". ¿Se mantiene la regla o cambia (empiezan los Heroes, o se sortea)? Pendiente de su respuesta; no se cambió nada.
