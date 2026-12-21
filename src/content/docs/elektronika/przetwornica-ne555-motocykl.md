---
title: "Przetwornica 5 V z NE555 do ładowania telefonu w motocyklu"
description: "Przetwornica obniżająca 12 V na 5 V z NE555 i IRFZ44N: od symulacji w LTspice i płytki w Eagle po pomiary i montaż na ramie motocykla."
date: 2026-12-21
status: zakończony
format: opis
risk: true
tags: [motocykl, przetwornica, zasilanie, ne555, pcb, eagle, ltspice, pomiary, studia]
---

Zrobiłem przetwornicę, która z instalacji motocykla robi 5 V do ładowania telefonu. Zaczęło się jako projekt na Open Labie na Politechnice Wrocławskiej, a skończyło w moim motocyklu, gdzie działa do dziś.

![Gotowa płytka przetwornicy w widoku ukośnym: cewka, tranzystor, układ NE555 i dwa złącza śrubowe](../../../assets/elektronika/przetwornica-ne555-motocykl/przetwornica-skos.jpg)

_Gotowa płytka._

## Po co mi to było

Chciałem ładować telefon z instalacji motocykla. Napięcie w niej to nominalnie 12 V, w praktyce mniej więcej od 11 do 14,4 V. Wyjście miało dawać 5 V jak USB, do około 1 A.

Mogłem kupić gotową ładowarkę. Wolałem zbudować własną, żeby sprawdzić, co umiem.

Przetwornica siedzi na ramie motocykla, w obudowie wyłożonej specjalną gąbką.

## Jak to działa

To przetwornica obniżająca (buck). Tranzystor szybko włącza i wyłącza zasilanie, a cewka z kondensatorami wygładzają to do stałych około 5 V. Stabilizator liniowy, np. 7805, przy spadku z 12 V na 5 V zamieniłby większość różnicy napięć w ciepło.

Impulsy robi NE555 jako multiwibrator astabilny. Jego wyjście steruje bramką MOSFET-a IRFZ44N.

Sprzężenie zwrotne to dzielnik R7 i R8 (1 kΩ i 130 Ω), który prowadzi napięcie z wyjścia na bazę BC547. Ten tranzystor ściąga pin 5 (CONT) układu NE555 i w ten sposób skraca impulsy, gdy napięcie na wyjściu rośnie.

Do tego dochodzą cewka 33 µH na rdzeniu toroidalnym, kondensator 220 µF / 16 V na wejściu, 470 µF i 100 nF na wyjściu oraz dioda zwrotna.

![Schemat przetwornicy w Eagle z układem NE555, tranzystorami IRFZ44N i BC547, cewką L1 i dzielnikiem R7 i R8](../../../assets/elektronika/przetwornica-ne555-motocykl/schemat.png)

_Schemat z Eagle, z etapu projektu – część wartości i oznaczeń na płytce jest inna (np. dioda)._

## Najpierw symulacja

Zacząłem od symulacji w LTspice. Przy obciążeniu 5 Ω dostałem na wyjściu około 4,8 V i około 0,96 A, a szczyty prądu cewki sięgały około 2,2 A. Przy 100 Ω wyszło około 5,1 V i około 51 mA. Przy 2 Ω było około 4,3 V i około 2,15 A, z większymi tętnieniami, więc układ był blisko granicy.

W symulacji prąd cewki przy starcie skoczył na chwilę do około 15 A, bo ładowały się kondensatory. W prawdziwym układzie przetwornica startuje i pracuje normalnie, ale to argument za miękkim startem w kolejnej wersji.

Wartości w symulacji różnią się od tych na płytce (np. cewka ma tam 100 µH, a na płytce 33 µH), więc nie porównuję jednych z drugimi.

![Wykres prądu cewki z LTspice: wysoki szczyt przy starcie, potem szczyty ok. 2,2 A](../../../assets/elektronika/przetwornica-ne555-motocykl/symulacja-prad-cewki-5ohm.png)

_Prąd cewki przy obciążeniu 5 Ω: start do około 15 A, potem szczyty około 2,2 A._

## Płytka

Płytkę zaprojektowałem w Eagle. Jest jednostronna, z elementami przewlekanymi (THT) i złączami śrubowymi ARK. Nie ma wylewanej masy: wszystkie połączenia poprowadziłem jako ścieżki, grubsze tam, gdzie płynie większy prąd.

Kształt i rozmieszczenie elementów podyktowało miejsce montażu w motocyklu. Przez to pętle prądowe są dłuższe, niż byłyby w idealnym projekcie. To świadomy kompromis.

![Gotowa płytka widziana z góry: kondensator, dwa złącza śrubowe, cewka, tranzystor, układ NE555 i rezystory](../../../assets/elektronika/przetwornica-ne555-motocykl/przetwornica-gora.jpg)

_Ta sama płytka z góry._

Diodę zwrotną przylutowałem od spodu płytki, bo tak wyszło z prowadzenia ścieżek.

![Spód płytki: dioda zwrotna przylutowana nad ścieżkami, przy napisie GND](../../../assets/elektronika/przetwornica-ne555-motocykl/przetwornica-spod-dioda.jpg)

_Dioda zwrotna od spodu płytki._

## Pomiary na gotowej płytce

Płytkę podłączyłem do zasilacza laboratoryjnego, a napięcie i prąd na wyjściu mierzyłem po kolei jednym multimetrem.

| Obciążenie | Wejście | Wyjście | Sprawność |
| --- | --- | --- | --- |
| Mały wentylator 5 V | 12,0 V, 0,105 A | 5,010 V, 0,136 A | ok. 54% |
| Ten sam wentylator | 14,0 V, 0,091 A | 5,065 V, 0,183 A | ok. 73% |
| Ładowanie telefonu | 12,0 V, 0,191 A\* | 4,956 V, 0,262 A | ok. 50–57%\* |

\* Prąd przy ładowaniu telefonu się zmienia. Na zdjęciu z pomiarem napięcia zasilacz pokazuje 0,217 A, a na zdjęciu z pomiarem prądu 0,191 A, bo to odczyty z różnych chwil. Dlatego podaję sprawność jako przedział: ok. 50–57%.

Napięcie wyjściowe trzymało się w zakresie 4,96–5,07 V, czyli mieści się w tolerancji USB.

![Stanowisko pomiarowe: zasilacz laboratoryjny, multimetr pokazujący 4,956 V, płytka przetwornicy i ładujący się telefon](../../../assets/elektronika/przetwornica-ne555-motocykl/ladowanie-telefonu-napiecie.jpg)

_Napięcie na wyjściu przy ładowaniu telefonu: 4,956 V. Zasilacz pokazuje 12,00 V i 0,217 A._

![Stanowisko pomiarowe: multimetr pokazujący 0,2619 A, zasilacz laboratoryjny i ładujący się telefon](../../../assets/elektronika/przetwornica-ne555-motocykl/ladowanie-telefonu-prad.jpg)

_Prąd wyjściowy przy ładowaniu telefonu: 0,2619 A. Zasilacz pokazuje 12,00 V i 0,191 A._

## Wpadki i co bym poprawił

Sprawność 50–73% to mało jak na przetwornicę impulsową, bo gotowe moduły mają zwykle grubo ponad 80%. Najbardziej prawdopodobną przyczynę znalazłem po fakcie, z analizy, a nie z pomiaru.

IRFZ44N to N-MOSFET po stronie plusa: dren jest na +12 V, a źródło na cewce. Żeby w pełni przewodził, bramka musiałaby być kilka woltów powyżej źródła, czyli wyżej niż 12 V. NE555 zasilany z 12 V daje na wyjściu najwyżej około 10–11 V. Tranzystor więc nie otwiera się do końca, a część energii zamienia się w ciepło na nim.

W kolejnej wersji wziąłbym driver z bootstrapem, który podbija napięcie bramki ponad 12 V, albo P-MOSFET po stronie plusa, albo po prostu gotowy scalak przetwornicy.

Do tego trzy inne wpadki:

- Ścieżki są długie i nie ma wylewanej masy. Wymusił to kształt płytki pod motocykl.
- Nie ma miękkiego startu.
- Kondensator na wejściu jest na 16 V, a instalacja motocykla ma do 14,4 V. Następnym razem dałbym większy zapas.

Wersji 2 na razie nie planuję, chyba że mnie natchnie.
