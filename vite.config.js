import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`        -> dist/ (site normal, para alojar)
// `npm run build:single` -> dist-single/index.html (um só ficheiro para mandar aos amigos)
export default defineConfig(({ mode }) => mode === 'single'
  ? { base: './', plugins: [viteSingleFile()], build: { outDir: 'dist-single', assetsInlineLimit: 100000000 } }
  : { base: './' });
