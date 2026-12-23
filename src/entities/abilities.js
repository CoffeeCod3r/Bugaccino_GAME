import { balance } from '../data/balance.js';

// Dodatkowe zdolności bugów, włączane w polu abilities w src/data/enemies.js.
// Każda dostaje buga i jego wiek w sekundach.
export const abilities = {
  // Co kilka sekund bug robi się prawie niewidoczny. Nigdy całkiem, żeby gra była uczciwa na telefonie.
  blink(enemy, age) {
    const isHidden = age % balance.blinkEvery > balance.blinkEvery - balance.blinkTime;
    enemy.setAlpha(isHidden ? balance.blinkAlpha : 1);
  },
};
