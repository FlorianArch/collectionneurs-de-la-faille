import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Firestore pèse ~580 Ko à lui seul ; il est chargé à part, après les cartes, comme dans l'ancienne page.
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 700 },
});
