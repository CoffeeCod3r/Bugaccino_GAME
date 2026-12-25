import { links } from '../data/links.js';
import { track } from '../stats.js';

export function setupLinks() {
  if (links.coffee) {
    const coffee = document.getElementById('coffee');
    coffee.href = links.coffee;
    coffee.hidden = false;
    coffee.addEventListener('click', () => track('coffee_click'));
  }

  // GoatCounter: bez ciasteczek. W trybie deweloperskim nie liczymy odwiedzin.
  if (links.goatcounter && import.meta.env.PROD) {
    const script = document.createElement('script');
    script.async = true;
    script.dataset.goatcounter = `https://${links.goatcounter}.goatcounter.com/count`;
    script.src = 'https://gc.zgo.at/count.js';
    document.head.append(script);
  }
}
