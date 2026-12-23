# Bugaccino

Przeglądarkowa gra survivor 2D. Kubek kawy broni kodu przed bugami, a o tym, co trafia do gry, decydują widzowie z TikToka ([@coffeecod3r](https://www.tiktok.com/@coffeecod3r)).

## Uruchomienie

Potrzebny jest Node.js 22.12 lub nowszy.

Na Windowsie wystarczy dwuklik w `graj.bat`. Plik `index.html` otwarty prosto z dysku nie zadziała, bo przeglądarka blokuje wtedy skrypty gry.

Albo w terminalu:

```sh
npm install
npm run dev
```

Gra działa pod adresem http://localhost:5173/Bugaccino_GAME/

## Publikacja

Każdy push do `main` buduje grę i publikuje ją na GitHub Pages. Repo musi nazywać się `Bugaccino_GAME`, a w Settings → Pages trzeba raz wybrać źródło „GitHub Actions”.
