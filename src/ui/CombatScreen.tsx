import { useEffect, useMemo, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { ThreatIcon, XpIcon } from '../art/Icons';
import { MAX_THREAT } from '../domain/session';
import { CM_EVENT_BY_ID } from '../content/cryptmaster';
import { getPassive, TEST_HEROES, TEST_ENCOUNTER } from '../content/provisional';
import {
  activatableHeroes,
  apply,
  createCombat,
  createCombatWith,
  getUnit,
  legalTargets,
  living,
  needsBreathTarget,
  nextMonster,
  pendingUnits,
  playerOrdersMonsters,
  priorityCause,
  type CombatSetup,
  type CombatState,
  type Command,
} from '../domain/combat';
import type { Unit } from '../domain/types';
import { ActionPanel } from './ActionPanel';
import { threatTooltip } from './threatFlavour';
import { BagButton, BagPanel } from './BagPanel';
import { CheckDisplay } from './CheckDisplay';
import { describeEventParts, type LogPart } from './format';
import { LogLine } from './LogLine';
import { holdAfter, project, type Playback } from './playback';
import { actionSpec, previewAction, type PlannedAction } from './preview';
import { UnitCard, type Flash } from './UnitCard';
import { STAGE_H, STAGE_W, useStageScale } from './useStageScale';

/** Pausa antes de que un Monster actúe, para ver quién va a atacar. */
const MONSTER_DELAY_MS = 900;
const newSeed = () => Math.floor(Math.random() * 1_000_000);

// ---------- Layout (escenario de 1920×1080) ----------
const MARGIN = 40;
const GUTTER = 24;
const TOP = 96;
const BOTTOM = 20;
const CONTROLS_W = 360;
const LOG_OPEN_W = 340;
const LOG_CLOSED_W = 56;
/** Medidas naturales de las cartas (escala 1) y separación entre cartas y filas. */
const EXPANDED = { w: 330, h: 370 };
const COLLAPSED_W = 250;
const CARD_GAP = 22;
const ROW_GAP = 70;

/** Escala de las cartas: la mayor que deja entrar ambas filas en el espacio libre. */
function cardScale(boardW: number, heroes: number, monsters: number): number {
  const monsterRow = monsters * EXPANDED.w + (monsters - 1) * CARD_GAP;
  const heroRow = (heroes - 1) * COLLAPSED_W + EXPANDED.w + (heroes - 1) * CARD_GAP;
  const byWidth = boardW / Math.max(monsterRow, heroRow);
  const byHeight = (STAGE_H - TOP - BOTTOM - ROW_GAP) / (EXPANDED.h * 2);
  return Math.min(byWidth, byHeight, 1.3);
}

/** Tras ganar un combate de la partida, pausa con el cartel de victoria antes de volver al mapa. */
const RETURN_DELAY_MS = 2200;

/** Combate de la partida: la Party de la Session contra los Monsters dados. */
export interface SessionCombat {
  heroes: Unit[];
  /** Bag de la Party: se puede mirar durante el combate, pero no intercambiar. */
  bag?: string[];
  monsters: string[];
  /** Cryptmaster Event de la Crypt y lo que agrega al combate. */
  setup?: CombatSetup;
  /** Entrapment: cayó el resto de la Party y el Hero atrapado vuelve solo al Inn. */
  onEscape?: (result: CombatState) => void;
  /** Threat level de la partida, solo para mostrarlo. */
  threat: number;
  /** Al ganar se vuelve solo al mapa de descenso. */
  onVictory: (result: CombatState) => void;
  /** Toda la Party cayó: la partida fracasa. */
  onDefeat: () => void;
}

const testCombat = (seed: number) => createCombat(seed, TEST_HEROES.map((h) => h.id), TEST_ENCOUNTER);

/**
 * Pantalla de combate. Sin `session` es el combate de prueba de Etapa 1 (Party fija contra el
 * Encounter de prueba, se puede repetir); con `session`, el combate de la partida al descender.
 */
export function CombatScreen({ onExit, session }: { onExit: () => void; session?: SessionCombat }) {
  const scale = useStageScale();
  const [seed, setSeed] = useState(newSeed);
  const [bagOpen, setBagOpen] = useState(false);
  const [state, setState] = useState<CombatState>(() =>
    session ? createCombatWith(seed, session.heroes, session.monsters, session.setup) : testCombat(seed),
  );
  const [playback, setPlayback] = useState<Playback | null>(null);
  /** Índice del log donde empezó el último comando (para el panel de resolución). */
  const [cmdFrom, setCmdFrom] = useState(0);
  const [heroUid, setHeroUid] = useState<string | null>(null);
  const [action, setAction] = useState<PlannedAction | null>(null);
  const [hoverUid, setHoverUid] = useState<string | null>(null);
  /** Hero abierto para inspeccionar cuando no hay uno elegido. */
  const [inspectUid, setInspectUid] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(true);

  const busy = playback !== null;
  /** Lo que ve el jugador: durante la reproducción, el estado proyectado hasta el Event actual. */
  const view = playback ? project(playback, state) : state;

  const run = (cmd: Command) => {
    const next = apply(state, cmd);
    setCmdFrom(state.log.length);
    setPlayback({ base: state, events: next.log.slice(state.log.length), cursor: 0 });
    setState(next);
  };

  const restart = () => {
    const s = newSeed();
    setSeed(s);
    setState(testCombat(s));
    setPlayback(null);
    setCmdFrom(0);
    setHeroUid(null);
    setAction(null);
    setInspectUid(null);
  };

  // Avance de la reproducción: un Event por vez, con la pausa que necesita cada uno.
  useEffect(() => {
    if (!playback) return;
    const { cursor, events } = playback;
    const wait = cursor === 0 ? 250 : holdAfter(events[cursor - 1]!);
    const t = setTimeout(
      () => setPlayback(cursor >= events.length ? null : { ...playback, cursor: cursor + 1 }),
      wait,
    );
    return () => clearTimeout(t);
  }, [playback]);

  /** Command + Breath Weapon: Monster ya elegido, falta el Hero que recibe el aliento. */
  const [pendingMonster, setPendingMonster] = useState<string | null>(null);
  // Con Command (Ravenwild) el jugador elige qué Monster actúa: no avanzan solos.
  const choosingMonster = !busy && !state.outcome && state.turn === 'monster' && playerOrdersMonsters(state) && !pendingMonster;
  // Breath Weapon: antes de cada ataque de un Monster el jugador elige qué Hero recibe el aliento.
  const breath = !busy && needsBreathTarget(state);
  const choosingBreath = breath && (!playerOrdersMonsters(state) || !!pendingMonster);
  const cmEvent = state.cm ? CM_EVENT_BY_ID.get(state.cm.event) : undefined;

  // Los Monsters actúan solos cuando no hay nada reproduciéndose.
  useEffect(() => {
    if (busy || state.outcome || state.turn !== 'monster' || playerOrdersMonsters(state) || needsBreathTarget(state)) return;
    const t = setTimeout(() => run({ type: 'monsterAct' }), MONSTER_DELAY_MS);
    return () => clearTimeout(t);
  }, [state, busy]);

  // Al terminar la activación de un Hero, limpiar la selección.
  useEffect(() => {
    if (heroUid && !activatableHeroes(state).some((h) => h.uid === heroUid)) {
      setHeroUid(null);
      setAction(null);
    }
  }, [state, heroUid]);

  const phase = busy ? 'busy' : state.outcome ? 'over' : state.turn;
  const hero = heroUid && !busy ? getUnit(view, heroUid) : undefined;
  const spec = action ? actionSpec(action) : undefined;
  const targets = useMemo(
    () => (choosingBreath
      ? living(view, 'hero').map((u) => u.uid)
      : choosingMonster
      ? pendingUnits(view, 'monster').map((u) => u.uid)
      : hero && spec ? legalTargets(view, hero, spec.target).map((u) => u.uid) : []),
    [view, hero, spec, choosingMonster, choosingBreath],
  );
  const hoverTarget = hoverUid && targets.includes(hoverUid) ? getUnit(view, hoverUid) : undefined;

  // Quién actúa y sobre quién, según lo que se está mostrando.
  const lastCheck = [...view.log.slice(cmdFrom)].reverse().find((e) => e.type === 'checkRolled');
  const actorUid = busy && lastCheck?.type === 'checkRolled'
    ? lastCheck.check.actorUid
    : phase === 'monster' && !choosingMonster ? nextMonster(state)?.uid : undefined;
  const struckUid = busy && lastCheck?.type === 'checkRolled' ? lastCheck.targetUid : undefined;
  const actingMonster = phase === 'monster' && !choosingMonster ? nextMonster(state) : undefined;

  const flashesFor = (uid: string): Flash[] =>
    !playback
      ? []
      : view.log.slice(cmdFrom).flatMap((e, i): Flash[] => {
          const key = `${cmdFrom + i}`;
          if (e.type === 'damageDealt' && e.targetUid === uid) return [{ key, text: `-${e.amount}`, kind: 'damage' }];
          if (e.type === 'healed' && e.targetUid === uid) return [{ key, text: `+${e.amount}`, kind: 'heal' }];
          return [];
        });

  const onCardClick = (u: Unit) => {
    if (state.outcome || busy) return;
    if (choosingBreath && targets.includes(u.uid)) {
      run({ type: 'monsterAct', breathTargetUid: u.uid, ...(pendingMonster && { monsterUid: pendingMonster }) });
      setPendingMonster(null);
      setHoverUid(null);
      return;
    }
    if (choosingMonster && targets.includes(u.uid)) {
      if (breath) setPendingMonster(u.uid);
      else run({ type: 'monsterAct', monsterUid: u.uid });
      setHoverUid(null);
      return;
    }
    if (hero && action && targets.includes(u.uid)) {
      run(
        action.kind === 'attack'
          ? { type: 'heroAttack', heroUid: hero.uid, targetUid: u.uid }
          : { type: 'heroActivate', heroUid: hero.uid, attachmentId: action.attachmentId, targetUid: u.uid },
      );
      setAction(null);
      setHoverUid(null);
      return;
    }
    if (u.side !== 'hero') return;
    if (activatableHeroes(state).some((h) => h.uid === u.uid)) {
      const same = u.uid === heroUid;
      setHeroUid(same ? null : u.uid);
      setInspectUid(same ? null : u.uid);
      setAction(null);
      return;
    }
    setInspectUid((cur) => (cur === u.uid ? null : u.uid));
  };

  // Monsters siempre expandidos; entre los Heroes, uno solo: el elegido o el inspeccionado.
  const expandedHero = heroUid ?? inspectUid;

  const cardState = (u: Unit): 'idle' | 'ready' | 'selected' | 'acted' | 'acting' => {
    if (u.hp <= 0) return 'idle';
    if (u.sidelined) return 'acted';
    if (actorUid === u.uid) return 'acting';
    if (u.uid === heroUid && !busy) return 'selected';
    if (view.acted.includes(u.uid)) return 'acted';
    if (u.side === 'hero' && phase === 'hero' && activatableHeroes(view).some((h) => h.uid === u.uid)) return 'ready';
    return 'idle';
  };

  const badgeFor = (u: Unit) =>
    hero && spec && hoverTarget?.uid === u.uid ? previewAction(view.units, hero, spec, u).outcome?.badge : undefined;

  const renderCard = (u: Unit) => (
    <UnitCard
      key={u.uid}
      unit={u}
      units={view.units}
      expanded={u.side === 'monster' || expandedHero === u.uid}
      state={cardState(u)}
      struck={struckUid === u.uid}
      targetable={targets.includes(u.uid)}
      hovered={hoverUid === u.uid}
      badge={badgeFor(u)}
      flashes={flashesFor(u.uid)}
      onClick={() => onCardClick(u)}
      onHover={(h) => setHoverUid(h ? u.uid : null)}
    />
  );

  const log = view.log
    .map((e) => describeEventParts(view, e))
    .filter((x): x is LogPart[] => !!x)
    .slice(-28);

  const logW = logOpen ? LOG_OPEN_W : LOG_CLOSED_W;
  const boardW = STAGE_W - MARGIN * 2 - GUTTER * 2 - CONTROLS_W - logW;
  const heroes = view.units.filter((u) => u.side === 'hero');
  const monsters = view.units.filter((u) => u.side === 'monster');
  const zoom = cardScale(boardW, heroes.length, monsters.length);
  const showOutcome = state.outcome && !busy;
  /** Entrapment: el Hero atrapado sobrevive a la derrota del resto. */
  const escaped = state.outcome === 'defeat' ? state.units.find((u) => u.side === 'hero' && u.sidelined && u.hp > 0) : undefined;

  // En la partida, la victoria vuelve sola al mapa de descenso tras una pausa.
  useEffect(() => {
    if (!session || !showOutcome || state.outcome !== 'victory') return;
    const t = setTimeout(() => session.onVictory(state), RETURN_DELAY_MS);
    return () => clearTimeout(t);
  }, [showOutcome]);

  return (
    <div className="viewport">
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <Backdrop />
        <header className="topbar">
          <div className="logo">Delvers <i>of the</i> Deep</div>
          <div className="topbar__center">
            Ronda {view.round} · {phase === 'monster' ? 'Turno de Monsters' : phase === 'hero' ? 'Turno de Heroes' : phase === 'busy' ? 'Resolviendo' : 'Fin del combate'}
          </div>
          <div className="topbar__right">
            <span className="proto" title={`Semilla ${seed}`}>Prototipo · contenido provisional</span>
            {session && (
              <span className="xp" title={threatTooltip(session.threat, MAX_THREAT)}>
                <ThreatIcon size={44} /> {session.threat}<small className="xp__max">/{MAX_THREAT}</small>
              </span>
            )}
            {session?.bag && <BagButton count={session.bag.length} onClick={() => setBagOpen(true)} />}
            <span className="xp"><XpIcon size={44} /> {view.xp}</span>
            {!session && <button className="btn btn--small" onClick={onExit}>Menú</button>}
          </div>
        </header>

        <main className="board" style={{ left: MARGIN, top: TOP, bottom: BOTTOM, width: boardW }}>
          <section className="row row--monsters" style={{ zoom, gap: CARD_GAP }}>{monsters.map(renderCard)}</section>
          <section className="row row--heroes" style={{ zoom, gap: CARD_GAP }}>{heroes.map(renderCard)}</section>
        </main>

        <aside className="controls" style={{ top: TOP, width: CONTROLS_W, right: MARGIN + logW + GUTTER }}>
          {cmEvent && (
            <div className="panel panel--cm" title={cmEvent.text}>
              <h2>Cryptmaster · {cmEvent.name}</h2>
              <p className="hint">{cmEvent.text}</p>
              {choosingBreath && <p><b>Breath Weapon:</b> elegí qué Hero recibe el aliento (click en su carta).</p>}
              {view.units.filter((x) => x.sidelined && x.hp > 0).map((x) => <p key={x.uid} className="hint">Atrapado: {x.name}.</p>)}
            </div>
          )}
          <CheckDisplay state={view} from={cmdFrom} />
          <ActionPanel
            units={view.units}
            phase={phase}
            actingMonster={actingMonster}
            pendingHeroes={activatableHeroes(view)}
            priorityNote={priorityNote(view)}
            choosingMonster={choosingMonster}
            hero={hero}
            action={action ?? undefined}
            target={hoverTarget}
            onChooseAction={setAction}
            onCancel={() => setAction(null)}
          />
        </aside>

        <aside className={`drawer ${logOpen ? 'is-open' : 'is-closed'}`} style={{ top: TOP, bottom: BOTTOM, right: MARGIN, width: logW }}>
          <button className="drawer__toggle" onClick={() => setLogOpen((o) => !o)} aria-expanded={logOpen} title={logOpen ? 'Ocultar registro' : 'Mostrar registro'}>
            <span className="drawer__chevron" aria-hidden>{logOpen ? '▸' : '◂'}</span>
            <span className="drawer__title">Registro</span>
          </button>
          {logOpen && (
            <ol className="drawer__list">{log.map((l, i) => <li key={`${view.log.length}-${i}`}><LogLine state={view} parts={l} /></li>)}</ol>
          )}
        </aside>

        {showOutcome && (
          <div className="overlay">
            <div className="overlay__card">
              <h1>{state.outcome === 'victory' ? 'Victoria' : 'Derrota'}</h1>
              <p>
                {state.outcome === 'victory'
                  ? `La Party sobrevive con ${living(state, 'hero').length} Heroes en pie.`
                  : escaped ? 'Cayó el resto de la Party.' : 'Toda la Party cayó.'}
              </p>
              <p className="xp"><XpIcon size={44} /> {state.xp} ganados</p>
              {!session ? (
                <div className="btn-row">
                  <button className="btn" onClick={restart}>Nuevo combate</button>
                  <button className="btn btn--ghost" onClick={onExit}>Menú</button>
                </div>
              ) : state.outcome === 'victory' ? (
                <p>Volviendo al mapa de descenso…</p>
              ) : escaped && session.onEscape ? (
                <>
                  <p>Entrapment: {escaped.name} estaba atrapado y vuelve solo al Inn.</p>
                  <div className="btn-row">
                    <button className="btn" onClick={() => session.onEscape!(state)}>Volver al Inn</button>
                  </div>
                </>
              ) : (
                <>
                  <p>La partida fracasó. Lo visto queda como silueta en la Bitácora.</p>
                  <div className="btn-row">
                    <button className="btn" onClick={session.onDefeat}>Menú</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        {bagOpen && session?.bag && <BagPanel session={{ bag: session.bag }} onClose={() => setBagOpen(false)} />}
      </div>
    </div>
  );
}

/** Explica por qué solo un Hero puede actuar ahora. */
function priorityNote(s: CombatState): string | undefined {
  const cause = priorityCause(s);
  if (!cause) return undefined;
  const h = getUnit(s, s.priority!);
  const passive = getPassive(h.passive).name;
  if (cause === 'extraAction') return `${h.name} actúa otra vez (${passive}).`;
  if (cause === 'tactics') return `El Cryptmaster eligió que actúe ${h.name} (Advanced Tactics).`;
  return `${passive}: ${h.name} actúa antes que los Monsters. Después elegís al resto de la Party.`;
}
