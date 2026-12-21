# Rozkręcone

Osobiste archiwum: naprawy, elektronika, studia i kod – to, co robię i co już zrobiłem.
Strona statyczna zbudowana na [Astro](https://astro.build) + [Starlight](https://starlight.astro.build) (TypeScript).
Hostowana jako statyczne pliki na Cloudflare Workers – bez SSR i bez adaptera.

## Uruchomienie

Wymagany Node.js (zalecana aktualna wersja LTS) i npm.

```sh
npm install        # instalacja zależności
npm run dev        # serwer deweloperski: http://localhost:4321
npm run build      # statyczny build do katalogu dist/
npm run check      # sprawdzenie typów (astro check)
npm run preview    # podgląd zbudowanej strony: http://localhost:4321
```

## Struktura

```
src/
├── content/docs/              # wszystkie strony (Markdown / MDX)
│   ├── index.mdx              # strona główna z listą najnowszych wpisów
│   ├── naprawy/<wpis>.md      # wpisy archiwum – po jednym folderze na kategorię
│   ├── elektronika/<wpis>.md
│   ├── studia/<wpis>.md       # (folder powstaje przy pierwszym wpisie)
│   ├── kod/<wpis>.md          # (folder powstaje przy pierwszym wpisie)
│   ├── o-mnie.md
│   ├── 404.mdx               # strona 404 z kategoriami i najnowszymi wpisami
│   └── informacje.md          # zastrzeżenia, prywatność, linki afiliacyjne
├── content/i18n/pl.json       # polskie napisy wyszukiwarki
├── assets/<kategoria>/<wpis>/ # zdjęcia do wpisów (optymalizowane przez Astro)
├── components/
│   ├── MarkdownContent.astro  # nadpisanie Starlight: metryczka (każdy wpis) + zastrzeżenie (Naprawy i wpisy z risk: true)
│   ├── RepairDisclaimer.astro # ramka „na własne ryzyko” + opcjonalna informacja o linkach afiliacyjnych
│   ├── RepairHelp.astro       # ramka „Masz podobny problem?” pod wpisami z Napraw i Elektroniki
│   ├── RelatedEntries.astro   # „Zobacz też” pod każdym wpisem: 2–3 wpisy z najwięcej wspólnymi tagami
│   ├── EntryMeta.astro        # kategoria, status, forma, daty, tagi; w Naprawach też urządzenie, trudność, czas, koszt
│   ├── Hero.astro             # nadpisanie Starlight: hero strony głównej
│   ├── CircuitPattern.astro   # tło hero: ścieżki płytki drukowanej (SVG liczone przy buildzie)
│   ├── Landing.astro          # sekcje strony głównej: kategorie, najnowsze wpisy i kafelki
│   ├── CategoryTiles.astro    # kafelki kategorii z liczbą wpisów (strona główna i 404)
│   ├── NotFound.astro         # treść strony 404
│   └── LatestEntries.astro    # karty wpisów od najnowszego (wszystkie albo z jednej kategorii)
├── styles/custom.css          # motyw: kolory, typografia, karty, animacje
├── markdown/accessible-tables.mjs  # tabele przewijane w bok, dostępne z klawiatury; szerokie piętrowe na telefonie
├── pages/[kategoria].astro    # strony kategorii, np. /naprawy/ – lista wpisów od najnowszego
├── pages/robots.txt.ts        # generuje robots.txt
├── pages/rss.xml.ts           # kanał RSS
├── pages/og/[...id].png.ts    # obrazki podglądu wpisów, np. /og/naprawy/<wpis>.png
├── og/                        # rysowanie tych obrazków i font Inter (licencja OFL)
├── lib/entry-fields.ts        # kategorie, statusy, formy, pola wymagane
├── lib/seo.ts                 # og:image wpisów, og:type, dane strukturalne JSON-LD
├── lib/entries.ts             # pobieranie wpisów, kategoria z id, formatowanie dat
├── content.config.ts          # schemat frontmattera (rozszerzenie schematu Starlight)
└── routeData.ts               # sprawdza, czy każdy wpis leży w kategorii i ma komplet pól
public/_redirects              # przekierowania 301 ze starych adresów (ścieżki)
worker/index.js                # przekierowanie www i *.workers.dev na rozkrecone.pl, cache plików z _astro/
public/_headers                # nagłówki bezpieczeństwa (HSTS i inne)
public/og.png                  # domyślny obrazek podglądu linku (og:image), 1200×630
public/apple-touch-icon.png    # ikona dla iPhone'a (też z npm run og-image)
scripts/og-image.mjs           # generuje public/og.png (npm run og-image) – po zmianie nazwy, hasła albo kolorów
scripts/images.mjs             # wspólne dla strip-exif i check-exif: gdzie są zdjęcia i jak je znaleźć
scripts/strip-exif.mjs         # czyszczenie metadanych ze zdjęć
scripts/check-exif.mjs         # sprawdzanie metadanych (prebuild i pre-commit)
.githooks/pre-commit           # hook gita uruchamiający check-exif
site.config.ts                 # adres strony oraz przełączniki: indeksowanie, linki afiliacyjne
```

Menu boczne tworzy się samo w `astro.config.mjs`: jedna grupa na kategorię, na górze link
„Wszystkie wpisy” do strony kategorii, pod nim wpisy od najnowszego (po polu `date`). Kategoria
bez opublikowanego wpisu (pusta albo z samymi szkicami `draft: true`) nie tworzy grupy ani strony kategorii.
Folder kategorii nie może mieć własnego `index.md` – stronę kategorii generuje `src/pages/[kategoria].astro`.

## Zasada: co trafia do repo

To repo jest publiczne. Jest w nim **tylko to, co jest lub ma być opublikowane na stronie**.

- Szkice, oryginały zdjęć, dokumenty i notatki trzymamy wyłącznie w katalogu `szkice/`.
  Jest on w `.gitignore` i nigdy nie trafia do repo.
  Szkice mają kopię zapasową w osobnym, prywatnym repo.
- Nic nie trafia do repo bez przejrzenia i wyraźnej zgody autora strony.
- `draft: true` ukrywa wpis tylko na stronie. Jego tekst i zdjęcia w repo nadal widzi każdy.

## Jak dodać wpis

1. Wybierz kategorię – `naprawy`, `elektronika`, `studia` albo `kod` – i utwórz plik
   `src/content/docs/<kategoria>/<nazwa-wpisu>.md`. Kategoria wynika z folderu, nie wpisuje się jej do frontmattera.
   Nazwy plików: małe litery, bez polskich znaków, słowa oddzielone `-`. Wpisy leżą bezpośrednio w folderze
   kategorii, bez podkatalogów – urządzenie albo temat dopisz w tagach.
2. Uzupełnij frontmatter. Bez wymaganych pól build się nie uda.

   Każdy wpis:

   ```yaml
   ---
   title: Tytuł wpisu
   description: Jedno–dwa zdania opisu, do 160 znaków (trafia też do wyników wyszukiwania).
   date: 2026-12-15          # data wpisu
   updated: 2026-12-20       # opcjonalnie: data ostatniej aktualizacji (nie wcześniejsza niż date)
   status: w toku            # w toku | zakończony
   format: notatka           # notatka (kilka akapitów) | opis (dłuższy, z sekcjami)
   tags: [raspberry-pi, uart]
   risk: true                # opcjonalnie: ramka z zastrzeżeniem poza Naprawami (ryzykowne podłączenia, przeróbki)
   ---
   ```

   W `naprawy/` dodatkowo:

   ```yaml
   device: Steam Deck        # wymagane
   difficulty: średni        # wymagane: łatwy | średni | trudny
   time: 30–45 min           # opcjonalne
   cost: ok. 200 zł          # opcjonalne
   ```

   W innych kategoriach tych pól nie dodawaj – nie są wyświetlane.
3. Notatka nie ma ustalonych sekcji. Dłuższy opis w Naprawach trzyma się szablonu poradnika: *W skrócie*,
   *Dla kogo / kiedy to ma sens*, *Narzędzia i części*, *Zanim zaczniesz*, *Krok po kroku*, *Test po naprawie*,
   *Typowe problemy*, *Źródła i dalsza lektura*, *Historia zmian*. W pozostałych kategoriach dłuższy opis
   nie ma narzuconego szablonu.
   Tabele pisz zwykłym Markdownem. Na wąskim ekranie same przewijają się w bok, także z klawiatury,
   a ich nazwa dla czytników ekranu pochodzi z najbliższego nagłówka powyżej.
   Tagi: małe litery, słowa z `-`, najpierw te już używane w innych wpisach (np. `diagnostyka`, `raspberry-pi`,
   `claude-code`). Według wspólnych tagów dobierane jest „Zobacz też”. Bez nazw własnych skryptów i bez powtarzania nazwy kategorii.
4. Ramki z zastrzeżeniem **nie dopisuj** – wstawia się automatycznie na każdym wpisie w `naprawy/`.
   W innych kategoriach włącza ją `risk: true` we frontmatterze. Dodaj to pole, gdy wpis opisuje podłączenia
   albo przeróbki, które mogą uszkodzić sprzęt. W Naprawach nie jest potrzebne.
5. Zdjęcia wrzuć do `src/assets/<kategoria>/<nazwa-wpisu>/` i wstaw ścieżką względną:

   ```md
   ![Opis zdjęcia](../../../assets/naprawy/wymiana-ssd-steam-deck/krok-1.jpg)
   ```

   Astro przy buildzie zmniejsza je i konwertuje do WebP. Nie wrzucaj zdjęć wpisów do `public/` –
   stamtąd pliki trafiają na stronę bez żadnej obróbki.
6. Uruchom `npm run strip-exif`, potem `npm run check` i `npm run build`.
7. Jeśli zmieniasz adres opublikowanego wpisu (nazwę pliku albo kategorię), dopisz przekierowanie
   w `public/_redirects` – z ukośnikiem na końcu i bez niego.

Wpis przygotowuj w `szkice/` i przenieś do `src/` dopiero po akceptacji. Jeśli plik w `src/` ma chwilowo
nie być widoczny na stronie, ustaw `draft: true` – Starlight pominie go w buildzie produkcyjnym.

## Zdjęcia i metadane EXIF (`strip-exif`)

Zdjęcia z telefonu zawierają metadane EXIF, często z **lokalizacją GPS** miejsca wykonania zdjęcia.

**Co robi build:** zdjęcia wstawione z `src/` przechodzą przez optymalizację obrazów Astro (sharp),
która domyślnie nie zachowuje metadanych – sprawdzone: zdjęcie z GPS w źródle trafia do `dist/` jako
WebP bez EXIF i XMP, a oryginał nie jest kopiowany. **Nie dotyczy to** plików z `public/`
(kopiowanych bez zmian) ani zdjęć użytych tylko w szkicach (`draft: true`) – te trafiają do `dist/`
jako oryginały, razem z metadanymi. Build nie chroni też zdjęć źródłowych zapisanych w repozytorium.

Dlatego przed commitem czyść zdjęcia źródłowe:

```sh
npm run strip-exif   # usuwa EXIF/XMP/IPTC ze zdjęć w src/ i public/
npm run check-exif   # tylko sprawdza, niczego nie zmienia
```

### Automatyczne zabezpieczenie

To samo sprawdzenie (`scripts/check-exif.mjs`) działa w dwóch miejscach:

- **Przed każdym buildem** (`prebuild`), także na Cloudflare – zdjęcie z metadanymi w `src/` lub
  `public/` przerywa build.
- **Przed każdym commitem** (hook `.githooks/pre-commit`) – sprawdza zdjęcia w wersji dodanej do
  commita. Po `npm run strip-exif` trzeba więc ponownie zrobić `git add`.

Błąd podaje nazwę pliku i znalezione dane. Dozwolona jest tylko orientacja zdjęcia i techniczne pola
zapisywane razem z nią (rozdzielczość, przestrzeń barw, wymiary). Zdjęcia HEIC z iPhone'a są
odrzucane – przekonwertuj je na JPG.

Hook włącza się sam przy `npm install`. Ręcznie: `git config core.hooksPath .githooks`.
`git commit --no-verify` go pomija, ale wtedy zdjęcie z GPS trafia do historii repo – nie rób tego.

### Jak działa `strip-exif`

- Obsługiwane formaty: JPG, PNG, WebP, AVIF, TIFF.
- Jeśli zainstalowany jest [exiftool](https://exiftool.org) (`brew install exiftool`), skrypt używa go
  i czyści pliki **bezstratnie** (zachowuje profil kolorów ICC).
- Bez exiftool (albo gdy zdjęcie ma obrót zapisany w EXIF) używa `sharp`: obraca piksele zgodnie
  z orientacją i zapisuje plik ponownie w wysokiej jakości (JPEG q95) – to minimalnie stratne.
- Skrypt nadpisuje pliki w miejscu. Pliki bez metadanych pomija.

## Wdrożenie

Strona działa na Cloudflare Workers jako zestaw plików statycznych
([Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)) z katalogu `dist/`,
a dla nieistniejących adresów serwowana jest strona `404.html` generowana przez Starlight.
Przed plikami działa mały Worker (`worker/index.js`, `run_worker_first` w `wrangler.jsonc`): przekierowuje
`www.rozkrecone.pl` i `rozkrecone.rozkrecone.workers.dev` na `https://rozkrecone.pl` z zachowaniem ścieżki.
Przekierowania ze starych adresów z `public/_redirects` działają dalej. Każde żądanie uruchamia Workera,
więc wlicza się do limitu zapytań Workers.

### Automatycznie z GitHuba (zalecane)

Jednorazowa konfiguracja w panelu Cloudflare:

1. **Workers & Pages** → utwórz aplikację, importując repozytorium z GitHuba, i wybierz to repo.
2. Nazwa Workera: `rozkrecone` (musi być taka sama jak `name` w `wrangler.jsonc`).
3. Ustawienia builda:

   | Ustawienie | Wartość |
   | --- | --- |
   | Gałąź produkcyjna | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Root directory | puste (główny katalog repo) |

Od tej pory każdy push na `main` buduje i publikuje stronę. Jako deploy command nie ustawiaj
`npm run deploy` – strona budowałaby się dwa razy. Kluczy ani tokenów nie trzymaj w repo.

### Ręcznie

```sh
npx wrangler login               # jednorazowo, logowanie do Cloudflare
npm run deploy                   # build + publikacja
```

Sprawdzenie konfiguracji bez publikowania i bez logowania:

```sh
npm run build && npx wrangler deploy --dry-run
```

### Adres strony

Adres: <https://rozkrecone.pl> (domena w Cloudflare, podpięta do Workera jako Custom Domain –
`routes` w `wrangler.jsonc`). `SITE_URL` w `site.config.ts` musi się z nim zgadzać – korzystają z niego
sitemapa, linki kanoniczne, `og:image` i `robots.txt`. Przy zmianie domeny popraw też listę adresów
w `worker/index.js`.

Poczta: `kontakt@rozkrecone.pl` przekierowuje Cloudflare Email Routing (panel Cloudflare, nie repo).
Adres docelowy jest ustawiony tylko w panelu i nie trafia do repo.

### Start strony: włączenie indeksowania

Do czasu startu strona jest ukryta przed wyszukiwarkami. Steruje tym jedna stała
`ALLOW_INDEXING` w `site.config.ts`:

| | `false` (przed startem) | `true` (po starcie) |
| --- | --- | --- |
| `<meta name="robots" content="noindex, nofollow">` | na każdej stronie | brak |
| `robots.txt` | wpuszcza crawlery, bez sitemapy | wpuszcza crawlery i wskazuje sitemapę |

`robots.txt` celowo nie blokuje crawlerów: gdyby to robił, Google nie zobaczyłby znacznika
`noindex` i mógłby mimo wszystko pokazać adres strony w wynikach.

Przy starcie:

1. Ustaw `ALLOW_INDEXING = true` w `site.config.ts`.
2. Uruchom `npm run build` i sprawdź, że `dist/robots.txt` zawiera wiersz `Sitemap:`.
3. Zrób commit i push na `main`.

`noindex` nie jest zabezpieczeniem – każdy, kto zna adres, nadal może otworzyć stronę.

## Linki afiliacyjne

Informacją o linkach afiliacyjnych w ramce zastrzeżenia steruje stała `HAS_AFFILIATE_LINKS`
w `site.config.ts`:

- `false` (teraz) – ramka zawiera tylko ostrzeżenie o ryzyku i gwarancji,
- `true` – pod ostrzeżeniem pojawia się zdanie, że linki do części mogą być afiliacyjne.

Gdy dodasz pierwszy taki link, ustaw `true`, oznacz link w treści i popraw sekcję „Linki do części
i wsparcie” w `src/content/docs/informacje.md` – jej tekst nie zmienia się sam.

## Licencje

- **Kod** (komponenty, konfiguracja, skrypty) – licencja MIT, zob. [LICENSE](LICENSE).
- **Treść i zdjęcia** (teksty w `src/content/`, zdjęcia w `src/assets/`) – wszelkie prawa zastrzeżone,
  zob. [LICENSE-content.md](LICENSE-content.md). Kopiowanie wymaga zgody autora; można linkować
  i przytaczać krótkie cytaty ze wskazaniem źródła.
