import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

import { DIFFICULTIES } from './lib/guide-fields';

/**
 * Pola poradnika. W schemacie są opcjonalne, bo kolekcja `docs` obejmuje też
 * strony, które poradnikami nie są (strona główna, „O mnie” itd.).
 * To, że strony w `poradniki/` mają WSZYSTKIE te pola, wymusza
 * `src/routeData.ts` – build kończy się błędem, jeśli czegoś brakuje.
 */
const guideFields = {
	date: z.coerce.date().optional(),
	updated: z.coerce.date().optional(),
	device: z.string().min(1).optional(),
	difficulty: z.enum(DIFFICULTIES).optional(),
	/** Szacowany czas, np. „30–45 min”. */
	time: z.string().min(1).optional(),
	/** Szacowany koszt części, np. „ok. 200 zł”. */
	cost: z.string().min(1).optional(),
	tags: z.array(z.string().min(1)).optional(),
};

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z
				.object(guideFields)
				.refine((d) => !d.date || !d.updated || d.updated >= d.date, {
					message: 'Pole „updated” nie może być wcześniejsze niż „date”.',
					path: ['updated'],
				}),
		}),
	}),
};
