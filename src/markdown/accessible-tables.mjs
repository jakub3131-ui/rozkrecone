import { satteriCollectHastText } from '@astrojs/markdown-satteri';

/**
 * Wtyczka Markdown: każdą tabelę w treści (.md i .mdx) umieszcza w kontenerze
 * przewijanym w bok, dostępnym z klawiatury i opisanym dla czytników ekranu.
 * Nazwa tabeli pochodzi z najbliższego nagłówka nad nią; kolejne tabele
 * w tej samej sekcji dostają numer. Wygląd: `.table-scroll` w custom.css.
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
				ctx.wrapNode(node, {
					type: 'element',
					tagName: 'div',
					properties: {
						className: ['table-scroll'],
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
