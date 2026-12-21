/** Minimalne typy dla opentype.js 2 (paczka ich nie zawiera) – tylko to, czego używa entry-image.ts. */
declare module 'opentype.js' {
	interface TextOptions {
		/** Odstęp między literami w częściach rozmiaru fontu. */
		letterSpacing?: number;
	}
	interface Font {
		getAdvanceWidth(text: string, size: number, options?: TextOptions): number;
		getPath(text: string, x: number, y: number, size: number, options?: TextOptions): { toPathData(decimals?: number): string };
	}
	const opentype: { parse(buffer: ArrayBufferLike): Font };
	export default opentype;
}
