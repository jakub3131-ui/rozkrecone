---
title: "Lokalne modele jako pomocnicy Claude Code: co się opłaca, a co nie"
description: "Zestaw na MacBooku: local-llm, local-search, skill i subagenci. Wyniki testów z 20 grudnia 2026 i wnioski, kiedy lokalny model coś daje."
date: 2026-12-20
updated: 2026-12-21
tags: [claude-code, ollama, local-llm, local-search, llm]
status: w toku
format: opis
head:
  - tag: title
    content: "Lokalne modele z Claude Code: co się opłaca | Rozkręcone"
---

## W skrócie

Używam Claude Code na planie Pro (Opus 5.5) i chciałem palić mniej limitu. Pomysł: Claude zostaje szefem, a lokalny model na Macu robi robotę, która wymaga dużo czytania: logi, wiele plików, długie PDF-y. Claude czyta potem tylko krótki wynik.

Wszystkie liczby poniżej pochodzą z moich testów z 20 grudnia 2026 na moim MacBooku.

Najważniejszy wniosek: lokalny model ma wskazywać, gdzie patrzeć, a nie podawać ostateczne odpowiedzi. Więcej niż sam model dało mi wyszukiwanie (`local-search`).

## Sprzęt i oprogramowanie

- MacBook Pro 16" z M1 Max i 64 GB RAM.
- Ollama 0.40.25, Claude Code v2.1.352.
- Wcześniej miałem LM Studio z Qwen2.5-32B (25 GB modelu). Usunąłem je.

## Co zbudowałem (z pomocą Claude)

1. **`local-llm`** – komenda, która wysyła zadanie do lokalnego modelu przez Ollamę. Czyta tekst, kod, PDF-y (ze znacznikami stron), pliki Worda i zdjęcia. Pokazuje szybkość i zapisuje statystyki (`local-llm stats`).
2. **Skill `local-delegate`** dla Claude Code – mówi Claude, kiedy delegować zadanie lokalnemu modelowi, a kiedy nie. Wnioski z testów są wpisane do skilla.
3. **`local-search`** – wyszukiwanie po znaczeniu i po słowach w moich plikach (Qwen3-Embedding 0.6B + SQLite). Odpowiada w ułamku sekundy i podaje plik z numerem linii albo stronę PDF-a.
4. **Czterech subagentów Claude Code** na tańszych modelach: redaktor wpisów (Sonnet), weryfikator faktów (Opus), kontrola przed publikacją (Haiku) i pomocnik diagnostyki płyt (Sonnet).

![Wynik polecenia local-llm stats w terminalu: 50 wywołań, 599 906 tokenów wejściowych, 45 782 wyjściowe, łącznie 110,6 minuty](../../../assets/kod/lokalne-modele-pomocnicy-claude-code/local-llm-stats.png)

_Statystyki `local-llm stats` z 21 grudnia 2026._

| Co | Razem |
| --- | --- |
| Wywołania | 50 |
| Tokeny wejściowe | 599 906 |
| Tokeny wyjściowe | 45 782 |
| Czas | 110,6 min |
| Obrazy przejrzane lokalnie | 7 |

## Modele i szybkość

Pomiary dla modelu Qwen3.8-27B w dwóch wersjach:

- **Zwykła wersja (GGUF):** pisze ok. 11–12 tokenów/s, czyta ok. 130–240 tokenów/s.
- **Wersja MLX:** pisze ok. 15–25 tokenów/s, czyta przy prawdziwych zadaniach ok. 140–155 tokenów/s.

Dwie pułapki, na które wpadłem:

- Na krótkich promptach testowych MLX pokazywał 900–1000 tokenów/s przy czytaniu. To było zawyżone. Przy długich dokumentach czytał podobnie jak zwykła wersja, więc MLX przyspiesza głównie pisanie.
- Przy pierwszym teście MLX zmyślił dokument „001.md”, którego w ogóle nie dostał. Po zmianie promptu systemowego (model słyszy wprost, że nic nie dostał) to się nie powtórzyło.

## Testy: co się opłaca, a co nie

| Zadanie | Wynik |
|---|---|
| Przegląd folderu pracy inżynierskiej (496 plików) | 22 wywołania, 312 tys. tokenów przeczytał Mac, 18,6 tys. tokenów streszczeń dla Claude (ok. 6%), ok. 53 min (zwykła wersja, GGUF) |
| Mapa projektu strony (Astro) | poprawna |
| Code review strony | 7 z 8 zgłoszonych problemów to fałszywe alarmy |
| Korekta polskiego tekstu poradnika | znalazł 2 z 13 problemów, sam zrobił literówkę; Claude i tak musiał przeczytać całość |
| Teksty alt do zdjęć płyty głównej | pomylił układ z tranzystorem, puste pady nazwał „pustą kostką”; Claude obejrzał zdjęcia sam |
| Opis zwykłego zdjęcia (auto na łące) | trafny, ale przekroczył limit długości i odczytał tablicę rejestracyjną |
| Literatura do pracy, pierwsze podejście (12 PDF-ów) | ok. 33 min (zwykła wersja, GGUF), ok. 10% błędnych punktów (mylił KOH z TMAH i EDP, przekręcał kąty) |
| Rozprawa doktorska, 134 strony skanu, po poprawkach | ok. 13 min (wersja MLX), ok. 40 punktów, 3 odrzucone; wszystkie liczby, które przeszły weryfikację, były poprawne; znalazł dane procesowe, których nie było w moich notatkach |
| `local-search`: „warunki bondingu anodowego” | w ułamku sekundy trafił w stronę 47 rozprawy (450 °C, 1000 V, 2×10⁻³ hPa) i mój rozdział 5 |
| `local-search` na schemacie MacBooka A1398 | „układ ładowania baterii” trafił w stronę 56, czyli sekcję ładowarki, choć słowo „ładowanie” nie występuje w schemacie |
| Indeksowanie | praca inżynierska: 255 plików (indeksowane są tylko teksty, kod, PDF-y i pliki Worda), 3368 fragmentów, 412 s; dwa schematy: 703 fragmenty, 94 s; blog: 32 pliki, 8 s |

Przy literaturze do pracy część winy leżała po stronie przygotowania danych: filtr słów kluczowych uciął ważne strony, a jeden PDF miał uszkodzony tekst.

## Wnioski

- Lokalny model ma wskazywać, gdzie patrzeć, a nie podawać ostateczne odpowiedzi. Opłaca się, gdy Claude może potem sprawdzić kilka miejsc zamiast czytać wszystko.
- **Dobrze działa:** mapowanie projektów, streszczanie wielu plików, logi, szukanie faktów w długich PDF-ach.
- **Źle działa:** przegląd kodu, korekta polskiego, zdjęcia techniczne z bliska, dokładne liczby bez weryfikacji.
- Wyszukiwanie (`local-search`) dało więcej niż sam model: to, co model czytał 13 minut, wyszukiwanie znajduje w ułamku sekundy.
- Przygotowanie danych ma znaczenie. Wniosek: czytać PDF-y całymi zakresami stron zamiast filtrować słowami kluczowymi i sprawdzać, czy PDF ma poprawny tekst.
