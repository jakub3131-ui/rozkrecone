/**
 * Kategorie archiwum. Kategoria wpisu wynika z folderu w `src/content/docs/`
 * (np. `naprawy/acer.md` → Naprawy) i nie jest powtarzana we frontmatterze.
 */
export const CATEGORIES = ['naprawy', 'elektronika', 'studia', 'kod'] as const;
export type Category = (typeof CATEGORIES)[number];

/** Nazwy kategorii w menu, na listach i w metryczce. */
export const CATEGORY_LABELS: Record<Category, string> = {
	naprawy: 'Naprawy',
	elektronika: 'Elektronika',
	studia: 'Studia',
	kod: 'Kod',
};

/** Stan prac opisanych we wpisie. */
export const STATUSES = ['w toku', 'zakończony'] as const;

/** Forma wpisu: krótka notatka albo dłuższy opis. */
export const FORMATS = ['notatka', 'opis'] as const;

/** Dozwolone poziomy trudności (tylko wpisy z Napraw). */
export const DIFFICULTIES = ['łatwy', 'średni', 'trudny'] as const;

/** Pola frontmattera wymagane w każdym wpisie (w każdej kategorii). */
export const REQUIRED_ENTRY_FIELDS = ['title', 'description', 'date', 'status', 'format', 'tags'] as const;

/** Pola wymagane dodatkowo we wpisach z Napraw. `time` i `cost` są tam opcjonalne. */
export const REQUIRED_REPAIR_FIELDS = ['device', 'difficulty'] as const;
