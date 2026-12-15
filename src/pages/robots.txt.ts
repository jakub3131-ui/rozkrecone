import type { APIRoute } from 'astro';
import { ALLOW_INDEXING, SITE_URL } from '../../site.config';

/** Generuje robots.txt. Przełącznik indeksowania: `site.config.ts`. */
export const GET: APIRoute = () => {
	const lines = ['User-agent: *', 'Allow: /'];
	if (ALLOW_INDEXING) lines.push('', `Sitemap: ${SITE_URL}/sitemap-index.xml`);
	return new Response(lines.join('\n') + '\n', {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
