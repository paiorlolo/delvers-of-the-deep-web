// Crypt (Room) del mapa de descenso: sus N Encounters salen al azar y se resuelven en orden
// (GAME_RULES: Exploration): Curses una a una, Traps una a una, todos los Monsters juntos y al final
// los Treasures. Cada Encounter se revela recién cuando le toca.

import { useEffect, useState } from 'react';
import { rollFlavour, THREAT_RESET } from './threatFlavour';
import { EmblemIcon } from '../art/emblems';
import { HUES, CREAM, type HueName } from '../art/palette';
import { CURSE_BY_ID, TRAP_BY_ID, TREASURE_BY_ID } from '../content/encounters';
import { HERO_BY_ID } from '../content/provisional';
import { CM_EVENT_BY_ID } from '../content/cryptmaster';
import type { Bitacora } from '../domain/bitacora';
import { monsterUnit } from '../domain/combat';
import {
  currentEncounter,
  needsEntrapment,
  partyWiped,
  trapTn,
  stepEncounters,
  trapEligible,
  treasureBlocker,
  type CryptState,
  type EncounterKind,
  type TreasureChoice,
} from '../domain/crypt';
import { mapDepth, type DescentMap } from '../domain/descentMap';
import { BAG_CAPACITY, partyUnits, type SessionState } from '../domain/session';
import { CurseCard, TrapCard, TreasureCard } from './EncounterCards';
import { SessionStats } from './SessionStats';
import { BagPanel } from './BagPanel';
import { Stage } from './Stage';
import { PartyCheck, usePartyCheckDone } from './PartyCheck';
import { UnitCard } from './UnitCard';
import { ATTR_LABEL } from './format';

interface Props {
  session: SessionState & { crypt: CryptState; map: DescentMap };
  bitacora: Bitacora;
  /** Cambios de equipamiento desde la Bag. */
  onSession: (next: SessionState) => void;
  onRollCurse: () => void;
  onAssignCurse: (heroId: string) => void;
  onRollTrap: (heroIds: string[]) => void;
  onContinue: () => void;
  onFight: () => void;
  onTreasure: (choice: TreasureChoice) => void;
  onDefeat: () => void;
  onDismissEvent: () => void;
  onRollDoors: () => void;
  onEntrap: (heroId: string) => void;
}

const KIND: Record<EncounterKind, { label: string; hue: HueName }> = {
  curse: { label: 'Curse', hue: 'brown' },
  trap: { label: 'Trap', hue: 'violet' },
  monster: { label: 'Monster', hue: 'grey' },
  treasure: { label: 'Treasure', hue: 'gold' },
};

const heroName = (id: string) => HERO_BY_ID.get(id)?.name ?? id;

function entityName(kind: EncounterKind, id: string): string {
  if (kind === 'curse') return CURSE_BY_ID.get(id)!.name;
  if (kind === 'trap') return TRAP_BY_ID.get(id)!.name;
  if (kind === 'treasure') return TREASURE_BY_ID.get(id)!.name;
  return monsterUnit(id).name;
}

function entityIcon(kind: EncounterKind, id: string): string | undefined {
  return kind === 'curse' ? CURSE_BY_ID.get(id)!.icon : kind === 'trap' ? TRAP_BY_ID.get(id)!.icon : kind === 'treasure' ? TREASURE_BY_ID.get(id)!.icon : undefined;
}

export function CryptScreen({ session, bitacora, onRollCurse, onAssignCurse, onRollTrap, onContinue, onFight, onTreasure, onDefeat, onDismissEvent, onRollDoors, onEntrap, onSession }: Props) {
  const [bagOpen, setBagOpen] = useState(false);
  const crypt = session.crypt;
  // Dwarven Doors: mientras no se fuerce la puerta no se ve ningún Encounter.
  const gate = crypt.gate;
  const cur = gate ? undefined : currentEncounter(crypt);
  const step = gate ? [] : stepEncounters(crypt);
  const treasuresAhead = !!cur && (cur.kind === 'monster' || cur.kind === 'treasure');
  // Progreso dentro de la Crypt: "3 de 5"; los Monsters juntos ocupan un rango ("3–4 de 5").
  const total = crypt.encounters.length;
  const progress = !cur
    ? undefined
    : step.length > 1
      ? `${crypt.step + 1}–${crypt.step + step.length} de ${total}`
      : `${crypt.step + 1} de ${total}`;
  const outcome = crypt.outcome;
  const event = crypt.event ? CM_EVENT_BY_ID.get(crypt.event) : undefined;
  const hiddenTreasure = crypt.event === 'hidden_treasure';
  const entrapping = needsEntrapment(session);
  const units = partyUnits(session);
  const [picked, setPicked] = useState<string[]>([]);
  // Al cambiar de Encounter se limpia la selección de Heroes.
  useEffect(() => setPicked([]), [crypt.step, outcome?.id]);

  const trap = cur?.kind === 'trap' ? TRAP_BY_ID.get(cur.id)! : undefined;
  const eligible = trap ? trapEligible(session, trap) : [];
  const assigning = outcome?.needsAssign === true;
  const choosingTrap = !!trap && !outcome;
  const choosingTreasure = cur?.kind === 'treasure' && !hiddenTreasure;

  const clickHero = (id: string) => {
    if (entrapping) return onEntrap(id);
    if (assigning) return shown && onAssignCurse(id);
    if (choosingTrap && eligible.includes(id)) {
      setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < trap!.participants ? [...p, id] : [...p.slice(1), id]));
      return;
    }
    if (choosingTreasure && !treasureBlocker(session, { to: 'hero', heroId: id })) onTreasure({ to: 'hero', heroId: id });
  };
  const heroTargetable = (id: string) =>
    entrapping || (assigning && shown) || (choosingTrap && eligible.includes(id)) || (choosingTreasure && !treasureBlocker(session, { to: 'hero', heroId: id }));

  // El resumen y las decisiones aparecen recién cuando termina la animación del Check.
  const shown = usePartyCheckDone(outcome?.checks);
  const gateCheck = typeof gate === 'object' ? gate : undefined;
  const gateShown = usePartyCheckDone(gateCheck?.checks);
  const wiped = partyWiped(session) && shown;

  return (
    <Stage className="map-screen crypt-screen">
      <header className="topbar">
        <div className="logo">Delvers <i>of the</i> Deep</div>
        <div className="topbar__center">
          Crypt · fila {mapDepth(session.map)}
        </div>
        <SessionStats session={session} bitacora={bitacora} onBag={() => setBagOpen(true)} />
      </header>

      <section className="map-party crypt-party">
        {units.map((u) => (
          <UnitCard
            key={u.uid}
            unit={u}
            units={units}
            expanded={false}
            state={picked.includes(u.defId) || crypt.entrapped === u.defId ? 'selected' : 'idle'}
            targetable={heroTargetable(u.defId)}
            hovered={false}
            flashes={[]}
            onClick={heroTargetable(u.defId) ? () => clickHero(u.defId) : undefined}
          />
        ))}
      </section>

      <ol className="crypt-track" aria-label="Encounters de la Crypt, en orden">
        {progress && (
          <li className="crypt-progress" title="Encounter actual y total de Encounters de esta Crypt">
            <span>Encounter</span>
            <b>{progress}</b>
          </li>
        )}
        {crypt.encounters.filter((e, i) => !gate && (i < crypt.step || step.includes(e))).map((e, i) => {
          const done = i < crypt.step;
          const now = step.includes(e);
          const known = done || now;
          const icon = known ? entityIcon(e.kind, e.id) : undefined;
          const h = HUES[KIND[e.kind].hue];
          return (
            <li key={e.id} className={`crypt-chip ${done ? 'is-done' : ''} ${now ? 'is-now' : ''}`} style={{ ['--chip' as string]: h.fill }}>
              <span className="crypt-chip__kind">{KIND[e.kind].label}</span>
              <span className="crypt-chip__body">
                {icon && <EmblemIcon icon={icon} size={30} bg={h.fill} fg={h.ink} hl={CREAM} />}
                <span className="crypt-chip__name">{known ? entityName(e.kind, e.id) : '?'}</span>
              </span>
            </li>
          );
        })}
        {/* Después de los Monsters solo pueden quedar Treasures: es el único caso en que se muestra qué y cuántos vienen (Rodrigo, 2026-12-18). */}
        {treasuresAhead && crypt.encounters.slice(crypt.step + step.length).map((e) => (
          <li key={e.id} className="crypt-chip is-future" style={{ ['--chip' as string]: HUES[KIND.treasure.hue].fill }} title="Treasure todavía sin revelar">
            <span className="crypt-chip__kind">{KIND.treasure.label}</span>
            <span className="crypt-chip__body"><span className="crypt-chip__name">?</span></span>
          </li>
        ))}
        {!treasuresAhead && (gate ? crypt.encounters.length > 0 : crypt.step + step.length < crypt.encounters.length) && (
          <li className="crypt-chip crypt-chip--more" title="Hay más Encounters después, todavía ocultos.">
            <span className="crypt-chip__kind">Después</span>
            <span className="crypt-chip__body"><span className="crypt-chip__name">?</span></span>
          </li>
        )}
      </ol>

      <div className="crypt-stage">
        {cur?.kind === 'curse' && <div className="crypt-card"><CurseCard id={cur.id} /></div>}
        {cur?.kind === 'trap' && <div className="crypt-card"><TrapCard id={cur.id} hidePenalty={!outcome} tn={trapTn(crypt, TRAP_BY_ID.get(cur.id)!)} /></div>}
        {cur?.kind === 'treasure' && <div className="crypt-card"><TreasureCard id={cur.id} /></div>}
        {cur?.kind === 'monster' && (
          <div className="crypt-monsters">
            {step.map((e) => {
              const m = monsterUnit(e.id);
              return <UnitCard key={e.id} unit={m} units={[m]} expanded state="idle" targetable={false} hovered={false} flashes={[]} />;
            })}
          </div>
        )}
      </div>

      <aside className="map-side crypt-side">
        {(crypt.cmRoll || crypt.notices?.length) && (
          <div className="map-caption crypt-cm">
            {crypt.cmRoll && (
              <span>
                {rollFlavour(crypt.cmRoll.threat, !!event)}{' '}
                {event && <b title={event.text}>{event.name}</b>}
              </span>
            )}
            {event && <em>{event.text}</em>}
            {crypt.notices?.map((n) => <em key={n}>{n}</em>)}
          </div>
        )}
        <div className="map-caption crypt-panel" aria-live="polite">
          {gate === 'pending' && (
            <>
              <b>Dwarven Doors</b>
              <span>La puerta está trabada. Toda la Party hace un Attack Check y suma sus éxitos: hacen falta {3 * session.party.length}.</span>
              <button className="btn" onClick={onRollDoors}>Forzar la puerta</button>
            </>
          )}
          {gateCheck && (
            <>
              <b>{!gateShown ? 'Dwarven Doors: Check' : gateCheck.success ? 'La puerta cede' : 'La puerta no cede'}</b>
              <PartyCheck checks={gateCheck.checks} />
            </>
          )}
          {gateCheck && gateShown && (
            <>
              <span className="crypt-summary">Total {gateCheck.hits} contra {gateCheck.tn}.</span>
              {!gateCheck.success && <em>La Party vuelve al Inn y pierde 1 Time. La Crypt queda sin explorar.</em>}
              <button className="btn" onClick={onContinue}>{gateCheck.success ? 'Entrar' : 'Volver al Inn'}</button>
            </>
          )}
          {cur?.kind === 'curse' && !outcome && (
            <>
              <b>Curse</b>
              <span>Toda la Party hace un Holiness Check y suma sus éxitos. Hacen falta {CURSE_BY_ID.get(cur.id)!.tn}.</span>
              <button className="btn" onClick={onRollCurse}>Holiness Check</button>
            </>
          )}
          {trap && !outcome && (
            <>
              <b>Trap</b>
              {eligible.length > 0 ? (
                <span>
                  Elegí hasta {trap.participants} {trap.participants === 1 ? 'Hero' : 'Heroes'} para el {ATTR_LABEL[trap.attribute]} Check
                  (click en su carta). Sus éxitos se suman contra {trapTn(crypt, trap)}.
                </span>
              ) : (
                <span>Ningún Hero de la Party puede participar: la Trap fracasa sola.</span>
              )}
              <button className="btn" disabled={eligible.length > 0 && picked.length === 0} onClick={() => onRollTrap(picked)}>
                {eligible.length > 0 ? `${ATTR_LABEL[trap.attribute]} Check (${picked.length}/${trap.participants})` : 'Enfrentarla'}
              </button>
            </>
          )}
          {outcome && (
            <>
              <b>{!shown ? `${outcome.kind === 'curse' ? 'Curse' : 'Trap'}: Check` : outcome.success ? 'Superada' : 'Fracaso'}</b>
              <PartyCheck checks={outcome.checks} />
            </>
          )}
          {outcome && shown && (
            <>
              <span className="crypt-summary">
                Total {outcome.hits} contra {outcome.tn}. {outcome.success ? `+${outcome.xp} XP.` : ''}
              </span>
              {!outcome.success && outcome.kind === 'trap' && (
                <em>
                  Penalidad: {TRAP_BY_ID.get(outcome.id)!.penaltyText.replace(/^Si fracasa, /, '')}
                  {outcome.checks.length === 0 && ' Como no participó nadie, lo que es para los participantes no alcanza a ningún Hero.'}
                </em>
              )}
              {outcome.dead.length > 0 && <em>Murió: {outcome.dead.map(heroName).join(', ')}.</em>}
              {assigning && <em>Elegí qué Hero recibe la Curse (click en su carta). Ocupa un slot hasta volver al Inn.</em>}
              {outcome.cursed && <em>{heroName(outcome.cursed)} recibe la Curse.</em>}
              {!assigning && !wiped && <button className="btn" onClick={onContinue}>Seguir</button>}
            </>
          )}
          {cur?.kind === 'monster' && (
            <>
              <b>Monsters</b>
              <span>{step.length === 1 ? 'El Monster se enfrenta' : `Los ${step.length} Monsters se enfrentan juntos`} en un solo combate. No se puede huir.</span>
              {entrapping && (
                <em>
                  Entrapment: elegí qué Hero queda atrapado (click en su carta). No puede actuar ni ser atacado.
                  {crypt.entrapped && ` Atrapado: ${heroName(crypt.entrapped)}.`}
                </em>
              )}
              <button className="btn" disabled={entrapping && !crypt.entrapped} onClick={onFight}>Combatir</button>
            </>
          )}
          {cur?.kind === 'treasure' && hiddenTreasure && (
            <>
              <b>Treasure</b>
              <span>Hidden Treasure: el azar decide si se canjea o se equipa, y a quién.</span>
              <button className="btn" onClick={() => onTreasure({ to: 'bank' })}>Que decida el Cryptmaster</button>
            </>
          )}
          {choosingTreasure && (
            <>
              <b>Treasure</b>
              <span>Canjealo ahora por {TREASURE_BY_ID.get(cur.id)!.xp} XP, guardalo en la Bag o equipáselo a un Hero (click en su carta).</span>
              <div className="crypt-btns">
                <button className="btn" onClick={() => onTreasure({ to: 'bank' })}>Canjear · {TREASURE_BY_ID.get(cur.id)!.xp} XP</button>
                <button className="btn btn--ghost" disabled={!!treasureBlocker(session, { to: 'bag' })} title={treasureBlocker(session, { to: 'bag' })} onClick={() => onTreasure({ to: 'bag' })}>
                  A la Bag ({session.bag.length}/{BAG_CAPACITY})
                </button>
              </div>
            </>
          )}
        </div>
        <p className="map-proto">
          Orden: Curses, Traps, Monsters juntos y Treasures. Cada Crypt terminada atrae la mirada del Cryptmaster (Threat +1); cuanto más alto el Threat, más probable que intervenga en la siguiente.
        </p>
      </aside>

      {event && crypt.announced === false && (
        <div className="overlay">
          <div className="overlay__card cm-event">
            <h1>Cryptmaster</h1>
            <p>{rollFlavour(crypt.cmRoll?.threat ?? 1, true)}</p>
            <h2 className="cm-event__name">{event.name}</h2>
            <p className="cm-event__text">{event.text}</p>
            <p className="hint">{THREAT_RESET} (Threat 0)</p>
            <button className="btn" onClick={onDismissEvent}>Seguir</button>
          </div>
        </div>
      )}

      {wiped && (
        <div className="overlay">
          <div className="overlay__card">
            <h1>Derrota</h1>
            <p>Toda la Party murió. Lo que viste queda como silueta en la Bitácora.</p>
            <button className="btn" onClick={onDefeat}>Volver al menú</button>
          </div>
        </div>
      )}
      {bagOpen && <BagPanel session={session} onChange={onSession} onClose={() => setBagOpen(false)} />}
    </Stage>
  );
}
