import { getCollection, type CollectionEntry } from 'astro:content';

export const GUIDES_DIR = 'poradniki';

/** Czy strona o danym id należy do poradników. */
export function isGuide(id: string): boolean {
	return id.startsWith(`${GUIDES_DIR}/`);
}

/** Wszystkie poradniki (bez szkiców w buildzie produkcyjnym), od najnowszego. */
export async function getGuides(): Promise<CollectionEntry<'docs'>[]> {
	const entries = await getCollection(
		'docs',
		(e) => isGuide(e.id) && (import.meta.env.DEV || !e.data.draft),
	);
	const time = (e: CollectionEntry<'docs'>) => e.data.date?.getTime() ?? 0;
	return entries.sort((a, b) => time(b) - time(a));
}

const dateFormatter = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long', timeZone: 'UTC' });

export function formatDate(date: Date): string {
	return dateFormatter.format(date);
}
