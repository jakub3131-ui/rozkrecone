/** Dozwolone poziomy trudności poradnika. */
export const DIFFICULTIES = ['łatwy', 'średni', 'trudny'] as const;

/** Pola frontmattera wymagane na każdej stronie w `poradniki/`. */
export const REQUIRED_GUIDE_FIELDS = [
	'title',
	'description',
	'date',
	'device',
	'difficulty',
	'time',
	'cost',
	'tags',
] as const;
