// Navegación entre pantallas: menú principal, Bitácora, entrada de la cueva, mapa de descenso y combate.

import { useState } from 'react';
import { markRegistered, markSeen, type Bitacora } from '../domain/bitacora';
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
  startDescent,
  winCrypt,
  type SessionState,
} from '../domain/session';
import { loadBitacora, saveBitacora } from '../infra/storage';
import { BitacoraScreen } from './BitacoraScreen';
import { CombatScreen } from './CombatScreen';
import { EntranceScreen } from './EntranceScreen';
import { MainMenu } from './MainMenu';
import { MapScreen } from './MapScreen';

type Screen = 'menu' | 'bitacora' | 'entrance' | 'map' | 'descent' | 'combat';

const newSeed = () => Math.floor(Math.random() * 1_000_000);

export function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [bitacora, setBitacora] = useState<Bitacora>(() => loadBitacora());
  const [session, setSession] = useState<SessionState | null>(null);
  /** Debug de la Bitácora: revelar todo (solo vista, no se guarda). */
  const [revealAll, setRevealAll] = useState(false);
  /** Monsters del combate al que se descendió (provisional hasta que existan Rooms). */
  const [descent, setDescent] = useState<{ id: number; monsters: string[] } | null>(null);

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

  // Entrar a un nodo del mapa. Una Crypt lleva al combate: sortea los Monsters (quedan Seen apenas
  // se los enfrenta, criterio provisional de "visto"). Si no quedan Monsters, la Crypt está vacía.
  const enterMapNode = (id: string) => {
    if (!session?.map) return;
    const map = enterNode(session.map, id);
    if (map === session.map) return;
    const node = findNode(map, id);
    if (node.kind !== 'crypt') {
      setSession({ ...session, map });
      return;
    }
    // Mientras solo se resuelvan Monsters, cada Encounter de la Crypt es un Monster (provisional).
    const d = startDescent({ ...session, map }, undefined, undefined, node.encounters);
    if (d.monsters.length === 0) {
      setSession({ ...d.session, map: resolveNode(map) });
      return;
    }
    const b = markSeen(bitacora, d.monsters);
    saveBitacora(b);
    setBitacora(b);
    setSession(d.session);
    setDescent({ id: (descent?.id ?? 0) + 1, monsters: d.monsters });
    setScreen('descent');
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
        />
      ) : null;
    case 'map':
      return session?.map ? (
        <MapScreen session={{ ...session, map: session.map }} bitacora={bitacora} onEnter={enterMapNode} onRest={rest} />
      ) : null;
    case 'descent':
      return session && descent ? (
        <CombatScreen
          key={descent.id}
          onExit={quit}
          session={{
            heroes: partyUnits(session),
            monsters: descent.monsters,
            threat: session.threat,
            onVictory: (c) => {
              setSession({ ...winCrypt(session, c), map: session.map && resolveNode(session.map) });
              setScreen('map');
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
