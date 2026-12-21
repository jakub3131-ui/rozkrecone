/**
 * Obrazek podglądu linku (og:image) dla wpisu: 1200×630, tytuł, kategoria i ścieżki płytki.
 * Tekst jest zamieniany na krzywe z fontu w `fonts/`, więc wygląda tak samo na Macu
 * i na serwerze budującym Cloudflare, który nie ma tych samych fontów systemowych.
 * Kolory: tryb ciemny z src/styles/custom.css. Domyślny obrazek innych stron: scripts/og-image.mjs.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

const W = 1200;
const H = 630;
const MARGIN = 80;
const TEXT_WIDTH = 780;
const MAX_TITLE_LINES = 4;

const BG = 'hsl(22, 9%, 7%)'; // --sl-color-black
const SURFACE = 'hsl(22, 8%, 12%)'; // --sl-color-gray-6
const WHITE = 'hsl(30, 20%, 97%)'; // --sl-color-white
const GRAY = 'hsl(26, 8%, 78%)'; // --sl-color-gray-2
const ACCENT = 'hsl(22, 58%, 48%)'; // --sl-color-accent
const ACCENT_HIGH = 'hsl(25, 72%, 74%)'; // --sl-color-accent-high
const TRACE = 'hsl(24, 60%, 58%)'; // --rk-trace

function loadFont(file: string) {
	const buffer = readFileSync(join(process.cwd(), 'src/og/fonts', file));
	return opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
}
const bold = loadFont('Inter-Bold.ttf');
const medium = loadFont('Inter-Medium.ttf');
type Font = typeof bold;

/** Odstęp między literami w częściach rozmiaru fontu (jak `letter-spacing` w em). */
const TITLE_SPACING = -0.03;

const width = (font: Font, text: string, size: number, letterSpacing = 0) =>
	font.getAdvanceWidth(text, size, { letterSpacing });

const textPath = (font: Font, text: string, x: number, y: number, size: number, fill: string, letterSpacing = 0) =>
	`<path fill="${fill}" d="${font.getPath(text, x, y, size, { letterSpacing }).toPathData(1)}"/>`;

/** Dzieli tytuł na wiersze. Jednoznakowe słowa (i, w, z) nie zostają na końcu wiersza, a liczba nie odrywa się od nazwy. */
function wrap(text: string, size: number): string[] {
	const words = text.replace(/(?<=(?:^|\s)[\p{L}\d])\s+|\s+(?=\d)/gu, '\u00a0').split(/ +/);
	const lines: string[] = [];
	for (const word of words) {
		const last = lines.at(-1);
		if (last !== undefined && width(bold, `${last} ${word}`, size, TITLE_SPACING) <= TEXT_WIDTH) {
			lines[lines.length - 1] = `${last} ${word}`;
		} else {
			lines.push(word);
		}
	}
	return lines;
}

/** Największy rozmiar, przy którym tytuł mieści się w dozwolonej liczbie wierszy i wysokości. */
function fitTitle(title: string) {
	for (let size = 84; size > 40; size -= 4) {
		const lines = wrap(title, size);
		const fits = lines.every((line) => width(bold, line, size, TITLE_SPACING) <= TEXT_WIDTH);
		if (fits && lines.length <= MAX_TITLE_LINES && lines.length * size * 1.14 <= 300) return { size, lines };
	}
	return { size: 40, lines: wrap(title, 40) };
}

/** Wiązki ścieżek od prawej krawędzi, wzór jak w CircuitPattern.astro: [y, liczba, długość, przesunięcie, końcówka]. */
const GAP = 16;
const BUSES = [
	[36, 5, 130, 80, 130],
	[250, 4, 60, -40, 110],
	[356, 6, 90, 60, 80],
	[545, 4, 190, -50, 170],
] as const;

const traces = BUSES.flatMap(([y, count, run, shift, tail]) =>
	Array.from({ length: count }, (_, i) => {
		const y0 = y + i * GAP;
		const x0 = Math.round(run + (shift > 0 ? count - i : i) * GAP * 0.42);
		const x1 = x0 + Math.abs(shift);
		const x2 = x1 + tail + ((i * 37) % 3) * 34;
		return `<path d="M0 ${y0}H${x0}L${x1} ${y0 + shift}H${x2 - 5}"/><circle cx="${x2}" cy="${y0 + shift}" r="5"/>`;
	}),
).join('');

/** Gwiazdka z favicony (viewBox 128×128), bez stylu przełączającego kolor. */
const star = [...readFileSync(join(process.cwd(), 'public/favicon.svg'), 'utf8').matchAll(/<path\b[^>]*\/>/g)]
	.map((m) => m[0])
	.join('');

export async function entryImage({ title, category }: { title: string; category: string }): Promise<Buffer> {
	const { size, lines } = fitTitle(title);
	const lineHeight = size * 1.14;
	// Blok tytułu wyśrodkowany w pionie między nagłówkiem a stopką.
	const firstBaseline = 335 - (lines.length * lineHeight) / 2 + size * 0.86;

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<radialGradient id="glow" cx="30%" cy="50%" r="75%">
			<stop offset="0" stop-color="${SURFACE}"/>
			<stop offset="1" stop-color="${BG}"/>
		</radialGradient>
		<linearGradient id="fade" x1="0" x2="1">
			<stop offset="0.1" stop-color="#fff"/>
			<stop offset="1" stop-color="#fff" stop-opacity="0"/>
		</linearGradient>
		<mask id="m"><rect width="330" height="${H}" fill="url(#fade)"/></mask>
	</defs>
	<rect width="${W}" height="${H}" fill="url(#glow)"/>
	<g transform="translate(${W} 0) scale(-1 1)" fill="none" stroke="${TRACE}" stroke-width="2" opacity="0.5">
		<g mask="url(#m)">${traces}</g>
	</g>
	<g transform="translate(${MARGIN} 70) scale(0.34)" fill="${ACCENT_HIGH}">${star}</g>
	${textPath(bold, 'Rozkręcone', MARGIN + 60, 104, 36, WHITE, -0.02)}
	${lines.map((line, i) => textPath(bold, line, MARGIN, firstBaseline + i * lineHeight, size, WHITE, TITLE_SPACING)).join('')}
	<rect x="${MARGIN}" y="532" width="64" height="4" rx="2" fill="${ACCENT}"/>
	${textPath(bold, category, MARGIN, 580, 30, ACCENT_HIGH)}
	${textPath(medium, '· rozkrecone.pl', MARGIN + width(bold, category, 30) + 14, 580, 30, GRAY)}
</svg>`;

	return sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
}
