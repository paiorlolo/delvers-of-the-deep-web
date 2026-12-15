import type { ReactNode } from 'react';
import { useStageScale } from './useStageScale';

/** Escenario fijo de 1920×1080 escalado con letterbox (TECHNICAL_ARCHITECTURE). */
export function Stage({ className = '', children }: { className?: string; children: ReactNode }) {
  const scale = useStageScale();
  return (
    <div className="viewport">
      <div className={`stage ${className}`} style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
