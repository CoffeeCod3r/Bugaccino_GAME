# Bugaccino — prompty do Claude Code

**Bugaccino**: przeglądarkowa gra survivor 2D. Kubek kawy broni kodu przed bugami. Widzowie z TikToka (@coffeecod3r) decydują, co trafia do gry.

**Co zostaje dla widzów:** etapy 0–1 budują tylko silnik i jeden mały poziom (1 bug, 3 ulepszenia, pusta plansza). Wszystko inne, czyli nowe bugi, ulepszenia, bossowie, mapy, zdarzenia, tryby, pomocnik, skiny, ranking, dodajemy dopiero wtedy, gdy widzowie o to poproszą. Prompty z etapów 4–5 to szablony na tę chwilę, nie rzeczy do zrobienia przed premierą.

Jak używać: wklejaj prompty po kolei, po jednym naraz. Po każdym kroku testuj grę w przeglądarce i na telefonie. W miejsca w [nawiasach kwadratowych] wpisz swoje dane.

**Nazwa repo:** repo na GitHubie musi nazywać się dokładnie `Bugaccino_GAME` (z tą samą wielkością liter), bo od tego zależy adres gry i `base` w Vite. Folder na dysku może nazywać się inaczej.

---

## Etap 0: start projektu

```text
Zakładamy nową grę przeglądarkową o nazwie Bugaccino (repo na GitHubie: Bugaccino_GAME; pracuj w bieżącym folderze, nie twórz podfolderu).
Gatunek: survivor 2D z widokiem z góry. Bohater: kubek kawy, który broni kodu przed bugami.
Stack: JavaScript (bez TypeScriptu), Phaser 4, Vite. Hosting: GitHub Pages przez GitHub Actions.

Zrób:
1. Szkielet projektu Vite + Phaser 4 z jedną sceną testową. Tytuł strony: „Bugaccino”.
2. Strukturę folderów: src/scenes, src/entities, src/data (enemies.js, upgrades.js, bosses.js, skins.js, credits.js, balance.js, version.js), public/assets. Pliki bosses.js i skins.js to na razie puste listy.
3. Workflow GitHub Actions, który buduje grę i publikuje ją na GitHub Pages przy każdym pushu do main. Ustaw base w vite.config na '/Bugaccino_GAME/'.
4. Plik AGENTS.md z zasadami poniżej oraz CLAUDE.md, który zawiera tylko linię @AGENTS.md (żeby zasady były w jednym miejscu):
   - gra nazywa się Bugaccino; zdanie przewodnie: „Kubek kawy broni kodu przed bugami. Krótkie rundy, coraz więcej chaosu, a każdy bug i ulepszenie wymyślili widzowie”,
   - nowe bugi, ulepszenia, bossy i skiny dodajemy jako wpisy w src/data, z polem author (nick widza),
   - liczby rozgrywki (życia, progi XP, tempo fal, limity ulepszeń) trzymamy w src/data/balance.js,
   - kod prosty i czytelny, bez zbędnych bibliotek,
   - gra jest w pełni responsywna i działa tak samo dobrze na komputerze, tablecie i telefonie (pion i poziom), także w przeglądarce TikToka; mały rozmiar plików, płynność na tanim telefonie,
   - klucze localStorage z prefiksem bugaccino_,
   - po każdej zmianie: podbij wersję w src/data/version.js, dopisz CHANGELOG.md i HANDOFF.md.
5. Pliki CHANGELOG.md, HANDOFF.md i README.md (krótko: czym jest Bugaccino, jak uruchomić).

Pisz kod lekki: mój laptop to i7-5600U z 16 GB RAM. Na koniec napisz, jakie komendy mam uruchomić.
```

## Etap 1: rdzeń gry v0.1

### 1.1 Ekran startowy i ruch

```text
Bugaccino, krok 1.1. Przeczytaj CLAUDE.md i HANDOFF.md.
Dodaj:
- ekran startowy z logo tekstowym „Bugaccino” i napisem „Dotknij, aby zagrać” (to dotknięcie odblokowuje dźwięk na iPhonie),
- responsywność: gra wypełnia cały ekran na komputerze, tablecie i telefonie, w pionie i w poziomie (100dvh, bez API pełnego ekranu). Użyj trybu skalowania Phasera, który dopasowuje się do rozmiaru okna, i przeliczaj układ przy zmianie rozmiaru i obrocie ekranu,
- widoczny obszar gry podobny na każdym urządzeniu (zoom kamery liczony z rozmiaru ekranu, skalowanie pixel art całkowitymi wielokrotnościami, bez rozmywania),
- interfejs przypięty do krawędzi ekranu z uwzględnieniem safe area (notch, pasek przeglądarki), przyciski min. 44x44 px na dotyku,
- gracza: na razie kwadrat 32x32 jako kubek,
- sterowanie dopasowane do urządzenia: na dotyku wirtualny joystick (przeciągnięcie palcem w dowolnym miejscu), na komputerze WASD/strzałki i Esc jako pauza; joystick pokazuje się tylko na urządzeniach dotykowych,
- automatyczna pauza, gdy karta lub aplikacja traci fokus,
- napis „Bugaccino v0.1” w rogu ekranu, wersja z src/data/version.js.
```

### 1.2 Bugi i auto-strzał

```text
Bugaccino, krok 1.2. Dodaj system wrogów oparty na danych:
- src/data/enemies.js: lista obiektów {id, name, speed, hp, size, behavior, sprite, author}.
- zachowania jako osobne funkcje wybierane po polu behavior. Na start napisz tylko 'chase' (idzie do kubka); kolejne dodamy, gdy poproszą o nie widzowie.
- na start jeden rodzaj buga.
- bugi pojawiają się z krawędzi ekranu, coraz częściej z czasem: od 1 na 1,5 s na początku do 1 na 0,3 s w 5. minucie.
- kubek ma 3 życia. Dotknięcie buga zabiera 1 życie, potem kubek miga i przez 1 s jest nietykalny. Życia widać w interfejsie.
- gdy życia spadną do 0, runda się kończy (na razie prosty restart, ekran końca zrobimy w kroku 1.4).
- wszystkie te liczby zapisz w src/data/balance.js.
- kubek automatycznie strzela ziarnami kawy w najbliższego buga.
- pula obiektów (object pooling), żeby gra nie zwalniała przy 100+ bugach na telefonie.
```

### 1.3 Commity i ulepszenia

```text
Bugaccino, krok 1.3. Po śmierci bug zostawia „commit” (XP). Po zebraniu progu gra pauzuje i pokazuje do 3 różnych losowych kart ulepszeń z src/data/upgrades.js.
Progi: pierwszy poziom za 5 commitów, każdy następny o 4 więcej niż poprzedni (5, 9, 13...). Zapisz je w src/data/balance.js.
Na start 3 ulepszenia, które się kumulują:
- Espresso: strzały o 15% szybsze, max 5 poziomów,
- Latte: +1 warstwa tarczy z pianki, każda blokuje 1 trafienie, max 3 warstwy naraz (zużytą można odnowić),
- Cukier: +1 pocisk, max 4 poziomy.
Karta pokazuje aktualny poziom. Ulepszenia na maksimum nie są losowane. Gdy nie ma już żadnych do wyboru, zamiast kart kubek odzyskuje 1 życie (nie więcej niż 3).
Każde ulepszenie ma pole author, pokazywane małą czcionką na karcie („pomysł: @nick”).
```

### 1.4 Koniec gry, wsparcie, statystyki

```text
Bugaccino, krok 1.4. Dodaj:
- licznik czasu rundy, wygrana po 5 minutach, przegrana, gdy kubek straci wszystkie życia („Kubek się wylał”),
- ekran końca: czas, liczba pokonanych bugów, przycisk „Zagraj jeszcze raz”,
- najlepszy wynik w localStorage pod kluczem bugaccino_best (zapis i odczyt w try/catch),
- menu pauzy z małą ikonką kawy linkującą do [mój link buycoffee.to] (dyskretnie, nic nie wyskakuje),
- ekran „Pomysły widzów” z listą autorów z src/data/credits.js,
- skrypt GoatCounter w index.html dla [mój kod GoatCounter].
Zaktualizuj CHANGELOG.md i HANDOFF.md.
```

### 1.5 Podłączenie grafik (po etapie 2, czyli po wygenerowaniu w PixelLab)

```text
Bugaccino, krok 1.5. W public/assets są spritesheety: mug.png/json, bugs.png/json, fx.png/json.
Podłącz je zamiast kwadratów: wczytaj atlasy w scenie Preload, utwórz animacje (idle, walk, hit, death) z frameRate 8–12, przypisz je w src/data/enemies.js po polu sprite.
Dodaj efekty bez dodatkowych grafik: squash and stretch kubka przy ruchu (tween), białe mignięcie i lekkie potrząśnięcie kamery przy trafieniu, cząsteczki przy śmierci buga.
```

### 1.6 Dźwięk

```text
Bugaccino, krok 1.6. Dodaj krótkie efekty dźwiękowe: strzał, trafienie buga, zebranie commita, level up, utrata życia, wygrana i przegrana.
- generuj je w kodzie przez Web Audio (bez plików i bibliotek),
- dźwięk startuje dopiero po dotknięciu ekranu startowego (wymóg iPhone'a),
- ogranicz liczbę dźwięków grających naraz, żeby przy 100+ bugach nie było hałasu ani spadku płynności,
- przycisk wyciszenia na ekranie startowym i w menu pauzy, wybór zapisany w localStorage pod kluczem bugaccino_muted (try/catch),
- dźwięk milknie, gdy gra jest zapauzowana lub karta traci fokus.
Zaktualizuj CHANGELOG.md i HANDOFF.md.
```

### 1.7 Test na wszystkich urządzeniach

```text
Bugaccino, krok 1.7. Sprawdź responsywność gry i popraw, co trzeba:
- rozmiary: telefon 360x640 i 390x844 (pion i poziom), tablet 768x1024 i 1024x768, laptop 1366x768, monitor 1920x1080,
- przy każdym: czy kubek i bugi są czytelne, czy interfejs nic nie zasłania, czy joystick jest tylko na dotyku, czy obrót ekranu w trakcie gry niczego nie psuje,
- wydajność: stabilne 60 kl./s przy 100+ bugach na telefonie (włącz licznik FPS w trybie deweloperskim).
Wypisz, co poprawiłeś, i dopisz HANDOFF.md.
```

## Etap 2: grafiki (poza Claude Code)

Bez promptu. Wygeneruj w PixelLab grafiki kubka, jednego buga i efektów, zapisz je w `public/assets`, a potem wróć do kroku 1.5.

## Etap 3: premiera (poza Claude Code)

Bez promptu. Gdy krok 1.7 jest zaliczony, opublikuj grę, pokaż ją na TikToku i zbieraj pomysły z komentarzy. Każdy wybrany pomysł wdrażasz promptem z etapu 4.

## Etap 4: każdy pomysł widza (szablon)

```text
Bugaccino: nowy pomysł widza do wdrożenia: „[treść komentarza]” od @[nick], [liczba] polubień.
Przeczytaj CLAUDE.md i HANDOFF.md. Najpierw w 3 zdaniach zaproponuj, jak to zrobić, żeby pasowało do zdania przewodniego gry. Potem wdróż.
Dodaj autora do credits.js i do pola author, podbij wersję, dopisz CHANGELOG.md i HANDOFF.md.
Dodaj w trybie deweloperskim (ukryty klawisz) skrót, który od razu pokazuje nową funkcję, żebym mógł ją szybko nagrać na TikToka.
```

### Pomocnik: pies lub kot z emotkami

```text
Bugaccino: dodaj pomocnika, który podąża za kubkiem. Na start [pies albo kot], wybrany przez widzów.
- Kot: co kilka sekund strąca najbliższego buga łapą. Pies: zbiera commity w promieniu i szczeka, ogłuszając bugi na 1 s.
- Dane w src/data/companions.js {id, name, sprite, ability, cooldown, author}.
- Emotki 16x16 w dymku nad pomocnikiem, tylko przy ważnych zdarzeniach (start rundy, boss, level up, ostatnie życie, wygrana), widoczne 1–2 s. Własne grafiki, nie kopiujemy naklejek TikToka.
- Pomocnik nie może zasłaniać kubka ani spowalniać gry na telefonie.
```

## Etap 5: rozbudowa

### Skiny

```text
Bugaccino: dodaj system skinów kubka: src/data/skins.js {id, name, sprite, unlock, author}. Odblokowanie za osiągnięcia (np. przetrwaj 3 minuty) zapisane w localStorage (bugaccino_skins). Ekran wyboru skina w menu. Skin może być zamianą kolorów tej samej grafiki.
```

### Ranking i wspólny licznik (Supabase, bez kont)

```text
Bugaccino: dodaj ranking najlepszych wyników na Supabase (darmowy plan), bez kont użytkowników: po rundzie gracz wpisuje nick (max 16 znaków).
Wymagania: filtr wulgarnych nicków, odrzucanie nierealnych wyników (wynik ponad możliwe maksimum dla czasu gry), Row Level Security tylko z insertem i selectem, klucz publiczny w kodzie, żadnych kluczy serwisowych w repo.
Limity wyniku i długości nicku wymuś w bazie (ograniczenia CHECK), nie tylko w kodzie gry, bo zapytania z przeglądarki da się podrobić.
Dodaj wspólny licznik wszystkich pokonanych bugów („Gracze Bugaccino pokonali już X bugów”). Gdy Supabase nie odpowiada, gra działa dalej bez rankingu.
```

### Wyzwanie dnia (dopiero po rankingu)

```text
Bugaccino: dodaj tryb „Wyzwanie dnia”: ten sam układ fal bugów dla wszystkich graczy danego dnia (ziarno losowości z daty w UTC, żeby dzień zmieniał się wszystkim jednocześnie), osobny ranking dnia w istniejącej bazie Supabase.
```
