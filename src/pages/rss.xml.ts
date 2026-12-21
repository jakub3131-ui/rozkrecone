import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE_URL } from '../../site.config';
import { CATEGORY_LABELS } from '../lib/entry-fields';
import { categoryOf, getEntries } from '../lib/entries';

/** Kanał RSS ze wszystkimi wpisami od najnowszego (tytuł, opis, link – bez pełnej treści). */
export const GET: APIRoute = async () =>
	rss({
		title: 'Rozkręcone',
		description: 'Archiwum napraw, elektroniki, studiów i kodu.',
		site: SITE_URL,
		customData: '<language>pl</language>',
		items: (await getEntries()).map((entry) => ({
			title: entry.data.title,
			description: entry.data.description,
			pubDate: entry.data.date,
			link: `/${entry.id}/`,
			categories: [CATEGORY_LABELS[categoryOf(entry.id)!], ...(entry.data.tags ?? [])],
		})),
	});
