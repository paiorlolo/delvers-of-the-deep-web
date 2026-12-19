# Brainstorming — ideas sueltas

Ideas de Rodrigo que todavía **no son decisiones**. Sirven para pensar y discutir; no implementar nada de acá sin consultar. Cuando una idea se aprueba, pasa a GAME_RULES.md / DESIGN_DECISIONS.md y se marca acá como "Aprobada → <doc>". Si abre preguntas concretas, se anotan en OPEN_QUESTIONS.md.

Formato: cada idea tiene la propuesta de Rodrigo tal cual y, aparte, notas y opciones de Claude (propuestas, no decisiones).

---

## 1. Número de Encounters visible en el mapa (2026-12-18) — Aprobada → GAME_RULES (Mapa de descenso)

**Idea de Rodrigo**: en el mapita, cada habitación (Crypt) muestra un número: la cantidad de Encounters que tiene. Ese número sale de un rango que crece a medida que se desciende. Por ejemplo, al principio oscila entre 2 y 3, después entre 2 y 4, luego entre 3 y 4, 3 y 5, y así sigue subiendo.

**Notas de Claude**:
- Choca con la regla vigente de GAME_RULES (Exploration): "cada incremento de Depth aumenta la cantidad de Encounters en uno; base pendiente". Esta idea la reemplazaría por un rango aleatorio que crece. Si se aprueba, hay que actualizar esa línea.
- El patrón del ejemplo alterna subir el máximo y subir el mínimo: 2–3, 2–4, 3–4, 3–5, 4–5, 4–6… Se puede escribir como `min = 2 + floor(paso / 2)`, `max = 3 + ceil(paso / 2)`, donde "paso" es cada cuántas Crypts (o Depth) sube el rango.
- A definir: ¿el rango sube por Crypt o por Depth? ¿Tiene techo? ¿El número muestra solo el total o también qué tipo de Encounters (Curses/Traps/Monsters/Treasures)?
- Mostrarlo antes de entrar le da al jugador información para decidir si seguir o volver al Inn, lo que encaja con la Preparation Phase.

---

## 2. Calidad del contenido por profundidad: bronce, plata, oro, platino (2026-12-18)

**Idea de Rodrigo**: hay que darle un incentivo a seguir descendiendo en vez de irse a la primera. Todo el contenido (Items, Tactics, Spells, Prayers, Treasures, Traps, Curses, Monsters, cualquier entidad) tiene una categoría: bronce, plata, oro o platino. Cuanto más se baja, más chances hay de encontrar las mejores. Oro y platino solo aparecen si se bajó mucho. Así completar la Bitácora se vuelve más difícil y hay que descender bastante para ver todo el contenido.

**Notas de Claude**:
- Responde a dos preguntas abiertas de OPEN_QUESTIONS (Bitácora): "rareza" y "exclusividad por Depth".
- La categoría puede funcionar como piso y como peso: cada tier tiene una profundidad mínima para aparecer y, una vez desbloqueado, su probabilidad crece con la profundidad (y los tiers bajos se vuelven menos probables, sin desaparecer).
- Para Traps, Curses y Monsters "mejor" significa más peligroso pero con más XP; para Attachments y Treasures, más poderoso o más valioso al canjear.
- A definir: ¿la profundidad que cuenta es la Crypt actual o el Depth máximo alcanzado? ¿Las cartas que se compran en el Inn (Draw Card / Buy Time) también dependen del Depth alcanzado, o solo lo que aparece en las Crypts? Sin eso, se podría completar la parte de Attachments sin bajar.
- La Bitácora podría mostrar el tier de cada entrada (borde de color) para que se note cuánto falta de cada categoría.

---

## 3. Cómo se encuentra el contenido: novedad sin agotar el juego (2026-12-18)

**Idea de Rodrigo**: pensar una forma interesante de encontrar las cosas, para no encontrarse siempre lo mismo y ver algo de contenido nuevo, pero que tampoco sea siempre nuevo, de forma que en una seguidilla de runs no se haya completado el juego entero.

**Opciones de Claude** (para discutir, se pueden combinar):
- **Mezcla controlada por Encounter**: al sortear contenido, una fracción fija sale de lo que todavía no está Registered y el resto de todo el pool. Por ejemplo, 1 de cada 4 sorteos prioriza lo no registrado. Garantiza novedad sin regalarla.
- **Bolsa por partida** (shuffle bag): al empezar cada Session se arma un subconjunto del pool (por ejemplo, un tercio de cada Deck y del Bestiary) y solo eso puede aparecer en esa partida. Cada run tiene su "temporada" y nunca se ve todo en una sola.
- **Peso por novedad que decae**: lo Unknown pesa más, lo Seen pesa normal y lo Registered pesa menos. Lo nuevo aparece más seguido, pero no siempre.
- **Techo por tier** (combina con la idea 2): oro y platino casi nunca se ven al principio, así que aunque los bronces se completen rápido, la Bitácora completa exige muchas runs profundas.
- **Anti-repetición corta**: no repetir una entidad que ya salió en las últimas N Crypts de la misma partida.
- Medir: con una simulación (tests) se puede estimar cuántas runs hacen falta para completar la Bitácora con cada opción y ajustar hasta llegar a un número objetivo.

---

## 4. Fórmula de balance para todo tipo de entidad (2026-12-19)

**Idea de Rodrigo**: hace falta una fórmula que permita balancear cualquier entidad (Monsters, Items y el resto de los Attachments, Traps, Curses, Treasures…): sus Stats, sus efectos, el XP que dan y su dificultad, teniendo en cuenta también su categoría (bronce, plata, oro, platino; idea 2). Sirve para que Rodrigo pueda diseñar entidades propias, que Claude le sugiera efectos y para determinar qué XP debe dar cada una, qué Stats debe tener, cuánta vida tienen los Monsters, etc.

**Notas de Claude**:
- Propuesta de enfoque: un **presupuesto de poder** (power budget) en una sola unidad común. Cada tier tiene un presupuesto (por ejemplo bronce 1×, plata 2×, oro 3,5×, platino 5×; números a calibrar) y cada parte de la entidad "cuesta" puntos: HP, Expected Hits de cada atributo (N × Accuracy) y cada efecto. El XP que da (o lo que vale canjearla) sale del presupuesto gastado.
- **Monsters**: una medida simple de peligro es HP × Expected Hits de Attack (cuánto aguanta por cuánto pega). En el bestiario de prueba, el XP actual ya sigue esa tendencia a ojo: los de 1 XP rondan 2–7 puntos (Bog Slime 4 HP × 0,6 = 2,4), los de 3 XP rondan 9–14 (Cave Troll 8 × 1,65 = 13,2). Hay excepciones (Giant Spider 12,4 da 2 XP; Wraith 6,6 da 2 XP por su pasiva), que la fórmula ayudaría a detectar.
- **Efectos y pasivas**: tabla de costo por pieza del motor, expresada en la misma unidad. Ejemplos: +1 N ≈ Expected Hits de un intento a la Accuracy del atributo; +5 % Accuracy ≈ N × 0,05; un dado de color ≈ su precisión; curar 1 HP por ronda ≈ 1 HP × rondas esperadas de combate; los efectos condicionales cuestan una fracción según qué tan seguido se cumplen.
- **Attachments y Treasures**: mismo presupuesto, pero del lado del jugador (más tier = más poder). Un Treasure equipado podría valer en XP al canjearlo lo mismo que su presupuesto, para que equiparlo o canjearlo sea una elección pareja.
- **Traps y Curses**: dificultad = Target Number frente a los éxitos esperados de una Party típica en ese atributo; XP según la probabilidad de fallar y la severidad de la penalidad.
- Cómo calibrarla: simular combates y Checks en tests (el motor ya resuelve Checks con probabilidades) para ajustar los costos hasta que entidades del mismo tier ganen o pierdan parecido contra una Party de referencia. Se podría sumar una herramienta en la Bitácora o un script que, dada una entidad, diga su tier, su XP sugerido y si está por encima o por debajo del presupuesto.
- A definir: ¿cuál es la Party de referencia contra la que se mide (cantidad de Heroes, Level, Attachments)? ¿El tier depende solo del presupuesto o también de la profundidad donde aparece? ¿El XP es exacto según la fórmula o se redondea a una escala fija (1, 2, 3, 5…)?

---

## 5. Rol de cada tipo: Items para el Hero, Treasures (reliquias) para la Party y la Crypt (2026-12-19)

**Idea de Rodrigo**: en general, los Items suman a los Stats o dan algún efecto pasivo para los ataques y demás, o para la supervivencia de la Party. Las reliquias o Treasures, en cambio, suelen afectar a toda la Party o a la jugabilidad dentro de la Crypt. Por ejemplo, un Treasure muy fuerte (oro o platino) podría permitir ver el contenido de las habitaciones siguientes: que una tiene 2 Traps, 1 Curse y 3 Monsters. Otros de menor categoría podrían permitir ver por lo menos si una habitación tiene Monsters o no.

**Notas de Claude**:
- Sirve de guía para la fórmula de la idea 4: el presupuesto de un Item se gasta en Stats y pasivas de un Hero; el de un Treasure, en efectos de Party o de exploración, que necesitan su propia tabla de costos (por ejemplo, información del mapa).
- Escalera posible de información por tier, de menor a mayor: bronce "¿hay Monsters?"; plata "qué tipos de Encounter hay, sin cantidades"; oro "cantidad de cada tipo en la habitación siguiente"; platino "cantidades en varias habitaciones hacia abajo". Encaja con la idea 1 (el mapa ya muestra el total de Encounters).
- Hoy los Treasures de prueba (`src/content/encounters.ts`) dan bonos de Stats a un Hero, igual que un Item. Si se aprueba, habría que rehacerlos con efectos de Party o de exploración.
- A definir: ¿el efecto funciona mientras el Treasure está equipado, en la Bag o en ambos? ¿Revelar el contenido obliga a sortear los Encounters de esas Crypts al revelarlos (hoy se sortean al entrar)? Equipado vs canjear por XP sigue siendo la elección (GAME_RULES: Loot Treasures).

---

## 6. Cryptmaster Event "Gravedad invertida" (2026-12-19)

**Idea de Rodrigo**: un Cryptmaster Event que sería algo como gravedad invertida (aunque temáticamente no tiene mucho sentido). Lo que hace es resolver los Encounters de la Crypt al revés: Treasures primero, después Monsters, y así.

**Notas de Claude**:
- Hoy el orden es Curses → Traps → Monsters → Treasures (`ENCOUNTER_ORDER` en `src/domain/crypt.ts`). Invertido queda Treasures → Monsters → Traps → Curses.
- Qué cambia en el juego: los Treasures llegan antes del combate, así que se pueden equipar y usar contra los Monsters de esa misma Crypt. A cambio, las Curses y Traps llegan al final, con la Party ya golpeada por el combate. Puede ser un evento bueno o malo según la Crypt, lo que lo hace interesante.
- Nombre en inglés, como el resto de los eventos: "Upside Down", "Reversed Gravity" o "Topsy-Turvy". Para que tenga más sentido temático se podría presentar como que el Cryptmaster "da vuelta la cripta" o "invierte el orden de las salas".
- Encaja con lo que ya existe: los eventos se aplican a la Crypt siguiente (GAME_RULES: Threat y Cryptmaster Roll), y el CryptScreen ya resuelve por una lista de orden, así que implementarlo sería invertir esa lista para esa Crypt.
- A definir: ¿afecta solo a la Crypt siguiente (como los demás eventos) o a varias? ¿Se muestra el orden invertido en el mapa o al entrar?

---

## 7. Traps futuras de Rodrigo (2026-12-19)

**Idea de Rodrigo** (al implementarlas son contenido de Rodrigo, **no** llevan el distintivo "creado por Claude"; ver content-origin):
- **Alarm Trap**: Check contra N; por cada fallido aparecen N Monsters (si la Crypt no tenía Monsters, se agregan).
- **Acid Beam**: Check contra N; si se falla, cada involucrado pierde un Attachment equipado.
- **Pitfall**: Check contra N; si se falla, la Party sale de la habitación sin resolver los Encounters que faltan y avanza a la habitación siguiente en una dirección al azar.
- **Portal desorientador**: Check contra N; si se falla, la Party sale de la habitación sin resolver los Encounters que faltan y aparece en otra habitación al azar de la misma fila.
- **Regreso bloqueado**: Check contra N; si se falla, los Regresos al Inn de los próximos 4 lugares se anulan y pasan a ser habitaciones comunes.
- **Agua envenenada**: Check contra N; si se falla, las Fuentes de curación de los próximos 4 lugares, en vez de curar, quitan 1 HP a cada Hero.
- **Confusion Trap**: si se falla, cada involucrado hace un ataque básico contra un Hero al azar de su propia Party.

**Notas de Claude**:
- "Check contra N" lo leo como el formato de Trap actual: atributo, participantes y Target Number. Falta elegir el atributo de cada una. "Por cada fallido" en Alarm Trap: ¿por cada éxito que faltó para llegar al Target Number, o por cada participante que no sacó ningún éxito?
- Pitfall y Portal necesitan definir: ¿los Encounters sin resolver se pierden (incluidos los Treasures)? ¿La Crypt cuenta como terminada para el Threat? "Dirección al azar" en Pitfall: ¿una de las salidas de esa Crypt elegida al azar en vez de por el jugador?
- "Próximos 4 lugares" en Regreso bloqueado y Agua envenenada: ¿4 filas hacia abajo o los 4 lugares alcanzables más cercanos? Como el mapa ya está generado, se podría marcar visualmente esos lugares (Inn tachado, fuente verde).
- Acid Beam: ¿el Attachment que se pierde lo elige el jugador o es al azar? ¿Las Curses cuentan?
- Confusion Trap se parece al evento Traitor (Hero ataca a Hero); se puede reusar esa pieza del motor.

---

## 8. Cryptmaster Events futuros de Rodrigo (2026-12-19)

**Idea de Rodrigo** (contenido de Rodrigo, sin distintivo de Claude):
- **Rewind**: antes de acceder a los Treasures de una habitación, después de matar a los Monsters, la habitación se vuelve a resolver desde el principio: de nuevo Traps, Curses y Monsters.
- **Expansor**: la siguiente habitación tiene +N de tamaño (+N Encounters).

**Notas de Claude**:
- Rewind: ¿los Encounters repetidos son los mismos (misma Trap, mismos Monsters revividos) o se sortean de nuevo? ¿Dan XP otra vez? Combina mal con Gravedad invertida (idea 6) si caen juntos; como el Threat vuelve a 0 al dispararse un evento, no deberían coincidir.
- Expansor: ¿N fijo (por ejemplo +2) o sorteado? El número del mapa debería actualizarse para que el jugador lo vea antes de entrar.

---

## 9. Heroes y Monsters pueden cambiar de bando (2026-12-19)

**Idea de Rodrigo**: tanto Heroes como Monsters pueden cambiar de bando. El motor tiene que permitir que en el bando de los Monsters haya Heroes (manejados por la IA) y que en la Party haya Monsters (capturados, invocados, etc.) manejados por el jugador.

**Notas de Claude**:
- Ya hay un caso parcial: Raise from the Dead levanta a un Hero muerto como Monster, pero lo convierte en un Monster nuevo (pasiva No-muerto). La idea pide algo más general: que el bando sea una propiedad de la unidad, separada de si es Hero o Monster.
- Implica, a definir: un Monster en la Party ¿usa Attachments, ocupa lugar en el tope de 5, recibe XP o Level, se cura en el Inn? ¿Al matar a un Hero enemigo se gana XP? ¿Un Hero que se pasa al otro bando vuelve al terminar la Crypt? Las pasivas que dicen "Heroes" o "Monsters" ¿se refieren al tipo o al bando?
- Es un cambio de arquitectura en el combate (hoy `combat.ts` separa Heroes y Monsters por tipo), así que conviene decidirlo antes de sumar más contenido que dependa de eso.
