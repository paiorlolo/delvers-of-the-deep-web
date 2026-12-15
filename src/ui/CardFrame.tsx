// Marco de tarjeta UPA: masas planas sin contorno. Un bloque desplazado más oscuro
// detrás (desregistro), cuerpo en el tono oscuro de la gama y franja de título en el tono medio.

import { BG, cardTones, type HueName } from '../art/palette';
import { hashSeed, organic } from '../art/shapes';

export function CardFrame({ id, hue }: { id: string; hue: HueName }) {
  const seed = hashSeed(id);
  const t = cardTones(hue);
  const body = organic([[1.5, 1.5], [98.5, 1.2], [98.8, 98.6], [1.2, 98.8]], seed, 0.5, 2, 0.4);
  const band = organic([[1.5, 1.6], [98.5, 1.3], [98.4, 10.5], [1.6, 11.2]], seed + 1, 0.3, 2, 0.4);
  return (
    <svg className="card-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d={body} fill={BG} transform="translate(2.2 1.6)" opacity={0.85} />
      <path d={body} fill={t.body} />
      <path d={band} fill={t.band} />
    </svg>
  );
}
