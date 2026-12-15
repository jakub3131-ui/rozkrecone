#!/usr/bin/env node
/**
 * Usuwa metadane (EXIF, w tym GPS, oraz XMP/IPTC) ze zdjęć źródłowych w `src/` i `public/`.
 *
 *   npm run strip-exif
 *
 * Samo sprawdzenie, bez zmian w plikach: npm run check-exif.
 *
 * Jeśli w systemie jest `exiftool`, używa go (bezstratnie, bez ponownej kompresji,
 * zachowuje profil ICC). Zdjęcia z obrotem zapisanym w EXIF (Orientation ≠ 1) oraz
 * wszystko, gdy exiftool nie jest zainstalowany, obsługuje `sharp`: obraca piksele
 * zgodnie z orientacją i zapisuje plik ponownie w wysokiej jakości, bez metadanych.
 */
import { execFileSync } from 'node:child_process';
import { rename, rm } from 'node:fs/promises';
import { extname, relative } from 'node:path';
import sharp from 'sharp';
import { isImage, ROOTS, walk } from './images.mjs';

function hasExiftool() {
	try {
		execFileSync('exiftool', ['-ver'], { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

async function hasMetadata(file) {
	const meta = await sharp(file).metadata();
	return Boolean(meta.exif || meta.xmp || meta.iptc);
}

async function stripWithSharp(file) {
	const ext = extname(file).toLowerCase();
	const tmp = `${file}.strip-tmp`;
	let img = sharp(file).rotate().keepIccProfile();
	if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 95, mozjpeg: true });
	else if (ext === '.png') img = img.png({ compressionLevel: 9 });
	else if (ext === '.webp') img = img.webp({ quality: 95 });
	else if (ext === '.avif') img = img.avif({ quality: 80 });
	else img = img.tiff();
	try {
		await img.toFile(tmp);
		await rename(tmp, file);
	} catch (err) {
		await rm(tmp, { force: true });
		throw err;
	}
}

const files = [];
for (const root of ROOTS) for await (const f of walk(root)) if (isImage(f)) files.push(f);

const dirty = [];
for (const f of files) {
	try {
		if (await hasMetadata(f)) dirty.push(f);
	} catch (err) {
		console.warn(`! Nie udało się odczytać ${f}: ${err.message}`);
	}
}

if (dirty.length === 0) {
	console.log(`✓ Sprawdzono ${files.length} zdjęć – żadne nie zawiera metadanych.`);
	process.exit(0);
}

const useExiftool = hasExiftool();
console.log(`Czyszczę ${dirty.length} zdjęć (${useExiftool ? 'exiftool' : 'sharp'})…`);
for (const f of dirty) {
	const { orientation = 1 } = await sharp(f).metadata();
	if (useExiftool && orientation === 1) {
		execFileSync('exiftool', ['-all=', '-tagsfromfile', '@', '-icc_profile', '-overwrite_original', '-q', f]);
	} else {
		await stripWithSharp(f);
	}
	console.log(`  - ${relative('.', f)}`);
}

const left = [];
for (const f of dirty) if (await hasMetadata(f)) left.push(f);
if (left.length > 0) {
	console.error(`✗ Metadane nadal obecne w: ${left.join(', ')}`);
	process.exit(1);
}
console.log('✓ Gotowe.');
