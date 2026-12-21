/**
 * Worker przed plikami statycznymi (assets.run_worker_first w wrangler.jsonc).
 * Przekierowuje stare i poboczne adresy (www, *.workers.dev) na główną domenę z zachowaniem ścieżki,
 * resztę oddaje plikom statycznym z dist/. Plikom z _astro/ ustawia roczny cache.
 * Lista jest jawna, żeby lokalny `wrangler dev` (localhost) działał bez przekierowania.
 */
const CANONICAL_HOST = 'rozkrecone.pl';
const REDIRECT_HOSTS = ['www.rozkrecone.pl', 'rozkrecone.rozkrecone.workers.dev'];

export default {
	/** @param {Request} request @param {{ ASSETS: { fetch: (r: Request) => Promise<Response> } }} env */
	async fetch(request, env) {
		const url = new URL(request.url);
		if (REDIRECT_HOSTS.includes(url.hostname)) {
			url.protocol = 'https:';
			url.hostname = CANONICAL_HOST;
			url.port = '';
			return Response.redirect(url.toString(), 301);
		}
		const response = await env.ASSETS.fetch(request);
		// Nazwy plików w _astro/ zmieniają się razem z treścią. Tylko udane odpowiedzi: reguła w public/_headers
		// objęłaby też 404, a przeglądarka zapamiętałaby na rok brak pliku trafiony w trakcie wdrożenia.
		if (url.pathname.startsWith('/_astro/') && (response.status === 200 || response.status === 304)) {
			const cached = new Response(response.body, response);
			cached.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
			return cached;
		}
		return response;
	},
};
