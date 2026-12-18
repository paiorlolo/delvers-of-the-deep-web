// Textos de ambientación del Threat y la Cryptmaster Roll (Rodrigo, 2026-12-18: no decir que se tiró
// un dado; revestirlo de flavour). La mecánica no cambia: los números quedan en el tooltip.

/** Cuánto atrae la Party la mirada del Cryptmaster, por nivel de Threat (0 a 5). */
export const THREAT_MOOD = [
  'El Cryptmaster duerme. Nadie sabe que están aquí.',
  'Algo se removió en lo profundo. El Cryptmaster entreabre un ojo.',
  'Los pasos de la Party resuenan demasiado. El Cryptmaster escucha.',
  'Las antorchas tiemblan sin viento. El Cryptmaster los está buscando.',
  'Un murmullo recorre las paredes: el Cryptmaster sabe por dónde andan.',
  'El ojo del Cryptmaster está abierto por completo. Va a intervenir.',
] as const;

/** Cuando el Cryptmaster no interviene antes de una Crypt. */
const CALM = [
  '',
  'Un crujido lejano, y después silencio. El Cryptmaster vuelve a dormitar.',
  'Una sombra cruza el umbral y se disuelve. Esta vez, el Cryptmaster deja pasar a la Party.',
  'Algo los observa desde la oscuridad, pero no se mueve. Todavía.',
  'Se oye una risa ahogada en las paredes. El Cryptmaster se guarda la jugada… por ahora.',
  'El Cryptmaster contiene el aliento.',
] as const;

/** Cuando el Cryptmaster interviene: la frase depende de cuánto venía creciendo el Threat. */
const STRIKE = [
  '',
  'Apenas los había notado, pero el Cryptmaster decide mover una pieza.',
  'El Cryptmaster levanta la vista de su tablero. Algo cambia en esta Crypt.',
  'Las antorchas se apagan de golpe. El Cryptmaster ya no está dispuesto a esperar.',
  'Las paredes susurran sus nombres. El Cryptmaster tiene preparada una sorpresa.',
  'Nada pasa desapercibido bajo el ojo abierto del Cryptmaster.',
] as const;

const clampThreat = (t: number) => Math.max(0, Math.min(5, Math.round(t)));

export const threatMood = (threat: number): string => THREAT_MOOD[clampThreat(threat)]!;

/** Frase de la Cryptmaster Roll según el Threat previo y si se disparó un evento. */
export function rollFlavour(threat: number, triggered: boolean): string {
  const t = Math.max(1, clampThreat(threat));
  return (triggered ? STRIKE[t] : CALM[t])!;
}

/** Después de que el Cryptmaster interviene, el Threat vuelve a 0. */
export const THREAT_RESET = 'Satisfecho, el Cryptmaster aparta la mirada por un tiempo.';

/** Tooltip con la mecánica concreta, para quien la quiera ver. */
export const threatTooltip = (threat: number, max: number): string =>
  `${threatMood(threat)}\nThreat ${threat} de ${max}: cuanto más alto, más probable que el Cryptmaster intervenga antes de la próxima Crypt (${threat} en ${max}).`;
