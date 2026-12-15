# Content Design
Pools: Heroes (Warrior, Rogue, Mage, Cleric), Items, Tactics, Spells, Prayers, Monsters, Traps, Curses, Treasures. Cada definición necesita ID estable y datos suficientes para su regla. Hero: clase, cuatro pares N/Accuracy, HP, Level inicial por definir. Monster: mismos atributos, HP, recompensa XP. Trap: atributo, participantes, restricciones opcionales, target, penalidad oculta, XP. Curse: target Holiness, efecto negativo, XP. Treasure: valor XP. Attachment: tipo, requisitos, efectos pasivos/activos y presentación. Campos concretos son propuesta de modelado.
Arte explorado: 5 Rogues (una mujer), 4 Clerics, 4 Warriors, 4 Mages, Sphinx, Kraken y otros Monsters. No constituyen roster final. No hay catálogo completo de Stats o efectos aprobado. Crear contenido de prueba explícitamente provisional para validar sinergias, previa aprobación.

## Contenido PROVISIONAL de Etapa 1 (aprobado 2026-12-15)
Contenido solo para validar el combate y el motor de efectos. No es roster ni balance final. Notación de atributos: N/Accuracy.

### Heroes (Party fija de prueba)
| ID | Clase | HP | Attack | Skill | Magic | Holiness | Starting Attachment |
|---|---|---|---|---|---|---|---|
| hero.test.warrior | Warrior | 8 | 3/70 | 1/50 | 0/0 | 1/50 | Broadsword |
| hero.test.rogue | Rogue | 6 | 2/70 | 3/75 | 0/0 | 1/40 | Low Blow |
| hero.test.mage | Mage | 5 | 1/50 | 1/50 | 3/70 | 0/0 | Spark |
| hero.test.cleric | Cleric | 7 | 2/60 | 0/0 | 0/0 | 3/70 | Mend |

### Monsters (Encounter de prueba: Ghoul + Skeleton + Crypt Rat; entidades únicas)
| ID | HP | Attack | Skill | Magic | Holiness | XP |
|---|---|---|---|---|---|---|
| mon.test.ghoul | 5 | 2/65 | 1/50 | 0/0 | 0/0 | 2 |
| mon.test.skeleton | 3 | 2/50 | 0/0 | 0/0 | 0/0 | 1 |
| mon.test.crypt_rat | 2 | 3/40 | 2/60 | 0/0 | 0/0 | 1 |

### Attachments
| ID | Tipo | Activación | Efecto | Prueba |
|---|---|---|---|---|
| att.test.broadsword | Item | Pasivo | +1 Attack N al portador | Modifier pasivo |
| att.test.low_blow | Tactic | Activable | Skill Check contra un Monster; cada éxito inflige 1 daño | Ataque con otro atributo |
| att.test.spark | Spell | Activable | Magic Check contra un Monster; cada éxito inflige 1 daño | Requisito Magic ≥ 1 |
| att.test.mend | Prayer | Activable | Holiness Check; cada éxito cura 1 HP a un Hero elegido (máx. Max HP) | Asignación de resultados |
| att.test.focus_amulet | Item | Pasivo | +10 % Accuracy de Magic al portador | Modifier sobre Accuracy |
| att.test.mark_prey | Tactic | Activable | Skill Check contra un Monster; con ≥ 1 éxito queda Marked hasta el fin del combate: todo Check que lo tenga como objetivo gana +10 % Accuracy | **Sinergia** (interceptor de Check) |
| att.test.vengeful_blessing | Prayer | Pasivo | Cada vez que muere un Monster, el portador cura 1 HP | **Sinergia** (Trigger por Event) |
Asignación inicial: cada Hero lleva su Starting Attachment; Focus Amulet en el Mage, Mark Prey en el Rogue y Vengeful Blessing en el Cleric.

### Micro-reglas de combate aprobadas (solo prototipo)
1. Una unidad muerta pierde sus activaciones pendientes; la alternancia sigue entre las vivas.
2. Los Monsters atacan al Hero vivo de menor Current HP y se activan en orden de aparición. Empate de menor HP: al azar (RNG seedable).
3. No se puede pasar: cada Hero ataca o activa un Attachment.
4. Los Attachments activables se pueden usar en cada activación, sin cooldown.
5. Accuracy derivada con clamp 0–100 %.
6. Victoria: todos los Monsters muertos (el XP se suma al morir cada uno). Derrota: toda la Party muerta.
