# Delvers of the Deep

Roguelike web 2D para un jugador, de exploración, extracción y colección, inspirado en juegos de mesa.
Estética UPA con todos los gráficos generados por código (SVG).

**Jugar:** https://paiorlolo.github.io/delvers-of-the-deep-web/

## Estado

Etapa 1, *Combat Slice*: un combate jugable con contenido de prueba PROVISIONAL.

## Desarrollo

```bash
npm install
npm run dev      # servidor local: http://localhost:5173/delvers-of-the-deep-web/
npm test         # tests del dominio (Vitest)
npm run build    # typecheck + build a dist/
```

Cada push a `main` corre los tests, compila y publica en GitHub Pages (`.github/workflows/deploy.yml`).

## Estructura

| Carpeta | Contenido |
|---|---|
| `md/` | Documentación de diseño: **fuente de verdad** de reglas y decisiones |
| `src/content/` | Definiciones estáticas con IDs estables |
| `src/domain/` | Reglas puras y deterministas: Checks, RNG, combate |
| `src/engine/` | Motor de efectos: Modifiers, registry de Actions, Events y Triggers |
| `src/art/` | Kit UPA: paleta, formas orgánicas, retratos, iconos |
| `src/ui/` | Presentación en React |
