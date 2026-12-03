/**
 * The photo rhythm of a detail page: consecutive 'half' items become pairs,
 * 'full' items stand alone. Used by the site and by the admin preview.
 * @template {{ layout: string }} T
 * @param {T[]} items
 * @returns {{ full: boolean, items: T[] }[]}
 */
export function pairHalves(items) {
	/** @type {{ full: boolean, items: T[] }[]} */
	const rows = []
	for (const item of items) {
		const last = rows.at(-1)
		if (item.layout === 'half' && last && !last.full && last.items.length < 2) {
			last.items.push(item)
		} else {
			rows.push({ full: item.layout === 'full', items: [item] })
		}
	}
	return rows
}
