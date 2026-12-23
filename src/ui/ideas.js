import { credits } from '../data/credits.js';
import { showScreen } from './screens.js';

// Ekran „Pomysły widzów”, otwierany z ekranu startowego i ekranu końca.
export function setupIdeas() {
  const list = document.getElementById('ideas-list');
  list.replaceChildren(
    ...credits.map(({ nick, idea }) => {
      const item = document.createElement('li');
      const author = document.createElement('strong');
      author.textContent = `@${nick}`;
      item.append(author, ` ${idea}`);
      return item;
    }),
  );
  document.getElementById('ideas-empty').hidden = credits.length > 0;

  const back = document.getElementById('ideas-back');
  let previousScreen = 'start';
  let opener = null;

  const close = () => {
    showScreen(previousScreen);
    opener.focus();
  };

  for (const button of document.querySelectorAll('.ideas-open')) {
    button.addEventListener('click', () => {
      previousScreen = document.body.dataset.screen;
      opener = button;
      showScreen('ideas');
      back.focus();
    });
  }
  back.addEventListener('click', close);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.dataset.screen === 'ideas') close();
  });
}
