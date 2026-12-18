// Navegación entre pantallas: menú principal, Bitácora, entrada de la cueva, mapa de descenso y combate.

import { useState } from 'react';
import { markRegistered, markSeen, type Bitacora } from '../domain/bitacora';
import {
  assignCurse,
  chooseEntrapped,
  continueCrypt,
  cryptCombat,
  dismissCmEvent,
  doorsFailed,
  escapeEntrapment,
  openCrypt,
  rollCurse,
  rollDoors,
  rollTrap,
  takeTreasure,
  winMonsters,
  type TreasureChoice,
} from '../domain/crypt';
import type { CombatSetup } from '../domain/combat';
import { currentNode, enterNode, findNode, resolveNode } from '../domain/descentMap';
import {
  buyTime,
  createSession,
  dismissRockNotice,
  enterMap,
  healParty,
  openRecruitBoard,
  partyUnits,
  recruitHero,
  returnToInn,
  type SessionState,
} from '../domain/session';
import { loadBitacora, saveBitacora } from '../infra/storage';
import { BitacoraScreen } from './BitacoraScreen';
import { CombatScreen } from './CombatScreen';
import { CryptScreen } from './CryptScreen';
import { EntranceScreen } from './EntranceScreen';
import { MainMenu } from './MainMenu';
import { MapScreen } from './MapScreen';

type Screen = 'menu' | 'bitacora' | 'entrance' | 'map' | 'crypt' | 'descent' | 'combat';

const newSeed = () => Math.floor(Math.random() * 1_000_000);

export function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [bitacora, setBitacora] = useState<Bitacora>(() => loadBitacora());
  const [session, setSession] = useState<SessionState | null>(null);
  /** Debug de la Bitácora: revelar todo (solo vista, no se guarda). */
  const [revealAll, setRevealAll] = useState(false);
  /** Combate de los Monsters de la Crypt actual. */
  const [descent, setDescent] = useState<{ id: number; monsters: string[]; setup: CombatSetup } | null>(null);

  /**
   * Actualiza la Session y marca Seen en la Bitácora lo que se acaba de descubrir (criterio
   * provisional de "visto": cada Encounter de una Crypt cuenta cuando se revela).
   */
  const update = (next: SessionState) => {
    const fresh = next.discovered.filter((id) => !session?.discovered.includes(id));
    if (fresh.length) {
      const b = markSeen(bitacora, fresh);
      saveBitacora(b);
      setBitacora(b);
    }
    setSession(next);
  };

  const newGame = () => {
    const s = createSession(newSeed());
    // El Hero inicial y su Attachment cuentan como encontrados (Seen). Criterio provisional:
    // qué cuenta como visto sigue pendiente (OPEN_QUESTIONS).
    const b = markSeen(bitacora, s.discovered);
    saveBitacora(b);
    setBitacora(b);
    setSession(s);
    setScreen('entrance');
  };

  const quit = () => {
    setSession(null);
    setScreen('menu');
  };

  // Salida por la puerta (extracción exitosa): registra lo descubierto en esta partida (GAME_RULES: Bitácora).
  const extract = () => {
    if (!session) return;
    const b = markRegistered(bitacora, session.discovered);
    saveBitacora(b);
    setBitacora(b);
    quit();
  };

  // Descender: baja por la escalera al mapa de descenso (prototipo, Rodrigo 2026-12-18).
  const descend = () => {
    if (!session) return;
    setSession(enterMap(session));
    setScreen('map');
  };

  // Entrar a un nodo del mapa. Una Crypt sortea sus Encounters y se resuelve en su pantalla; si no
  // sale ninguno, queda resuelta enseguida.
  const enterMapNode = (id: string) => {
    if (!session?.map) return;
    const map = enterNode(session.map, id);
    if (map === session.map) return;
    const node = findNode(map, id);
    if (node.kind !== 'crypt') {
      setSession({ ...session, map });
      return;
    }
    const s = openCrypt({ ...session, map }, id, node.encounters ?? 0);
    update(s);
    if (s.crypt) setScreen('crypt');
  };

  /** Tras un paso de la Crypt: si terminó, vuelve al mapa. */
  const cryptStep = (next: SessionState) => {
    update(next);
    if (!next.crypt) setScreen('map');
  };

  // Combate de los Monsters de la Crypt, con lo que agregue el Cryptmaster Event (Items, Treasures…).
  const fight = () => {
    if (!session?.crypt) return;
    const { session: next, monsters, setup } = cryptCombat(session);
    update(next);
    setDescent({ id: (descent?.id ?? 0) + 1, monsters, setup });
    setScreen('descent');
  };

  // Seguir en la Crypt; si la puerta de Dwarven Doors no cedió, la Party vuelve al Inn.
  const cryptContinue = () => {
    if (!session) return;
    const failed = doorsFailed(session.crypt);
    const next = continueCrypt(session);
    if (failed) {
      update(next);
      setScreen('entrance');
      return;
    }
    cryptStep(next);
  };

  // Resolver un punto de descanso del mapa: curar, subir de nivel (sin efecto todavía) o volver al Inn.
  const rest = (toInn: boolean) => {
    if (!session?.map) return;
    const kind = currentNode(session.map).kind;
    let s: SessionState = { ...session, map: resolveNode(session.map) };
    if (kind === 'heal') s = healParty(s);
    if (kind === 'inn' && toInn) {
      setSession(returnToInn(s));
      setScreen('entrance');
      return;
    }
    setSession(s);
  };

  // Tablón: los Heroes ofrecidos quedan Seen en la Bitácora (criterio provisional de "visto").
  const openRecruit = () => {
    if (!session) return;
    const s = openRecruitBoard(session);
    if (s.recruitOffer && s.recruitOffer !== session.recruitOffer) {
      const b = markSeen(bitacora, s.recruitOffer.map((o) => o.heroId));
      saveBitacora(b);
      setBitacora(b);
    }
    setSession(s);
  };

  // Al reclutar, el Attachment sorteado para el Hero elegido queda Seen.
  const recruit = (heroId: string) => {
    if (!session) return;
    const s = recruitHero(session, heroId);
    if (s !== session) {
      const b = markSeen(bitacora, s.party[s.party.length - 1]!.attachments);
      saveBitacora(b);
      setBitacora(b);
    }
    setSession(s);
  };

  switch (screen) {
    case 'bitacora':
      return (
        <BitacoraScreen
          bitacora={bitacora}
          revealAll={revealAll}
          onToggleRevealAll={() => setRevealAll((v) => !v)}
          onBack={() => setScreen('menu')}
        />
      );
    case 'entrance':
      return session ? (
        <EntranceScreen
          session={session}
          bitacora={bitacora}
          onBuyTime={() => setSession(buyTime(session))}
          onExit={extract}
          onDescend={descend}
          onOpenRecruit={openRecruit}
          onRecruit={recruit}
          onDismissRockNotice={() => setSession(dismissRockNotice(session))}
          onSession={update}
        />
      ) : null;
    case 'map':
      return session?.map ? (
        <MapScreen session={{ ...session, map: session.map }} bitacora={bitacora} onEnter={enterMapNode} onRest={rest} onSession={setSession} />
      ) : null;
    case 'crypt':
      return session?.crypt && session.map ? (
        <CryptScreen
          session={{ ...session, crypt: session.crypt, map: session.map }}
          bitacora={bitacora}
          onRollCurse={() => cryptStep(rollCurse(session))}
          onAssignCurse={(heroId) => cryptStep(assignCurse(session, heroId))}
          onRollTrap={(ids) => cryptStep(rollTrap(session, ids))}
          onContinue={cryptContinue}
          onFight={fight}
          onTreasure={(choice: TreasureChoice) => cryptStep(takeTreasure(session, choice))}
          onDefeat={quit}
          onDismissEvent={() => setSession(dismissCmEvent(session))}
          onRollDoors={() => setSession(rollDoors(session))}
          onEntrap={(heroId) => setSession(chooseEntrapped(session, heroId))}
          onSession={setSession}
        />
      ) : null;
    case 'descent':
      return session && descent ? (
        <CombatScreen
          key={descent.id}
          onExit={quit}
          session={{
            heroes: partyUnits(session),
            bag: session.bag,
            monsters: descent.monsters,
            setup: descent.setup,
            threat: session.threat,
            onEscape: (c) => {
              update(escapeEntrapment(session, c));
              setScreen('entrance');
            },
            onVictory: (c) => {
              const next = winMonsters(session, c);
              update(next);
              setScreen(next.crypt ? 'crypt' : 'map');
            },
            onDefeat: quit,
          }}
        />
      ) : null;
    case 'combat':
      return <CombatScreen onExit={() => setScreen('menu')} />;
    default:
      return <MainMenu onNewGame={newGame} onBitacora={() => setScreen('bitacora')} onTestCombat={() => setScreen('combat')} />;
  }
}
