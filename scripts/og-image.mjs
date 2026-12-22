/**
 * Generuje domyślny obrazek podglądu linku (og:image) – public/og.png, 1200×630 –
 * ikonę dla iPhone'a – public/apple-touch-icon.png, 180×180 – i favicony dla Google:
 * public/favicon-192.png i public/favicon.ico (48×48). SVG nie ma na liście formatów Google.
 * Obrazki poszczególnych wpisów powstają przy buildzie: src/og/entry-image.ts.
 * Kolory i ścieżki płytki jak w motywie (src/styles/custom.css, CircuitPattern.astro),
 * gwiazdka z favicony. Uruchom po zmianie nazwy, hasła albo kolorów: npm run og-image
 */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const W = 1200;
const H = 630;
const OUT = 'public/og.png';

const TITLE = 'Rozkręcone';
const TAGLINE = 'Archiwum napraw, elektroniki, studiów i kodu';

// Kolory trybu ciemnego (domyślnego) z custom.css.
const BG = 'hsl(22, 9%, 7%)'; // --sl-color-black
const SURFACE = 'hsl(22, 8%, 10.5%)'; // --rk-surface
const WHITE = 'hsl(30, 20%, 97%)'; // --sl-color-white
const GRAY = 'hsl(26, 8%, 78%)'; // --sl-color-gray-2
const ACCENT = 'hsl(22, 58%, 48%)'; // --sl-color-accent
const ACCENT_HIGH = 'hsl(25, 72%, 74%)'; // --sl-color-accent-high
const TRACE = 'hsl(24, 60%, 58%)'; // --rk-trace

const FONT = "'SF Pro Display', 'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Wiązki ścieżek jak w CircuitPattern.astro: [y, liczba, długość do załamania, przesunięcie, końcówka]. */
const GAP = 16;
const BUSES = [
	[40, 5, 120, 70, 110],
	[230, 4, 70, -40, 150],
	[360, 6, 100, 50, 90],
	[540, 4, 160, -40, 120],
];

function traces([y, count, run, shift, tail]) {
	return Array.from({ length: count }, (_, i) => {
		const y0 = y + i * GAP;
		const x0 = Math.round(run + (shift > 0 ? count - i : i) * GAP * 0.42);
		const x1 = x0 + Math.abs(shift);
		const x2 = x1 + tail + ((i * 37) % 3) * 34;
		const y1 = y0 + shift;
		return { d: `M0 ${y0}H${x0}L${x1} ${y1}H${x2 - 5}`, cx: x2, cy: y1 };
	});
}

const lines = BUSES.flatMap(traces);
const half = `<path d="${lines.map((l) => l.d).join('')}"/>${lines
	.map((l) => `<circle cx="${l.cx}" cy="${l.cy}" r="5"/>`)
	.join('')}`;

// Gwiazdka z favicony (viewBox 128×128): same ścieżki, bez stylu przełączającego kolor.
const favicon = readFileSync('public/favicon.svg', 'utf8');
const starPaths = [...favicon.matchAll(/<path\b[^>]*\/>/g)].map((m) => m[0]).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<radialGradient id="glow" cx="50%" cy="46%" r="60%">
			<stop offset="0" stop-color="${SURFACE}"/>
			<stop offset="1" stop-color="${BG}"/>
		</radialGradient>
		<linearGradient id="fadeL" x1="0" x2="1">
			<stop offset="0.35" stop-color="#fff"/>
			<stop offset="1" stop-color="#fff" stop-opacity="0"/>
		</linearGradient>
		<mask id="m"><rect width="${W / 2}" height="${H}" fill="url(#fadeL)"/></mask>
	</defs>
	<rect width="${W}" height="${H}" fill="url(#glow)"/>
	<g fill="none" stroke="${TRACE}" stroke-width="1.5" opacity="0.3">
		<g mask="url(#m)">${half}</g>
		<g transform="translate(${W} 0) scale(-1 1)" mask="url(#m)">${half}</g>
	</g>
	<g transform="translate(${W / 2 - 36} 138) scale(0.5625)" fill="${ACCENT_HIGH}">${starPaths}</g>
	<text x="${W / 2}" y="356" text-anchor="middle" font-family="${FONT}" font-size="132" font-weight="700"
		letter-spacing="-5" fill="${WHITE}">${TITLE}</text>
	<text x="${W / 2}" y="436" text-anchor="middle" font-family="${FONT}" font-size="40" font-weight="500"
		fill="${GRAY}">${TAGLINE}</text>
	<rect x="${W / 2 - 40}" y="484" width="80" height="4" rx="2" fill="${ACCENT}"/>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(OUT);
const meta = await sharp(OUT).metadata();
console.log(`✓ ${OUT}: ${meta.width}×${meta.height}`);

const ICON = 'public/apple-touch-icon.png';
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
	<rect width="180" height="180" fill="${BG}"/>
	<g transform="translate(33 33) scale(0.890625)" fill="${ACCENT_HIGH}">${starPaths}</g>
</svg>`;
await sharp(Buffer.from(icon)).png({ compressionLevel: 9 }).toFile(ICON);
console.log(`✓ ${ICON}: 180×180`);

/** Ta sama ikona w innym rozmiarze, renderowana z wektora, a nie skalowana z PNG. */
const iconPng = (size) =>
	sharp(Buffer.from(icon.replace('width="180" height="180"', `width="${size}" height="${size}"`)))
		.png({ compressionLevel: 9 })
		.toBuffer();

writeFileSync('public/favicon-192.png', await iconPng(192));
console.log('✓ public/favicon-192.png: 192×192');

// ICO z jednym obrazem PNG: nagłówek (6 B), wpis katalogu (16 B), dane.
const png48 = await iconPng(48);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); // typ: ikona
header.writeUInt16LE(1, 4); // liczba obrazów
header.writeUInt8(48, 6);
header.writeUInt8(48, 7);
header.writeUInt16LE(1, 10); // płaszczyzny
header.writeUInt16LE(32, 12); // bity na piksel
header.writeUInt32LE(png48.length, 14);
header.writeUInt32LE(header.length, 18); // początek danych
writeFileSync('public/favicon.ico', Buffer.concat([header, png48]));
console.log('✓ public/favicon.ico: 48×48');
