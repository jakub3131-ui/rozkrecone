import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { CATEGORIES, REQUIRED_ENTRY_FIELDS, REQUIRED_REPAIR_FIELDS } from './lib/entry-fields';
import { categoryOf } from './lib/entries';
import { addEntrySeo, addPageSeo } from './lib/seo';

/** Czy pole frontmattera jest puste (brak, pusty tekst albo pusta lista). */
function isEmpty(value: unknown): boolean {
	return value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
}

/**
 * Pilnuje struktury archiwum (zakaz `index.md` w folderze kategorii sprawdza `astro.config.mjs`). Build kończy się błędem z nazwą pliku, gdy:
 * - strona leży w folderze, który nie jest kategorią (dozwolone: naprawy, elektronika, studia, kod),
 * - wpisowi brakuje wspólnych pól albo – w Naprawach – pól naprawy.
 * Dokłada też metadane dla wyszukiwarek i podglądów linków (`src/lib/seo.ts`).
 */
export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	const file = route.entry.filePath ?? route.id;
	const id = route.id;

	const category = categoryOf(id);
	if (!category) {
		if (id.includes('/')) {
			throw new Error(
				`„${file}” leży poza folderami kategorii. Wpisy muszą być w jednym z folderów: ${CATEGORIES.join(', ')}.`,
			);
		}
		addPageSeo(route);
		return; // strona główna, „O mnie”, „Informacje”
	}

	const data = route.entry.data as Record<string, unknown>;
	const required = category === 'naprawy' ? [...REQUIRED_ENTRY_FIELDS, ...REQUIRED_REPAIR_FIELDS] : REQUIRED_ENTRY_FIELDS;
	const missing = required.filter((key) => isEmpty(data[key]));

	if (missing.length > 0) {
		throw new Error(`Wpis „${file}” nie ma wymaganych pól frontmattera: ${missing.join(', ')}.`);
	}

	addEntrySeo(route, category);
});
