# Changelog

## 0.1.12 (2026-12-25)

- Panel admina `/admin.html` z logowaniem: najważniejsze liczby, wykresy, lejek, mapa godzin i ostatnie rundy.
- Filtry dat i wersji, odświeżanie co minutę, eksport rund do CSV.
- Zakładka „Filmy”: wyniki odcinków z TikToka na tle liczby graczy.
- Dane testowe do panelu i skrypt, który je usuwa.

## 0.1.11 (2026-12-25)

- Poprawka: statystyki nie giną, gdy przeglądarka przy otwieraniu gry w tle podaje ekran 0x0.

## 0.1.10 (2026-12-25)

- Anonimowe statystyki gry w Supabase: wejścia, rundy, ulepszenia, kliknięcia kawy.
- Informacja o statystykach na ekranie startowym z przyciskiem „Wyłącz statystyki”.

## 0.1.9 (2026-12-24)

- Pierwszy prawdziwy wróg: Bug 404, z animacją chodu i śmierci w 4 kierunkach. Zastąpił biedronkę.
- Po animacji śmierci bug rozpada się na cząsteczki.
- Trafienia buga liczą się w trochę mniejszym kole niż grafika, a ziarno trafia całą swoją szerokością.
- Przygotowana, ale wyłączona zdolność `blink` (bug na chwilę prawie znika).
- Tryb deweloperski: klawisz B wypuszcza 20 bugów 404, klawisz F chowa licznik klatek.

## 0.1.8 (2026-12-24)

- Grafiki zamiast kwadratów: biedronka-bug z animacją chodu i śmierci, ziarno kawy i commit.
- Bug patrzy w stronę, w którą idzie, a trafiony miga na biało.

## 0.1.7 (2026-12-24)

- Poprawka: przy długim nicku autora karty ulepszeń nie wychodzą już poza ekran na małych telefonach w poziomie.
- Tryb deweloperski: licznik klatek na sekundę i test obciążenia ze 150 bugami (`?stress`).

## 0.1.6 (2026-12-24)

- Dźwięki: strzał, trafienie buga, zebranie commita, nowy poziom, utrata życia, wygrana i przegrana.
- Wyciszenie na ekranie startowym i w menu pauzy, wybór jest zapamiętany.
- Dźwięk milknie w pauzie i gdy gra jest w tle.

## 0.1.5 (2026-12-24)

- Licznik czasu rundy. Po 5 minutach wygrana („Kod obroniony!”), po stracie żyć przegrana („Kubek się wylał”).
- Ekran końca z czasem, liczbą pokonanych bugów, rekordem i przyciskiem „Zagraj jeszcze raz”.
- Rekord zapisuje się w przeglądarce.
- Ekran „Pomysły widzów”, dostępny z ekranu startowego i ekranu końca.
- Miejsce na link buycoffee.to i statystyki GoatCounter w `src/data/links.js` (na razie puste, więc wyłączone).

## 0.1.4 (2026-12-24)

- Bliższy widok na wszystkich urządzeniach, kubek na telefonie jest większy o ok. 1/3 do 1/2.
- Gra rysuje się w pełnej rozdzielczości ekranu, więc grafika jest ostra także na telefonach.
- `graj.bat` uruchamia grę na Windowsie dwuklikiem.

## 0.1.3 (2026-12-23)

- Kubek ma grafikę i animacje w 4 kierunkach: stanie, chodzenie, trafienie i śmierć.
- Efekty: squash and stretch przy ruchu, białe mignięcie i potrząśnięcie kamery przy trafieniu, cząsteczki przy śmierci buga.
- Po stracie ostatniego życia najpierw widać animację śmierci, potem zaczyna się nowa runda.
- Tarcza Latte to teraz biały okrąg wokół kubka.
- `npm run atlas` składa klatki z `art-src` w atlasy dla gry.

## 0.1.2 (2026-12-23)

- Bug zostawia commit (XP), który leci do kubka, gdy ten jest blisko. Pasek na górze pokazuje postęp do kolejnego poziomu.
- Po awansie gra się zatrzymuje i pokazuje karty ulepszeń z poziomem i autorem pomysłu.
- Trzy ulepszenia: Espresso (szybsze strzały), Latte (tarcza z pianki), Cukier (+1 pocisk).
- Gdy wszystkie ulepszenia są na maksimum, awans oddaje 1 życie.
- Bugi są coraz wytrzymalsze: co 150 s nowe mają o 1 punkt życia więcej.

## 0.1.1 (2026-12-23)

- Pierwszy bug: pojawia się za krawędzią ekranu i idzie do kubka, z czasem coraz częściej.
- Kubek sam strzela ziarnami kawy w najbliższego widocznego buga.
- Kubek ma 3 życia, po trafieniu miga i przez 1 s jest nietykalny. Po stracie wszystkich runda zaczyna się od nowa.
- Bugi i ziarna są używane ponownie (pule obiektów).

## 0.1 (2026-12-23)

- Ekran startowy z logo i napisem „Dotknij, aby zagrać”.
- Kubek (na razie kwadrat) porusza się po nieskończonej planszy, kamera idzie za nim.
- Sterowanie: joystick w miejscu dotknięcia na ekranach dotykowych, WASD lub strzałki na komputerze.
- Pauza: przycisk, Esc oraz automatycznie, gdy karta lub aplikacja traci fokus.
- Widok dopasowany do rozmiaru ekranu, z całkowitym powiększeniem grafiki.

## 0.0.3 (2026-12-23)

- Workflow publikacji podzielony na dwa zadania: budowanie i publikację.

## 0.0.2 (2026-12-23)

- Adres gry dopasowany do nazwy repo: `/Bugaccino_GAME/`.

## 0.0.1 (2026-12-23)

- Szkielet projektu: Vite, Phaser 4, scena testowa.
- Puste pliki danych w `src/data`.
- Publikacja na GitHub Pages przez GitHub Actions.
