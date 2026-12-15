// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALLOW_INDEXING, SITE_URL } from './site.config.ts';
import { accessibleTables } from './src/markdown/accessible-tables.mjs';

const GUIDES_DIR = 'src/content/docs/poradniki';

/** Stałe nazwy grup w menu dla katalogów, które zbierają różne urządzenia. */
const GROUP_LABELS = new Map([['laptopy', 'Laptopy']]);

/** Czy plik ma `draft: true` we frontmatterze. @param {string} file */
function isDraft(file) {
	const frontmatter = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	return /^draft:\s*true\s*$/m.test(frontmatter);
}

/**
 * Buduje grupy menu bocznego – jedna grupa na urządzenie (podkatalog
 * `poradniki/`). Szkice (`draft: true`) i katalogi bez opublikowanego pliku
 * .md/.mdx są pomijane, więc
 * puste kategorie nie powstają. Etykieta grupy pochodzi z `GROUP_LABELS`,
 * a jeśli jej tam nie ma – z pola `device` pierwszego poradnika w katalogu
 * (zapasowo: nazwa katalogu).
 */
function deviceGroups() {
	let dirs;
	try {
		dirs = readdirSync(GUIDES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
	} catch {
		return [];
	}
	return dirs
		.map((dir) => {
			const path = join(GUIDES_DIR, dir.name);
			const files = readdirSync(path, { recursive: true })
				.map(String)
				.filter((f) => /\.mdx?$/.test(f))
				.filter((f) => !isDraft(join(path, f)))
				.sort();
			if (files.length === 0) return null;
			const match = readFileSync(join(path, files[0]), 'utf8').match(/^device:\s*["']?(.+?)["']?\s*$/m);
			return {
				label: GROUP_LABELS.get(dir.name) ?? match?.[1] ?? dir.name,
				items: [{ autogenerate: { directory: `poradniki/${dir.name}` } }],
			};
		})
		.filter((g) => g !== null)
		.sort((a, b) => a.label.localeCompare(b.label, 'pl'));
}

// https://astro.build/config
export default defineConfig({
	site: SITE_URL,
	output: 'static',
	markdown: {
		processor: satteri({ hastPlugins: [accessibleTables] }),
	},
	integrations: [
		starlight({
			title: 'Rozkręcone',
			description: 'Polskie poradniki o naprawach i przeróbkach konsol oraz sprzętu.',
			social: [
				{
					icon: 'github',
					label: 'Dyskusje na GitHubie',
					href: 'https://github.com/jakub3131-ui/rozkrecone/discussions',
				},
			],
			// Jeden język, bez i18n: polski jako język główny (root).
			locales: {
				root: { label: 'Polski', lang: 'pl' },
			},
			// Blokada indeksowania do czasu startu – przełącznik w site.config.ts.
			head: ALLOW_INDEXING
				? []
				: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } }],
			routeMiddleware: './src/routeData.ts',
			components: {
				Hero: './src/components/Hero.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				...deviceGroups(),
				{ label: 'Warsztat', items: [{ autogenerate: { directory: 'warsztat' } }] },
				{ label: 'O mnie', slug: 'o-mnie' },
				{ label: 'Informacje', slug: 'informacje' },
			],
		}),
	],
});
