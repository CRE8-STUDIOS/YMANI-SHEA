import { browserClient } from '#lib/admin/supabase-browser.js'
import { MAX_FILE_SIZE, fileKind, storagePath } from '#lib/utils/storage-path.js'

/**
 * Scales a photo down to `max` px on its longest side and converts it to WebP.
 * GIF/SVG and videos are returned unchanged.
 * @param {File} file
 * @param {number} max
 */
async function prepare(file, max) {
	if (!file.type.startsWith('image/') || /gif|svg/.test(file.type)) {
		return { blob: file, extension: null }
	}

	const bitmap = await createImageBitmap(file)
	const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
	const canvas = document.createElement('canvas')
	canvas.width = Math.round(bitmap.width * scale)
	canvas.height = Math.round(bitmap.height * scale)
	canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

	const blob = await new Promise((resolve, reject) =>
		canvas.toBlob(
			(result) => (result ? resolve(result) : reject(new Error('Could not read photo'))),
			'image/webp',
			0.85
		)
	)
	return { blob: /** @type {Blob} */ (blob), extension: 'webp' }
}

/**
 * Uploads a file straight to the media bucket with the admin's session
 * (with JavaScript; without it the form sends the file to the server instead).
 * @param {File} file
 * @param {string} folder e.g. 'digitals' or 'portfolio/jill-slagter-undercover'
 * @param {{ max?: number }} [options] longest side for photos (default 2400)
 * @returns {Promise<{ path: string, url: string, kind: 'image' | 'video' }>}
 */
export async function uploadFile(file, folder, { max = 2400 } = {}) {
	const { blob, extension } = await prepare(file, max)
	if (blob.size > MAX_FILE_SIZE) throw new Error('File too large (max 50 MB)')

	const path = storagePath(folder, file.name, extension)
	const storage = browserClient().storage.from('media')
	const { error } = await storage.upload(path, blob, { contentType: blob.type || file.type })
	if (error) throw new Error(error.message)

	return { path, url: storage.getPublicUrl(path).data.publicUrl, kind: fileKind(file) }
}
