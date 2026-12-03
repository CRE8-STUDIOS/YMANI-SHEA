import { error, fail, redirect } from '@sveltejs/kit'
import { media } from '#lib/server/supabase.js'
import { isHex } from '#lib/utils/background.js'
import {
	done,
	fileValue,
	filesIn,
	nextOrder,
	removeFiles,
	reorder,
	requireAdmin,
	saveUpload,
	slugify,
	text,
	uniqueSlug,
	uploadedFiles,
	withFiles
} from '#lib/server/admin.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) error(404, 'Not found')

	const [project, categories, items] = await Promise.all([
		locals.supabase
			.from('projects')
			.select('*')
			.eq('id', id)
			.eq('section', params.section)
			.maybeSingle(),
		locals.supabase
			.from('categories')
			.select('slug, name')
			.eq('section', params.section)
			.order('sort_order'),
		locals.supabase
			.from('project_media')
			.select('id, path, kind, layout, alt')
			.eq('project_id', id)
			.order('sort_order')
			.order('id')
	])
	if (project.error) error(500, project.error.message)
	if (!project.data) error(404, 'Not found')

	const row = project.data
	return {
		section: params.section,
		project: row,
		categories: categories.data ?? [],
		urls: {
			cover: media(row.cover_path),
			cover2: media(row.cover2_path),
			press: media(row.press_path),
			hero: media(row.hero_path),
			background: media(row.background?.path),
			video: media(row.video_url)
		},
		media: (items.data ?? []).map((item) => ({ ...item, url: media(item.path) }))
	}
}

/**
 * The hero label: a link (shown as SHOW REPORT) or plain text. 'www.vogue.nl/…' gets https://.
 * @param {string} value
 */
function labelOrLink(value) {
	if (!value) return null
	if (/^https?:\/\//i.test(value)) return value
	return /^(www\.)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(value) ? `https://${value}` : value
}

/**
 * Every action starts here: checks the admin and the project id.
 * @param {App.Locals} locals
 * @param {{ id: string }} params
 */
async function project(locals, params) {
	await requireAdmin(locals)
	return Number(params.id)
}

/**
 * The storage folder of a project: {section}/{slug}
 * @param {App.Locals} locals
 * @param {number} id
 * @param {string} section
 */
async function folderOf(locals, id, section) {
	const { data } = await locals.supabase.from('projects').select('slug').eq('id', id).single()
	return `${section}/${data?.slug ?? id}`
}

/**
 * One file column of the project (photo, video or link).
 * @param {string} field
 * @param {string} name the MediaUpload field name
 * @returns {import('./$types').Action}
 */
const fileAction =
	(field, name) =>
	async ({ request, locals, params }) => {
		const id = await project(locals, params)
		const folder = await folderOf(locals, id, params.section)
		return saveUpload(locals, await request.formData(), {
			table: 'projects',
			id,
			field,
			name,
			folder
		})
	}

/** @type {import('./$types').Actions} */
export const actions = {
	details: async ({ request, locals, params }) => {
		const id = await project(locals, params)
		const form = await request.formData()

		const title = text(form, 'title')
		const slug = slugify(text(form, 'slug'))
		if (!title || !slug) return fail(400, { error: 'Title and slug are required' })

		const free = await uniqueSlug(locals, 'projects', slug, {
			scope: { section: params.section },
			except: id
		})
		if (free !== slug) return fail(400, { error: `Slug "${slug}" is already used` })

		const { data: cats } = await locals.supabase
			.from('categories')
			.select('slug')
			.eq('section', params.section)
		const category = text(form, 'category')

		/** @type {Record<string, unknown>} */
		const values = {
			title,
			slug,
			subtitle: text(form, 'subtitle') || null,
			category: cats?.some((credit) => credit.slug === category) ? category : null,
			published: form.get('published') === 'true',
			description: text(form, 'description') || null
		}
		if (form.has('designers')) values.designers = text(form, 'designers') || null

		return done(await locals.supabase.from('projects').update(values).eq('id', id).select('id'))
	},

	credits: async ({ request, locals, params }) => {
		const id = await project(locals, params)
		const form = await request.formData()
		const names = form.getAll('name').map(String)
		const credits = form
			.getAll('role')
			.map((role, index) => ({ role: String(role).trim(), name: names[index]?.trim() ?? '' }))
			.filter((credit) => credit.role || credit.name)
		return done(
			await locals.supabase.from('projects').update({ credits }).eq('id', id).select('id')
		)
	},

	hero: async ({ request, locals, params }) => {
		const id = await project(locals, params)
		const form = await request.formData()
		return saveUpload(locals, form, {
			table: 'projects',
			id,
			field: 'hero_path',
			name: 'hero',
			folder: await folderOf(locals, id, params.section),
			extra: {
				hero_label: labelOrLink(text(form, 'hero_label')),
				hero_note: text(form, 'hero_note') || null
			}
		})
	},

	// Detail page background: default (null), a colour or a blurred photo
	background: async ({ request, locals, params }) => {
		const id = await project(locals, params)
		const form = await request.formData()
		const mode = text(form, 'mode')

		/** @type {Record<string, string | null> | null} */
		let background = null
		if (mode === 'color') {
			const color = text(form, 'color').toLowerCase()
			if (!isHex(color)) return fail(400, { error: 'Pick a colour first' })
			background = { mode, color }
		} else if (mode === 'photo') {
			const photo = await fileValue(locals, form, 'bg', await folderOf(locals, id, params.section))
			if ('error' in photo) return fail(400, { error: photo.error })
			background = { mode, path: photo.value || null }
		} else if (mode) {
			return fail(400, { error: 'Unknown background' })
		}

		return done(
			await locals.supabase.from('projects').update({ background }).eq('id', id).select('id')
		)
	},

	cover: fileAction('cover_path', 'cover'),
	cover2: fileAction('cover2_path', 'cover2'),
	press: fileAction('press_path', 'press'),
	video: fileAction('video_url', 'video'),

	mediaAdd: async ({ request, locals, params }) => {
		const project_id = await project(locals, params)
		const folder = await folderOf(locals, project_id, params.section)
		const { files, errors } = await uploadedFiles(locals, await request.formData(), folder)
		if (!files.length) return fail(400, { error: errors.join(' · ') || 'No files chosen' })

		const start = await nextOrder(locals, 'project_media', { project_id })
		const rows = files.map(({ path, kind }, index) => ({
			project_id,
			path,
			kind,
			layout: 'half',
			sort_order: start + index
		}))
		return done(await locals.supabase.from('project_media').insert(rows).select('id'), 'Uploaded ✓')
	},

	mediaSave: async ({ request, locals, params }) => {
		const project_id = await project(locals, params)
		const form = await request.formData()
		return done(
			await locals.supabase
				.from('project_media')
				.update({
					layout: text(form, 'layout') === 'full' ? 'full' : 'half',
					alt: text(form, 'alt') || null
				})
				.eq('id', form.get('id'))
				.eq('project_id', project_id)
				.select('id')
		)
	},

	mediaMove: async ({ request, locals, params }) => {
		const project_id = await project(locals, params)
		return reorder(locals, 'project_media', await request.formData(), { scope: { project_id } })
	},

	mediaDelete: async ({ request, locals, params }) => {
		const project_id = await project(locals, params)
		const result = await locals.supabase
			.from('project_media')
			.delete()
			.eq('id', (await request.formData()).get('id'))
			.eq('project_id', project_id)
			.select('path')
		const response = done(result, 'Deleted ✓')
		if ('status' in response) return response
		const paths = (result.data ?? []).map((row) => row.path)
		return withFiles(
			response,
			await removeFiles(locals, paths),
			'Deleted from the site, but the file is still in storage'
		)
	},

	// Files first: if storage refuses, the project stays so nothing is left half-deleted.
	delete: async ({ locals, params }) => {
		const id = await project(locals, params)
		const [{ data: saved }, { data: items }] = await Promise.all([
			locals.supabase
				.from('projects')
				.select('slug, cover_path, cover2_path, press_path, hero_path, video_url')
				.eq('id', id)
				.single(),
			locals.supabase.from('project_media').select('path').eq('project_id', id)
		])
		if (!saved) return fail(404, { error: 'Not found' })

		const folder = await filesIn(locals, `${params.section}/${saved.slug}`)
		const paths = [
			saved.cover_path,
			saved.cover2_path,
			saved.press_path,
			saved.hero_path,
			saved.video_url
		]
		const files = [...new Set([...folder, ...paths, ...(items ?? []).map((item) => item.path)])]
		if (!(await removeFiles(locals, files))) {
			return fail(500, { error: 'The files could not be deleted, the project was kept' })
		}

		const result = done(
			await locals.supabase.from('projects').delete().eq('id', id).select('id'),
			'Deleted ✓'
		)
		if ('status' in result) return result
		redirect(303, `/admin/${params.section}`)
	}
}
