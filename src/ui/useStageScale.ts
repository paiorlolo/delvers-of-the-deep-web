import { useEffect, useState } from 'react';

/** El escenario se diseña a 1920×1080 y se escala para caber en la ventana (letterbox). */
export const STAGE_W = 1920;
export const STAGE_H = 1080;

export function useStageScale(): number {
  const calc = () => Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const onResize = () => setScale(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}
