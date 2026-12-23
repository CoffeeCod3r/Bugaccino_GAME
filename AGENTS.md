# Bugaccino: zasady projektu

Kubek kawy broni kodu przed bugami. Krótkie rundy, coraz więcej chaosu, a każdy bug i ulepszenie wymyślili widzowie.

Gra nazywa się **Bugaccino**. To przeglądarkowy survivor 2D z widokiem z góry (JavaScript, Phaser 4, Vite, GitHub Pages).

## Zasady

- Nowe bugi, ulepszenia, bossy i skiny dodajemy jako wpisy w `src/data`, z polem `author` (nick widza).
- Liczby rozgrywki (życia, progi XP, tempo fal, limity ulepszeń) trzymamy w `src/data/balance.js`.
- Kod prosty i czytelny, bez zbędnych bibliotek. Bez TypeScriptu.
- Gra jest w pełni responsywna i działa tak samo dobrze na komputerze, tablecie i telefonie (pion i poziom), także w przeglądarce TikToka. Mały rozmiar plików, płynność na tanim telefonie.
- Klucze localStorage mają prefiks `bugaccino_`.
- Po każdej zmianie: podbij wersję w `src/data/version.js`, dopisz `CHANGELOG.md` i `HANDOFF.md`.
- Treści od widzów dodajemy dopiero wtedy, gdy o nie poproszą.

## Struktura

- `src/main.js`: konfiguracja Phasera
- `src/scenes`: sceny
- `src/entities`: obiekty gry (kubek, bugi, pociski)
- `src/data`: dane gry, liczby rozgrywki i wersja
- `public/assets`: grafiki

## Komendy

- `npm run dev`: gra lokalnie, adres http://localhost:5173/Bugaccino_GAME/
- `npm run build`: wersja do publikacji w `dist`
