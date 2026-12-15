# Rozkręcone

Polskie poradniki o naprawach i przeróbkach konsol oraz sprzętu.
Strona statyczna zbudowana na [Astro](https://astro.build) + [Starlight](https://starlight.astro.build) (TypeScript).
Hostowana jako statyczne pliki na Cloudflare Workers – bez SSR i bez adaptera.

## Uruchomienie

Wymagany Node.js (zalecana aktualna wersja LTS) i npm.

```sh
npm install        # instalacja zależności
npm run dev        # serwer deweloperski: http://localhost:4321
npm run build      # statyczny build do katalogu dist/
npm run preview    # podgląd zbudowanej strony: http://localhost:4321
```

## Struktura

```
src/
├── content/docs/              # wszystkie strony (Markdown / MDX)
│   ├── index.mdx              # strona główna z listą najnowszych poradników
│   ├── poradniki/<urządzenie>/<poradnik>.md
│   ├── warsztat/
│   ├── o-mnie.md
│   └── informacje.md          # zastrzeżenia, prywatność, linki afiliacyjne
├── assets/poradniki/...       # zdjęcia do poradników (optymalizowane przez Astro)
├── components/
│   ├── MarkdownContent.astro  # nadpisanie Starlight: metryczka (poradniki) + zastrzeżenie (poradniki i warsztat)
│   ├── GuideDisclaimer.astro  # ramka „na własne ryzyko” + opcjonalna informacja o linkach afiliacyjnych
│   ├── GuideMeta.astro        # urządzenie, trudność, czas, koszt, daty, tagi
│   ├── Hero.astro             # nadpisanie Starlight: hero strony głównej
│   ├── CircuitPattern.astro   # tło hero: ścieżki płytki drukowanej (SVG liczone przy buildzie)
│   ├── Landing.astro          # sekcje strony głównej: poradniki i kafelki
│   └── LatestGuides.astro     # karty poradników sortowane po dacie
├── styles/custom.css          # motyw: kolory, typografia, karty, animacje
├── markdown/accessible-tables.mjs  # tabele przewijane w bok, dostępne z klawiatury
├── pages/robots.txt.ts        # generuje robots.txt
├── lib/                       # funkcje pomocnicze i lista wymaganych pól
├── content.config.ts          # schemat frontmattera (rozszerzenie schematu Starlight)
└── routeData.ts               # sprawdza, czy każdy poradnik ma komplet pól
scripts/strip-exif.mjs         # czyszczenie metadanych ze zdjęć
scripts/check-exif.mjs         # sprawdzanie metadanych (prebuild i pre-commit)
.githooks/pre-commit           # hook gita uruchamiający check-exif
site.config.ts                 # adres strony oraz przełączniki: indeksowanie, linki afiliacyjne
```

Menu boczne tworzy się samo: każdy podkatalog `poradniki/` z co najmniej jednym plikiem
`.md`/`.mdx` staje się grupą (etykieta = pole `device` poradnika). Katalogi zbierające różne urządzenia,
np. `laptopy/`, mają stałą nazwę w `GROUP_LABELS` w `astro.config.mjs`. Pusty katalog ani katalog z samymi szkicami (`draft: true`) nie tworzy grupy.

## Zasada: co trafia do repo

To repo jest publiczne. Jest w nim **tylko to, co jest lub ma być opublikowane na stronie**.

- Szkice, oryginały zdjęć, dokumenty i notatki trzymamy wyłącznie w katalogu `szkice/`.
  Jest on w `.gitignore` i nigdy nie trafia do repo.
- Nic nie trafia do repo bez przejrzenia i wyraźnej zgody autora strony.
- `draft: true` ukrywa poradnik tylko na stronie. Jego tekst i zdjęcia w repo nadal widzi każdy.

## Jak dodać poradnik

1. Utwórz plik `src/content/docs/poradniki/<urządzenie>/<nazwa-poradnika>.md`
   (np. skopiuj `poradniki/steam-deck/wymiana-ssd-2230.md` jako szablon).
   Nazwy plików i katalogów: małe litery, bez polskich znaków, słowa oddzielone `-`.
2. Uzupełnij frontmatter – **wszystkie pola są wymagane**, inaczej build się nie uda:

   ```yaml
   ---
   title: Tytuł poradnika
   description: Jedno–dwa zdania opisu (trafia też do wyników wyszukiwania).
   date: 2026-12-15          # data publikacji
   updated: 2026-12-20       # opcjonalnie: data ostatniej aktualizacji (nie wcześniejsza niż date)
   device: Steam Deck        # nazwa urządzenia – zwykle też etykieta grupy w menu
   difficulty: średni        # łatwy | średni | trudny
   time: 30–45 min
   cost: ok. 200 zł
   tags: [steam-deck, ssd]
   ---
   ```

3. Zachowaj sekcje szablonu: *W skrócie*, *Dla kogo / kiedy to ma sens*, *Narzędzia i części*,
   *Zanim zaczniesz*, *Krok po kroku*, *Test po naprawie*, *Typowe problemy*,
   *Źródła i dalsza lektura*, *Historia zmian*.
   Tabele pisz zwykłym Markdownem. Na wąskim ekranie same przewijają się w bok, także z klawiatury,
   a ich nazwa dla czytników ekranu pochodzi z najbliższego nagłówka powyżej.
4. Ramki z zastrzeżeniem **nie dopisuj** – wstawia się automatycznie na każdej stronie w `poradniki/` i `warsztat/`.
5. Zdjęcia wrzuć do `src/assets/poradniki/<urządzenie>/<nazwa-poradnika>/` i wstaw ścieżką względną:

   ```md
   ![Opis zdjęcia](../../../../assets/poradniki/steam-deck/wymiana-ssd-2230/krok-1.jpg)
   ```

   Astro przy buildzie zmniejsza je i konwertuje do WebP. Nie wrzucaj zdjęć poradników do `public/` –
   stamtąd pliki trafiają na stronę bez żadnej obróbki.
6. Uruchom `npm run strip-exif`, potem `npm run build`.

Poradnik przygotowuj w `szkice/` i przenieś do `src/` dopiero po akceptacji. Jeśli plik w `src/` ma chwilowo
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
([Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)).
Nie ma kodu Workera – konfiguracja w `wrangler.jsonc` wskazuje katalog `dist/`,
a dla nieistniejących adresów serwowana jest strona `404.html` generowana przez Starlight.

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

Aktualny adres: <https://rozkrecone.rozkrecone.workers.dev>. Po zmianie domeny popraw `SITE_URL`
w `site.config.ts` – korzystają z niego sitemapa, linki kanoniczne i `robots.txt`.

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
