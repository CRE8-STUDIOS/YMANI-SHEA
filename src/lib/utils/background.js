/**
 * Detail page background, set per project in the admin (projects.background):
 * a colour, or a blurred photo. Empty: the normal background.
 * @typedef {{ mode?: string, color?: string | null, path?: string | null }} SavedBackground
 * @typedef {{ mode: 'color' | 'photo', color: string, photo: string | null, dark: boolean }} PageBackground
 */

/** @param {unknown} value */
export const isHex = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

/**
 * True when light text reads better on this colour (relative luminance).
 * @param {string} hex '#rrggbb'
 */
export function isDark(hex) {
	const [r, g, b] = [1, 3, 5].map((start) => {
		const channel = parseInt(hex.slice(start, start + 2), 16) / 255
		return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
	})
	return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18
}

/**
 * The background a detail page renders; null for the normal one.
 * @param {SavedBackground | null | undefined} saved
 * @param {string | null} photo URL of the photo to blur (the saved one or a fallback)
 * @returns {PageBackground | null}
 */
export function pageBackground(saved, photo) {
	const mode = saved?.mode
	if (mode === 'photo' && photo) {
		const color = isHex(saved?.color) ? /** @type {string} */ (saved?.color) : '#141414'
		return { mode, color, photo, dark: true }
	}
	if (mode === 'color' && isHex(saved?.color)) {
		const color = /** @type {string} */ (saved?.color)
		return { mode, color, photo: null, dark: isDark(color) }
	}
	return null
}
