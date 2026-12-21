/** Adres strony (bez ukośnika na końcu). Używany w sitemapie, linkach kanonicznych i robots.txt. */
export const SITE_URL = 'https://rozkrecone.pl';

/**
 * Czy wyszukiwarki mogą indeksować stronę. Jedyny przełącznik – steruje wszystkim:
 *   false – każda strona ma <meta name="robots" content="noindex, nofollow">,
 *           a robots.txt nie wskazuje sitemapy;
 *   true  – bez tego znacznika, a robots.txt wskazuje sitemapę.
 * robots.txt nigdy nie blokuje crawlerów: muszą wejść na stronę, żeby zobaczyć noindex.
 */
export const ALLOW_INDEXING: boolean = true;

/**
 * Czy na stronie są linki afiliacyjne. Przy `true` ramka z zastrzeżeniem
 * (wpisy z Napraw i wpisy z `risk: true`) informuje, że linki do części mogą być afiliacyjne.
 */
export const HAS_AFFILIATE_LINKS: boolean = false;
