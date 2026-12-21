import type { APIRoute } from 'astro';
import { CATEGORY_LABELS } from '../../lib/entry-fields';
import { categoryOf, getEntries } from '../../lib/entries';
import { entryImage } from '../../og/entry-image';

/** Obrazki podglądu wpisów, np. /og/naprawy/acer-predator-helios-po-zalaniu.png – powstają przy buildzie. */
export async function getStaticPaths() {
	return (await getEntries()).map((entry) => ({
		params: { id: entry.id },
		props: { title: entry.data.title, category: CATEGORY_LABELS[categoryOf(entry.id)!] },
	}));
}

export const GET: APIRoute<{ title: string; category: string }> = async ({ props }) =>
	new Response(new Uint8Array(await entryImage(props)), { headers: { 'Content-Type': 'image/png' } });
