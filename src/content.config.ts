import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

import { DIFFICULTIES, FORMATS, STATUSES } from './lib/entry-fields';

/**
 * Pola wpisu archiwum. W schemacie są opcjonalne, bo kolekcja `docs` obejmuje też
 * strony, które wpisami nie są (strona główna, „O mnie”, „Informacje”).
 * Które pola są wymagane we wpisach (wspólne oraz dodatkowe w Naprawach),
 * wymusza `src/routeData.ts` – build kończy się błędem, jeśli czegoś brakuje.
 */
const entryFields = {
	date: z.coerce.date().optional(),
	updated: z.coerce.date().optional(),
	/** Stan prac: „w toku” albo „zakończony”. */
	status: z.enum(STATUSES).optional(),
	/** Forma: „notatka” (krótka) albo „opis” (dłuższy). */
	format: z.enum(FORMATS).optional(),
	tags: z.array(z.string().min(1)).optional(),
	/** Ryzykowne podłączenia lub przeróbki: `true` pokazuje ramkę z zastrzeżeniem poza Naprawami (w Naprawach jest zawsze). */
	risk: z.boolean().optional(),
	// Pola tylko dla Napraw:
	device: z.string().min(1).optional(),
	difficulty: z.enum(DIFFICULTIES).optional(),
	/** Szacowany czas, np. „30–45 min”. */
	time: z.string().min(1).optional(),
	/** Szacowany koszt części, np. „ok. 200 zł”. */
	cost: z.string().min(1).optional(),
};

export const collections = {
	/** Polskie napisy wyszukiwarki, których Starlight nie tłumaczy: `src/content/i18n/pl.json`. */
	i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z
				.object(entryFields)
				.refine((d) => !d.date || !d.updated || d.updated >= d.date, {
					message: 'Pole „updated” nie może być wcześniejsze niż „date”.',
					path: ['updated'],
				}),
		}),
	}),
};
