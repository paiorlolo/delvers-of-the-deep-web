# Open Design Questions
No resolver silenciosamente. Priorizar las que bloqueen la siguiente implementación.
- XP inicial, Level inicial, incrementos y máximo de Level, HP al entrenar.
- Time de descenso/avance y fórmula de regreso; cuándo se puede comprar Time; resolución al llegar a cero durante acciones.
- Depth inicial, incremento al volver a descender, cantidad inicial y distribución de Encounters; límite de Monsters (5 histórico).
- Decks: reposición, (duplicados: resuelto, no existen; ver DESIGN_DECISIONS), descarte, agotamiento, distribución de dado 1–4; reclutas con Starting Attachment o no, reemplazo (duplicados: resuelto, no existen).
- Equipamiento: timing de intercambio, capacidad llena, Curse obligatoria sin slot, Treasure ocupa slot o no, Bag llena, requisitos por Stats base o modificados y pérdida de requisito.
- Combate: AI/orden de Monsters, acciones especiales, activación de muertos, pasar turno, timing y asignación de resultados, duración/stacking de efectos.
- Traps: cantidad exacta vs máxima de participantes, falta de elegibles, penalidades y XP; Curses: recompensas y efectos.
- Treasures: valores, canje, descarte. Curación al Hall: confirmar recuperación total.
- Bitácora: qué significa visto (ofertas no elegidas, contenido no resuelto), rareza, desbloqueos, anti-farming, exclusividad por Depth. Guardado/reanudación de Session y política de reset.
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
- **Bag en combate**: ¿se puede intercambiar entre Bag y slots durante el combate?
- **Starting Hero vs requisitos**: un Mage o Cleric aleatorio con Magic/Holiness N = 0 no podría usar su Starting Attachment. Restricción de contenido o regla.
- **Capacidad de Attachments** "posiblemente vinculada a Level": ¿5 fijo para el prototipo?
- **Compra con Time con Time = 1**: comprar puede llevar Time a 0 dentro del Hall. ¿Fracaso inmediato o se permite?
- **Time máximo 9**: ¿canjear XP por Time estando en 9 está prohibido o se pierde?
- **UI 1920×1080**: ¿resolución mínima soportada y si se escala (letterbox) o es responsive?

## Attachments de Monsters (2026-12-15)
- ¿Cuántos slots de Attachments tiene un Monster? Hoy la UI muestra solo los que tiene, sin slots vacíos.
- ¿Cómo decide la AI de un Monster si activa un Attachment activable en lugar de atacar? Hoy los Monsters solo atacan.
- ¿Qué pasa con los Attachments de un Monster al morir (se pierden, se pueden obtener como botín)? Hoy no pasa nada.
- ¿Qué Attachments tienen los Monsters del contenido de prueba? Hoy ninguno.
