import { useEffect, useMemo, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { XpIcon } from '../art/Icons';
import { HEROES, TEST_ENCOUNTER } from '../content/provisional';
import {
  apply,
  createCombat,
  getUnit,
  legalTargets,
  living,
  nextMonster,
  pendingUnits,
  type CombatState,
  type Command,
} from '../domain/combat';
import type { Unit } from '../domain/types';
import { ActionPanel } from './ActionPanel';
import { CheckDisplay } from './CheckDisplay';
import { describeEvent } from './format';
import { actionSpec, previewAction, type PlannedAction } from './preview';
import { UnitCard, type Flash } from './UnitCard';
import { useStageScale } from './useStageScale';

const MONSTER_DELAY_MS = 1100;
const newSeed = () => Math.floor(Math.random() * 1_000_000);

export function App() {
  const scale = useStageScale();
  const [seed, setSeed] = useState(newSeed);
  const [state, setState] = useState<CombatState>(() => createCombat(seed, HEROES.map((h) => h.id), TEST_ENCOUNTER));
  const [heroUid, setHeroUid] = useState<string | null>(null);
  const [action, setAction] = useState<PlannedAction | null>(null);
  const [hoverUid, setHoverUid] = useState<string | null>(null);
  /** Carta abierta para inspeccionar (si no hay Hero seleccionado ni Monster actuando). */
  const [inspectUid, setInspectUid] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(true);
  const [flashFrom, setFlashFrom] = useState(0);

  const run = (cmd: Command) => {
    setFlashFrom(state.log.length);
    setState(apply(state, cmd));
  };

  const restart = () => {
    const s = newSeed();
    setSeed(s);
    setState(createCombat(s, HEROES.map((h) => h.id), TEST_ENCOUNTER));
    setHeroUid(null);
    setAction(null);
    setInspectUid(null);
    setFlashFrom(0);
  };

  // Los Monsters actúan solos, con una pausa para poder leer la tirada.
  useEffect(() => {
    if (state.outcome || state.turn !== 'monster') return;
    const t = setTimeout(() => run({ type: 'monsterAct' }), MONSTER_DELAY_MS);
    return () => clearTimeout(t);
  }, [state]);

  // Al terminar la activación de un Hero, limpiar la selección.
  useEffect(() => {
    if (heroUid && (state.acted.includes(heroUid) || state.turn !== 'hero' || getUnit(state, heroUid).hp <= 0)) {
      setHeroUid(null);
      setAction(null);
    }
  }, [state, heroUid]);

  const phase = state.outcome ? 'over' : state.turn;
  const hero = heroUid ? getUnit(state, heroUid) : undefined;
  const spec = action ? actionSpec(action) : undefined;
  const targets = useMemo(
    () => (hero && spec ? legalTargets(state, hero, spec.target).map((u) => u.uid) : []),
    [state, hero, spec],
  );
  const hoverTarget = hoverUid && targets.includes(hoverUid) ? getUnit(state, hoverUid) : undefined;
  const acting = phase === 'monster' ? nextMonster(state) : undefined;

  const flashesFor = (uid: string): Flash[] =>
    state.log.slice(flashFrom).flatMap((e, i): Flash[] => {
      const key = `${flashFrom + i}`;
      if (e.type === 'damageDealt' && e.targetUid === uid) return [{ key, text: `-${e.amount}`, kind: 'damage' }];
      if (e.type === 'healed' && e.targetUid === uid) return [{ key, text: `+${e.amount}`, kind: 'heal' }];
      return [];
    });

  const onCardClick = (u: Unit) => {
    if (state.outcome) return;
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
    if (u.side === 'hero' && state.turn === 'hero' && !state.acted.includes(u.uid)) {
      if (u.uid === heroUid) {
        setHeroUid(null);
        setAction(null);
        setInspectUid(null);
      } else {
        setHeroUid(u.uid);
        setAction(null);
        setInspectUid(u.uid);
      }
      return;
    }
    setInspectUid((cur) => (cur === u.uid ? null : u.uid));
  };

  // Una sola carta expandida: el Monster que actúa, el Hero elegido o la carta inspeccionada.
  const expandedUid = acting?.uid ?? heroUid ?? inspectUid;

  const cardState = (u: Unit): 'idle' | 'ready' | 'selected' | 'acted' | 'acting' => {
    if (u.hp <= 0) return 'idle';
    if (acting?.uid === u.uid) return 'acting';
    if (u.uid === heroUid) return 'selected';
    if (state.acted.includes(u.uid)) return 'acted';
    if (u.side === 'hero' && phase === 'hero') return 'ready';
    return 'idle';
  };

  const badgeFor = (u: Unit) =>
    hero && spec && hoverTarget?.uid === u.uid ? previewAction(state.units, hero, spec, u).outcome?.badge : undefined;

  const renderCard = (u: Unit) => (
    <UnitCard
      key={u.uid}
      unit={u}
      units={state.units}
      expanded={expandedUid === u.uid}
      state={cardState(u)}
      targetable={targets.includes(u.uid)}
      hovered={hoverUid === u.uid}
      badge={badgeFor(u)}
      flashes={flashesFor(u.uid)}
      onClick={() => onCardClick(u)}
      onHover={(h) => setHoverUid(h ? u.uid : null)}
    />
  );

  const log = state.log
    .map((e) => describeEvent(state, e))
    .filter((x): x is string => !!x)
    .slice(-16);

  return (
    <div className="viewport">
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <Backdrop />
        <header className="topbar">
          <div className="logo">Delvers <i>of the</i> Deep</div>
          <div className="topbar__center">
            Ronda {state.round} · {phase === 'monster' ? 'Turno de Monsters' : phase === 'hero' ? 'Turno de Heroes' : 'Fin del combate'}
          </div>
          <div className="topbar__right">
            <span className="proto" title={`Semilla ${seed}`}>Prototipo · contenido provisional</span>
            <span className="xp"><XpIcon size={44} /> {state.xp}</span>
          </div>
        </header>

        <main className="board">
          <section className="row row--monsters">{state.units.filter((u) => u.side === 'monster').map(renderCard)}</section>
          <section className="band"><CheckDisplay state={state} /></section>
          <section className="row row--heroes">{state.units.filter((u) => u.side === 'hero').map(renderCard)}</section>
        </main>

        <aside className="side">
          <ActionPanel
            units={state.units}
            phase={phase}
            actingMonster={acting}
            pendingHeroes={pendingUnits(state, 'hero')}
            hero={hero}
            action={action ?? undefined}
            target={hoverTarget}
            onChooseAction={setAction}
            onCancel={() => setAction(null)}
          />
          <div className={`panel log ${logOpen ? '' : 'log--collapsed'}`}>
            <button className="log__toggle" onClick={() => setLogOpen((o) => !o)} aria-expanded={logOpen}>
              <h3>Registro</h3>
              <span className={`log__chevron ${logOpen ? 'is-open' : ''}`} aria-hidden>▾</span>
            </button>
            {logOpen ? (
              <ol>{log.map((l, i) => <li key={`${state.log.length}-${i}`}>{l}</li>)}</ol>
            ) : (
              log.length > 0 && <p className="log__last">{log[log.length - 1]}</p>
            )}
          </div>
        </aside>

        {state.outcome && (
          <div className="overlay">
            <div className="overlay__card">
              <h1>{state.outcome === 'victory' ? 'Victoria' : 'Derrota'}</h1>
              <p>
                {state.outcome === 'victory'
                  ? `La Party sobrevive con ${living(state, 'hero').length} Heroes en pie.`
                  : 'Toda la Party cayó.'}
              </p>
              <p className="xp"><XpIcon size={44} /> {state.xp} ganados</p>
              <button className="btn" onClick={restart}>Nuevo combate</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
