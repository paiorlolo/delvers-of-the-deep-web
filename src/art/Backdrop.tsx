// Fondo de cripta UPA: grandes campos planos de color, arcos y piedras orgánicas.

import { memo } from 'react';
import { blob, organic } from './shapes';

export const Backdrop = memo(function Backdrop() {
  const stones = Array.from({ length: 14 }, (_, i) => {
    const x = 60 + ((i * 137) % 1800);
    const y = 560 + ((i * 71) % 420);
    return blob(x, y, 40 + (i % 3) * 18, 18 + (i % 4) * 6, 300 + i, 0.12);
  });
  return (
    <svg className="backdrop" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden>
      <rect width="1920" height="1080" fill="#22323a" />
      <path d={organic([[0, 0], [1920, 0], [1920, 470], [0, 520]], 21, 6, 3)} fill="#2a3c44" />
      {[260, 760, 1260].map((x, i) => (
        <g key={x}>
          <path d={organic([[x, 470], [x, 210], [x + 40, 120], [x + 160, 80], [x + 280, 120], [x + 320, 210], [x + 320, 460]], 40 + i, 5, 2, 0.6)} fill="#1a262c" transform="translate(5 3)" />
          <path d={organic([[x, 470], [x, 210], [x + 40, 120], [x + 160, 80], [x + 280, 120], [x + 320, 210], [x + 320, 460]], 40 + i, 5, 2, 0.6)} fill="none" stroke="#11191d" strokeWidth="5" />
        </g>
      ))}
      <path d={organic([[0, 520], [1920, 470], [1920, 1080], [0, 1080]], 22, 6, 3)} fill="#2e4047" />
      {stones.map((d, i) => (
        <path key={i} d={d} fill="#38505a" opacity={0.55} />
      ))}
      <path d={blob(960, 560, 520, 90, 23, 0.05)} fill="#e8b631" opacity={0.07} />
    </svg>
  );
});
