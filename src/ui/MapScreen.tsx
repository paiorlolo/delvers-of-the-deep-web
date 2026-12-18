// Mapa de descenso ramificado (PROTOTIPO, Rodrigo 2026-12-18). La Party baja por la escalera desde
// el Inn y elige caminos que siempre se bifurcan; el mapa scrollea hacia abajo y no tiene fin.
// Al resolver un nodo se abren sus salidas. Las Crypts se resuelven en CryptScreen;
// los puntos de descanso (Inn, curación, subir de nivel) se resuelven con un cartel.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

/** Filas que se dibujan debajo de la Party. */
const LOOKAHEAD = 6;
import { CorridorMark, EncounterBadge, MAP_BG, MAP_W, MapCave, MapStairs, NODE_HUE, NODE_R, NodeGlyph, nodeXY, PartyToken, ROW_H, STAIRS_H, trailPath } from '../art/DescentMapArt';
import { CLASS_HUE, HUES } from '../art/palette';
import { HEROES } from '../content/provisional';
import type { Bitacora } from '../domain/bitacora';
import { currentNode, encounterRange, findNode, isReachable, mapDepth, mapRows, openExits, type DescentMap, type MapNode, type MapNodeKind } from '../domain/descentMap';
import { partyUnits, type SessionState } from '../domain/session';
import { SessionStats } from './SessionStats';
import { BagPanel } from './BagPanel';
import { Stage } from './Stage';
import { UnitCard } from './UnitCard';

interface Props {
  session: SessionState & { map: DescentMap };
  bitacora: Bitacora;
  /** Cambios de equipamiento desde la Bag. */
  onSession: (next: SessionState) => void;
  /** Entrar a una salida abierta. */
  onEnter: (nodeId: string) => void;
  /** Resolver el punto de descanso actual; `toInn` vuelve a la entrada de la cueva. */
  onRest: (toInn: boolean) => void;
}

const KIND_INFO: Record<MapNodeKind, { title: string; text: string }> = {
  start: { title: 'Pie de la escalera', text: 'Por acá se baja desde el Inn. Elegí uno de los tres caminos.' },
  crypt: {
    title: 'Crypt',
    text: 'Una habitación: se enfrentan en orden Curses, Traps, todos los Monsters juntos y al final Treasures. El número es la cantidad de Encounters; qué es cada uno se sortea al entrar. Al terminarla, el Threat sube 1.',
  },
  corridor: { title: 'Pasadizo', text: 'Un atajo sin habitación: lleva directo al lugar de abajo.' },
  inn: { title: 'Regreso al Inn', text: 'Una escalera de vuelta a la entrada. Podés volver (la Party se cura del todo) o seguir bajando. Al volver a descender seguís desde acá.' },
  heal: { title: 'Fuente de curación', text: 'La Party recupera todo el HP.' },
  levelup: { title: 'Subir de nivel', text: 'Un Hero sube de nivel. Las reglas de Level todavía están pendientes: por ahora no tiene efecto.' },
};

type NodeState = 'current' | 'open' | 'visited' | 'ahead' | 'closed';

const STATE_TEXT: Record<NodeState, string> = {
  current: 'Acá está la Party.',
  open: 'Salida abierta: click para entrar.',
  visited: 'Ya pasaste por acá.',
  ahead: 'Más adelante en tu camino.',
  closed: 'Quedó en otra rama: ya no se puede llegar.',
};

const heroHue = (id: string) => CLASS_HUE[HEROES.find((h) => h.id === id)?.heroClass ?? 'warrior'] ?? 'yellow';

export function MapScreen({ session, bitacora, onEnter, onRest, onSession }: Props) {
  const [bagOpen, setBagOpen] = useState(false);
  const map = session.map;
  const scroller = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const here = currentNode(map);
  const open = new Set(openExits(map));
  const walked = useMemo(() => new Set(map.path), [map.path]);
  const units = partyUnits(session);

  // La primera vez la Party aparece arriba de la escalera y baja hasta el inicio del mapa.
  const firstArrival = map.path.length === 1;
  const [token, setToken] = useState<[number, number]>(() => (firstArrival ? [MAP_W / 2, 40] : nodeXY(here)));
  useEffect(() => {
    const t = setTimeout(() => setToken(nodeXY(here)), 60);
    return () => clearTimeout(t);
  }, [map.current]);

  // Scroll: el nodo actual queda en el tercio superior; las filas nuevas aparecen abajo.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const y = Math.max(0, nodeXY(here)[1] - 300);
    el.scrollTo({ top: firstArrival ? 0 : y, behavior: firstArrival ? 'auto' : 'smooth' });
  }, [map.current]);

  const stateOf = (n: MapNode): NodeState =>
    n.id === map.current ? 'current' : open.has(n.id) ? 'open' : walked.has(n.id) ? 'visited' : isReachable(map, n.id) ? 'ahead' : 'closed';

  // Se dibujan todas las filas hasta LOOKAHEAD debajo de la Party.
  const lastRow = here.row + LOOKAHEAD;
  const nodes = useMemo(() => mapRows(map.seed, lastRow).flat(), [map.seed, lastRow]);
  const height = STAIRS_H + lastRow * ROW_H + ROW_H / 2;
  const shown = hover ? findNode(map, hover) : null;
  const restPending = !map.resolved && here.kind !== 'crypt' && here.kind !== 'start';

  return (
    <Stage className="map-screen">
      <header className="topbar">
        <div className="logo">Delvers <i>of the</i> Deep</div>
        <div className="topbar__center">Descenso · fila {mapDepth(map)}</div>
        <SessionStats session={session} bitacora={bitacora} onBag={() => setBagOpen(true)} />
      </header>

      <section className="map-party">
        {units.map((u) => (
          <UnitCard key={u.uid} unit={u} units={units} expanded={false} state="idle" targetable={false} hovered={false} flashes={[]} />
        ))}
      </section>

      <div className="map-scroll" ref={scroller}>
        <svg width={MAP_W} height={height} viewBox={`0 0 ${MAP_W} ${height}`} className="map-svg">
          <rect width={MAP_W} height={height} fill={MAP_BG} />
          <MapCave rows={lastRow + 2} />
          <g>
          <MapStairs />
          {/* Senderos */}
          {nodes
            .filter((n) => n.row < lastRow)
            .flatMap((n) =>
              n.exits.map((e, k) => {
                const to = findNode(map, e);
                const idx = map.path.indexOf(n.id);
                const cls =
                  idx >= 0 && map.path[idx + 1] === e
                    ? 'walked'
                    : map.resolved && (n.id === map.current || (n.kind === 'corridor' && here.exits.includes(n.id)))
                      ? 'open'
                      : isReachable(map, n.id) && isReachable(map, e)
                        ? 'ahead'
                        : 'closed';
                return <path key={`${n.id}>${e}`} d={trailPath(nodeXY(n), nodeXY(to), n.row * 97 + n.i * 13 + k)} className={`map-trail is-${cls}`} />;
              }),
            )}
          {/* Nodos */}
          {nodes.map((n) => {
            const st = stateOf(n);
            const [x, y] = nodeXY(n);
            if (n.kind === 'corridor')
              return (
                <g key={n.id} className={`map-node map-corridor is-${st}`} transform={`translate(${x},${y})`} onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}>
                  <CorridorMark />
                </g>
              );
            const enter = () => st === 'open' && onEnter(n.id);
            return (
              <g
                key={n.id}
                className={`map-node is-${st}`}
                transform={`translate(${x},${y})`}
                role={st === 'open' ? 'button' : undefined}
                tabIndex={st === 'open' ? 0 : -1}
                aria-label={`${KIND_INFO[n.kind].title}. ${STATE_TEXT[st]}`}
                onClick={enter}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), enter())}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover((h) => (h === n.id ? null : h))}
              >
                <g className="map-node__float">
                  {(st === 'current' || st === 'open') && (
                    <circle r={NODE_R + 9} className={st === 'current' ? 'map-node__ring is-here' : 'map-node__ring'} />
                  )}
                  <NodeGlyph kind={n.kind} />
                  {n.encounters !== undefined && <EncounterBadge count={n.encounters} />}
                </g>
              </g>
            );
          })}
          <g className="map-token" style={{ transform: `translate(${token[0] - NODE_R - 26}px, ${token[1] - 12}px)` }}>
            <PartyToken hues={session.party.map((m) => heroHue(m.heroId))} />
          </g>
          </g>
        </svg>
      </div>

      <aside className="map-side">
        <div className={`map-caption ${shown ? '' : 'is-idle'}`} aria-live="polite">
          {shown ? (
            <>
              <b>{KIND_INFO[shown.kind].title}</b>
              <span>{KIND_INFO[shown.kind].text}</span>
              {shown.encounters !== undefined && (
                <em>
                  {shown.encounters} Encounters (a esta altura salen de {encounterRange(shown.row)[0]} a {encounterRange(shown.row)[1]}).
                </em>
              )}
              <em>{STATE_TEXT[stateOf(shown)]}</em>
            </>
          ) : map.resolved ? (
            <span>Elegí una de las salidas que brillan para seguir bajando.</span>
          ) : (
            <span>Resolvé este lugar para abrir las salidas.</span>
          )}
        </div>
        <ul className="map-legend">
          {(['crypt', 'inn', 'heal', 'levelup'] as const).map((k) => (
            <li key={k}>
              <svg width={44} height={44} viewBox="-26 -26 52 52" aria-hidden>
                <NodeGlyph kind={k} r={24} />
              </svg>
              <span style={{ color: HUES[NODE_HUE[k]].light }}>{KIND_INFO[k].title}</span>
            </li>
          ))}
        </ul>
        <p className="map-proto">Prototipo: el mapa no tiene fin y la mezcla de lugares es provisional.</p>
      </aside>

      {restPending && (
        <div className="overlay">
          <div className="overlay__card map-rest">
            <svg width={120} height={120} viewBox="-60 -60 120 120" aria-hidden>
              <NodeGlyph kind={here.kind} r={56} />
            </svg>
            <h1>{KIND_INFO[here.kind].title}</h1>
            <p>{KIND_INFO[here.kind].text}</p>
            <div className="btn-row">
              {here.kind === 'inn' ? (
                <>
                  <button className="btn" onClick={() => onRest(true)}>Volver al Inn</button>
                  <button className="btn btn--ghost" onClick={() => onRest(false)}>Seguir bajando</button>
                </>
              ) : (
                <button className="btn" onClick={() => onRest(false)}>{here.kind === 'heal' ? 'Curar a la Party' : 'Continuar'}</button>
              )}
            </div>
          </div>
        </div>
      )}
      {bagOpen && <BagPanel session={session} onChange={onSession} onClose={() => setBagOpen(false)} />}
    </Stage>
  );
}
