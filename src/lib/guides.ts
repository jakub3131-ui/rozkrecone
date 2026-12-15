import { getCollection, type CollectionEntry } from 'astro:content';

export const GUIDES_DIR = 'poradniki';

/** Czy strona o danym id należy do poradników. */
export function isGuide(id: string): boolean {
	return id.startsWith(`${GUIDES_DIR}/`);
}

/** Katalogi, na których stronach pojawia się ramka z zastrzeżeniem. */
const DISCLAIMER_DIRS = [GUIDES_DIR, 'warsztat'];

/** Czy na stronie o danym id pokazać zastrzeżenie (`warsztat/index.md` ma id `warsztat`). */
export function needsDisclaimer(id: string): boolean {
	return DISCLAIMER_DIRS.some((dir) => id === dir || id.startsWith(`${dir}/`));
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
