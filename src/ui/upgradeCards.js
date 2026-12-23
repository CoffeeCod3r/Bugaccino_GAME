// Tuż po pokazaniu kart dotknięcia są ignorowane, żeby nie wybrać karty przypadkiem w trakcie gry.
const TAP_DELAY = 400;

// Pokazuje karty ulepszeń i wywołuje onChoose(id) po wyborze (dotknięcie, Enter albo klawisze 1–3).
export function showUpgradeCards(upgrades, levels, onChoose) {
  const container = document.getElementById('cards');
  const readyAt = performance.now() + TAP_DELAY;

  container.replaceChildren(
    ...upgrades.map((upgrade) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.append(
        line('card-name', upgrade.name),
        line('card-description', upgrade.description),
        line('card-level', `Poziom ${levels[upgrade.id]}/${upgrade.maxLevel}`),
      );
      if (upgrade.author) card.append(line('card-author', `pomysł: @${upgrade.author}`));

      card.addEventListener('click', () => {
        if (performance.now() >= readyAt) onChoose(upgrade.id);
      });
      return card;
    }),
  );
  container.firstElementChild.focus();
}

export function clickUpgradeCard(index) {
  document.getElementById('cards').children[index]?.click();
}

function line(className, text) {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  return element;
}
