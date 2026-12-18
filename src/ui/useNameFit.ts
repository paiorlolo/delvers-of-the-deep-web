import { useLayoutEffect, useRef } from 'react';

/** Paso con el que se achica la fuente: lo mínimo necesario para que entre. */
const FIT_STEP = 0.02;
const FIT_MIN = 0.4;

/**
 * Mide el nombre ya renderizado y achica la fuente (--fit) solo si hace falta:
 * si ocupa más de `maxLines` líneas o si una palabra no entra en el ancho.
 * El CSS del elemento debe usar `font-size: calc(<base> * var(--fit, 1))`.
 * Con `maxLines` = 1 el elemento debe tener `white-space: nowrap` y solo se mide el ancho
 * (la altura de los glifos de fuentes como Impact supera el line-height y daría falsos positivos).
 */
export function useNameFit<T extends HTMLElement = HTMLDivElement>(name: string, maxLines: number, layoutKey = '') {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let f = 1;
      el.style.setProperty('--fit', '1');
      const overflows = () => {
        if (el.scrollWidth > el.clientWidth + 1) return true;
        if (maxLines <= 1) return false;
        const fontPx = parseFloat(getComputedStyle(el).fontSize);
        const lineH = parseFloat(getComputedStyle(el).lineHeight) || fontPx;
        return el.scrollHeight > lineH * maxLines + 2;
      };
      while (overflows() && f > FIT_MIN) {
        f -= FIT_STEP;
        el.style.setProperty('--fit', f.toFixed(2));
      }
    };
    fit();
    // La fuente del título puede cargar después del primer render.
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    return () => { alive = false; };
  }, [name, maxLines, layoutKey]);
  return ref;
}
