---
title: "Własna domena dla strony na Cloudflare"
description: "Podpinanie domeny rozkrecone.pl do strony na Cloudflare: DNS, przekierowania, poczta, Search Console, statystyki i błąd certyfikatu na Wi-Fi."
date: 2026-12-21
tags: [cloudflare, dns, domena, astro, search-console]
status: zakończony
format: opis
---

## W skrócie

Strona Rozkręcone to Astro + Starlight, statyczna, hostowana na Cloudflare Workers (Static Assets). Repo jest publiczne na GitHubie (jakub3131-ui/rozkrecone). Wcześniej działała pod adresem `*.workers.dev`.

Cel: własny adres rozkrecone.pl, mail kontaktowy w tej domenie, statystyki odwiedzin i obecność w Google.

## 1. Zakup domeny

- Domenę .pl kupiłem w Hostido (polski rejestrator), po porównaniu cen pierwszego roku.
- Kupiłem samą domenę, bez hostingu, bo strona zostaje na Cloudflare. Przy zakupie sklep podsuwał hosting, ale nie był potrzebny.
- Po zakupie przyszły maile z NASK (rejestr domen .pl). Były informacyjne.

## 2. Przeniesienie DNS do Cloudflare

1. Dodałem domenę w Cloudflare (plan Free). Cloudflare podał dwa serwery nazw (nameservers).
2. DNSSEC w Hostido był wyłączony. To ważne, bo włączony DNSSEC przy zmianie serwerów nazw może zablokować domenę. DNSSEC to podpisywanie rekordów DNS, dzięki któremu można sprawdzić, że nikt ich nie podmienił.
3. W panelu Hostido zmieniłem serwery nazw na te z Cloudflare.

Cloudflare przez chwilę pokazywał „Invalid nameservers” / „checking”. To normalne. Strefa stała się aktywna po kilkunastu minutach, a nie po zapowiadanych nawet 24 h.

## 3. Podpięcie domeny pod stronę

Zmiany w repo zrobił Claude Code:

- `wrangler.jsonc`: domena rozkrecone.pl i www jako custom domains Workera,
- `worker/index.js`: przekierowanie 301 z www i z adresu workers.dev na rozkrecone.pl,
- `site.config.ts`: `SITE_URL = https://rozkrecone.pl`,
- `public/_redirects`: przekierowania 301 ze starych adresów wpisów (po zmianie struktury strony).

Certyfikat SSL wystawił Cloudflare automatycznie (Google Trust Services).

Test pokazał, że wejście przez http nie przekierowuje na https, więc włączyłem w Cloudflare „Always Use HTTPS”.

## 4. Problem: błąd certyfikatu na Wi-Fi

Po przełączeniu strona działała na danych komórkowych, ale na domowym Wi-Fi telefon i Mac pokazywały błąd certyfikatu.

Przyczyna: pamięć podręczna DNS (router / urządzenie) trzymała jeszcze stary adres IP z Hostido, który odpowiadał innym certyfikatem.

Rozwiązanie: poczekać albo wyczyścić pamięć DNS. Pomaga restart routera, ustawienie DNS 1.1.1.1 w telefonie, a na Macu polecenie:

```sh
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

Wniosek: jeśli po zmianie DNS działa na LTE, a nie działa na Wi-Fi, to cache, nie konfiguracja.

## 5. Test po wdrożeniu

Claude Code sprawdził `curl`-em:

- strona: 200,
- www → 301,
- workers.dev → 301,
- stare adresy → 301,
- strona 404 działa,
- certyfikat ważny,
- obrazek `og.png` do podglądu linków jest dostępny.

## 6. Mail kontakt@rozkrecone.pl

Użyłem Cloudflare Email Routing (darmowy). Tylko przekazuje pocztę, nie ma własnej skrzynki.

Jako skrzynkę docelową wybrałem osobne, nowe konto Gmail, a nie prywatne. Powód: odpowiedź wychodzi z tej skrzynki, na którą przychodzi poczta. Przy prywatnym Gmailu każdy zobaczyłby prywatny adres.

- Google przy zakładaniu konta kilka razy podsuwał płatny Google Workspace. Był niepotrzebny.
- Na nowym koncie wyłączyłem „inteligentne funkcje” i włączyłem weryfikację dwuetapową.
- W Cloudflare dodałem adres docelowy, potwierdziłem go linkiem z maila i ustawiłem regułę kontakt@rozkrecone.pl → „Send to an email”.
- Catch-all jest wyłączony, żeby nie zbierać spamu na losowe adresy.

Test: mail z innej skrzynki doszedł.

Ograniczenie: odpowiedzi wychodzą z adresu Gmail, nie z @rozkrecone.pl.

## 7. Google Search Console

- Wybrałem typ usługi „Domena” (obejmuje http, https, www).
- Google proponował automatyczną weryfikację przez logowanie do Cloudflare. Wybrałem ręczną (rekord TXT), żeby nie dawać Google dostępu do DNS.
- Rekord TXT dodałem w Cloudflare (Name: `@`). Weryfikacja przeszła od razu. Rekordu nie wolno potem usuwać.
- Mapa witryny: `https://rozkrecone.pl/sitemap-index.xml`, status „Sukces”. „Wykryte strony: 0” na początku jest normalne, bo to indeks map.
- Indeksowanie było wcześniej celowo wyłączone (`ALLOW_INDEXING`) i włączone dopiero po podpięciu domeny.

## 8. Statystyki: Cloudflare Web Analytics

Bez ciasteczek i bez śledzenia pojedynczych osób, więc bez banera zgody.

Okazało się, że Cloudflare już sam wstrzykiwał skrypt dla domeny, więc dane były od pierwszego dnia.

Pierwsza doba: 24 wizyty po odfiltrowaniu botów. Ładowanie strony ok. 0,9 s, LCP 612 ms, CLS 0.

Dla porównania zwykłe statystyki ruchu Cloudflare (z botami) pokazały ok. 514 „wizyt” i tysiące żądań. To głównie boty skanujące adresy typu `/wp-admin` i dostające 404.

## 9. Aktualizacja tekstów na stronie

- W sekcjach Kontakt i Prywatność na stronie [Informacje](/informacje/) doszły adres mailowy oraz informacje o przekazywaniu poczty przez Cloudflare do Gmaila i o anonimowych statystykach.
- Zniknęło zdanie „nie zbiera danych osobowych”, bo po dodaniu maila i statystyk przestało być prawdą.
- Ikona w nagłówku zmieniła się z GitHuba na kopertę (Kontakt).

## Wnioski

Całość zajęła jeden wieczór i kawałek następnego dnia, a jedyny koszt to domena, choć po drodze co krok ktoś próbował sprzedać mi hosting albo płatną pocztę. Najwięcej nerwów kosztował błąd certyfikatu na Wi-Fi, który okazał się zwykłą pamięcią DNS, a nie moim błędem.
