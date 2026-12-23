// Interfejs jest w HTML (index.html) i CSS (style.css), nad płótnem gry.
// Dzięki temu tekst jest ostry na każdym ekranie, a safe area obsługuje sam CSS.
export function showScreen(name) {
  document.body.dataset.screen = name;
}
