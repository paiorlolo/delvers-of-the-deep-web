import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base` coincide con la ruta de GitHub Pages del repositorio.
export default defineConfig({
  base: '/delvers-of-the-deep-web/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
