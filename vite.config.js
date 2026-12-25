import { defineConfig } from 'vite';

export default defineConfig({
  // Musi być takie samo jak nazwa repo na GitHubie (adres: login.github.io/Bugaccino_GAME/).
  base: '/Bugaccino_GAME/',
  build: {
    // Sam Phaser waży ponad 1 MB, więc domyślne ostrzeżenie (500 kB) nic nie wnosi.
    chunkSizeWarningLimit: 2000,
    // Dwie strony: gra i panel admina.
    rolldownOptions: { input: ['index.html', 'admin.html'] },
  },
});
