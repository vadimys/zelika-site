# Dekoracje noworoczne

Włącza i wyłącza je bot: «✍️ Блог сайту → 🎄 Новорічний декор». Stan przychodzi polem `decor` w `/api/content`,
strona sama sprawdza daty (Warszawa) i 7 stycznia znów jest zwykła. Zmiana w bocie jest widoczna po 5–10 minutach
(kopia danych w cache). Podgląd bez włączania: `?decor=ny` przy dowolnym adresie poza `/prywatnosc`, np. `/?decor=ny`.

| Plik | Co jest w środku |
|---|---|
| `/decor.js` | daty, teksty życzeń, style, wstawki; nieserwowany |
| `/decor/*.svg` | trzy gałązki i las — pobiera je przeglądarka |
| `build.mjs` + `branch`, `ornaments`, `forest` | rysują pliki SVG i blok `ART` w `/decor.js` |
| `decor.test.mjs` | testy dat, danych, tekstów i miejsc wstawek |

```bash
node tools/decor/build.mjs      # po zmianie rysunków; te same liczby → te same pliki
node --test tools/decor/decor.test.mjs   # Node 22.7+
```

Nowy wygląd na kolejny rok: zmień rysunki i teksty, sprawdź `/?decor=ny` na telefonie i komputerze, dopiero potem włącz.
Wymiary rysunków są też w stylach w `/decor.js` — lista w `build.mjs`. Rok na bombce bierze się z końca sezonu.
Podgląd pokazuje życzenia na dziś; inne dni — lokalnie: `npx wrangler dev --var ZELIKA_TODAY:2027-01-02`, potem `/?decor=ny`.
