// Bitácora (GAME_RULES): una pestaña por tipo de entidad. Cada entrada se muestra según su estado:
// Registered en color, Seen como silueta y Unknown con un signo de pregunta.

import { useEffect, useRef, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { EmblemArt } from '../art/emblems';
import { useNameFit } from './useNameFit';
import { ATTACHMENT_HUE, CLASS_HUE, type HueName } from '../art/palette';
import { Portrait } from '../art/Portrait';
import { ATTACHMENT_BY_ID, HERO_BY_ID, isClaudeMade } from '../content/provisional';
import {
  BITACORA_CATEGORIES,
  catalog,
  revealedBitacora,
  stateOf,
  type Bitacora,
  type BitacoraCategory,
  type CatalogEntry,
  type EntryState,
} from '../domain/bitacora';
import { heroUnit, monsterUnit } from '../domain/combat';
import { CardShell, Pill, Ribbon } from './CardShell';
import { CurseCard, EventCard, TrapCard, TreasureCard, encounterIcon } from './EncounterCards';
import { AttachmentCard } from './Popovers';
import { Stage } from './Stage';
import { UnitCard } from './UnitCard';

const TAB_LABEL: Record<BitacoraCategory, string> = {
  hero: 'Heroes', item: 'Items', tactic: 'Tactics', spell: 'Spells', prayer: 'Prayers',
  monster: 'Monsters', trap: 'Traps', curse: 'Curses', treasure: 'Treasures', event: 'Events',
};

const TAB_HUE: Record<BitacoraCategory, HueName> = {
  hero: 'bone', item: 'yellow', tactic: 'green', spell: 'red', prayer: 'blue',
  monster: 'grey', trap: 'violet', curse: 'brown', treasure: 'gold', event: 'crimson',
};

const STATE_LABEL: Record<EntryState, string> = { registered: 'Registrada', seen: 'Vista', unknown: 'Desconocida' };

function entryHue(e: CatalogEntry): HueName {
  if (e.category === 'hero') return CLASS_HUE[HERO_BY_ID.get(e.id)!.heroClass]!;
  return TAB_HUE[e.category];
}

/** Attachments, Traps, Curses y Treasures usan ilustración de emblema (160×130), no retrato. */
const isEmblem = (e: CatalogEntry) => e.category !== 'hero' && e.category !== 'monster';

function EntryArt({ entry, silhouette }: { entry: CatalogEntry; silhouette: boolean }) {
  if (entry.category === 'hero') return <Portrait art={HERO_BY_ID.get(entry.id)!.heroClass} id={entry.id} silhouette={silhouette} />;
  if (entry.category === 'monster') return <Portrait art={monsterUnit(entry.id).art} id={entry.id} silhouette={silhouette} />;
  const att = ATTACHMENT_BY_ID.get(entry.id);
  if (att) return <EmblemArt icon={att.icon} hue={ATTACHMENT_HUE[att.type]!} silhouette={silhouette} />;
  const icon = encounterIcon(entry.id);
  if (icon) return <EmblemArt icon={icon} hue={TAB_HUE[entry.category]} silhouette={silhouette} />;
  return null;
}

function EntryTile({ entry, state, selected, onSelect }: { entry: CatalogEntry; state: EntryState; selected: boolean; onSelect: () => void }) {
  const hue: HueName = state === 'registered' ? entryHue(entry) : state === 'seen' ? 'grey' : 'slate';
  const label = state === 'unknown' ? '???' : entry.name;
  // Todas las cartas de la grilla miden lo mismo: el nombre va en 1 línea y achica la fuente si no entra.
  const nameRef = useNameFit(label, 1);
  return (
    <button
      className={`entry entry--${state} ${selected ? 'is-selected' : ''}`}
      onClick={onSelect}
      aria-label={state === 'unknown' ? 'Entrada desconocida' : `${entry.name} (${STATE_LABEL[state]})`}
    >
      <CardShell hue={hue} className="entry__shell" claudeMade={state !== 'unknown' && isClaudeMade(entry.id)}>
        <div className={`entry__art ${isEmblem(entry) ? 'entry__art--emblem' : ''}`}>
          {state === 'unknown' ? <span className="entry__q">?</span> : <EntryArt entry={entry} silhouette={state === 'seen'} />}
        </div>
        <div className="entry__name" ref={nameRef}>{label}</div>
        <Pill>{STATE_LABEL[state]}</Pill>
      </CardShell>
    </button>
  );
}

/** Panel de detalle: carta completa si está registrada; si no, lo poco que se sabe. */
function Detail({ entry, state }: { entry?: CatalogEntry; state: EntryState }) {
  if (!entry) return <p className="bita__hint">Hacé click en una entrada para ver su detalle.</p>;
  if (state === 'registered') {
    if (entry.category === 'hero' || entry.category === 'monster') {
      const unit = entry.category === 'hero' ? heroUnit(entry.id, []) : monsterUnit(entry.id);
      return (
        <div className="bita__card">
          <UnitCard unit={unit} units={[unit]} expanded state="idle" targetable={false} hovered={false} flashes={[]} />
        </div>
      );
    }
    if (entry.category === 'trap') return <div className="bita__card"><TrapCard id={entry.id} /></div>;
    if (entry.category === 'curse') return <div className="bita__card"><CurseCard id={entry.id} /></div>;
    if (entry.category === 'treasure') return <div className="bita__card"><TreasureCard id={entry.id} /></div>;
    if (entry.category === 'event') return <div className="bita__card"><EventCard id={entry.id} /></div>;
    return <div className="bita__card"><AttachmentCard id={entry.id} /></div>;
  }
  return (
    <CardShell hue={state === 'seen' ? 'grey' : 'slate'} className="bita__unknown" claudeMade={state === 'seen' && isClaudeMade(entry.id)}>
      <div className={`bita__unknown-art ${isEmblem(entry) ? 'bita__unknown-art--emblem' : ''}`}>
        {state === 'seen' ? <EntryArt entry={entry} silhouette /> : <span className="entry__q">?</span>}
      </div>
      <div className="acard__title">{state === 'seen' ? entry.name : '???'}</div>
      <Ribbon>{STATE_LABEL[state]}</Ribbon>
      <div className="effect">
        <p>
          {state === 'seen'
            ? 'La encontraste, pero todavía no volviste con vida para registrarla. Salí de la cripta por la puerta para completar su entrada.'
            : 'Todavía no la encontraste.'}
        </p>
      </div>
    </CardShell>
  );
}

interface Props {
  bitacora: Bitacora;
  /** Debug: muestra todas las entidades como registradas sin tocar el progreso guardado. */
  revealAll: boolean;
  onToggleRevealAll: () => void;
  onBack: () => void;
}

export function BitacoraScreen({ bitacora: saved, revealAll, onToggleRevealAll, onBack }: Props) {
  const all = catalog();
  const bitacora = revealAll ? revealedBitacora() : saved;
  const [tab, setTab] = useState<BitacoraCategory>('hero');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const entries = all[tab];
  const tabsRef = useRef<HTMLDivElement>(null);
  const selectTab = (c: BitacoraCategory) => { setTab(c); setSelectedId(null); };
  /** Flechas: pasan a la pestaña anterior o siguiente, dando la vuelta en los extremos. */
  const cycle = (step: number) => {
    const i = BITACORA_CATEGORIES.indexOf(tab);
    selectTab(BITACORA_CATEGORIES[(i + step + BITACORA_CATEGORIES.length) % BITACORA_CATEGORIES.length]!);
  };
  // La pestaña activa siempre queda a la vista si la tira no entra entera.
  useEffect(() => {
    tabsRef.current?.querySelector('.tab.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [tab]);
  const selected = entries.find((e) => e.id === selectedId);

  const count = (list: CatalogEntry[], st: EntryState) => list.filter((e) => stateOf(bitacora, e.id) === st).length;
  const everything = BITACORA_CATEGORIES.flatMap((c) => all[c]);

  return (
    <Stage>
      <Backdrop />
      <header className="topbar">
        <div className="logo">Bitácora</div>
        <div className="topbar__center">
          {revealAll && <b className="debug-tag">DEBUG · </b>}
          {count(everything, 'registered')} registradas · {count(everything, 'seen')} vistas · {everything.length} en total
        </div>
        <div className="topbar__right">
          <button
            className={`btn btn--small btn--debug ${revealAll ? 'is-on' : ''}`}
            onClick={onToggleRevealAll}
            aria-pressed={revealAll}
            title="Herramienta de debug: muestra todas las entidades. No cambia el progreso guardado."
          >
            {revealAll ? 'Debug: ocultar' : 'Debug: revelar todo'}
          </button>
          <button className="btn btn--small" onClick={onBack}>Menú</button>
        </div>
      </header>

      <nav className="tabs">
        <button className="tabs__arrow" onClick={() => cycle(-1)} aria-label="Pestaña anterior" title="Pestaña anterior">‹</button>
        <div className="tabs__strip" role="tablist" ref={tabsRef}>
        {BITACORA_CATEGORIES.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={tab === c}
            className={`tab tab--${TAB_HUE[c]} ${tab === c ? 'is-active' : ''}`}
            onClick={() => selectTab(c)}
          >
            <span className="tab__label">{TAB_LABEL[c]}</span>
            <span className="tab__count">{count(all[c], 'registered')}/{all[c].length}</span>
          </button>
        ))}
        </div>
        <button className="tabs__arrow" onClick={() => cycle(1)} aria-label="Pestaña siguiente" title="Pestaña siguiente">›</button>
      </nav>

      <main className="bita__grid">
        {entries.length === 0 ? (
          <p className="bita__empty">Todavía no hay {TAB_LABEL[tab]} en el contenido de prueba.</p>
        ) : (
          entries.map((e) => (
            <EntryTile key={e.id} entry={e} state={stateOf(bitacora, e.id)} selected={e.id === selectedId} onSelect={() => setSelectedId(e.id)} />
          ))
        )}
      </main>

      <aside className="bita__detail">
        <Detail entry={selected} state={selected ? stateOf(bitacora, selected.id) : 'unknown'} />
      </aside>
    </Stage>
  );
}
