const container = document.getElementById('game');

// Rozmiar płótna w prawdziwych pikselach ekranu, nie w pikselach CSS (na telefonie jest ich 2–3 razy więcej).
// Dzięki temu grafika jest ostra, a całkowity zoom kamery ma więcej możliwych wartości.
export function screenSize() {
  return {
    width: Math.max(1, Math.round(container.clientWidth * window.devicePixelRatio)),
    height: Math.max(1, Math.round(container.clientHeight * window.devicePixelRatio)),
  };
}

// Pilnuje rozmiaru płótna przy zmianie okna, obrocie ekranu i zmianie powiększenia w przeglądarce.
export function fitScreen(game) {
  const fit = () => {
    const { width, height } = screenSize();
    if (width !== game.scale.width || height !== game.scale.height) game.scale.resize(width, height);
  };
  new ResizeObserver(fit).observe(container);
  window.addEventListener('resize', fit);
}
