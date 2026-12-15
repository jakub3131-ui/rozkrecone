#!/usr/bin/env node
/**
 * Sprawdza, czy zdjęcia nie mają metadanych (GPS, aparat, daty, XMP, IPTC, miniatura).
 * Niczego nie zmienia. Kod wyjścia 1 = znaleziono problem.
 *
 *   node scripts/check-exif.mjs           – pliki w src/ i public/ (uruchamiane jako prebuild)
 *   node scripts/check-exif.mjs --staged  – zdjęcia w wersji dodanej do commita (hook pre-commit)
 *
 * Używa tylko pakietów npm (sharp, exif-reader), więc działa też na Cloudflare.
 * Plik, którego nie da się odczytać, też jest błędem – nie wiadomo, co zawiera.
 */
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import exifReader from 'exif-reader';
import sharp from 'sharp';
import { isHeic, isImage, ROOTS, walk } from './images.mjs';

/** Orientacja i czysto techniczne pola, które programy zapisują razem z nią. */
const ALLOWED_TAGS = new Set([
	'Orientation',
	'XResolution',
	'YResolution',
	'ResolutionUnit',
	'YCbCrPositioning',
	'ExifTag',
	'ExifVersion',
	'ComponentsConfiguration',
	'FlashpixVersion',
	'ColorSpace',
	'PixelXDimension',
	'PixelYDimension',
]);

/** Lista problemów w zdjęciu (pusta = czyste). */
async function findProblems(buffer) {
	const meta = await sharp(buffer).metadata();
	const problems = [];
	if (meta.exif) {
		const { bigEndian, ...groups } = exifReader(meta.exif);
		if (groups.GPSInfo) problems.push('lokalizacja GPS');
		if (groups.Thumbnail) problems.push('miniatura');
		const tags = Object.entries(groups)
			.filter(([name]) => name !== 'GPSInfo' && name !== 'Thumbnail')
			.flatMap(([, group]) => Object.keys(group ?? {}))
			.filter((tag) => tag !== 'GPSTag' && !ALLOWED_TAGS.has(tag));
		if (tags.length > 0) problems.push(`EXIF: ${[...new Set(tags)].join(', ')}`);
	}
	if (meta.xmp) problems.push('XMP');
	if (meta.iptc) problems.push('IPTC');
	return problems;
}

const staged = process.argv.includes('--staged');
const git = (...args) => execFileSync('git', args, { maxBuffer: 512 * 1024 * 1024 });

const files = [];
if (staged) {
	const names = git('diff', '--cached', '--name-only', '--no-renames', '--diff-filter=ACMT', '-z');
	files.push(...names.toString('utf8').split('\0').filter(Boolean));
} else {
	for (const root of ROOTS) for await (const file of walk(root)) files.push(file);
}
const images = files.filter((file) => isImage(file) || isHeic(file));
// W trybie --staged czytamy wersję z indeksu gita, bo to ona trafi do commita.
const read = (file) => (staged ? git('cat-file', 'blob', `:${file}`) : readFile(file));

const errors = [];
for (const file of images) {
	if (isHeic(file)) {
		errors.push(`${file} – format HEIC/HEIF: przekonwertuj na JPG`);
		continue;
	}
	try {
		const problems = await findProblems(await read(file));
		if (problems.length > 0) errors.push(`${file} – ${problems.join('; ')}`);
	} catch (err) {
		errors.push(`${file} – nie udało się sprawdzić pliku: ${err.message}`);
	}
}

if (errors.length > 0) {
	console.error(`\n✗ Zdjęcia z metadanymi lub niesprawdzone (${errors.length}):`);
	for (const error of errors) console.error(`  - ${error}`);
	console.error('\nWyczyść je poleceniem: npm run strip-exif');
	if (staged) console.error('Potem dodaj poprawione pliki ponownie: git add <plik>');
	console.error('');
	process.exit(1);
}
console.log(`✓ Metadane zdjęć: sprawdzono ${images.length}, wszystko czyste.`);
