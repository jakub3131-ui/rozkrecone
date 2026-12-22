// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALLOW_INDEXING, SITE_URL } from './site.config.ts';
import { CATEGORIES, CATEGORY_LABELS } from './src/lib/entry-fields.ts';
import { accessibleTables } from './src/markdown/accessible-tables.mjs';

const DOCS_DIR = 'src/content/docs';

/** Tekst alternatywny obrazka public/og.png – zmień razem z hasłem w scripts/og-image.mjs. */
const OG_IMAGE_ALT = 'Rozkręcone – archiwum napraw, elektroniki, studiów i kodu';

/** Frontmatter pliku jako tekst. @param {string} file */
function frontmatter(file) {
	return readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
}

/**
 * Buduje grupy menu bocznego – jedna grupa na kategorię, wpisy od najnowszego
 * (po polu `date`). Szkice (`draft: true`) są pomijane, a kategoria bez
 * opublikowanego wpisu nie tworzy grupy. Na początku grupy jest link do strony
 * kategorii z pełną listą.
 */
function categoryGroups() {
	return CATEGORIES.map((dir) => {
		let files;
		try {
			files = readdirSync(join(DOCS_DIR, dir)).filter((f) => /\.mdx?$/.test(f));
		} catch {
			return null;
		}
		if (files.some((f) => /^index\.mdx?$/.test(f))) {
			throw new Error(
				`${DOCS_DIR}/${dir}/ nie może mieć pliku index – listę wpisów kategorii generuje src/pages/[kategoria].astro.`,
			);
		}
		const entries = files
			.map((f) => ({ slug: `${dir}/${f.replace(/\.mdx?$/, '')}`, fm: frontmatter(join(DOCS_DIR, dir, f)) }))
			.filter(({ fm }) => !/^draft:\s*true\s*$/m.test(fm))
			.map(({ slug, fm }) => ({ slug, date: fm.match(/^date:\s*["']?([\d-]+)/m)?.[1] ?? '' }))
			.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
		if (entries.length === 0) return null;
		return {
			label: CATEGORY_LABELS[dir],
			items: [{ label: 'Wszystkie wpisy', link: `/${dir}/` }, ...entries.map(({ slug }) => ({ slug }))],
		};
	}).filter((g) => g !== null);
}

/** Data ostatniej zmiany każdej strony (`updated` albo `date`) do sitemapy; lista wpisów ma datę najnowszego. */
function lastModified() {
	/** @type {Map<string, string>} */
	const dates = new Map();
	/** @param {string} path @param {string} date */
	const add = (path, date) => {
		if (date > (dates.get(path) ?? '')) dates.set(path, date);
	};
	for (const file of readdirSync(DOCS_DIR, { recursive: true }).map(String)) {
		if (!/\.mdx?$/.test(file)) continue;
		const fm = frontmatter(join(DOCS_DIR, file));
		const date = (fm.match(/^updated:\s*["']?([\d-]+)/m) ?? fm.match(/^date:\s*["']?([\d-]+)/m))?.[1];
		if (!date || /^draft:\s*true\s*$/m.test(fm)) continue;
		const slug = file.replace(/\\/g, '/').replace(/\.mdx?$/, '');
		add(`/${slug}/`, date);
		if (slug.includes('/')) {
			add(`/${slug.split('/')[0]}/`, date);
			add('/', date);
		}
	}
	return dates;
}
const LAST_MODIFIED = lastModified();

// https://astro.build/config
export default defineConfig({
	site: SITE_URL,
	output: 'static',
	// Zdjęcia we wpisach w kilku szerokościach (srcset), żeby telefon nie pobierał pełnego rozmiaru.
	image: { layout: 'constrained' },
	markdown: {
		processor: satteri({ hastPlugins: [accessibleTables] }),
	},
	integrations: [
		// Przed Starlight, który bez tego doda własną sitemapę, bez dat.
		sitemap({
			serialize(item) {
				const date = LAST_MODIFIED.get(new URL(item.url).pathname);
				return date ? { ...item, lastmod: date } : item;
			},
		}),
		starlight({
			title: 'Rozkręcone',
			description: 'Osobiste archiwum: naprawy, elektronika, studia i kod – to, co robię i co już zrobiłem.',
			social: [
				{
					icon: 'email',
					label: 'Kontakt',
					href: '/informacje/#kontakt',
				},
				{ icon: 'rss', label: 'RSS', href: '/rss.xml' },
			],
			// Jeden język, bez i18n: polski jako język główny (root).
			locales: {
				root: { label: 'Polski', lang: 'pl' },
			},
			head: [
				// Domyślny obrazek podglądu linku (generuje: npm run og-image). Wpisy mają własne: src/lib/seo.ts.
				{ tag: 'meta', attrs: { property: 'og:image', content: `${SITE_URL}/og.png` } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: OG_IMAGE_ALT } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: `${SITE_URL}/og.png` } },
				{ tag: 'meta', attrs: { name: 'twitter:image:alt', content: OG_IMAGE_ALT } },
				// Favicona dla Google, które nie wymienia SVG wśród obsługiwanych formatów (generuje: npm run og-image).
				{ tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon-192.png' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'alternate', type: 'application/rss+xml', title: 'Rozkręcone', href: '/rss.xml' } },
				// Blokada indeksowania do czasu startu – przełącznik w site.config.ts.
				...(ALLOW_INDEXING
					? []
					: [/** @type {const} */ ({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } })]),
			],
			routeMiddleware: './src/routeData.ts',
			components: {
				Hero: './src/components/Hero.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				...categoryGroups(),
				{ label: 'O mnie', slug: 'o-mnie' },
				{ label: 'Informacje', slug: 'informacje' },
			],
		}),
	],
});
