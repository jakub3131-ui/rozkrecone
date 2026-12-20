/**
 * Worker przed plikami statycznymi (assets.run_worker_first w wrangler.jsonc).
 * Przekierowuje stare i poboczne adresy (www, *.workers.dev) na główną domenę z zachowaniem ścieżki,
 * resztę oddaje plikom statycznym z dist/.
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
		return env.ASSETS.fetch(request);
	},
};
