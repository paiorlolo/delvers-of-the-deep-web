// Fondo de cripta UPA: grandes masas planas casi negras, sin contornos.

import { memo } from 'react';
import { BG } from './palette';
import { blob, organic } from './shapes';

export const Backdrop = memo(function Backdrop() {
  return (
    <svg className="backdrop" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden>
      <rect width="1920" height="1080" fill={BG} />
      <path d={organic([[0, 0], [1920, 0], [1920, 480], [0, 530]], 21, 6, 3)} fill="#1a2126" />
      {[230, 760, 1290].map((x, i) => (
        <path
          key={x}
          d={organic([[x, 500], [x, 220], [x + 40, 130], [x + 170, 86], [x + 300, 130], [x + 340, 220], [x + 340, 490]], 40 + i, 5, 2, 0.6)}
          fill="#11161a"
        />
      ))}
      <path d={organic([[0, 530], [1920, 480], [1920, 1080], [0, 1080]], 22, 6, 3)} fill="#1d262b" />
      <path d={blob(720, 575, 560, 70, 23, 0.05)} fill="#e8b631" opacity={0.05} />
    </svg>
  );
});
