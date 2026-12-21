---
title: "Acer Predator Helios 300 po zalaniu: od braku startu do wyłączania pod obciążeniem"
description: "Zalany Acer Predator Helios 300 PH315-53: diagnostyka krok po kroku, przebity tranzystor wejściowy PQB11 i wymiana na zamiennik z płyty MacBooka."
date: 2026-12-15
updated: 2026-12-20
device: Acer Predator Helios 300 PH315-53
difficulty: trudny
time: 2–3 dni
cost: 200 zł za laptop i kilka zł za części
tags: [laptop, acer, diagnostyka, zalanie, zasilanie, lutowanie]
status: zakończony
format: opis
head:
  - tag: title
    content: "Acer Predator Helios 300 po zalaniu: naprawa | Rozkręcone"
---

Tego Predatora kupiłem za 200 zł na giełdzie na Świebodzkim. Był zalany brązową, lepką cieczą i w ogóle się nie włączał. Naprawa zajęła mi dwa podejścia – i jeden błędny trop, który też tu opisuję, bo wiele mnie nauczył.

## W skrócie

Zalany laptop najpierw nie startował, a po pierwszej naprawie wyłączał się pod obciążeniem. Główną przyczyną okazał się przebity tranzystor wejścia zasilacza PQB11, wymieniony na tranzystor z płyty MacBooka.

1. Laptop zalany, nie startuje – przelutowanie układu UQ2.
2. Laptop startuje, ale wyłącza się pod obciążeniem.
3. Pierwsze podejście: brakujący kondensator PCZ46 (błędny trop).
4. Pomiary: zwarcie w tranzystorze PQB11.
5. Wymiana PQB11 na tranzystor z płyty MacBooka i testy.

## Dla kogo / kiedy to ma sens

Ten poradnik przyda się, jeśli masz Acera Predator Helios 300 PH315-53 (płyta Compal LA-J871P) albo laptop na pokrewnej płycie Compala i jeden z tych objawów:

- po zalaniu laptop w ogóle się nie włącza,
- laptop działa, ale wyłącza się pod dużym obciążeniem (gry, stres CPU/GPU), mimo sprawnego zasilacza i baterii,
- tranzystor przy wejściu zasilacza mocno się grzeje, nawet bez obciążenia.

To naprawa na poziomie płyty, oznaczona jako trudna. Potrzebujesz stacji hot air z podgrzewaniem od spodu, multimetru i umiejętności czytania schematu oraz boardview. Jeśli nie masz jeszcze doświadczenia z lutowaniem elementów z dużym padem pod spodem, przećwicz to najpierw na płycie dawcy.

Ma to sens przede wszystkim przy laptopie kupionym tanio jako uszkodzony albo gdy masz dostęp do płyty dawcy. Jeśli zalanie było niedawno i laptop jest jeszcze mokry, najpierw go odłącz, wyjmij baterię i oczyść płytę, a dopiero potem szukaj usterek.

## Sprzęt i narzędzia

| Pozycja | Szczegóły |
| --- | --- |
| Laptop | Acer Predator Helios 300 PH315-53 (2020, i7 10. gen., RTX 2060, oryginalny zasilacz Delta ADP-230JB D 19,5 V / 11,8 A / 230 W) |
| Płyta główna | Compal LA-J871P (FH51M) |
| Płyta dawcy | MacBook Pro 15" A1398, płyta 820-00426-A |
| Narzędzia | Multimetr (rezystancja, tryb diody, napięcie), stacja hot air z podgrzewaniem od spodu, topnik, lupa |
| Data naprawy | wrzesień–listopad 2026, łącznie ok. 2–3 dni pracy |

### Dokumentacja, z której korzystałem

Korzystałem ze schematu pokrewnej płyty Compala (LA-J891P) i z boardview dla LA-J891P, przeglądanego w OpenBoardView. Oznaczenia i wartości elementów (PQB11, PRB4 „4R7”, PCB1) zweryfikowałem pomiarami na swojej płycie.

Jeśli masz inny model, musisz zrobić to samo: położenie, oznaczenia i wartości elementów mogą się różnić.

## Zanim zaczniesz

- **Odłącz zasilacz i baterię** przed każdym pomiarem rezystancji i przed lutowaniem. Wszystkie pomiary rezystancji w tym poradniku są robione bez zasilania.
- **Do lutowania hot airem wyjmij płytę z obudowy** i odsuń baterię od stanowiska. Na płycie pokrewnej tranzystory wejściowe są na spodzie płyty, a nagrzanie akumulatora Li-ion grozi pożarem.
- **Chroń elementy przed ESD:** pracuj na macie antystatycznej z opaską. Bramka MOSFET-a wylutowanego z dawcy jest wrażliwa na wyładowania.
- **Alkohol izopropylowy jest łatwopalny.** Nie grzej hot airem mokrej płyty, poczekaj, aż IPA odparuje, i zadbaj o wentylację.
- **Sprawdź numer płyty na laminacie**, zanim użyjesz schematu. Dotyczy to też płyty dawcy: u mnie okazała się inną płytą, niż zakładałem (etap 2).
- **Zdobądź schemat i boardview** do swojej płyty albo płyty pokrewnej i zweryfikuj oznaczenia pomiarami.
- **Zmierz, zanim zaczniesz lutować.** Spisz rezystancje do masy na głównych liniach zasilania, żeby mieć punkt odniesienia po naprawie.
- **Sprawdź zasilacz i gniazdo DC.** Tranzystory wejściowe rzadko psują się same.
- **Przygotuj taśmę kaptonową** do osłonięcia sąsiednich elementów przed hot airem, zwłaszcza kondensatorów polimerowych.
- **Nie testuj laptopa pod obciążeniem**, dopóki podejrzewasz zwarcie w tranzystorze wejściowym. Każdy taki test przegrzewa drugi tranzystor (szczegóły w etapie 3).

## Etap 0: zalanie i brak startu

Laptop był zalany brązową, lepką cieczą i w ogóle się nie włączał. Po przelutowaniu układu UQ2 zaczął startować.

- Był to najpewniej słodki napój (cola, kawa z cukrem, sok). Taki osad przewodzi prąd, gdy jest wilgotny, i powoduje korozję.
- Podczas oględzin znalazłem układ UQ2 z wypalonym środkowym padem w górnym rzędzie.
- UQ2 to podwójny przełącznik zasilania (na schemacie EM5209VF). Po starcie podaje `+1.05V_VCCST` (zasilanie podtrzymujące procesora, sygnał `SYSON`) oraz `+1.8VS` (m.in. kodek audio, sygnał `SUSP#`). Bez `+1.05V_VCCST` procesor nie wystartuje.
- Obok UQ2 jest zworka PJH1 na zasilaniu `+VCCIO` procesora (wyjście przetwornicy PUH1).
- Wylutowałem UQ2, oczyściłem okolicę i wlutowałem ten sam układ z powrotem, bez wcześniejszych pomiarów.
- Po tym laptop zaczął się włączać, ale pojawił się nowy objaw: wyłączanie pod dużym obciążeniem (etap 1).

![Zbliżenie płyty: puste pady po układzie UQ2 z zaznaczonym wypalonym padem, obok leży wylutowany układ](../../../assets/naprawy/acer-predator-helios-po-zalaniu/uq2-wylutowany.jpg)

_UQ2 po wylutowaniu. Środkowy pad w górnym rzędzie jest wypalony._

![Zbliżenie płyty: układ UQ2 wlutowany z powrotem obok zworki PJH1](../../../assets/naprawy/acer-predator-helios-po-zalaniu/uq2-po-wlutowaniu.jpg)

_Ten sam układ UQ2 wlutowany z powrotem. Po lewej zworka PJH1._

:::tip[Jak zrobić to lepiej]
Przed lutowaniem zmierz rezystancję do masy na liniach `+1.05VALW`, `+1.05V_VCCST`, `+1.8VALW`, `+1.8VS` oraz `+VCCIO`. Na niskonapięciowych liniach procesora poprawna rezystancja do masy może być niska, więc porównuj wyniki z płytą dawcy albo wartościami referencyjnymi, a nie z jedną sztywną granicą. Wartości bliskie 0 Ω wskazują zwarcie. Wypalony pad zwykle znaczy, że gdzieś było zwarcie, a samo przelutowanie może nie usunąć przyczyny. Po naprawie sprawdź pod napięciem, czy te linie mają właściwe wartości.
:::

## Czyszczenie płyty

Płytę czyściłem alkoholem izopropylowym (IPA) i KT5, ze szczególną uwagą na okolice UQ2 i miejsca z osadem.

![Spód płyty przed czyszczeniem: brązowy osad wokół elementów przy złączu i przy układzie UQ2](../../../assets/naprawy/acer-predator-helios-po-zalaniu/plyta-przed-czyszczeniem.jpg)

_Przed czyszczeniem: osad wokół elementów i przy układzie UQ2._

![Ten sam fragment płyty po czyszczeniu, z wylutowanym układem UQ2](../../../assets/naprawy/acer-predator-helios-po-zalaniu/plyta-po-czyszczeniu.jpg)

_Ten sam fragment po czyszczeniu, z wylutowanym UQ2._

:::tip[Wskazówka]
Osad po słodkich napojach zostaje też pod układami, gdzie korozja postępuje dalej. Dobrze sprawdza się myjka ultradźwiękowa z odpowiednim płynem, potem płukanie IPA i dokładne suszenie przed pierwszym uruchomieniem. Przed myciem wyjmij baterię podtrzymującą (RTC), wentylatory i głośniki. Mikrofony MEMS i kwarce mogą nie przetrwać ultradźwięków.
:::

## Etap 1: wyłączanie pod obciążeniem

Po naprawie z etapu 0 laptop działał normalnie, ale pod dużym obciążeniem (gry, stres CPU/GPU) nagle się wyłączał. Zasilacz i nowa bateria były sprawne, więc usterka siedziała na płycie, w sekcji zasilania.

Oględziny sekcji zasilania pokazały dwie rzeczy:

- brak kondensatora PCZ46: 10 µF, 25 V, X5R, obudowa 0603 (oznaczenie na schemacie `10U_0603_25V6M`), na wejściu przetwornicy CPU (`+19VB_CPU`),
- pęknięty kondensator PCB1: 1 nF, 50 V, X7R, obudowa 0402 (`1000P_0402_50V7K`), w sekcji ładowarki BQ24781. Łączy `+19V_VIN` z linią sterowania tranzystorów wejściowych `ACDRV_CHGR_R`.

Oba znaleziska okazały się drugorzędne. Prawdziwą przyczynę pokazały dopiero pomiary (etap 3).

## Etap 2: pierwsze podejście – kondensator z MacBooka (błędny trop)

Najpierw założyłem, że to brak PCZ46 powoduje wyłączanie, i szukałem zamiennika na płycie dawcy z MacBooka. Ten trop zawiódł z kilku powodów.

Moje pierwotne założenia i to, co pokazała weryfikacja ze schematami:

| Założenie | Stan faktyczny |
| --- | --- |
| Brak PCZ46 powoduje wyłączanie | PCZ46 to jeden z kilku równoległych kondensatorów 10 µF na `+19VB_CPU`. Laptop przeszedł test obciążeniowy bez niego. |
| PCZ46 ma obudowę 0805 | Na schemacie Acera to 0603 (`10U_0603_25V6M`) |
| Płyta dawcy to 820-3787 | Numer na laminacie: 820-00426-A, czyli inna płyta niż 820-3787 |
| C7710 to 10 µF / 25 V / X5R / 0805 | Na schemacie 820-3787 to 4,7 µF / 25 V / X6S / 0603 |
| C7310–C7321 odpadają, bo są 0603 | Rozmiar pasowałby tylko części z nich (C7313 i C7314 to kondensatory tantalowe, C7317–C7319 mają obudowę 0402). Jedyne 10 µF w tej grupie (C7315, C7316) mają jednak tylko 16 V i oznaczenie NOSTUFF (zwykle niemontowane). |

Wnioski na przyszłość:

- Zawsze sprawdzaj numer płyty dawcy na laminacie, zanim użyjesz schematu.
- Kondensatory MLCC nie mają nadruku. Bez właściwego schematu nie odróżnisz 10 µF / 25 V od 10 µF / 6,3 V. Tanie MLCC lepiej kupić nowe.
- Brakujący element to nie zawsze przyczyna usterki. Mógł nie zostać wlutowany fabrycznie albo zginąć przy wcześniejszej naprawie.

## Etap 3: pomiary i zlokalizowanie zwarcia

Pomiary multimetrem wykazały zwarcie w tranzystorze wejściowym zasilacza PQB11 (dren–bramka–źródło ok. 0,4–0,5 Ω). To on powodował wyłączanie pod obciążeniem.

Wszystkie pomiary rezystancji robiłem bez zasilacza i bez baterii.

1. `+19V_VIN` ↔ `ACDRV_CHGR_R` (na padach PCB1): ok. 7 Ω w obie strony, a w sprawnym układzie powinno być setki kΩ lub więcej. Pierwsze odczyty (29 Ω w jedną stronę, OL w drugą) były błędne przez słaby kontakt sond na padach 0402.
2. Po wylutowaniu PCB1: nadal 6,5 Ω między padami, przy czym każda strona do masy miała setki kΩ. Kondensator nie był więc przyczyną.
3. Analiza schematu: między `ACDRV_CHGR_R` a bramką PQB11 jest rezystor PRB4 = 4,7 Ω (nadruk 4R7 na obudowie). 6,5 Ω ≈ 4,7 Ω rezystora PRB4 + ok. 0,5 Ω przebicia dren–bramka (punkt 4) + reszta, czyli ok. 1,3 Ω, na styk sond z małymi padami 0402 (same sondy mają ok. 0,14 Ω). Zwarcie musiało więc być za PRB4, w tranzystorze: dren PQB11 leży na `+19V_VIN`, a bramka idzie przez PRB4.
4. Pomiar na PQB11 (Niko-Sem PK5N2EA, N-MOSFET 30 V, obudowa 5×6): dren–bramka 0,5 Ω, dren–źródło 0,4 Ω. Tranzystor był całkowicie przebity.
5. Test termiczny: na zasilaczu, bez obciążenia, oba tranzystory, PQB11 i PQB12, bardzo mocno się grzały. Taki test rób najwyżej przez kilka sekund: przebity tranzystor wejściowy nie odcina już zasilania od płyty, a drugi tranzystor szybko się przegrzewa.
6. Po wylutowaniu PQB11: na pustych padach płyty pomiary były prawidłowe, a zwarcie zostało w wylutowanym tranzystorze.

![Fragment płyty z zaznaczonymi tranzystorami PQB11 i PQB12, obok kondensator PCZ65](../../../assets/naprawy/acer-predator-helios-po-zalaniu/pqb11-na-plycie.jpg)

_PQB11 (Niko-Sem PK5N2EA) przed wylutowaniem, obok PQB12._

### Dlaczego laptop działał, ale pod obciążeniem się wyłączał

PQB11 i PQB12 są połączone źródłami do siebie i mają wspólną linię sterowania. Przy zwartej bramce PQB11 tranzystor PQB12 nie mógł się otworzyć i prąd z zasilacza płynął przez jego wewnętrzną diodę. Strata na diodzie to jej spadek napięcia (ok. 0,7–0,9 V) razy prąd. Przy małym poborze, np. 1 A, to poniżej 1 W i wszystko działa. Zasilacz daje do 11,8 A, a pod obciążeniem laptop pobiera kilka amperów, więc strata rośnie do kilku watów w małej obudowie (na płycie pokrewnej PQB12 ma obudowę DFN 3×3, mniejszą niż PQB11). Tranzystor się przegrzewa, napięcie spada i laptop się wyłącza. Grzał się też sam przebity PQB11, bo przez jego zwarcie płynął ten sam prąd.

:::caution[Uwaga]
Dopóki PQB11 jest zwarty, nie testuj laptopa pod obciążeniem na zasilaczu. Każdy taki test przegrzewa PQB12 i może go uszkodzić.
:::

## Etap 4: dobór zamiennika tranzystora z płyty MacBooka

Jako zamiennik PQB11 wybrałem NTMFS4C06N (onsemi) z płyty 820-00426-A. Parametrami spełnia wymagania ze schematu i ma ten sam układ pinów.

Wymagania według schematu płyty pokrewnej LA-J891P: N-MOSFET, Vds 30 V, Vgs ±20 V, Rds(on) ok. 4,2–5 mΩ, obudowa 5×6 mm. Schemat podaje te parametry dla zamiennego tranzystora MDU1512 (na PQB11 wpisany jest tam EMP21N03HC), a nie dla PK5N2EA z mojej płyty. Na płycie MacBooka tranzystory rozpoznałem po nadruku:

| Nadruk na płycie | Układ | Rds(on) max przy 10 V | Vgs | Pasuje? |
| --- | --- | --- | --- | --- |
| PK5N2EA (oryginał w Acerze) | Niko-Sem, pojedynczy N-MOSFET 30 V | niesprawdzone | niesprawdzone | – |
| 4C06N | onsemi NTMFS4C06N, pojedynczy N-MOSFET 30 V, 69 A | 4 mΩ | ±20 V | Tak – wybrany |
| 4C10N | onsemi NTMFS4C10N, pojedynczy N-MOSFET 30 V, 46 A | 6,95 mΩ | ±20 V | Tak, ale grzałby się bardziej |
| 4951NF | onsemi NTMFD4951NF, podwójny N-MOSFET | – | – | Nie: dwa tranzystory w obudowie, inny układ pinów |

Według karty katalogowej NTMFS4C06N ma Rds(on) maksymalnie 4,0 mΩ (typowo 3,2 mΩ) przy Vgs = 10 V, czyli mniej niż wymagane ok. 4,2–5 mΩ. Niższa Rds(on) oznacza mniejsze straty, więc to zapas, a nie niezgodność.

Różnica w obudowie: 4C06N (SO-8FL) ma po jednej stronie 4 osobne nóżki (3× źródło, 1× bramka), a po drugiej 2 szersze wyprowadzenia drenu połączone z dużym padem pod spodem. Oryginał ma po stronie drenu 4 osobne nóżki, ale wszystkie są drenem, więc footprint pasuje.

### Sprawdzenie tranzystora po wylutowaniu z MacBooka

W trybie diody, bez schematu:

1. Czarna sonda na dużym padzie (dren), czerwoną dotykaj kolejno 4 małych nóżek. Trzy pokażą ok. 0,4–0,7 V (źródło, wewnętrzna dioda), jedna OL – to bramka.
2. Bramka ↔ dren, bramka ↔ źródło, dren → źródło (czerwona na drenie): wszędzie OL.
3. Jeśli dren–źródło nagle pokaże niską wartość, ładunek z sondy otworzył tranzystor. Zewrzyj na chwilę pęsetą bramkę ze źródłem i zmierz ponownie.

![Płyta MacBooka z zaznaczonymi tranzystorami 4C06N, 4C10N i 4951NF](../../../assets/naprawy/acer-predator-helios-po-zalaniu/plyta-dawcy-tranzystory.jpg)

_Płyta dawcy: wybrany 4C06N oraz pozostałe tranzystory z tabeli._

## Etap 5: wymiana tranzystora

Po wlutowaniu 4C06N w miejsce PQB11 laptop przeszedł benchmark bez wyłączania, a tranzystor na zasilaczu prawie się nie grzeje.

### Wymiana

1. Wyjmij płytę z obudowy i odsuń baterię od stanowiska. Zabezpiecz taśmą kaptonową okolicę (PQB12, kondensatory polimerowe PCZ65 i PCZ47).
2. Wylutuj stary PQB11 hot airem z podgrzewaniem od spodu. Duży pad drenu mocno odbiera ciepło.
3. Na pustych padach zmierz `+19V_VIN` ↔ `ACDRV_CHGR_R` (ma być wysoko) i sprawdź PQB12 (dren–źródło, bramka–źródło: wysoko).
4. Oczyść pady, daj topnik i lekko pocynuj pad środkowy.
5. Wlutuj 4C06N: strona źródło–bramka od strony PQB12 (źródła obu tranzystorów są połączone), duży pad drenu od strony gniazda zasilacza. Bramka musi trafić na pad połączony z PRB4.
6. Usuń przypalony topnik alkoholem izopropylowym i pędzelkiem.

### Kontrola montażu

Bez zasilania, sondą na samej nóżce tranzystora, nie na padzie:

| Pomiar | Oczekiwany wynik |
| --- | --- |
| Każda nóżka źródła ↔ źródło PQB12 | ok. 0 Ω |
| Bramka ↔ pad PRB4 od strony tranzystora | ok. 0 Ω |
| Dren ↔ pad PCB1 od strony `+19V_VIN` | ok. 0 Ω |
| Bramka ↔ dren | wysoko |
| Bramka ↔ źródło | nie 0 (kΩ lub więcej) |
| Źródło → dren w trybie diody | ok. 0,4–0,7 V, odwrotnie wysoko |
| `+19V_VIN` ↔ `ACDRV_CHGR_R` | wysoko |

Złe lutowanie nie musi oznaczać, że laptop nie ruszy. Nieprzylutowana bramka albo słaby styk źródła dają ten sam efekt co przed naprawą: grzanie i wyłączanie pod obciążeniem.

## Test po naprawie

Po wymianie PQB11 laptop przeszedł test obciążeniowy bez wyłączeń, a tranzystory wejściowe prawie się nie grzeją. Test pod obciążeniem zrobiłem dwa razy: przed dolutowaniem kondensatorów PCB1 i PCZ46 i po nim.

:::caution[Pierwsze uruchomienie]
Jeśli masz zasilacz laboratoryjny, do pierwszego startu ustaw ok. 19–20 V z ograniczeniem prądu do 1–2 A zamiast podłączać oryginalny zasilacz. Płytę połóż na macie izolacyjnej i nie zbliżaj metalowych narzędzi do płyty pod napięciem. Tranzystorów dotykaj tylko krótko, bo przy usterce mogą oparzyć. Pewniejsza jest termopara albo kamera termowizyjna.
:::

1. Pierwszy start na samym zasilaczu, bez baterii, z palcem na PQB11 i PQB12. Jeśli zaczynają parzyć, od razu wyjmij wtyczkę. **Wynik:** laptop się włączył, tranzystory prawie zimne.
2. Opcjonalnie: `ACDRV_CHGR_R` powinno być ok. 5–6 V wyżej niż `+19V_VIN` (tranzystory w pełni otwarte). Mierz na padach PCB1, które leżą dokładnie między tymi liniami. Poślizg sondy przy tranzystorze może zewrzeć bramkę z drenem.
3. Test pod obciążeniem z baterią: benchmark, kontrola temperatur CPU/GPU i dotykiem PQB11/PQB12. **Wynik:** brak wyłączeń, jeszcze bez PCB1 i PCZ46.

Potem dolutowałem kondensatory PCB1 i PCZ46 i powtórzyłem test pod obciążeniem w benchmarku Unigine Valley. Laptop znów przeszedł go bez wyłączeń i działa do dziś.

## Wnioski

- Najpierw mierz, potem lutuj. Brakujący PCZ46 był widoczny gołym okiem, ale przyczynę pokazał dopiero pomiar rezystancji.
- Ta sama wartość w obie strony to rezystancja (zwarcie lub upływ). Różne wartości w dwie strony wskazują złącze półprzewodnikowe.
- Wartość pomiaru zestaw ze schematem: 6,5 Ω ≈ 4,7 Ω rezystora + zwarcie wskazało miejsce usterki.
- Grzanie tranzystora bez obciążenia to mocny sygnał, że prąd płynie przez wewnętrzną diodę.
- Tranzystory wejściowe rzadko psują się same. Warto sprawdzić zasilacz (najlepiej oryginalny) i gniazdo DC, żeby nowy tranzystor nie podzielił losu starego.

## Koszty

| Pozycja | U mnie | Przy zakupie |
| --- | --- | --- |
| Laptop po zalaniu (giełda na Świebodzkim) | 200 zł | – |
| Tranzystor NTMFS4C06N | 0 zł – z płyty dawcy (MacBook Pro 15" kupiony na części za ok. 150 zł do innej naprawy) | ok. 3 zł (Farnell, grudzień 2026) |
| Kondensatory PCB1 i PCZ46 | kilka zł | kilka zł + wysyłka |
| Alkohol izopropylowy 1 l | z zapasu warsztatu | od ok. 25 zł (grudzień 2026) |
| Topnik, KT5 | z zapasu warsztatu | – |

## Źródła i dalsza lektura

- Schemat płyty Compal LA-J891P (pokrewnej LA-J871P) i boardview LA-J891P – źródło oznaczeń i wartości elementów. To płyta pokrewna, więc oznaczenia, z których korzystam, zweryfikowałem pomiarami na swojej płycie.
- [OpenBoardView](https://github.com/OpenBoardView/OpenBoardView) – darmowa przeglądarka plików boardview.
- Schemat płyty MacBook Pro 820-3787 – z niego korzystałem w błędnym tropie z etapu 2. To **nie jest** schemat mojej płyty dawcy (820-00426-A), która jest innym modelem płyty.
- [Karta katalogowa onsemi NTMFS4C06N](https://www.onsemi.com/pdf/datasheet/ntmfs4c06n-d.pdf) – wybrany zamiennik PQB11.
- [Karta katalogowa onsemi NTMFS4C10N](https://www.onsemi.com/pdf/datasheet/ntmfs4c10n-d.pdf) – alternatywa z wyższą Rds(on).

## Historia zmian

- **2026-12-20** – dodane sekcje „Dla kogo / kiedy to ma sens”, „Zanim zaczniesz”, „Test po naprawie” oraz „Źródła i dalsza lektura”; poprawki po weryfikacji ze schematem płyty pokrewnej i dodatkowe ostrzeżenia.
- **2026-12-15** – pierwsza wersja poradnika.
