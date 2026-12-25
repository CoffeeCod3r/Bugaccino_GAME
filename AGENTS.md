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
- `src/ui`: ekrany i joystick (interfejs jest w HTML i CSS nad płótnem gry: `index.html`, `src/style.css`)
- `src/audio.js`: dźwięki generowane w kodzie, ich lista jest w `src/data/sounds.js`
- `admin.html`, `src/admin`: panel admina ze statystykami
- `src/stats.js`: anonimowe statystyki, baza jest w `supabase/`
- `src/bestScore.js`: rekord w localStorage
- `src/data`: dane gry, liczby rozgrywki i wersja
- `art-src/<nazwa>`: oryginalne grafiki (nie zmieniamy ich), w `sorted/` pojedyncze klatki
- `public/assets`: atlasy zbudowane z `art-src`, nie edytujemy ich ręcznie
- `scripts`: narzędzia uruchamiane przez npm

## Komendy

- `npm run dev`: gra lokalnie, adres http://localhost:5173/Bugaccino_GAME/
- `npm run atlas`: atlasy z folderów w `art-src` (`npm run atlas -- mug` buduje jeden)
- `npm run build`: wersja do publikacji w `dist`
