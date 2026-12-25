# Handoff

## Stan: 0.1.12

Cały etap 1 gotowy (krok 1.7 sprawdzony w emulacji, nie na prawdziwym telefonie). Runda ma wygraną, przegraną, ekran końca i rekord. Wróg to Bug 404 z PixelLab. Efekty (`art-src/fx`: ziarno, commit) i nieużywaną biedronkę (`art-src/bug`) narysował Claude.

**Do uzupełnienia:** link buycoffee.to i kod GoatCounter w `src/data/links.js`. Dopóki pola są puste, ikonka kawy i statystyki są wyłączone.

**Statystyki:** baza (`supabase/migrations`) i zbieranie danych (`src/stats.js`) działają w projekcie Supabase „Personal_Dashboard”, wspólnym z prywatnym dashboardem, dlatego wszystko ma przedrostek `bugaccino_` i limity miejsca. Jego tabel nie ruszamy, a każda nowa tabela w tym projekcie musi mieć RLS, bo klucz publiczny jest w kodzie gry. Szczegóły: `supabase/README.md`.

**Panel admina:** `admin.html` i `src/admin`, sprawdzony na lokalnej bazie z danymi testowymi. Konto admina zakłada właściciel (instrukcja w `supabase/README.md`). Dopóki go nie ma na liście adminów, panel odmawia dostępu.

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
- Nowa postać z PixelLab: wrzuć pliki do `art-src/<nazwa>/` (spritesheet PNG z JSON o tej samej nazwie albo pojedyncze klatki `<nazwa>_<animacja>_<kierunek>_<nr>.png`), uruchom `npm run atlas -- <nazwa>`. Atlasy bugów wczytują się same z pola `sprite` w `src/data/enemies.js`. Bug potrzebuje animacji `walk` i `death`. Gdy brakuje kierunku, gra używa odbicia w poziomie albo innego kierunku (`playFacing()` w `src/entities/facing.js`). Po podmianie oryginałów usuń `sorted/`, bo skrypt go nie nadpisuje.
- Oryginały Buga 404 są w `art-src/bug404` (bez myślnika), a klatki w `art-src/bug-404/sorted`. Po podmianie oryginałów usuń `sorted/` i uruchom `npm run atlas -- bug-404=bug404`.
- Statystyki: `track()`, `startRun()`, `endRun()` i `trackInRun()` z `src/stats.js`. Baza sprawdza pola każdego zdarzenia, więc nowe pole trzeba najpierw dodać w `bugaccino.is_valid_event` nową migracją. Odrzucona paczka przepada.
- `boss_reached` i `boss_defeated` (`{ id, time }`) baza już przyjmuje, ale gra ich nie wysyła, bo nie ma bossa. Dodaj `trackInRun()` razem z bossem.
- API Supabase odrzuca `UPDATE` i `DELETE` bez `WHERE`, czego lokalny Postgres nie pokaże.
- Panel czyta dane przez `bugaccino_admin_stats`, `bugaccino_admin_videos` i `bugaccino_admin_runs`. Dostępu pilnuje baza (`bugaccino.is_admin()`), nie strona. Dane z bazy wstawiaj tylko przez `textContent` (`element()` w `src/admin/format.js`), bo zdarzenia może wysłać każdy.
- Chart.js i czcionka są tylko w panelu, gra ich nie pobiera. Nie importuj `src/admin` w kodzie gry.
- Nazwy bugów i ulepszeń panel bierze z `src/data`, więc nowe pojawią się same.
- Lokalnie statystyki działają tylko z `?stats` w adresie.
- Zdolności bugów są w `src/entities/abilities.js`, a ich liczby w `balance.js`. `blink` jest gotowy, ale wyłączony, czeka na odcinek z widzami. Włączenie: `abilities: ['blink']` przy bugu w `src/data/enemies.js`.
- Do nagrań w trybie deweloperskim: klawisz B wypuszcza 20 bugów 404, klawisz F chowa licznik klatek.
- Podgląd animacji: `npm run dev` i adres z `?anims` (kubek) lub `?anims=bug-404` (bug) na końcu. W wersji produkcyjnej go nie ma.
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
