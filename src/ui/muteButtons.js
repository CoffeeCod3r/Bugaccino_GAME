import { isMuted, setMuted } from '../audio.js';

// Przyciski wyciszenia na ekranie startowym i w menu pauzy pokazują ten sam stan.
export function setupMuteButtons() {
  const buttons = document.querySelectorAll('.mute-button');
  const refresh = () => {
    for (const button of buttons) button.textContent = isMuted() ? 'Dźwięk: wył.' : 'Dźwięk: wł.';
  };
  for (const button of buttons) {
    button.addEventListener('click', () => {
      setMuted(!isMuted());
      refresh();
    });
  }
  refresh();
}
