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
