/** Largest file the media bucket accepts */
export const MAX_FILE_SIZE = 50 * 1024 * 1024

/**
 * A unique, clean path in the media bucket for an uploaded file.
 * 'Jill Slagter 01.JPG' in 'portfolio/jill' → 'portfolio/jill/1731170000000-jill-slagter-01.jpg'
 * @param {string} folder
 * @param {string} fileName the original file name
 * @param {string | null} [extension] a new extension, e.g. 'webp' after converting a photo
 */
export function storagePath(folder, fileName, extension) {
	const [, base = fileName, original = 'bin'] = fileName.match(/^(.*)\.([^.]+)$/) ?? []
	const clean =
		base
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '') || 'file'
	return `${folder}/${Date.now()}-${clean}.${extension ?? original.toLowerCase()}`
}

/** @param {{ type: string }} file */
export const fileKind = (file) => (file.type.startsWith('video/') ? 'video' : 'image')
