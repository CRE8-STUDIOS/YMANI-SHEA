import { fail, redirect } from '@sveltejs/kit'
import { MAX_FILE_SIZE, fileKind, storagePath } from '#lib/utils/storage-path.js'

/**
 * Lets only signed-in admins through. Used by the admin layout and by every
 * admin form action (actions run without the layout load).
 * @param {App.Locals} locals
 */
export async function requireAdmin(locals) {
	const user = await locals.getUser()
	if (!user) redirect(303, '/admin/login')

	const { data: isAdmin } = await locals.supabase.rpc('is_admin')
	if (!isAdmin) {
		await locals.supabase.auth.signOut()
		redirect(303, '/admin/login?denied')
	}

	return user
}

/**
 * Turns a write result into the form response. Supabase returns no error when
 * RLS blocks a write, only zero rows, so writes must end with .select().
 * @param {{ data: unknown[] | null, error: { message: string } | null }} result
 * @param {string} [message]
 */
export function done({ data, error }, message = 'Saved ✓') {
	if (error) return fail(500, { error: error.message })
	if (!data?.length) return fail(403, { error: 'Not saved' })
	return { message }
}

/** @param {FormData} form @param {string} key */
export const text = (form, key) => String(form.get(key) ?? '').trim()

/**
 * Uploads a file from a form to the media bucket (the no-JavaScript route: with
 * JavaScript the browser uploads it directly and only sends the path).
 * @param {App.Locals} locals
 * @param {File} file
 * @param {string} folder
 * @returns {Promise<{ path: string, kind: 'image' | 'video' } | { error: string }>}
 */
async function uploadOnServer(locals, file, folder) {
	if (file.size > MAX_FILE_SIZE) return { error: `${file.name}: file too large (max 50 MB)` }
	const path = storagePath(folder, file.name)
	const { error } = await locals.supabase.storage
		.from('media')
		.upload(path, file, { contentType: file.type })
	return error ? { error: `${file.name}: ${error.message}` } : { path, kind: fileKind(file) }
}

/**
 * The new value of a file field (MediaUpload): REMOVE, a pasted link, a file sent
 * without JavaScript, or the path the browser already uploaded.
 * @param {App.Locals} locals
 * @param {FormData} form
 * @param {string} name the field name, e.g. 'cover'
 * @param {string} folder where a sent file goes
 * @returns {Promise<{ value: string } | { error: string }>}
 */
export async function fileValue(locals, form, name, folder) {
	if (form.get('remove') === name) return { value: '' }

	const link = text(form, `${name}-link`)
	if (link) return { value: link }

	const file = form.get(`${name}-file`)
	if (file instanceof File && file.size) {
		const uploaded = await uploadOnServer(locals, file, folder)
		return 'error' in uploaded ? uploaded : { value: uploaded.path }
	}

	return { value: text(form, name) }
}

/**
 * All files of a MultiUpload: paths the browser uploaded, plus files sent without JavaScript.
 * @param {App.Locals} locals
 * @param {FormData} form
 * @param {string} folder
 * @returns {Promise<{ files: { path: string, kind: string }[], errors: string[] }>}
 */
export async function uploadedFiles(locals, form, folder) {
	const kinds = form.getAll('kind').map(String)
	const files = form.getAll('path').map((path, index) => ({
		path: String(path),
		kind: kinds[index] === 'video' ? 'video' : 'image'
	}))
	const errors = []

	for (const file of form.getAll('files')) {
		if (!(file instanceof File) || !file.size) continue
		const uploaded = await uploadOnServer(locals, file, folder)
		if ('error' in uploaded) errors.push(uploaded.error)
		else files.push(uploaded)
	}

	return { files, errors }
}

/**
 * saveFile for a MediaUpload field: works out the new value first.
 * @param {App.Locals} locals
 * @param {FormData} form
 * @param {{ table: 'profile' | 'projects', id: number | string, field: string, name: string, folder: string, extra?: Record<string, unknown> }} options
 */
export async function saveUpload(locals, form, { table, id, field, name, folder, extra }) {
	const result = await fileValue(locals, form, name, folder)
	if ('error' in result) return fail(400, { error: result.error })
	return saveFile(locals, table, id, field, result.value, extra)
}

/**
 * Deletes files from the media bucket. Links (http…) and empty values are skipped.
 * Storage reports success even when RLS blocks a delete, so afterwards it checks
 * that none of the files is still there (files that were already gone are fine).
 * @param {App.Locals} locals
 * @param {(string | null | undefined)[]} paths
 * @returns {Promise<boolean>} true when every file is gone
 */
export async function removeFiles(locals, paths) {
	const files = /** @type {string[]} */ (paths.filter((path) => path && !/^https?:\/\//.test(path)))
	if (!files.length) return true

	const storage = locals.supabase.storage.from('media')
	const { error } = await storage.remove(files)
	if (error) return false

	const folders = [...new Set(files.map((file) => file.slice(0, file.lastIndexOf('/'))))]
	for (const folder of folders) {
		const { data } = await storage.list(folder, { limit: 1000 })
		if (data?.some((file) => files.includes(`${folder}/${file.name}`))) return false
	}
	return true
}

/**
 * The form response after a write that also deleted files.
 * @param {ReturnType<typeof done>} result
 * @param {boolean} removed
 * @param {string} [warning] shown when the write worked but the file stayed in storage
 */
export const withFiles = (
	result,
	removed,
	warning = 'Saved, but the old file could not be deleted from storage'
) => ('status' in result || removed ? result : fail(500, { error: warning }))

/**
 * Saves one file column of a row and deletes the file it replaced
 * (only when the old file is no longer used by that row).
 * @param {App.Locals} locals
 * @param {'profile' | 'projects'} table
 * @param {number | string} id
 * @param {string} field e.g. 'portrait_path' or 'cover_path'
 * @param {string} value storage path, link or ''
 * @param {Record<string, unknown>} [extra] other columns to save in the same update
 */
export async function saveFile(locals, table, id, field, value, extra = {}) {
	const { data: old } = await locals.supabase.from(table).select(field).eq('id', id).single()
	const result = done(
		await locals.supabase
			.from(table)
			.update({ ...extra, [field]: value || null })
			.eq('id', id)
			.select('id')
	)
	const previous = /** @type {Record<string, string | null> | null} */ (old)?.[field]
	if ('status' in result || previous === value) return result
	return withFiles(result, await removeFiles(locals, [previous]))
}

/**
 * The next sort_order at the end of a (scoped) table.
 * @param {App.Locals} locals
 * @param {string} table
 * @param {Record<string, string | number>} [scope]
 */
export async function nextOrder(locals, table, scope = {}) {
	let query = locals.supabase.from(table).select('sort_order')
	for (const [column, value] of Object.entries(scope)) query = query.eq(column, value)
	const { data } = await query.order('sort_order', { ascending: false }).limit(1)
	return (data?.[0]?.sort_order ?? -1) + 1
}

/** 'Jill Slagter – Collection!' → 'jill-slagter-collection' @param {string} value */
export const slugify = (value) =>
	value
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')

/**
 * A slug that is free in `table` (within `scope`): base, base-2, base-3…
 * @param {App.Locals} locals
 * @param {string} table
 * @param {string} slug the wanted slug (empty → "item")
 * @param {{ scope?: Record<string, string>, except?: number | string }} [options]
 *   except: the id of the row being renamed, so it doesn't clash with itself
 */
export async function uniqueSlug(locals, table, slug, { scope = {}, except } = {}) {
	const base = slug || 'item'
	let query = locals.supabase.from(table).select('slug').like('slug', `${base}%`)
	for (const [column, value] of Object.entries(scope)) query = query.eq(column, value)
	if (except !== undefined) query = query.neq('id', except)
	const taken = new Set((await query).data?.map((row) => row.slug))
	let free = base
	for (let number = 2; taken.has(free); number++) free = `${base}-${number}`
	return free
}

/**
 * All file paths directly in a storage folder.
 * @param {App.Locals} locals
 * @param {string} folder
 */
export async function filesIn(locals, folder) {
	const { data } = await locals.supabase.storage.from('media').list(folder, { limit: 1000 })
	return (data ?? []).filter((file) => file.id !== null).map((file) => `${folder}/${file.name}`)
}

/**
 * Moves a row by renumbering sort_order within its group: one place up or down, or to a position.
 * @param {App.Locals} locals
 * @param {string} table
 * @param {FormData} form with `id`, and `dir` ('up' | 'down') or `to` (1 = first).
 *   `dir` wins when both are sent: the arrows share a form with the position field.
 * @param {{ scope?: Record<string, string | number>, key?: string }} [options]
 *   scope limits the group (e.g. { section: 'work' }); key is the id column (default 'id')
 */
export async function reorder(locals, table, form, { scope = {}, key = 'id' } = {}) {
	let query = locals.supabase
		.from(table)
		.select(`${key}, sort_order`)
		.order('sort_order')
		.order(key)
	for (const [column, value] of Object.entries(scope)) query = query.eq(column, value)
	const { data, error } = await query
	if (error) return fail(500, { error: error.message })

	const rows = /** @type {Record<string, any>[]} */ (data)
	const from = rows.findIndex((row) => String(row[key]) === form.get('id'))
	if (from < 0) return fail(404, { error: 'Not found' })

	const dir = form.get('dir')
	const position = Number(form.get('to'))
	let to
	if (dir === 'up' || dir === 'down') to = from + (dir === 'up' ? -1 : 1)
	else if (Number.isInteger(position) && position >= 1) to = Math.min(position, rows.length) - 1
	else return fail(400, { error: 'Type a position from 1 to ' + rows.length })
	if (to < 0 || to >= rows.length || to === from) return { message: 'Saved ✓' }

	rows.splice(to, 0, ...rows.splice(from, 1))
	const changed = rows
		.map((row, index) => ({ row, index }))
		.filter(({ row, index }) => row.sort_order !== index)
	const results = await Promise.all(
		changed.map(({ row, index }) =>
			locals.supabase.from(table).update({ sort_order: index }).eq(key, row[key]).select(key)
		)
	)
	return done(results.find((row) => row.error || !row.data?.length) ?? results[0])
}
