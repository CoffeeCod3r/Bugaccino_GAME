# Statystyki w Supabase

Gra dopisuje anonimowe zdarzenia do tabeli `bugaccino_events`. Czytać je może tylko admin.

Baza jest w projekcie **Personal_Dashboard** (organizacja Joinly), bo darmowy plan pozwala na 2 aktywne projekty. Wszystko, co należy do gry, ma przedrostek `bugaccino_` albo jest w schemacie `bugaccino`. Limity: 50 tys. zdarzeń dziennie i 250 tys. łącznie (ok. 70 MB), potem znikają najstarsze.

Baza jest już uruchomiona, a adres i klucz publiczny są w `src/data/supabase.js`. Zdarzenia zobaczysz w **Table Editor → bugaccino_events**.

## Konto do panelu

Panel jest pod adresem https://coffeecod3r.github.io/Bugaccino_GAME/admin.html. Załóż osobne konto tylko do niego, wtedy jego hasło nie otwiera dashboardu.

1. Wejdź na [supabase.com](https://supabase.com) i otwórz projekt **Personal_Dashboard**.
2. **Authentication → Users → Add user → Create new user**. Wpisz e-mail inny niż ten do dashboardu, długie hasło i zaznacz **Auto Confirm User**.
3. **SQL Editor → New query**. Wklej, podmień adres i kliknij **Run**:

   ```sql
   insert into bugaccino.admins (user_id)
   select id from auth.users where email = 'TWOJ-ADRES' returning user_id;
   ```

   Powinien pokazać się jeden wiersz. Pusty wynik oznacza literówkę w adresie.
4. Zaloguj się w panelu. Zamknięcie karty wylogowuje.

Odebranie dostępu: `delete from bugaccino.admins where user_id = (select id from auth.users where email = 'TWOJ-ADRES');`

## Dane testowe

`dane-testowe.sql` w SQL Editor dodaje 60 dni wymyślonych graczy i filmy 9001–9005. W panelu wybierz „30 dni”. Dopóki są w bazie, mieszają się z prawdziwymi graczami. `usun-dane-testowe.sql` kasuje tylko je. Nie uruchamiaj `dane-testowe.sql` dwa razy bez sprzątania.

## Uruchomienie w innym projekcie

Wszystko robisz w wybranym projekcie na [supabase.com](https://supabase.com).

1. **Kontrola zabezpieczeń.** Otwórz **SQL Editor**, wklej `sprawdz-rls.sql` i kliknij **Run**. Skrypt niczego nie zmienia. Jeśli przy czymkolwiek jest „ŹLE”, nie idź dalej: klucz publiczny trafi do kodu gry, więc obcy mogliby ruszać te dane. Wiersze „SPRAWDŹ” obejrzyj: czy każdy może widzieć lub zmieniać to, co tam jest?
2. **Baza gry.** Uruchom po kolei wszystkie pliki z `migrations/`, od najstarszego. Po każdym powinno pojawić się „Success”. Żadnego nie uruchamiaj drugi raz.
3. **Klucz.** W **Project Settings → API Keys** skopiuj **Publishable key** (`sb_publishable_...`). Adres projektu to `https://<Project ID>.supabase.co`, **Project ID** jest w **Project Settings → General**.
4. Wpisz adres i klucz do `src/data/supabase.js`.
5. **Sprawdzenie.** `npm run dev`, w przeglądarce adres z `?stats` na końcu, zagraj chwilę i zajrzyj do **Table Editor → bugaccino_events**. Wiersze pojawiają się po najwyżej 15 sekundach.

Nigdy nie wpisuj do gry klucza **Secret** ani **service_role**: omijają zabezpieczenia całej bazy, także dashboardu, a kod gry widzi każdy.

## Usunięcie

`usun-bugaccino.sql` w SQL Editor kasuje całą bazę gry razem ze statystykami. Reszty projektu nie rusza. Przydaje się przy przeprowadzce do osobnego projektu: tam uruchamiasz pliki z `migrations/` i podmieniasz adres z kluczem w `src/data/supabase.js`.

## Linki do filmów

Dopisz źródło na końcu adresu gry: `?src=tt` (TikTok), `?src=yt` (YouTube), `?src=ig` (Instagram).

## Nowe zdarzenie lub pole

Baza odrzuca wszystko, czego nie zna. Najpierw zmień `bugaccino.is_valid_event` w nowym pliku w `migrations/` i uruchom go, a dopiero potem opublikuj grę.
