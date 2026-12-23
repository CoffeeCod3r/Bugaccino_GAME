# Handoff

## Stan: 0.1.8

Cały etap 1 gotowy (krok 1.7 sprawdzony w emulacji, nie na prawdziwym telefonie). Runda ma wygraną, przegraną, ekran końca i rekord. Grafiki buga (`art-src/bug`) i efektów (`art-src/fx`: ziarno, commit) narysował Claude, nie są z PixelLab.

**Do uzupełnienia:** link buycoffee.to i kod GoatCounter w `src/data/links.js`. Dopóki pola są puste, ikonka kawy i statystyki są wyłączone.

## Następny krok

Etap 3 z `PROMPTY_CLAUDE_CODE.md`: publikacja i zbieranie pomysłów widzów. Przed pokazaniem gry sprawdzić grę na prawdziwym telefonie, także w przeglądarce TikToka: płynność, dźwięk, notch.

## Warto wiedzieć

- Interfejs (ekrany, przyciski, joystick) jest w HTML i CSS, nie w Phaserze. Nowe elementy dodawaj w `index.html` i `src/style.css`. Odstępy od krawędzi biorą się ze zmiennych `--top`, `--right`, `--bottom`, `--left`, które uwzględniają safe area.
- Nowy dźwięk: wpis w `src/data/sounds.js` i `playSound('nazwa')` w miejscu zdarzenia. Dźwięk Phasera jest wyłączony (`noAudio`), `this.sound` nic nie gra.
- Pomysł widza dopisz do `src/data/credits.js` jako `{ nick, idea }`, pojawi się na ekranie „Pomysły widzów”.
- O tym, który ekran widać, decyduje `showScreen()` z `src/ui/screens.js`.
- Zoom kamery liczy `layout()` w `src/scenes/GameScene.js`: zawsze liczba całkowita, ok. 270 px świata na krótszym boku ekranu (`viewShortSide` w `balance.js`).
- Płótno ma rozmiar w prawdziwych pikselach ekranu (`src/ui/fitScreen.js`), więc `this.scale.width` w scenach to nie piksele CSS. Interfejs HTML używa zwykłych pikseli CSS.
- `smoothStep: false` w `src/main.js` jest celowe: domyślne wygładzanie Phasera spowalnia grę o połowę przy 30 kl./s.
- Nowy bug to wpis w `src/data/enemies.js`. Nowe zachowanie to funkcja w `src/entities/behaviors.js`.
- Nowe ulepszenie to wpis w `src/data/upgrades.js` i jego działanie w `src/entities/Player.js`, liczone z poziomu w `player.upgrades[id]`. Poziom Latte to aktualna liczba warstw tarczy, więc spada po trafieniu.
- `stopGame(ekran)` w `GameScene` zatrzymuje grę i pokazuje ekran, `resumeGame()` ją wznawia.
- Nowa postać z PixelLab: wrzuć pliki do `art-src/<nazwa>/` (spritesheet PNG z JSON o tej samej nazwie albo pojedyncze klatki `<nazwa>_<animacja>_<kierunek>_<nr>.png`), uruchom `npm run atlas -- <nazwa>`. Atlasy bugów wczytują się same z pola `sprite` w `src/data/enemies.js`. Bug potrzebuje `walk` w 4 kierunkach i `death` w `south`. Po podmianie oryginałów usuń `sorted/`, bo skrypt go nie nadpisuje.
- Podgląd animacji: `npm run dev` i adres z `?anims` (kubek) lub `?anims=bug` (bug) na końcu. W wersji produkcyjnej go nie ma.
- Tempo i pętle animacji są w `src/data/animations.js`.
- Trafienie kubka liczy się w promieniu 12 px (`playerHitRadius`), czyli mniej więcej tyle, ile widać postaci w klatce 40x40.
- Bugi, ziarna i commity są w pulach (`this.enemies`, `this.bullets`, `this.commits` w `GameScene`): nie usuwaj ich przez `destroy()`, tylko wyłączaj, i pomijaj nieaktywne (`active`).
- Zderzenia to zwykłe porównanie odległości, bez fizyki Phasera.
- Bug, który zostanie daleko za ekranem, wraca na jego krawędź. Inaczej zapełniłyby pulę i nowe by się nie pojawiały.
- Trudność sprawdzona symulacją (prosty automat z opóźnioną reakcją, sześć rozmiarów widoku): 5 minut przeżywa w ok. 70–80% rund, a nieruchomy kubek ok. 1,5 min. Po dodaniu ulepszeń lub bugów warto sprawdzić ją ponownie. Najmocniej działa `enemyHpEvery` w `balance.js`.
- Plansza jest nieskończona, bez ścian.
- Licznik FPS jest na dole ekranu w trybie deweloperskim. Adres z `?stress` włącza stałe 150 bugów, wszystkie ulepszenia i niezniszczalny kubek (`src/ui/devTools.js`). W wersji produkcyjnej tego nie ma.
- Test na telefonie: `npm run dev -- --host`, a potem adres „Network” z terminala na telefonie w tej samej sieci Wi-Fi.
- W trybie deweloperskim gra jest dostępna w konsoli jako `window.game`.
- `base` w `vite.config.js` musi być takie samo jak nazwa repo na GitHubie: `Bugaccino_GAME`.
- Każdy push do `main` publikuje grę: https://coffeecod3r.github.io/Bugaccino_GAME/
- `--bypass-lock` w `npm run dev` jest celowe: bez tego Vite nie uruchamia drugiego serwera, gdy pierwszy (np. podgląd Claude) już działa.
- Wersja gry jest tylko w `src/data/version.js`, nie w `package.json`.
