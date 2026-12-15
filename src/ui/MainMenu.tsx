import { CaveEntrance } from '../art/CaveEntrance';
import { Stage } from './Stage';

interface Props {
  onNewGame: () => void;
  onBitacora: () => void;
  onTestCombat: () => void;
}

export function MainMenu({ onNewGame, onBitacora, onTestCombat }: Props) {
  return (
    <Stage className="stage--menu">
      <CaveEntrance />
      <div className="menu__veil" />
      <div className="menu">
        <h1 className="menu__logo">Delvers <i>of the</i> Deep</h1>
        <nav className="menu__list">
          <button className="btn btn--menu" onClick={onNewGame} autoFocus>Nueva partida</button>
          <button className="btn btn--menu btn--ghost" onClick={onBitacora}>Ver Bitácora</button>
        </nav>
      </div>
      <footer className="menu__foot">
        <span className="proto">Prototipo · contenido provisional</span>
        <button className="link link--light" onClick={onTestCombat}>Combate de prueba (Etapa 1)</button>
      </footer>
    </Stage>
  );
}
