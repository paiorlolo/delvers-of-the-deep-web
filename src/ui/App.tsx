// Navegación entre pantallas: menú principal, Bitácora, entrada de la cueva y combate de prueba.

import { useState } from 'react';
import { markRegistered, markSeen, type Bitacora } from '../domain/bitacora';
import { buyTime, createSession, type SessionState } from '../domain/session';
import { loadBitacora, saveBitacora } from '../infra/storage';
import { BitacoraScreen } from './BitacoraScreen';
import { CombatScreen } from './CombatScreen';
import { EntranceScreen } from './EntranceScreen';
import { MainMenu } from './MainMenu';

type Screen = 'menu' | 'bitacora' | 'entrance' | 'combat';

const newSeed = () => Math.floor(Math.random() * 1_000_000);

export function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [bitacora, setBitacora] = useState<Bitacora>(() => loadBitacora());
  const [session, setSession] = useState<SessionState | null>(null);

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

  switch (screen) {
    case 'bitacora':
      return <BitacoraScreen bitacora={bitacora} onBack={() => setScreen('menu')} />;
    case 'entrance':
      return session ? (
        <EntranceScreen
          session={session}
          bitacora={bitacora}
          onBuyTime={() => setSession(buyTime(session))}
          onExit={extract}
          onQuit={quit}
        />
      ) : null;
    case 'combat':
      return <CombatScreen onExit={() => setScreen('menu')} />;
    default:
      return <MainMenu onNewGame={newGame} onBitacora={() => setScreen('bitacora')} onTestCombat={() => setScreen('combat')} />;
  }
}
