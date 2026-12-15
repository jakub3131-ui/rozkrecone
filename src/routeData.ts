import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { REQUIRED_GUIDE_FIELDS } from './lib/guide-fields';
import { isGuide } from './lib/guides';

/**
 * Pilnuje, żeby każdy poradnik (strona w `poradniki/`) miał komplet pól
 * frontmattera. Brak pola = błąd builda z nazwą pliku.
 */
export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	if (!isGuide(route.id)) return;

	const data = route.entry.data as Record<string, unknown>;
	const missing = REQUIRED_GUIDE_FIELDS.filter((key) => {
		const value = data[key];
		return value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
	});

	if (missing.length > 0) {
		throw new Error(
			`Poradnik „${route.entry.filePath ?? route.id}” nie ma wymaganych pól frontmattera: ${missing.join(', ')}.`,
		);
	}
});
