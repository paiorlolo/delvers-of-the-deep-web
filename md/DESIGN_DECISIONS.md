# Design Decisions
Decisiones de diciembre 2026 prevalecen sobre conversaciones anteriores. Godot reemplazado por web desde cero; stack delegado. Runas verde 3/8, azul 5/8, rojo 7/8 reemplazadas por N + Accuracy. Mapa ramificado reemplazado por secuencia lineal. Compra Time ofrece 1–4, se obtiene solo 1 del Deck elegido. Regresar al Hall no termina partida: mantiene estado y Depth, cura HP y Curses. Solo salir por puerta consolida registro. Fracaso deja siluetas Seen, no elimina descubrimientos previos. Gold fuera de alcance. Traits únicos no obligatorios. Bitácora solo colección por ahora. Game Session/Expedition son nombres provisionales. No hay reglas de balance adicionales aprobadas.

## 2026-12-15 — aprobadas por Rodrigo
- **Stack**: TypeScript strict + Vite + React + Vitest; arte en SVG generado por código; deploy a GitHub Pages con GitHub Actions. Detalle en TECHNICAL_ARCHITECTURE.
- **Etapa 1 = Combat Slice** (adelanta el combate al Hall). Alcance en ROADMAP.
- **AI provisional de Monsters (solo prototipo)**: cada Monster ataca con Attack Check al Hero vivo de menor Current HP. Desempate y orden de activación de Monsters: pendientes (propuesta en CONTENT_DESIGN).
- **Contenido de prueba**: lo propone Claude, marcado PROVISIONAL; no se implementa sin aprobación.
- **Entidades únicas**: ninguna entidad se repite en todo el juego. No puede haber dos instancias de la misma definición (por ejemplo, dos Skeletons). Aplica a Heroes, Monsters, Attachments, Traps, Curses y Treasures. Interpretación de trabajo: la unicidad es por Game Session; confirmar si se extiende más allá. Consecuencia técnica: cada definición tiene a lo sumo una instancia viva por Session, y los Decks y pools no tienen duplicados.
- **Contenido de prueba de Etapa 1 aprobado** (CONTENT_DESIGN), con el Encounter corregido para respetar la unicidad.
