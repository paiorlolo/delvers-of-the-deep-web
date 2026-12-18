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
Asignación inicial del combate de prueba: cada Hero lleva su Starting Attachment; Focus Amulet en el Mage, Mark Prey en el Rogue y Vengeful Blessing en el Cleric. En una Nueva partida el Attachment inicial no es este: se sortea entre los del tipo de la clase (DESIGN_DECISIONS 2026-12-15).

### Mazos de prueba (2026-12-17)
Rodrigo pidió 30 Items, 30 Tactics, 30 Spells y 30 Prayers "para poder hacer mejores pruebas". Están en `src/content/decks.ts` (PROVISIONAL), generados por un script que deriva el texto de cada carta de su efecto. Usan solo piezas del motor existentes:
- **Pasivos**: +/− N o Accuracy de uno o varios atributos del portador (a veces con contrapartida).
- **Activables**: daño por éxito (1 o 2), curación por éxito a un Hero elegido, y estados con mínimo de éxitos: sobre un Monster (los Checks contra él ganan N o Accuracy), sobre un Hero (los Checks contra él pierden N o Accuracy, o su próximo Attack tira el doble de N), o daño más estado.
- **Disparadores**: al empezar cada ronda o cuando muere un Monster o un Hero, cura al portador o al Hero vivo con menos HP.
- Los Spells piden Magic N ≥ 1 y las Prayers Holiness N ≥ 1. Cada carta tiene icono propio (`src/art/deckEmblems.ts`).

### Bestiario de prueba (2026-12-17)
Rodrigo pidió 30 Monsters. Están en `src/content/bestiary.ts` (PROVISIONAL, sin balance): HP 2–8, XP 1–3 según dureza, Stats en N/Accuracy (múltiplos de 5). Cada uno tiene retrato propio (`src/art/monsterPortraits.tsx`, colores propios; el marco de la carta sigue gris) y una pasiva propia con emblema (`src/art/bestiaryEmblems.ts`), hecha solo con piezas del motor existentes:
- **Defensas**: −N o −Accuracy a los Checks dirigidos a él (en general o por atributo); algunos con debilidad (+N o +Accuracy).
- **Ataque**: dados extra, daño por éxito, daño extra con 1+ éxito, daño según HP perdido, ventaja contra Heroes heridos.
- **Apoyo**: auras para los demás Monsters, dados para los demás, curar al Monster con menos HP, proteger aliados (Check para reducir daño), venganza.
- **Supervivencia**: regenerar al empezar la ronda, curarse cuando muere un Hero, esquivar la muerte con un Check.

| Monster | HP | XP | Pasiva |
|---|---|---|---|
| Grave Hound | 3 | 1 | Blood Scent |
| Cave Bat | 2 | 1 | Erratic Flight |
| Bog Slime | 4 | 1 | Ooze Regrowth |
| Goblin Cutthroat | 3 | 1 | Dirty Blade |
| Cave Troll | 8 | 3 | Thick Hide |
| Giant Spider | 4 | 2 | Eight Legs |
| Wraith | 3 | 2 | Incorporeal |
| Bone Archer | 2 | 1 | Steady Aim |
| Crypt Knight | 6 | 3 | Unyielding |
| Necromancer | 3 | 2 | Dark Ritual |
| Plague Swarm | 3 | 2 | Swarm |
| Mimic | 5 | 2 | Hidden Teeth |
| Gargoyle | 5 | 2 | Stone Skin |
| Banshee | 3 | 2 | Dread Wail |
| Orc Berserker | 6 | 3 | Bloodrage |
| Fire Imp | 2 | 1 | Searing Claws |
| Ghast | 5 | 2 | Gorge |
| Shadow Stalker | 3 | 2 | Lurk |
| Cultist Fanatic | 3 | 1 | Zealot's Ward |
| Ogre Brute | 7 | 3 | Crushing Blow |
| Basilisk | 5 | 2 | Cold Blood |
| Ratling Shaman | 3 | 1 | Mend Kin |
| Carrion Crow | 2 | 1 | Pick the Weak |
| Iron Golem | 8 | 3 | Spellproof |
| Vampire Thrall | 4 | 2 | Thirst |
| Bog Hag | 4 | 2 | Witch Curse |
| Wyrmling | 6 | 3 | Dragon Scales |
| Mushroom Creeper | 4 | 1 | Spore Cloud |
| Headless Knight | 6 | 3 | Reckless Charge |
| Watcher | 3 | 2 | All-Seeing |

### Traps, Curses y Treasures de prueba (2026-12-18)
Rodrigo pidió 30 Traps, 30 Curses y 30 Treasures siguiendo los lineamientos de GAME_RULES. Están en `src/content/encounters.ts` (PROVISIONAL, sin balance). El texto de cada carta se deriva de sus datos. Desde el 2026-12-18 salen al azar en las Crypts y se resuelven ahí (GAME_RULES: Crypt con Encounters aleatorios). Cada uno tiene emblema propio (`src/art/encounterEmblems.ts`) y carta con el blockout de su tipo (`ui/EncounterCards.tsx`).
- **Trap** (violeta): atributo del Check, cantidad de participantes (1–4), restricción de clase opcional ("solo Rogues", "sin Mages"), Target Number (2–6) que se alcanza sumando los éxitos de los participantes, XP (1–3, crece con el TN) y una **penalidad oculta** hasta después del Check. Penalidades: daño a cada participante (1–3), daño a toda la Party (1), un Modifier negativo a cada participante hasta volver al Inn, perder 1 Time o perder XP (2–3). Algunas combinan dos.
- **Curse** (marrón): Target Number (2–6) del Holiness Check de toda la Party y XP (1–4) si se supera. Si fracasa, un Hero la recibe como Attachment negativo que ocupa un slot: −N o −Accuracy en uno o varios atributos, o −Max HP. Se quita al volver al Inn sin dar XP.
- **Treasure** (dorado): XP al canjearlo (Bank, 2–6) y un efecto mientras está equipado (Rodrigo, 2026-12-18). El efecto usa piezas de Items: +N o +Accuracy, o curar al empezar la ronda o al morir un Monster. Cuanto mejor el efecto, menos XP: la elección entre canjear y equipar es la gracia.

| Trap | Atributo | Participantes | TN | XP | Penalidad oculta (si fracasa) |
|---|---|---|---|---|---|
| Pit Trap | Skill | 2 | 3 | 2 | cada participante recibe 2 de daño |
| Swinging Blade | Skill | 1 | 2 | 1 | cada participante recibe 2 de daño |
| Poison Needle | Skill | 1 (solo Rogues) | 2 | 1 | cada participante recibe 1 de daño y cada participante tiene −1 Attack N hasta volver al Inn |
| Collapsing Ceiling | Attack | 3 | 5 | 3 | toda la Party recibe 1 de daño |
| Arcane Glyph | Magic | 2 | 3 | 2 | cada participante recibe 2 de daño |
| Defiled Altar | Holiness | 2 | 3 | 2 | cada participante tiene −10% Accuracy de Holiness hasta volver al Inn |
| Rolling Boulder | Attack | 2 | 4 | 2 | cada participante recibe 3 de daño |
| Spiked Floor | Skill | 3 | 4 | 2 | cada participante recibe 1 de daño |
| Gas Vent | Skill | 2 | 3 | 2 | toda la Party recibe 1 de daño |
| Dart Wall | Skill | 1 | 3 | 2 | cada participante recibe 1 de daño y cada participante tiene −1 Skill N hasta volver al Inn |
| Flooding Chamber | Attack | 4 | 6 | 3 | la Party pierde 1 Time |
| Rune Lock | Magic | 1 (solo Mages) | 2 | 1 | la Party pierde 2 XP |
| Haunted Mirror | Holiness | 1 | 2 | 1 | cada participante tiene −1 Holiness N hasta volver al Inn |
| Bear Trap | Attack | 1 (sin Mages) | 2 | 1 | cada participante recibe 2 de daño |
| Fire Jet | Skill | 2 | 4 | 2 | cada participante recibe 2 de daño |
| Tripwire Alarm | Skill | 1 (solo Rogues) | 3 | 2 | la Party pierde 1 Time |
| Crushing Walls | Attack | 3 | 5 | 3 | cada participante recibe 2 de daño |
| Sealed Door | Attack | 2 (sin Mages, Clerics) | 3 | 2 | la Party pierde 1 Time |
| Whispering Skull | Holiness | 2 | 4 | 2 | cada participante tiene −1 Magic N hasta volver al Inn |
| Acid Drip | Skill | 2 | 3 | 2 | cada participante tiene −1 Attack N hasta volver al Inn |
| Trapdoor Chute | Skill | 1 | 3 | 2 | cada participante recibe 3 de daño |
| Binding Circle | Magic | 2 | 4 | 2 | cada participante tiene −1 Skill N hasta volver al Inn |
| Wrathful Ward | Holiness | 3 (sin Rogues) | 5 | 3 | toda la Party recibe 1 de daño |
| Spore Pod | Attack | 1 | 2 | 1 | toda la Party recibe 1 de daño |
| Rusty Portcullis | Attack | 2 (solo Warriors) | 4 | 2 | cada participante recibe 2 de daño |
| Shadow Snare | Magic | 1 | 3 | 2 | la Party pierde 3 XP |
| Mirror Maze | Skill | 3 | 5 | 3 | la Party pierde 1 Time |
| Bone Totem | Holiness | 1 (solo Clerics) | 3 | 2 | cada participante recibe 2 de daño |
| Quicksand | Attack | 2 | 3 | 2 | cada participante tiene −10% Accuracy de Skill hasta volver al Inn y la Party pierde 1 Time |
| Lightning Rod | Magic | 2 | 3 | 2 | toda la Party recibe 1 de daño |

| Curse | TN | XP | Efecto |
|---|---|---|---|
| Curse of Weakness | 3 | 2 | −1 Attack N |
| Clumsy Hands | 3 | 2 | −1 Skill N |
| Hex of Silence | 3 | 2 | −1 Magic N |
| Faithless | 3 | 2 | −1 Holiness N |
| Withering | 3 | 2 | −1 Max HP |
| Blurred Sight | 2 | 1 | −15% Accuracy de Attack |
| Shaking Fingers | 2 | 1 | −15% Accuracy de Skill |
| Muddled Mind | 2 | 1 | −15% Accuracy de Magic |
| Seed of Doubt | 2 | 1 | −15% Accuracy de Holiness |
| Leaden Limbs | 3 | 2 | −10% Accuracy de Attack y −10% Accuracy de Skill |
| Mark of the Grave | 5 | 3 | −2 Max HP |
| Bane of Ages | 3 | 2 | −5% Accuracy en todos los atributos |
| Brittle Bones | 3 | 2 | −5% Accuracy de Attack y −1 Max HP |
| Cowardice | 5 | 3 | −2 Attack N |
| Fumbling | 4 | 2 | −1 Skill N y −10% Accuracy de Skill |
| Spellrot | 4 | 2 | −1 Magic N y −10% Accuracy de Magic |
| Mark of Heresy | 4 | 2 | −1 Holiness N y −10% Accuracy de Holiness |
| Night Terrors | 3 | 2 | −10% Accuracy de Magic y −10% Accuracy de Holiness |
| Rust Curse | 5 | 3 | −1 Attack N y −1 Skill N |
| Hollow Soul | 5 | 3 | −1 Magic N y −1 Holiness N |
| Leech Mark | 4 | 2 | −1 Holiness N y −1 Max HP |
| Evil Eye | 3 | 2 | −20% Accuracy de Attack |
| Tangled Fate | 3 | 2 | −20% Accuracy de Skill |
| Ashen Tongue | 3 | 2 | −20% Accuracy de Magic |
| Broken Vow | 3 | 2 | −20% Accuracy de Holiness |
| Gnawing Hunger | 3 | 2 | −10% Accuracy de Skill y −1 Max HP |
| Curse of the Deep | 6 | 4 | −1 N en todos los atributos |
| Creeping Dread | 5 | 3 | −10% Accuracy en todos los atributos |
| Lethargy | 4 | 2 | −1 Attack N y −10% Accuracy de Attack |
| Deathly Pallor | 4 | 2 | −1 Magic N y −1 Max HP |

| Treasure | XP | Efecto equipado |
|---|---|---|
| Golden Idol | 6 | +5% Accuracy de Holiness |
| Jeweled Chalice | 5 | +1 Holiness N |
| Silver Crown | 5 | +10% Accuracy de Magic |
| Ruby Ring | 3 | +1 Attack N |
| Sapphire Pendant | 3 | +1 Magic N |
| Emerald Brooch | 3 | +1 Skill N |
| Ancient Coin Purse | 4 | +5% Accuracy en todos los atributos |
| Dragon Scale | 2 | al empezar cada ronda, el portador cura 1 HP |
| Saint's Relic | 2 | cada vez que muere un Monster, cura 1 HP al Hero vivo con menos HP (empate: al azar) |
| Pearl Necklace | 4 | +10% Accuracy de Holiness |
| Crystal Skull | 3 | +15% Accuracy de Magic |
| Gilded Gauntlet | 3 | +15% Accuracy de Attack |
| Opal Earring | 4 | +10% Accuracy de Skill |
| Ivory Dice | 2 | +10% Accuracy de Attack y +10% Accuracy de Skill |
| Amber Amulet | 2 | +1 Holiness N y +5% Accuracy de Magic |
| Jeweled Dagger | 3 | +1 Attack N y +5% Accuracy de Skill |
| Royal Seal | 5 | +5% Accuracy de Attack y +5% Accuracy de Skill |
| Obsidian Mirror | 3 | +1 Magic N y +5% Accuracy de Holiness |
| Golden Fleece | 2 | al empezar cada ronda, cura 1 HP al Hero vivo con menos HP (empate: al azar) |
| Moonstone | 4 | +10% Accuracy de Magic y +5% Accuracy de Holiness |
| Silver Goblet | 5 | +5% Accuracy de Magic y +5% Accuracy de Holiness |
| Platinum Bar | 6 | +5% Accuracy de Attack |
| Crown Jewel | 6 | +5% Accuracy de Magic |
| Ornate Scepter | 2 | +1 Magic N y +1 Holiness N |
| Champion's Belt | 2 | +1 Attack N y +10% Accuracy de Attack |
| Thieves' Hoard | 3 | +15% Accuracy de Skill |
| Blessed Rosary | 3 | +15% Accuracy de Holiness |
| Phoenix Feather | 2 | cada vez que muere un Monster, el portador cura 2 HP |
| Star Sapphire | 3 | +10% Accuracy de Attack y +10% Accuracy de Magic |
| Ancestral Medallion | 4 | +10% Accuracy de Attack y +5% Accuracy de Holiness |

### Cryptmaster Events (Rodrigo, 2026-12-18)
24 eventos de la lista de Rodrigo en `src/content/cryptmaster.ts` (cada uno con emblema propio en `src/art/cmEmblems.ts` y carta rojo sangre en la Bitácora) (nombre en inglés y texto en español con la lectura de trabajo; detalle en GAME_RULES: Cryptmaster Events). Contenido propio de los eventos, provisional: pasiva No-muerto (emblema de mano saliendo de la tierra) para los Heroes levantados como Monster y Generic Zombie (4 HP, Attack 2 × 50 %, 1 XP, retrato del Ghoul), que no forman parte del bestiario ni de la Bitácora.

### Micro-reglas de combate aprobadas (solo prototipo)
1. Una unidad muerta pierde sus activaciones pendientes; la alternancia sigue entre las vivas.
2. Los Monsters atacan al Hero vivo de menor Current HP y se activan en orden de aparición. Empate de menor HP: al azar (RNG seedable).
3. No se puede pasar: cada Hero ataca o activa un Attachment.
4. Los Attachments activables se pueden usar en cada activación, sin cooldown.
5. Accuracy derivada con clamp 0–100 %.
6. Victoria: todos los Monsters muertos (el XP se suma al morir cada uno). Derrota: toda la Party muerta.

## Habilidades pasivas del contenido de prueba (aprobadas por Rodrigo, 2026-12-15)
Cada Hero y Monster tiene su pasiva (DESIGN_DECISIONS). Contenido provisional aprobado e implementado, pensada para probar sinergias y piezas nuevas del motor sin inventar mecánicas fuera de las reglas vigentes:

| Entidad | Pasiva | Efecto | Qué prueba del motor |
|---|---|---|---|
| Warrior | Shield Wall | Los Attack Checks dirigidos a este Hero tienen −10 % Accuracy. | Interceptor de Checks entrantes |
| Rogue | Opportunist | +1 N en sus Checks contra Monsters que ya perdieron HP. | Modifier condicional (estado del objetivo) |
| Mage | Arcane Sight | +1 N en sus Checks de Magic contra objetivos con algún estado (p. ej. Marked). | Sinergia con Mark Prey |
| Cleric | Shepherd | Al empezar cada ronda, cura 1 HP al Hero vivo con menos HP (empate: al azar). | Trigger por Event `roundStarted` |
| Ghoul | Ravenous | Cada vez que muere un Hero, el Ghoul cura 2 HP. | Trigger de Monster por muerte de Hero |
| Skeleton | Bone Rattle | Mientras esté vivo, los demás Monsters tienen +10 % Accuracy en Attack. | Aura: Modifier de una unidad sobre aliados |
| Crypt Rat | Skitter | Los Checks dirigidos a la Crypt Rat tienen −1 N (mínimo 0). | Interceptor sobre N |

Iconos únicos (ART_DIRECTION): Shield Wall = escudo, Opportunist = gota de sangre, Arcane Sight = ojo con estrella, Shepherd = cayado, Ravenous = fauces, Bone Rattle = huesos cruzados, Skitter = huellas. Attachments: Broadsword = espada, Low Blow = puño, Spark = chispa, Mend = corazón cosido, Focus Amulet = amuleto, Mark Prey = mira, Vengeful Blessing = espada con halo.

## Roster de Heroes PROVISIONAL (Excel de Rodrigo, 2026-12-17)
65 Heroes nuevos que se suman al pool junto con los 4 de prueba (`content/roster.ts`). No es balance final.
- **Stats y HP**: los del Excel. Accuracy = precisión × 100 (todas son múltiplos de 5). HP de 2 a 5, como en el Excel.
- **Nombres y habilidades**: reemplazados por originales (Rodrigo, 2026-12-17). La columna "Fila del Excel" permite rastrear cada uno.
- **Clase**: la del Excel; en los multiclase, la de su atributo más alto medido en Expected Hits (N × Accuracy). Empate: la primera clase listada (Huntress Kesra y Aurelian quedan Cleric).
- **Zartoch**: aparecía 5 veces; queda uno solo, **Morvath**, con una habilidad nueva propuesta por Claude: **Coven**, +1 dado rojo de Magic por cada otro Mage vivo en la Party.
- **Attachment inicial**: en una Nueva partida se sortea por tipo (GAME_RULES). El `startingAttachment` del roster (Broadsword, Low Blow, Spark o Mend según la clase) solo existe porque el modelo lo pide.
- **Habilidades sin implementar** (Rodrigo, 2026-12-17): conservan el texto del Excel adaptado y una nota (`unimplemented`) que explica qué falta: Move, acciones "Turn", reclutamiento, robar cartas del Inn o de los Decks, CM y otros jugadores, Rooms, descartar Attachments, o una elección todavía no definida. La carta de la habilidad muestra la nota. Se resolverán más adelante.
- **Términos del Excel** usados en los textos: Wound = 1 de daño; roll (TN 3) = Check contra Target Number; "Monsters are revealed" = inicio del combate; Enter the Tomb = descender.

| Hero | Fila del Excel | Clase | HP | Attack | Skill | Magic | Holiness | Habilidad | Implementada |

|---|---|---|---|---|---|---|---|---|---|

| Maren Quickwhistle | 2 (Rogue) | Rogue | 2 | 2/50 | 3/35 | 0/0 | 0/0 | Helping Hand | Sí |

| Brogan Hask | 3 (Fighter) | Warrior | 2 | 7/35 | 0/0 | 0/0 | 0/0 | Eager Start | No |

| Velko Shade | 4 (Rogue) | Rogue | 3 | 3/35 | 6/45 | 0/0 | 0/0 | Stall Tactics | No |

| Huntress Kesra | 5 (Cleric/Fighter) | Cleric | 3 | 4/50 | 0/0 | 0/0 | 4/50 | Last Gift | No |

| Corvin the Herald | 6 (Fighter/Rogue) | Warrior | 3 | 6/45 | 4/40 | 0/0 | 0/0 | Opening Volley | No |

| Morvath | 7 (Wizard) | Mage | 2 | 1/30 | 1/30 | 5/30 | 0/0 | Coven | Sí |

| Sir Edric of Valmont | 8 (Fighter) | Warrior | 4 | 3/50 | 1/30 | 0/0 | 1/30 | Wounded Fury | Sí |

| Nyssa Fen | 9 (Rogue) | Rogue | 2 | 2/50 | 5/55 | 0/0 | 0/0 | Ambush Sense | No |

| Elowen | 10 (Cleric) | Cleric | 2 | 2/50 | 1/50 | 1/50 | 5/45 | Second Breath | Sí |

| Lady Ashcombe | 13 (Fighter) | Warrior | 3 | 4/55 | 1/30 | 0/0 | 2/40 | Iron Will | Sí |

| Tobin Larkspur | 14 (Rogue) | Rogue | 3 | 3/50 | 5/45 | 0/0 | 0/0 | Swift Feet | No |

| Vessa Thornclaw | 15 (Rogue) | Rogue | 3 | 3/50 | 5/40 | 0/0 | 0/0 | Light Fingers | No |

| Brother Calix | 16 (Cleric) | Cleric | 2 | 3/50 | 1/30 | 0/0 | 4/55 | Blood Toll | No |

| Sir Gaspard Montclair | 17 (Fighter) | Warrior | 3 | 4/45 | 0/0 | 0/0 | 0/0 | Turncoat | No |

| Ormund Emberward | 18 (Wizard) | Mage | 2 | 2/60 | 1/30 | 3/50 | 0/0 | First Flame | Sí |

| Hollis Spellbreaker | 19 (Rogue) | Rogue | 5 | 3/70 | 3/70 | 2/50 | 1/50 | Null Ward | No |

| Kezzik | 20 (Rogue) | Rogue | 3 | 4/40 | 6/35 | 0/0 | 0/0 | Strike First | No |

| Talvar | 21 (Wizard) | Mage | 2 | 1/50 | 0/0 | 5/45 | 0/0 | Lent Spells | No |

| Sabine Thorne | 22 (Rogue) | Rogue | 3 | 4/40 | 4/35 | 1/30 | 0/0 | Vengeance | Parcial |

| Oskar Pell | 23 (Rogue) | Rogue | 3 | 2/50 | 4/50 | 0/0 | 0/0 | Well Connected | No |

| Father Lucian Vell | 24 (Cleric/Wizard) | Mage | 3 | 1/30 | 0/0 | 3/70 | 3/65 | Twin Rites | No |

| Lady Hartwell | 25 (Fighter) | Warrior | 3 | 5/40 | 0/0 | 0/0 | 0/0 | Cleave | Sí |

| Baron Aldous | 26 (Fighter) | Warrior | 3 | 3/50 | 2/50 | 0/0 | 0/0 | Hanger-On | No |

| Garrok | 27 (Fighter) | Warrior | 4 | 5/55 | 1/30 | 0/0 | 0/0 | Reshuffle | No |

| Wendel Ashby | 28 (Rogue) | Rogue | 2 | 1/70 | 5/40 | 0/0 | 0/0 | Usurper | No |

| The Granite Earl | 29 (Fighter) | Warrior | 3 | 4/50 | 1/30 | 0/0 | 0/0 | Crushing Blows | Sí |

| Sorceress Melisande | 30 (Fighter/Wizard) | Mage | 3 | 3/50 | 0/0 | 4/50 | 0/0 | Quickcast | Sí |

| Wren | 31 (Wizard) | Mage | 3 | 2/30 | 0/0 | 4/50 | 0/0 | Recruiter | No |

| Vaila | 33 (Wizard) | Mage | 2 | 1/30 | 1/30 | 6/60 | 0/0 | Bound Thralls | No |

| Lady Corisande | 35 (Rogue) | Rogue | 3 | 3/50 | 3/50 | 3/50 | 3/50 | Road Friends | No |

| Fennick | 36 (Wizard) | Mage | 3 | 2/30 | 0/0 | 4/60 | 0/0 | Far Sight | No |

| Ansel Lightbearer | 37 (Cleric) | Cleric | 3 | 2/50 | 0/0 | 0/0 | 6/45 | Ward of Faith | Sí |

| Dario Vesk | 38 (Rogue) | Rogue | 3 | 2/30 | 6/50 | 1/30 | 0/0 | Sacrifice Gear | No |

| Margaux Montclair | 39 (Rogue) | Rogue | 2 | 3/30 | 5/40 | 0/0 | 0/0 | Scavenger | No |

| Halvard | 40 (Wizard) | Mage | 3 | 2/30 | 0/0 | 3/50 | 0/0 | Arcane Font | Sí |

| Silas the Venomer | 41 (Rogue) | Rogue | 2 | 4/40 | 8/45 | 0/0 | 0/0 | Thin the Crowd | No |

| Gaunt | 42 (Cleric) | Cleric | 3 | 4/35 | 0/0 | 0/0 | 4/55 | Pain Gives Strength | Sí |

| Brother Mott | 43 (Cleric) | Cleric | 2 | 2/40 | 0/0 | 0/0 | 4/40 | Lent Prayers | No |

| Pip Tallow | 44 (Rogue) | Rogue | 2 | 3/50 | 6/35 | 0/0 | 0/0 | Trailblazer | Parcial |

| Aurelian | 45 (Cleric/Fighter/Wizard) | Cleric | 3 | 2/50 | 2/50 | 2/50 | 2/50 | Reckless Oath | No |

| Elias Greywood | 46 (Cleric) | Cleric | 3 | 2/50 | 0/0 | 1/50 | 5/50 | Sheltering Hand | Sí |

| Fenwick the Ashen | 47 (Wizard) | Mage | 2 | 0/0 | 0/0 | 6/50 | 0/0 | Scorched Earth | No |

| Stray | 48 (Rogue) | Rogue | 2 | 2/50 | 5/45 | 0/0 | 0/0 | Finder's Luck | No |

| Verity | 49 (Cleric) | Cleric | 3 | 2/30 | 0/0 | 0/0 | 4/30 | Righteous Host | Sí |

| Red Jory | 50 (Rogue) | Rogue | 2 | 2/50 | 7/40 | 0/0 | 0/0 | Ill Omen | No |

| Bram Hollow | 51 (Cleric) | Cleric | 3 | 2/60 | 1/30 | 0/0 | 5/50 | Scrounger | No |

| Osric Mildhand | 52 (Cleric) | Cleric | 3 | 2/30 | 1/30 | 0/0 | 3/50 | After the Storm | No |

| Torvald Stonefoot | 53 (Cleric) | Cleric | 3 | 3/45 | 1/30 | 0/0 | 5/50 | Heavy Pack | No |

| Milo Crane | 54 (Rogue) | Rogue | 3 | 4/40 | 5/45 | 0/0 | 0/0 | Scout Ahead | No |

| Acolyte Teodor | 55 (Wizard) | Mage | 3 | 2/40 | 1/50 | 3/35 | 1/30 | Rebound | No |

| Rowan Blackfox | 56 (Rogue) | Rogue | 3 | 2/50 | 5/60 | 1/30 | 1/30 | Second Chance | No |

| Sir Lionel Montclair | 57 (Fighter) | Warrior | 4 | 2/70 | 1/30 | 0/0 | 3/50 | Devout | No |

| Penitent | 58 (Cleric) | Cleric | 3 | 2/50 | 2/40 | 0/0 | 6/50 | Holy Retribution | No |

| Castor | 59 (Cleric/Fighter) | Warrior | 3 | 4/60 | 2/50 | 0/0 | 2/50 | Pilgrim's Blessing | No |

| Squire Hob | 60 (Fighter) | Warrior | 4 | 2/50 | 1/30 | 0/0 | 1/30 | Shield Bearer | No |

| Ambrose | 61 (Wizard) | Mage | 2 | 2/50 | 1/30 | 5/50 | 0/0 | Many Friends | No |

| Nim Quickstep | 62 (Rogue) | Rogue | 2 | 1/30 | 6/35 | 0/0 | 0/0 | Sabotage | No |

| Barrow | 63 (Fighter) | Warrior | 3 | 4/50 | 1/30 | 1/30 | 0/0 | Grave Swap | No |

| Corbin Duskwood | 64 (Wizard) | Mage | 2 | 1/30 | 1/30 | 4/50 | 0/0 | Command | Sí |

| Malric the Cruel | 65 (Wizard) | Mage | 2 | 1/30 | 0/0 | 7/65 | 0/0 | Blood Magic | No |

| Ingrid Varr | 66 (Fighter) | Warrior | 3 | 4/55 | 1/50 | 1/30 | 1/30 | Caravan | No |

| Caelum Ardent | 67 (Cleric) | Cleric | 4 | 2/30 | 0/0 | 0/0 | 3/45 | Lone Zealot | Sí |

| Lady Celestine | 68 (Wizard) | Mage | 2 | 2/30 | 0/0 | 5/50 | 0/0 | Hoarder's Might | Parcial |

| Craven | 69 (Rogue) | Rogue | 3 | 3/30 | 6/50 | 0/0 | 0/0 | Cut and Run | No |

| Tagg | 70 (Fighter) | Warrior | 3 | 4/40 | 1/30 | 0/0 | 0/0 | Replaceable | No |

### Habilidades implementadas (2026-12-17)
| Habilidad | Hero | Efecto |
|---|---|---|
| Helping Hand | Maren Quickwhistle | Cuando otro Hero hace un Skill Check, Maren tira su Skill y suma sus éxitos. |
| Wounded Fury | Sir Edric of Valmont | Cada éxito de su Attack: +1 de daño por cada HP que le falta. |
| Second Breath | Elowen | Al caer: Holiness Check (TN 3); con éxito no cae y recupera todo su HP. |
| Iron Will | Lady Ashcombe | Máximo 2 de daño por cada Attack de un Monster. |
| First Flame | Ormund Emberward | Se activa antes que el primer Monster en cada ronda. |
| Vengeance | Sabine Thorne | Si un Monster daña a un Hero de la Party, su próximo Attack tira el doble de N (el +2 Move no tiene efecto). |
| Cleave | Lady Hartwell | Attack con al menos 1 éxito: +1 de daño. |
| Crushing Blows | The Granite Earl | Cada éxito de su Attack inflige 2 de daño. |
| Quickcast | Sorceress Melisande | Si usa un Spell, actúa otra vez enseguida (una vez por ronda). |
| Ward of Faith | Ansel Lightbearer | Cuando un Hero de la Party recibe daño: Holiness Check (TN 3); con éxito, 1 de daño menos. |
| Arcane Font | Halvard | Los demás Heroes: +1 dado rojo de Magic. |
| Pain Gives Strength | Gaunt | Toda la Party: +1 dado azul en todos los Checks por cada HP perdido. |
| Sheltering Hand | Elias Greywood | Los demás Heroes: +1 Max HP mientras viva. |
| Righteous Host | Verity | Los demás Heroes: +1 dado azul de Attack y +1 Max HP. |
| Trailblazer | Pip Tallow | Los demás Heroes: +2 dados verdes de Skill (el +2 Move no tiene efecto). |
| Command | Corbin Duskwood | El jugador elige qué Monster actúa en cada activación de Monster. |
| Lone Zealot | Caelum Ardent | Si es el único Hero vivo: +6 dados rojos de Attack. |
| Hoarder's Might | Lady Celestine | +2 dados azules de Attack por cada Item equipado (los Treasures todavía no se equipan). |
| Coven | Morvath | +1 dado rojo de Magic por cada otro Mage vivo. |
