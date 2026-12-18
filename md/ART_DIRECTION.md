# Art Direction
2D UPA: formas grandes planas, siluetas legibles, pocos tonos, contornos orgánicos irregulares, textura sutil gouache/papel. Nunca facetado ni low-poly, sin subdivisiones poligonales, evitar realismo y degradados excesivos. Iconos monocromáticos (regla original: contorno muy oscuro de misma gama; reemplazada el 2026-12-15, ver abajo).
Identidad visual explorada: Warrior amarillo, Rogue verde, Mage rojo, Cleric azul. Card backs: Item amarillo, Tactic verde, Spell rojo, Prayer azul. Referencia UI previa 1920×1080, hasta 5 Heroes y 5 Monsters (límite Monster histórico, confirmar). Mostrar HP, atributos, Accuracy, Potential Hits, Expected Hits, Attachments, XP, Time/puerta, Depth y Encounters. Bitácora con ?, silueta y contenido visible. Assets explorados: retratos, monstruos, reversos, marcos, botones, paneles 9-patch, logo 120×120, iconos Attack/Skill/Magic/Holiness/Defense y estrella XP/Level. Defense icon no implica atributo vigente. Germania One considerada para Warrior; verificar licencia. Runas históricas verde circular, azul triangular, rojo rombo; no reutilizar como mecánica vigente. Mapas ramificados históricos descartados. Ilustraciones previas no adjuntas a este paquete.


## Decisiones de iconografía (2026-12-15)
- Icono de Skill (asociado a Rogue y a Tactics, verde): una bota con líneas de movimiento, en lugar de la flecha.

## Retratos de personajes: UPA clásico (decisión de Rodrigo, 2026-12-15)
Referencia definitiva: ilustración UPA clásica de personajes en autos (imagen aportada por Rodrigo, no adjunta). **Reemplaza** el intento previo de "UPA con más detalle" (cel-shading, contornos gruesos, muro de ladrillos y antorchas), que queda descartado.
Reglas para personajes (Heroes y Monsters):
- **Masas de color planas sin contorno**: las formas se separan por valor y color, no por una línea de tinta. Sin sombreado ni degradados.
- **Monocromía por figura**: cada personaje usa una sola familia de color, incluida la cara (Warrior con cara amarillo pálido, Rogue verde pálido, Mage rojo pálido, Cleric azul pálido). Refuerza la identidad de clase.
- **Línea fina y oscura de la misma gama solo para los rasgos**: párpados pesados, cejas, boca, arrugas.
- **Caricatura**: cabezas alargadas, narices grandes que rompen la silueta, expresión en los ojos; poses de tres cuartos.
- **Fondo casi negro y plano**; pequeños acentos pálidos (hojas, orbes, emblemas) como los faros de la referencia.
- Se mantienen la textura sutil de papel y el leve desregistro.

## Interfaz en UPA clásico (decisión de Rodrigo, 2026-12-15)
La UI sigue las mismas reglas que los personajes:
- Sin contornos de tinta. Paneles, botones y tarjetas son masas planas; la "sombra" es un bloque plano desplazado (desregistro), nunca difusa.
- Fondo del escenario casi negro, con arcos y suelo como masas planas oscuras.
- Tarjetas en la gama de su figura: cuerpo oscuro de la gama, franja de título en el tono medio y texto pálido (crema). El tono del cuerpo se oscurece automáticamente hasta lograr un contraste de al menos 7:1 con el texto.
- HP como corazones crema planos (vacíos: hueco oscuro).
- Estados de tarjeta: selección y Monster activo marcados con desplazamiento y una barra plana (crema o roja) bajo la tarjeta.
- Botones de acción: masa plana con una franja lateral del color del tipo de Attachment; la acción elegida se rellena con ese color.
- Fichas de tirada: éxito en el color del atributo; fallo en masa gris.
- Iconos planos (decisión de Rodrigo, 2026-12-15): masas de una sola gama sin contorno; el detalle se marca con otro tono de la misma gama (hoja pálida de la espada, caña y suela de la bota, núcleo de la llama, centro del sol). Reemplaza la regla de iconos con contorno oscuro.

## Blockout de cartas por tipo de entidad (referencias de Rodrigo, 2026-12-15)
Rodrigo aportó 9 cartas de referencia (no adjuntas). Son la guía de layout y de acabado gráfico para UI e ilustraciones. **Los textos de las cartas son de referencia y no son reglas**: mencionan dados, "CM", "tomb" y otros conceptos del juego de mesa original.
Estructura común: marco grueso del color del tipo con doble filete y muescas, base crema tipo papel, título grande condensado en negro, etiqueta de tipo en una píldora gris ("MONSTER", "TACTIC · ATTACHMENT"), cintas negras con texto crema como encabezados ("EFFECT", nombre de la habilidad) y caja de texto con filete negro.
- **Hero** (ejemplo: Warrior Orc): ilustración arriba a la izquierda y nombre arriba a la derecha; etiqueta de subtipo; caja con el nombre de la habilidad en una cinta, icono y texto; fila de 4 atributos (icono circular, etiqueta, `N | Accuracy`); sección ATTACHMENTS con slots. Marco del color de la clase.
- **Monster** (ejemplo: Callow Scorpion): igual que el Hero, más una fila de HP con barra segmentada y "actual/máx." y un XP con estrella. **Marco gris**.
- **Curse** (marrón): ilustración, EFFECT con Target de Holiness; pie con Holiness y XP.
- **Trap** (violeta): EFFECT; pie con cantidad de personajes, atributos de desarme y XP.
- **Treasure** (dorado): ilustración arriba, título centrado, EFFECT, pie con XP.
- **Attachments** (Prayer azul, Tactic verde, Spell rojo, Item amarillo): ilustración, título, "TIPO · ATTACHMENT", EFFECT. El Item muestra además una fila de modificadores por atributo (`+N | +Accuracy`).
Elementos de las referencias que **no** son reglas vigentes y no se implementan sin decisión: raza o subtipo del Hero ("ORC · DELVER"), slots tipados de Attachments (arma, armadura, anillo, bolsa), Attachments que se descartan al usarse.

## Decisiones sobre las referencias de cartas (Rodrigo, 2026-12-15)
- **Monsters**: el gris aplica solo al marco y a la UI de su carta; la ilustración de cada Monster usa sus propios colores.
- **Colores de atributo**: se mantienen los actuales (Attack amarillo, Skill verde, Magic rojo, Holiness azul) y sus iconos; no se adoptan los de las referencias.
- **Ilustración**: cartoon plano tipo Orc, con formas grandes, sombra plana de 1 o 2 tonos, línea oscura en los rasgos y textura de papel. Se mantiene la prohibición de lo facetado (el estilo del Scorpion y de Coward no se usa).
- **Tablero de combate**: Heroes y Monsters se muestran como carta completa reducida. La habilidad pasiva y los Attachments se muestran como **iconos**; al pasar el mouse sobre un Attachment se ve su carta completa, y sobre la habilidad, su explicación.
- **Iconos únicos**: cada Attachment y cada habilidad tiene su propio icono, distinto de todos los demás; el icono es una simplificación de la ilustración de la entidad.

## Implementación de las cartas (2026-12-15)
- **Carta de Hero o Monster** (`ui/UnitCard.tsx`, 330 px de ancho en el escenario de 1920×1080): ilustración de 158 px arriba a la izquierda; nombre en Impact mayúscula, en 2 líneas como máximo y sin cortar palabras: si no entra, la fuente se achica lo mínimo necesario, medido en pantalla (Rodrigo, 2026-12-18); píldora con la clase o "MONSTER"; icono circular de la pasiva (y XP con estrella en los Monsters); barra de HP segmentada con "actual/máx."; fila de 4 atributos (icono sobre disco oscuro, etiqueta, `N | Accuracy`); en los Heroes, cinta ATTACHMENTS con 5 slots (vacíos con borde punteado).
- **Marco** (`ui/CardShell.tsx`): borde grueso del color del tipo, esquinas recortadas, filete oscuro interior y papel crema `#efe3c8`. Monsters: gris `#8f969b`.
- **Iconos únicos** (`art/emblems.tsx`): cada emblema se define una vez y se dibuja en dos niveles: ilustración de carta (materiales con contorno de la misma gama sobre papel y formas geométricas planas) e icono (silueta en dos tonos). Attachments: icono sobre baldosa del color de su tipo. Pasivas: icono sobre disco oscuro con realce del color del marco.
- **Popovers**: al pasar el mouse por un Attachment aparece su carta completa (ilustración, título, "TIPO · ATTACHMENT", cinta EFFECT, Check si es activable y fila de modificadores si los tiene); por la pasiva, su carta de explicación. Aparecen arriba de los Heroes y debajo de los Monsters.
- **Ilustraciones** (`art/portraits.tsx`): cartoon plano tipo Orc con sombra plana, contorno de la misma gama y fondo de papel con formas planas del color de la clase. Los Monsters conservan sus colores propios.
- **Paneles, tirada y pantalla final**: papel crema con filete negro y sombra plana desplazada; títulos como cintas negras en Impact; texto descriptivo en serif.
- **Tipografía**: títulos en Impact (fuente de sistema, sin descargas); texto de efecto en Georgia.

## Ajustes del 2026-12-15 (segunda revisión de Rodrigo)
- **Retratos**: vuelven al UPA clásico (masas planas monocromas, sin contorno, fondo casi negro; `art/characters.tsx`). El estilo cartoon tipo Orc ya no se usa en retratos. Los popovers y las ilustraciones de Attachments (`art/emblems.tsx`) se mantienen tal cual.
- **Pasiva**: el nombre de la habilidad va arriba de su icono en la carta expandida. Nombre e icono se centran juntos en el ancho de la columna derecha; si el nombre no entra, pasa a dos líneas (Rodrigo, 2026-12-18).
- **XP del Monster**: en la carta expandida va en un pie abajo de los Attachments, como en los Treasures; en la colapsada sigue en la fila de iconos (Rodrigo, 2026-12-18).
- **XP**: la estrella lleva "XP" escrito adentro; al lado va el número.
- **Cartas colapsables**: una sola carta expandida a la vez: el Monster que actúa, el Hero elegido o la carta que se hizo click para inspeccionar (otro click la cierra). La carta colapsada (250 px) muestra retrato chico, nombre, HP segmentada, icono de pasiva, iconos de Attachments, XP (Monsters) y los 4 atributos `N | %`; sigue mostrando estados, el porcentaje de preview y los números de daño o curación.
- Las cartas de Monster expandidas también tienen la sección ATTACHMENTS con 5 lugares, como los Heroes.
- Se mantienen, por pedido explícito: la flotación de lo seleccionable (objetivos que suben y bajan) y el porcentaje sobre la carta objetivo.

## Layout de combate (2026-12-15, tercera revisión)
- **Tablero**: Monsters arriba, siempre expandidos; Heroes abajo, colapsados salvo el elegido o inspeccionado. Las cartas se escalan (CSS `zoom`) a la mayor escala que deja entrar ambas filas en el espacio libre, hasta 1,3×.
- **Columna de control** (360 px, a la derecha del tablero): panel de resolución arriba y panel de acciones debajo.
- **Registro**: cajón en el borde derecho (340 px abierto, pestaña vertical de 56 px cerrado). Cerrado, las cartas pasan de ~0,95× a ~1,2×. Los nombres de las entidades van en negrita y en el color de su carta (clase del Hero, gris del Monster), oscurecido para leerse sobre papel (Rodrigo, 2026-12-18).
- **Resolución**: carteles "Actúa" (negro) sobre quien actúa y "Objetivo" (rojo) sobre el objetivo, que además se sacude; las fichas de la tirada aparecen de a una (380 ms) y después los pasos del resultado como líneas (daño en rojo, curación en verde, caídas en mayúsculas).
- **Popovers en cartas colapsadas** (Rodrigo, 2026-12-15): los iconos de pasiva y de Attachments de una carta colapsada muestran la misma carta completa que en la expandida. Los iconos no usan tooltip nativo, para que no se superponga con la carta.

## Menú, entrada de la cueva y Bitácora (2026-12-15)
- **Entrada de la cueva** (`art/CaveEntrance.tsx`): ladera de roca en masas planas, boca de la cueva casi negra con escalones que se pierden en la oscuridad, estalactitas en el dintel, dos antorchas con llama plana amarilla (parpadeo leve, desactivado con `prefers-reduced-motion`) y luna pálida. Es el fondo del menú (con un velo oscuro) y de la pantalla de entrada.
- **Barra superior de la entrada** (2026-12-17): a la derecha, de izquierda a derecha, Time (reloj de arena), Attachments (pila de cartas violeta), Party (dos siluetas), XP (estrella) y descubrimientos nuevos (libro abierto con destello amarillo). Los máximos van en chico y gris (`5/9`, `1/10`, `1/5`).
- **Escena de la entrada** (`art/HallScene.tsx`, 2026-12-17): interior de la cripta con muro de bloques de piedra en masas planas de bajo contraste, suelo de losas en perspectiva hacia la puerta y dos antorchas. De izquierda a derecha: tablón de corcho con carteles (marrón), cofre del tesoro (amarillo, color de Items), arco lateral con un pozo en el suelo donde los escalones bajan, cada uno más angosto y oscuro (huella pálida, contrahuella oscura), puerta de salida de madera con bandas de hierro (por la abertura se ve el exterior de noche, más claro que la cripta, y la luz entra al suelo), manivela de rueda dentada en una placa de hierro con cadena hacia la puerta, atril con libro de hechizos (rojo, chispas), altar de piedra con paño y sol sagrado (azul) y mesa de mapas con daga clavada (verde). Cada objeto toma el color de su tipo de Attachment.
  - Hover o foco: el objeto se aclara y sube unos píxeles; un cartel de papel sobre el suelo muestra el nombre y qué hace. Los objetos sin acción todavía muestran "Todavía no está implementado". El cartel es angosto (500 px) para no tapar el pozo de la escalera.
  - Animaciones: las hojas de la puerta se deslizan al cambiar el Time; la rueda de la manivela da una vuelta al usarla; chispas del libro. Todo se desactiva con `prefers-reduced-motion`.
- **Menú**: logo grande en Impact crema con sombra plana desplazada; botones en papel con filete negro.
- **Bitácora**: pestañas con una franja del color del tipo (Hero crema, Item amarillo, Tactic verde, Spell rojo, Prayer azul, Monster gris, Trap violeta, Curse marrón, Treasure dorado). Entradas como cartas pequeñas:
  - Registered: marco del color de la entidad e ilustración a color.
  - Seen: marco gris; la figura como una sola masa oscura sobre fondo pizarra (retratos) o papel apagado (emblemas).
  - Unknown: carta pizarra con un "?" grande y nombre "???".
  - A la derecha, un panel de detalle muestra la carta completa de lo registrado; de lo demás, solo la silueta y un texto. Se elige con click y queda fija; pasar el mouse por otras entradas no la cambia (Rodrigo, 2026-12-18).

## Retratos del roster (2026-12-17)
- `art/heroPortraits.tsx`: cada Hero del roster se arma con piezas UPA (cabeza, nariz, peinado y su tono, sombrero o capucha, barba, ropa, objeto en la mano, detalles como parche, cicatriz o monóculo, y acentos pálidos de fondo: estrellas, luna, brasas, hojas). La combinación de cada uno se eligió a mano en `HERO_PORTRAITS` para que tenga una silueta propia; un test verifica que no haya dos iguales.
- Se respetan las reglas del UPA clásico: masas planas sin contorno, la gama de la clase en todo el cuerpo y la cara (CREAM para hojas, barbas blancas y objetos pálidos), línea fina oscura solo en los rasgos, fondo casi negro. Las mujeres llevan una pestaña en el ángulo del ojo. `face: -1` refleja la figura para variar la pose.
- `art/rosterEmblems.ts`: un emblema único por habilidad (65), en la misma grilla de 48×48 que los demás.
- La carta de una habilidad sin implementar muestra la nota "Sin implementar." en cursiva bajo el efecto.

## Mapa de descenso (prototipo, 2026-12-18)
- `art/DescentMapArt.tsx` y `ui/MapScreen.tsx`. Revisa "Mapas ramificados históricos descartados" (ver DESIGN_DECISIONS 2026-12-18).
- **Escalera** arriba, centrada: luz cálida del Inn que se cuela desde arriba (con el rótulo INN), paredes de roca y escalones que se angostan y oscurecen al bajar, como el pozo de la entrada. La primera vez la ficha de la Party baja por la escalera hasta el primer lugar.
- **Cueva**: fondo casi negro, paredes laterales en masas de roca irregulares y piedras sueltas de bajo contraste.
- **Lugares**: discos orgánicos planos de 48 px de radio con un pictograma en la tinta de su gama: Crypt gris (color de Monsters) con arco y calavera; Regreso al Inn marrón con casita y puerta encendida; Fuente de curación verde con corazón crema; Subir de nivel dorado con estrella y flecha. El inicio es pizarra con escalones.
- **Estados**: la Party está en un anillo crema; las dos salidas abiertas tienen anillo punteado amarillo, flotan y su sendero marcha; lo alcanzable se ve apagado; lo que quedó en otra rama, casi transparente y sin color; el camino recorrido es un trazo crema lleno.
- **Ficha de la Party**: un peón plano por Hero, del color de su clase, a la izquierda del lugar actual; se desliza al cambiar de lugar.
- **Pantalla**: la Party a la izquierda en cartas colapsadas; el mapa en el centro (1100 px, scroll vertical, lugares repartidos por fila con un corrimiento irregular); a la derecha, el cartel de papel del lugar señalado y la leyenda. Los lugares de descanso se resuelven con un cartel central.

## Traps, Curses y Treasures (2026-12-18)
- `art/encounterEmblems.ts`: un emblema único por Trap (`tr_`), Curse (`cu_`) y Treasure (`ts_`), en la misma grilla de 48×48 que los demás emblemas, con el fondo de la gama del tipo (violeta, marrón, dorado).
- `ui/EncounterCards.tsx`: cartas según los blockouts. Trap: EFFECT con el Check y la penalidad oculta en una nota; pie con participantes, atributo + TN y XP. Curse: EFFECT; pie con Holiness + TN y XP. Treasure: EFFECT; pie con XP.

- **Encounters y pasadizos** (2026-12-18): cada Crypt lleva abajo a la derecha una ficha crema con su número de Encounters en tinta. Un pasadizo es una boca chica de roca (óvalo claro con centro casi negro) por donde pasa el sendero, sin disco de lugar.

## Distintivo de cartas creadas por Claude (2026-12-18)
- Destello naranja (#e07a4f) de ocho puntas sobre disco de tinta, en la esquina superior derecha del papel de la carta (22 px; 18 px en la carta compacta; 20 px en las baldosas de la Bitácora). El nombre de la carta de Hero o Monster le deja lugar. Tooltip "Creada por Claude". Qué entidades lo llevan: DESIGN_DECISIONS.

## Experimento: tinta y acuarela (prueba de concepto, 2026-12-18)
Rodrigo pidió probar un estilo inspirado en el trabajo de Radim Jurda (imagen de referencia aportada, no adjunta) en un Monster y un Item elegidos al azar: **Basilisk** y **Throwing Stars**. **No es una decisión**: el resto del juego sigue en UPA clásico, y las dos cartas quedan así para compararlas al lado de las demás (Bitácora → Debug: revelar todo → Monsters / Items). Se toman solo rasgos generales de la referencia; no se copian personajes ni composiciones.
- **Ilustración** (`art/inkWash.tsx`): contorno de tinta suelto, marrón casi negro y con leve temblor (filtro de desplazamiento); manchas de acuarela translúcidas, corridas respecto de la línea, con transparencia manchada y el borde algo más oscuro; rayado y marcas sueltas de tinta (escamas, líneas de siseo o de vuelo); sombra de agua azulada bajo la figura; grano de papel. Sin fondo oscuro: la figura va directo sobre el papel. Caricatura: ojos saltones con pupila chiquita.
- **Carta** (`CardShell` con `ink`, CSS `.shell--ink`): papel teñido como una aguada con el color del tipo para reconocerlo de un vistazo (Item amarillo, Monster gris; Rodrigo, 2026-12-18), con manchas suaves y grano, borde exterior fino del color del tipo, esquinas redondeadas, filete naranja fino dibujado a mano (dos líneas apenas desalineadas) en lugar del marco grueso del tipo; títulos, píldora y encabezados con letra manuscrita en mayúsculas (Architects Daughter, SIL OFL, empaquetada con `@fontsource`, sin pedidos a terceros); sin cintas negras: los encabezados llevan una línea naranja arriba. Lo demás (HP, atributos, iconos, distintivo de Claude) no cambia.
- **Qué no cambia**: los iconos chicos (slots, Bag, popovers de icono) y la silueta de la Bitácora (Seen) siguen como en UPA. Lista de entidades del experimento: `INK_WASH_IDS`.
- Adoptarlo, ampliarlo o descartarlo: pendiente (OPEN_QUESTIONS).
