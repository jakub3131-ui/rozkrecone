---
title: "Xbox 360 E, który przestał startować: opis naprawy"
description: "Xbox 360 E (płyta Corona) z chipem X360ACE przestał startować. Diagnostyka z Raspberry Pi, błędne tropy, przyczyna i test 10 zimnych startów."
date: 2026-12-21
device: Xbox 360 E (Corona 16 MB)
difficulty: średni
tags: [konsola, xbox-360, diagnostyka, raspberry-pi, nand]
status: zakończony
format: opis
head:
  - tag: title
    content: "Xbox 360 E nie startuje: opis naprawy | Rozkręcone"
---

Xbox 360 E z zamontowanym wcześniej chipem X360ACE (modyfikacja RGH) przestał startować. Dioda chipa mrugała w pętli, a obraz się nie pojawiał. Konsola znów działa, ale po drodze zaliczyłem sporo ślepych uliczek.

To opis jednej naprawy, a nie instrukcja modyfikowania konsoli. Celowo pomijam pliki, ustawienia i punkty podłączenia.

## W skrócie

Zawartość pamięci konsoli (NAND) i program w chipie były przygotowane pod dwie różne metody, więc nie mogły ze sobą współpracować. Po dopasowaniu jednego do drugiego konsola wystartowała 10 razy na 10 prób.

## Objaw

Chip próbował uruchomić konsolę w kółko, co ok. 5,5 s, i za każdym razem kończyło się to resetem.

Podłączyłem konsolę kablem sieciowym do Raspberry Pi. Każdy reset było widać w logu jako utratę i powrót połączenia, więc mogłem je liczyć bez patrzenia na diodę. To okazało się najbardziej przydatnym narzędziem w całej naprawie.

## Diagnostyka

- **Kopia pamięci:** zanim cokolwiek zmieniłem, odczytałem NAND dwa razy, po ok. 10–11 minut. Oba odczyty były identyczne, więc miałem pewną kopię.
- **Przewody chipa:** 0,22–0,36 Ω przy oporze samych sond 0,14 Ω, bez zmian przy poruszaniu. Połączenia były dobre.
- **Zawartość pamięci:** obraz w NAND był przygotowany pod metodę, która nie używa takiego chipa, jaki siedział na płycie.

## Błędne tropy

- **Zamienione przewody.** Kilka razy pomyliłem dwie linie danych i konsola wyglądała na martwą. Pomogło nazywanie przewodów kolorami i zdjęcie przed każdą zmianą.
- **Odczyt przy włączonej konsoli.** Pamięć było widać tylko w trybie czuwania.
- **Szukanie winy wyłącznie w chipie.** Sprawdziłem ponad dwadzieścia wersji programu chipa i nie było ani jednego startu.
- **Przewody pod płytą.** Wziąłem je za część innej modyfikacji. Kosztowało mnie to lutowanie, którego można było uniknąć.

## Przyczyna i rozwiązanie

Zadziałało dopiero dopasowanie obu stron: nowy obraz w pamięci i program chipa przeznaczony do tej samej metody. Każdy zapis pamięci sprawdzałem pełnym odczytem i porównaniem.

Przyczyna jest wnioskiem z tego, co pomogło, a nie bezpośrednim dowodem. Pierwotnego programu chipa nie skopiowałem przed nadpisaniem i już nie sprawdzę, co w nim było. Nie wiem też, skąd w pamięci wziął się niepasujący obraz.

## Test po naprawie

Za udany start uznawałem moment, w którym konsola dostała adres sieciowy od Raspberry Pi. Zrobiłem 10 zimnych startów na pierwszym działającym ustawieniu:

| Start | Resety | Czas do startu |
| --- | --- | --- |
| 1 | 1 | 6,0 s |
| 2 | 25 | 91,9 s |
| 3 | 5 | 18,2 s |
| 4 | 2 | 6,5 s |
| 5 | 9 | 33,2 s |
| 6 | 7 | 24,3 s |
| 7 | 4 | 12,7 s |
| 8 | 3 | 12,8 s |
| 9 | 1 | 5,0 s |
| 10 | 5 | 20,6 s |

Mediana to 15,5 s, a najdłuższy start trwał 91,9 s. Potem jeszcze dostroiłem ustawienie. Na wybranym konsola wystartowała 5 razy na 5, najdłużej w 42,2 s.

## Wnioski

- Najpierw sprawdź, czy części układanki do siebie pasują, a dopiero potem szukaj usterki w jednej z nich.
- Zrób kopię wszystkiego, co da się skopiować, zanim zaczniesz zapisywać.
- Zmieniaj jedną rzecz naraz. Inaczej nie wiadomo, co pomogło.
- Jeden udany start to za mało. Wyniki od 5 do 92 sekund na tym samym ustawieniu dobrze to pokazują.
