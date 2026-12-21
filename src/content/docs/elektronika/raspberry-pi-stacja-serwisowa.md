---
title: "Warsztat: Raspberry Pi 3 B+ jako stacja serwisowa i programator"
description: "Raspberry Pi 3 B+ jako warsztatowy interfejs UART, SPI, JTAG i I²C: sprzęt i koszt, schemat połączeń GPIO, konfiguracja i przykłady użycia."
date: 2026-12-15
updated: 2026-12-15
tags: [raspberry-pi, diagnostyka, uart, spi, jtag, i2c]
status: w toku
format: opis
head:
  - tag: title
    content: "Raspberry Pi 3 B+ jako stacja serwisowa | Rozkręcone"
risk: true
---

:::caution[Uwaga (ryzyko sprzętowe)]
Piny GPIO w Raspberry Pi nie mają żadnego bufora zabezpieczającego i pracują wyłącznie w logice 3,3 V. Wszystko, co podpinasz, robisz na własną odpowiedzialność – podanie 5 V na linie sygnałowe, zwarcie dwóch źródeł zasilania albo brak wspólnej masy może uszkodzić zarówno Malinkę, jak i serwisowaną płytę.
:::

## W skrócie

Raspberry Pi 3 B+ postawione bez monitora (headless – dostęp po SSH i udział sieciowy Samba) robi u mnie na biurku za uniwersalny interfejs sprzętowy. Piny GPIO działają natywnie w logice 3,3 V i obsługują sprzętowe magistrale komunikacyjne, więc jedna płytka zastępuje osobne przejściówki USB-UART, programatory SPI, interfejsy JTAG i I²C:

- **UART (`/dev/ttyAMA0`):** komunikacja szeregowa z bootloaderami, mikrokontrolerami i układami zarządzającymi (np. SYSCON w PS3).
- **SPI (`/dev/spidev0.0`):** odczyt i zapis pamięci Flash (kości BIOS/UEFI, pamięci szeregowe serii 25xx).
- **JTAG (`linuxgpiod`):** debugowanie mikrokontrolerów ARM (przez OpenOCD) i wgrywanie wsadów bez osobnego programatora.
- **I²C (`/dev/i2c-1`):** odczyt i zapis pamięci EEPROM 24Cxx oraz sprawdzanie układów na szynie.

## Do czego służy

Zamiast przepinać kilka różnych programatorów na USB i użerać się ze sterownikami, można wpiąć przewody DuPont prosto w GPIO, a zgrane wsady zapisywać od razu w udostępnionym folderze Samba na komputerze. Na takim stanowisku da się zrobić:

- **Diagnostykę PS3 (YLOD) po UART:** Podpięcie pod układ SYSCON (płyty Mullion oraz Sherwood) pozwala odczytać wewnętrzny rejestr błędów (`errlog`) oraz czas pracy (`becount`). Dzięki temu widać, czy problem leży po stronie RSX (3034), czy np. zasilania/kondensatorów (1001/1002), zanim w ogóle ruszy się płytę hot-airem.
- **Odczyt i zapis kości BIOS/UEFI po SPI:** Wsady z płyt głównych laptopów czy kart graficznych można zgrać klipsem SOIC-8 przez `flashrom` – bez wylutowywania kości, o ile układ zasilania płyty na to pozwala.
- **Debugowanie przez JTAG (OpenOCD):** Można podglądać rejestry, zatrzymywać rdzeń i wgrywać firmware do mikrokontrolerów z poziomu konsoli.
- **Odczyt pamięci EEPROM po I²C:** Można przeskanować magistralę (`i2cdetect`) i zgrać zawartość małych pamięci 24Cxx.

Opisy konkretnych napraw dodaję po kolei, gdy je wykonam.

## Sprzęt i koszt

Większość drobnicy pewnie masz już w szufladzie. Orientacyjny koszt złożenia całości (stan na 2026 r.):

| Element | Do czego | Szacunkowy koszt | Link / Uwagi |
| --- | --- | --- | --- |
| Raspberry Pi 3 Model B+ | Jednostka główna (Wi-Fi 5 GHz, pełny UART PL011) | ~160–200 zł | |
| Zasilacz 5 V / 2,5 A (microUSB) | Stabilne zasilanie bez przysiadania napięcia przy zapisie SPI | ~35–45 zł | |
| Karta microSD 16–32 GB (klasa A1) | Raspberry Pi OS Lite + miejsce na zrzuty | ~25–35 zł | |
| Przewody DuPont (F-F, F-M) | Wpinanie w listwę GPIO (najlepiej krótkie, 10–15 cm) | ~10–15 zł | |
| Klips pomiarowy SOIC-8 z taśmą | Odczyt kości BIOS/EEPROM w obudowach SOP8/SOIC8 w układzie | ~20–35 zł | |
| Konwerter poziomów logicznych 3,3 V ↔ 5 V | Do starszych układów pracujących na 5 V | ~8–15 zł | |
| Podstawka ZIF SOIC-8 / WSON-8 (opcjonalnie) | Pod wylutowane kości SPI | ~15–30 zł | |

Koszt całości:

- **Od zera (bez podstawki ZIF):** ok. 260–345 zł (z podstawką ZIF: ok. 275–375 zł).
- **Same akcesoria (jeśli masz już RPi, zasilacz i kartę SD):** ok. 38–65 zł (z podstawką ZIF: ok. 53–95 zł).

## Schemat połączeń (GPIO RPi 3 B+)

Rozkład pinów jest dobrany tak, żeby magistrale nie wchodziły sobie w drogę – można mieć opisaną jedną wiązkę pod wszystkie interfejsy.

| Interfejs | Sygnał | Pin fizyczny (Header 40-pin) | Numer BCM | Podłączenie po stronie celu |
| --- | --- | --- | --- | --- |
| Wspólny | GND | 6, 9, 14, 20, 25, 30, 34, 39 | GND | Masa płyty głównej (podpinana zawsze jako pierwsza) |
| Zasilanie | 3,3 V | 1 lub 17 | 3V3 | Tylko gdy układ nie ma własnego zasilania (ograniczona wydajność – nie zasilaj z tego całej płyty) |
| UART | TXD | 8 | GPIO 14 | RX urządzenia docelowego (na krzyż) |
| UART | RXD | 10 | GPIO 15 | TX urządzenia docelowego (na krzyż) |
| UART (tylko płyty Mullion) | DIAG | 6 (lub inny GND) | GND | DIAG na płycie PS3 zwarte do GND |
| I²C | SDA | 3 | GPIO 2 | SDA (linia danych, na RPi jest pull-up 1,8 kΩ) |
| I²C | SCL | 5 | GPIO 3 | SCL (linia zegara, na RPi jest pull-up 1,8 kΩ) |
| SPI0 (SOIC-8) | CE0 (/CS) | 24 | GPIO 8 | Pin 1 kości SPI 25xx (/CS) |
| SPI0 (SOIC-8) | MISO | 21 | GPIO 9 | Pin 2 kości SPI 25xx (DO / SO) |
| SPI0 (SOIC-8) | /WP | – | – | Pin 3 (/WP) – na płycie zwykle już podciągnięty. W podstawce ZIF: przez rezystor 4,7–10 kΩ do VCC kości |
| SPI0 (SOIC-8) | GND | 6 (lub inny GND) | GND | Pin 4 (GND) kości SPI 25xx |
| SPI0 (SOIC-8) | MOSI | 19 | GPIO 10 | Pin 5 kości SPI 25xx (DI / SI) |
| SPI0 (SOIC-8) | SCLK | 23 | GPIO 11 | Pin 6 kości SPI 25xx (CLK / SCK) |
| SPI0 (SOIC-8) | /HOLD | – | – | Pin 7 (/HOLD) – na płycie zwykle już podciągnięty. W podstawce ZIF: przez rezystor 4,7–10 kΩ do VCC kości |
| SPI0 (SOIC-8) | 3,3 V (Zasilanie) | 1 lub 17 | 3V3 | Pin 8 (VCC) kości SPI 25xx (tylko gdy kość nie jest zasilana z płyty) |
| JTAG (OpenOCD) | TCK | 11 | GPIO 17 | TCK (zegar JTAG) |
| JTAG (OpenOCD) | TMS | 13 | GPIO 27 | TMS (wybór trybu maszyny stanów JTAG) |
| JTAG (OpenOCD) | TDI | 15 | GPIO 22 | TDI (wejście danych) |
| JTAG (OpenOCD) | TDO | 22 | GPIO 25 | TDO (wyjście danych) |

(Uwaga przy SPI SOIC-8: jeśli kość siedzi w podstawce ZIF, nie zostawiaj pinów 3 (/WP) i 7 (/HOLD) wiszących. Podciągnij je przez rezystor do VCC, bo inaczej `flashrom` może nie wykryć kości).

**Kości SPI 1,8 V:** schemat powyżej dotyczy kości zasilanych napięciem 3,3 V. Przed podłączeniem sprawdź napięcie w karcie katalogowej po oznaczeniu kości – do kości 1,8 V potrzebny jest adapter 1,8 V (zobacz [Bezpieczeństwo sprzętu](#bezpieczeństwo-sprzętu)).

## Konfiguracja systemu

Na karcie siedzi czysty Raspberry Pi OS Lite (64-bit) bez środowiska graficznego.

### 1. Włączenie magistral w `/boot/firmware/config.txt`

W RPi 3 B+ sprzętowy kontroler UART (PL011) jest domyślnie podpięty pod moduł Bluetooth, a na piny GPIO trafia mini-UART zależny od taktowania rdzenia. Żeby mieć stabilną transmisję szeregową, wyłączamy Bluetooth i przerzucamy pełny UART na listwę GPIO:

```ini
# /boot/firmware/config.txt
dtparam=spi=on
dtparam=i2c_arm=on
enable_uart=1
dtoverlay=disable-bt
```

Do tego wyłączamy konsolę logowania Linuxa na porcie szeregowym (żeby system nie pluł logami startowymi na linię TX) i robimy restart:

```bash
sudo raspi-config nonint do_serial_hw 0
sudo raspi-config nonint do_serial_cons 1
sudo reboot
```

Po restarcie sprzętowy port szeregowy siedzi pod `/dev/ttyAMA0`.

### 2. Pakiety do zainstalowania

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git build-essential cmake python3-pip python3-venv \
    flashrom openocd i2c-tools minicom picocom screen samba samba-common-bin
```

## Przykłady użycia

### 1. UART – odczyt błędów SYSCON z PS3

Używam skryptu `ps3_syscon_uart_script.py` (łatwo go znaleźć po nazwie) do komunikacji z SYSCON. Wyprowadzenia UART dla konkretnych rewizji płyt są rozpisane na PSDevWiki.

Komenda:

```bash
~/workbench/ps3syscon/venv/bin/python ~/workbench/ps3syscon/ps3_syscon_uart_script.py /dev/ttyAMA0 CXR
```

(Po połączeniu wpisuję `AUTH`, a potem `errlog`).

Wynik:

:::note
Przykład pojawi się po pierwszej naprawie z użyciem tego interfejsu.
:::

### 2. SPI – zrzut pamięci BIOS/UEFI przez flashrom

Komenda:

```bash
sudo flashrom -p linux_spi:dev=/dev/spidev0.0,spispeed=2000 -r ~/workbench/dumps/laptop_bios.bin
```

Wynik:

:::note
Przykład pojawi się po pierwszej naprawie z użyciem tego interfejsu.
:::

### 3. JTAG – test łańcucha przez OpenOCD (linuxgpiod)

Konfiguracja w pliku `~/workbench/jtag.cfg`:

```text title="~/workbench/jtag.cfg"
adapter driver linuxgpiod
adapter gpio tck 17 -chip 0
adapter gpio tms 27 -chip 0
adapter gpio tdi 22 -chip 0
adapter gpio tdo 25 -chip 0
transport select jtag
adapter speed 100
```

Komenda:

```bash
openocd -f ~/workbench/jtag.cfg -c "init; scan_chain; shutdown"
```

:::note
Sterownik `linuxgpiod` nie obsługuje ustawiania prędkości. OpenOCD wypisze o tym informację – to normalne.
:::

Wynik z połączenia:

:::note
Przykład pojawi się po pierwszej naprawie z użyciem tego interfejsu.
:::

### 4. I²C – skanowanie magistrali i wykrycie EEPROM

Komenda:

```bash
sudo i2cdetect -y 1
```

Wynik skanowania magistrali:

:::note
Przykład pojawi się po pierwszej naprawie z użyciem tego interfejsu.
:::

## Jak pracuję

- **Dwa identyczne odczyty przed zapisem:** porównuję je sumą `sha256`, zanim cokolwiek zapiszę. Po zapisie robię odczyt kontrolny.
- **Zapis tylko po świadomej decyzji:** nigdy „na próbę”.
- **Zdjęcie okablowania** przed i po każdej zmianie. Kable nazywam kolorami (np. żółty = MOSI, pin 19).
- **Najpierw pomiar, potem podłączenie:** sprawdzam napięcia multimetrem, dopiero później podłączam Pi.
- **Jedna zmiana naraz.**
- **Właściwy plik do właściwego układu:** przed wgraniem sprawdzam, czy plik jest dla tego układu (IDCODE / oznaczenie kości).
- **Zwalnianie pinów:** po użyciu narzędzia, które steruje pinami, zwalniam je: `pinctrl set <piny> ip`.
- **Test wielokrotny, nie jednorazowy.**

## Bezpieczeństwo sprzętu

- **Tylko 3,3 V:** Piny GPIO w RPi nie tolerują 5 V. Podanie 5 V na RXD, MISO czy TDO upali kontroler GPIO w SoC. Przy układach 5 V obowiązkowo dajesz konwerter poziomów logicznych.
- **Uwaga na kości SPI 1,8 V:** Nie każda kość BIOS/UEFI pracuje na 3,3 V – są też wersje 1,8 V i podanie na nie 3,3 V może je uszkodzić. Przed podłączeniem odczytaj oznaczenie z obudowy kości i sprawdź napięcie w jej karcie katalogowej. Do kości 1,8 V potrzebny jest adapter 1,8 V, który obniża zarówno zasilanie, jak i poziomy linii sygnałowych.
- **Masa (GND) zawsze pierwsza:** Najpierw spinasz masę Malinki z masą badanej płyty, dopiero potem linie sygnałowe.
- **Zero dublowania zasilania 3,3 V:** Jeśli płyta ma podpięty własny zasilacz (np. tryb Standby w konsoli albo napięcie czuwania na płycie laptopa), nie podpinasz żadnego z pinów 3,3 V (piny 1 i 17) z Malinki, żeby nie zwierać dwóch różnych stabilizatorów.
- **Ograniczona wydajność linii 3,3 V:** Pin 3,3 V nadaje się do zasilenia samej wylutowanej kości pamięci, nie całej płyty. Przy klipsie SOIC-8 na wlutowanej kości BIOS napięcie z RPi często zasila przy okazji mostek PCH/EC – jeśli napięcie przysiada i `flashrom` nie widzi kości, trzeba ją wylutować do podstawki ZIF.
- **Nie przepinaj kabli pod napięciem:** Przed zmianą przewodów SPI/JTAG odłącz zasilanie celu.

## Typowe problemy

| Objaw | Przyczyna | Co zrobić |
| --- | --- | --- |
| `flashrom` wywala `No EEPROM/flash device found` albo odczyt to same zera | Zamienione MOSI i MISO (najczęstsze), słaby styk klipsa SOIC-8, wiszące /WP (pin 3) i /HOLD (pin 7) w podstawce ZIF albo mostek PCH trzymający szynę SPI. | Sprawdź piny 19 i 21, popraw klips, w podstawce ZIF podciągnij piny 3 i 7 przez rezystor do VCC, zejdź z taktowaniem (`spispeed=500`), a jak nie ruszy – wylutuj kość. |
| Inne sumy MD5/SHA256 przy dwóch kolejnych zrzutach SPI | Za długie przewody, zakłócenia na liniach lub za szybki zegar SPI. | Skróć przewody DuPont do max. 10–15 cm, skręć masę z SCLK i obniż `spispeed`. |
| Krzaki na UART albo brak odpowiedzi z PS3 SYSCON | Aktywna konsola szeregowa Linuxa, zamienione TX z RX albo niezwarte DIAG do GND (na płytach Mullion). | Sprawdź brak `console=serial0` w `cmdline.txt`, zamień TX/RX miejscami i upewnij się, że lecisz po `/dev/ttyAMA0`. Na płytach Mullion zewrzyj DIAG do GND. |
| OpenOCD zwraca `all zeroes` / `all ones` na łańcuchu JTAG | Brak 3,3 V na mikrokontrolerze, brak masy albo pomylone linie TCK/TMS/TDI/TDO. | Sprawdź multimetrem 3,3 V na VDD celu względem masy RPi i numery GPIO w `jtag.cfg`. |
| Brak `/dev/i2c-1` mimo wpisu w `config.txt` | Niezaładowany moduł `i2c-dev`. | Odpal `sudo raspi-config nonint do_i2c 0` albo dopisz `i2c-dev` do `/etc/modules`. |
| Dwa narzędzia używają tego samego GPIO | Konflikt przypisania pinów. | Przypisz jedno z nich na inny pin; zwalniaj piny po użyciu (`pinctrl`). |
| Brak pakietu `pigpio` w systemie | Debian Trixie nie ma tego pakietu. | Skompiluj ze źródeł: [github.com/joan2937/pigpio](https://github.com/joan2937/pigpio). |
| Windows nie widzi udziału Samby | Wyłączone odnajdowanie sieci. | Włącz odnajdowanie sieci albo połącz się po adresie IP. |

## Źródła i historia zmian

### Dokumentacja i narzędzia

- **PS3 SYSCON UART:** Wyprowadzenia sprzętowe i dokumentacja błędów na PSDevWiki – Syscon Hardware.
- **SPI Flash:** Dokumentacja flashrom.org (sterownik `linux_spi`).
- **JTAG:** Dokumentacja OpenOCD (sterownik `linuxgpiod`).
- **I²C:** Dokumentacja pakietu i2c-tools (`i2cdetect`, `i2cdump`).

### Historia zmian strony

- **2026-12-15:** Aktualizacja: JTAG na sterowniku `linuxgpiod` (nowy plik `jtag.cfg`, TDO na GPIO 25), nowa sekcja „Jak pracuję”, więcej typowych problemów, opis możliwości stanowiska zamiast wykonanych napraw.
- **2026-12-15:** Pierwsza publikacja opisu stanowiska warsztatowego na bazie Raspberry Pi 3 B+ (UART PL011, SPI0 z pełnym pinoutem SOIC-8, OpenOCD JTAG, I²C).
