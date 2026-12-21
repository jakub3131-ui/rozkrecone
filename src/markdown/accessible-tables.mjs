import { satteriCollectHastText } from '@astrojs/markdown-satteri';

/** Od tylu kolumn tabela ma na telefonie układ piętrowy. */
const STACK_COLUMNS = 4;
/** Węższa tabela też, jeśli ma komórkę dłuższą niż tyle znaków. */
const STACK_CELL_LENGTH = 120;
/** Komórki do tej długości mieszczą się na telefonie obok siebie; dłuższe układają się po dwie. */
const SHORT_CELL_LENGTH = 28;

/** @param {any} node @param {string[]} names @returns {any[]} */
const children = (node, names) => (node?.children ?? []).filter((/** @type {any} */ c) => names.includes(c.tagName));

/**
 * Wtyczka Markdown: każdą tabelę w treści (.md i .mdx) umieszcza w kontenerze
 * przewijanym w bok, dostępnym z klawiatury i opisanym dla czytników ekranu.
 * Nazwa tabeli pochodzi z najbliższego nagłówka nad nią; kolejne tabele
 * w tej samej sekcji dostają numer. Wygląd: `.table-scroll` w custom.css.
 *
 * Szeroka tabela dostaje też klasę `table-stack`: na telefonie ostatnia kolumna schodzi
 * pod pozostałe, więc nie trzeba przewijać w bok. Role ARIA są wpisane wprost, bo przeglądarki
 * przestają traktować tabelę jak tabelę, gdy CSS zmienia jej `display`.
 *
 * To funkcja, bo stan (ostatni nagłówek) musi być osobny dla każdego dokumentu.
 */
export function accessibleTables() {
	let heading = '';
	let count = 0;

	return {
		name: 'rozkrecone-accessible-tables',
		element: {
			filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table'],
			visit(node, ctx) {
				if (node.tagName !== 'table') {
					heading = satteriCollectHastText(node).trim();
					count = 0;
					return;
				}
				count += 1;
				const name = heading ? `Tabela: ${heading}` : 'Tabela';
				const stackClasses = markStackable(node, ctx);
				ctx.wrapNode(node, {
					type: 'element',
					tagName: 'div',
					properties: {
						className: ['table-scroll', ...stackClasses],
						role: 'region',
						ariaLabel: count > 1 ? `${name} (${count})` : name,
						tabIndex: 0,
					},
					children: [],
				});
			},
		},
	};
}

/** Dla szerokiej tabeli wpisuje role ARIA i zwraca klasy układu na telefon; dla zwykłej – pustą listę. @param {any} table @param {any} ctx */
function markStackable(table, ctx) {
	const sections = children(table, ['thead', 'tbody']);
	const headRow = children(sections[0], ['tr'])[0];
	const labels = children(headRow, ['th']);
	const bodyRows = sections.slice(1).flatMap((section) => children(section, ['tr']));
	const cells = bodyRows.map((row) => children(row, ['td']));
	const longest = Math.max(0, ...cells.flat().map((td) => satteriCollectHastText(td).length));
	if (labels.length < STACK_COLUMNS && !(labels.length > 2 && longest > STACK_CELL_LENGTH)) return [];

	ctx.setProperty(table, 'role', 'table');
	for (const section of sections) ctx.setProperty(section, 'role', 'rowgroup');
	for (const row of [headRow, ...bodyRows]) ctx.setProperty(row, 'role', 'row');
	for (const th of labels) ctx.setProperty(th, 'role', 'columnheader');
	for (const row of cells) {
		for (const td of row) ctx.setProperty(td, 'role', 'cell');
	}
	// Ostatnia kolumna ma własny rząd, więc nie liczy się do szerokości pozostałych.
	const short = cells.every((row) => row.slice(0, -1).every((td) => satteriCollectHastText(td).length <= SHORT_CELL_LENGTH));
	return short ? ['table-stack', `table-stack-${labels.length - 1}`] : ['table-stack'];
}
