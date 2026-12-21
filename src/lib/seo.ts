/** Metadane stron dla wyszukiwarek i podglądów linków. Dokłada je `src/routeData.ts`. */
import type { StarlightRouteData } from '@astrojs/starlight/route-data';
import { SITE_URL } from '../../site.config';
import { CATEGORY_LABELS, type Category } from './entry-fields';

const AUTHOR = { '@type': 'Person', name: 'Jakub', url: `${SITE_URL}/o-mnie/` };

/** Podmienia wartość istniejącego znacznika meta (`property` albo `name`). */
function setMeta(head: StarlightRouteData['head'], key: string, content: string) {
	for (const { tag, attrs } of head) {
		if (tag === 'meta' && attrs && (attrs.property === key || attrs.name === key)) attrs.content = content;
	}
}

function addJsonLd(head: StarlightRouteData['head'], data: Record<string, unknown>) {
	// `<` zapisane jako \u003c, żeby tekst wpisu nie mógł zamknąć znacznika <script>.
	const content = JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c');
	head.push({ tag: 'script', attrs: { type: 'application/ld+json' }, content });
}

/** Wpis: własny obrazek podglądu i dane artykułu. */
export function addEntrySeo(route: StarlightRouteData, category: Category) {
	const { head, id, entry } = route;
	const { title, description, date, updated, tags } = entry.data;
	const url = `${SITE_URL}/${id}/`;
	const image = `${SITE_URL}/og/${id}.png`;
	const alt = `${title} – Rozkręcone, ${CATEGORY_LABELS[category]}`;

	for (const key of ['og:image', 'twitter:image']) setMeta(head, key, image);
	for (const key of ['og:image:alt', 'twitter:image:alt']) setMeta(head, key, alt);

	addJsonLd(head, {
		'@type': 'Article',
		headline: title,
		description,
		image,
		url,
		mainEntityOfPage: url,
		inLanguage: 'pl',
		articleSection: CATEGORY_LABELS[category],
		keywords: tags,
		datePublished: date?.toISOString().slice(0, 10),
		dateModified: (updated ?? date)?.toISOString().slice(0, 10),
		author: AUTHOR,
	});
}

/** Pozostałe strony nie są artykułami; strona główna opisuje całą witrynę. */
export function addPageSeo(route: StarlightRouteData) {
	setMeta(route.head, 'og:type', 'website');
	if (route.id === '' || route.id === 'index') {
		addJsonLd(route.head, {
			'@type': 'WebSite',
			name: 'Rozkręcone',
			url: `${SITE_URL}/`,
			description: route.entry.data.description,
			inLanguage: 'pl',
			author: AUTHOR,
		});
	}
}
