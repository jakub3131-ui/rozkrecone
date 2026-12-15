/** Wspólne dla strip-exif i check-exif: gdzie są zdjęcia i jak je znaleźć. */
import { readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

export const ROOTS = ['src', 'public'];

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);
const HEIC_EXTENSIONS = new Set(['.heic', '.heif']);

const ext = (file) => extname(file).toLowerCase();
export const isImage = (file) => IMAGE_EXTENSIONS.has(ext(file));
/** Format z iPhone'a – strona go nie obsługuje, a skrypty nie potrafią go wyczyścić. */
export const isHeic = (file) => HEIC_EXTENSIONS.has(ext(file));

/** Ścieżki wszystkich plików w katalogu (rekurencyjnie); brak katalogu = nic. */
export async function* walk(dir) {
	let entries;
	try {
		entries = await readdir(dir, { withFileTypes: true });
	} catch (err) {
		if (err.code === 'ENOENT') return;
		throw err;
	}
	for (const entry of entries) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* walk(path);
		else yield path;
	}
}
