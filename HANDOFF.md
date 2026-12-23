# Handoff

## Stan: 0.0.2

Etap 0 gotowy. Działa scena testowa: obracający się kwadrat i numer wersji. Nie ma jeszcze rozgrywki, pliki w `src/data` (poza wersją) są puste.

## Następny krok

Krok 1.1 z `PROMPTY_CLAUDE_CODE.md`: ekran startowy i ruch. `src/scenes/TestScene.js` można wtedy usunąć.

## Warto wiedzieć

- `base` w `vite.config.js` musi być takie samo jak nazwa repo na GitHubie: `Bugaccino_GAME`.
- Publikacja wymaga ustawienia w repo: Settings → Pages → Source: GitHub Actions.
- Wersja gry jest tylko w `src/data/version.js`, nie w `package.json`.
