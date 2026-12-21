import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, type Category } from './entry-fields';

/**
 * Kategoria wpisu o danym id albo `undefined`, jeśli strona nie jest wpisem
 * (strona główna, „O mnie”, „Informacje”). Wpis to plik wewnątrz folderu kategorii,
 * np. id `naprawy/acer-predator-helios-po-zalaniu`.
 */
export function categoryOf(id: string): Category | undefined {
	const [first, ...rest] = id.split('/');
	return rest.length > 0 && (CATEGORIES as readonly string[]).includes(first) ? (first as Category) : undefined;
}

/** Czy strona o danym id jest wpisem archiwum. */
export function isEntry(id: string): boolean {
	return categoryOf(id) !== undefined;
}

/** Czy wpis należy do Napraw (pola poradnikowe i zawsze ramka z zastrzeżeniem). */
export function isRepair(id: string): boolean {
	return categoryOf(id) === 'naprawy';
}

/**
 * Wpisy archiwum od najnowszego, bez szkiców w buildzie produkcyjnym.
 * Z argumentem – tylko wpisy z jednej kategorii.
 */
export async function getEntries(category?: Category): Promise<CollectionEntry<'docs'>[]> {
	const entries = await getCollection('docs', (e) => {
		const entryCategory = categoryOf(e.id);
		if (!entryCategory || (category && entryCategory !== category)) return false;
		return import.meta.env.DEV || !e.data.draft;
	});
	const time = (e: CollectionEntry<'docs'>) => e.data.date?.getTime() ?? 0;
	return entries.sort((a, b) => time(b) - time(a));
}

const dateFormatter = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long', timeZone: 'UTC' });

export function formatDate(date: Date): string {
	return dateFormatter.format(date);
}
