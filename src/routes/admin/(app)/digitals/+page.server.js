import { error, fail } from '@sveltejs/kit'
import { media } from '#lib/server/supabase.js'
import {
	done,
	nextOrder,
	removeFiles,
	reorder,
	requireAdmin,
	saveUpload,
	text,
	uploadedFiles,
	withFiles
} from '#lib/server/admin.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const database = locals.supabase
	const [profile, measurements, digitals] = await Promise.all([
		database
			.from('profile')
			.select('intro, portrait_path, intro_video_path, instagram_url, tiktok_url')
			.eq('id', 1)
			.single(),
		database.from('measurements').select('id, label, value').order('sort_order').order('id'),
		database.from('digitals').select('id, image_path, alt').order('sort_order').order('id')
	])

	for (const result of [profile, measurements, digitals]) {
		if (result.error) error(500, result.error.message)
	}

	const saved = /** @type {NonNullable<typeof profile.data>} */ (profile.data)
	return {
		profile: {
			...saved,
			portrait: media(saved.portrait_path),
			introVideo: media(saved.intro_video_path)
		},
		measurements: measurements.data ?? [],
		max: MAX_DIGITALS,
		digitals: (digitals.data ?? []).map((digital) => ({
			...digital,
			url: media(digital.image_path)
		}))
	}
}

/** The public page shows the digitals 2×2 */
const MAX_DIGITALS = 4

const isUrl = (/** @type {string} */ v) => !v || /^https?:\/\/\S+$/.test(v)

/** @type {import('./$types').Actions} */
export const actions = {
	portrait: async ({ request, locals }) => {
		await requireAdmin(locals)
		return saveUpload(locals, await request.formData(), {
			table: 'profile',
			id: 1,
			field: 'portrait_path',
			name: 'portrait',
			folder: 'digitals'
		})
	},

	introVideo: async ({ request, locals }) => {
		await requireAdmin(locals)
		return saveUpload(locals, await request.formData(), {
			table: 'profile',
			id: 1,
			field: 'intro_video_path',
			name: 'video',
			folder: 'digitals'
		})
	},

	intro: async ({ request, locals }) => {
		await requireAdmin(locals)
		const intro = text(await request.formData(), 'intro')
		return done(await locals.supabase.from('profile').update({ intro }).eq('id', 1).select('id'))
	},

	socials: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		const instagram_url = text(form, 'instagram_url')
		const tiktok_url = text(form, 'tiktok_url')
		if (!isUrl(instagram_url) || !isUrl(tiktok_url)) {
			return fail(400, { error: 'Links must start with https://' })
		}
		return done(
			await locals.supabase
				.from('profile')
				.update({ instagram_url: instagram_url || null, tiktok_url: tiktok_url || null })
				.eq('id', 1)
				.select('id')
		)
	},

	measurementSave: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		const row = { label: text(form, 'label'), value: text(form, 'value') }
		if (!row.label || !row.value) return fail(400, { error: 'Label and value are required' })

		const id = form.get('id')
		const query = id
			? locals.supabase.from('measurements').update(row).eq('id', id)
			: locals.supabase
					.from('measurements')
					.insert({ ...row, sort_order: await nextOrder(locals, 'measurements') })
		return done(await query.select('id'))
	},

	measurementDelete: async ({ request, locals }) => {
		await requireAdmin(locals)
		const id = (await request.formData()).get('id')
		return done(
			await locals.supabase.from('measurements').delete().eq('id', id).select('id'),
			'Deleted ✓'
		)
	},

	measurementMove: async ({ request, locals }) => {
		await requireAdmin(locals)
		return reorder(locals, 'measurements', await request.formData())
	},

	photosAdd: async ({ request, locals }) => {
		await requireAdmin(locals)
		const { files, errors } = await uploadedFiles(locals, await request.formData(), 'digitals')
		const paths = files.map(({ path }) => path)
		const { count } = await locals.supabase
			.from('digitals')
			.select('id', { count: 'exact', head: true })
		const free = Math.max(0, MAX_DIGITALS - (count ?? 0))
		await removeFiles(locals, paths.slice(free))
		if (!free) return fail(400, { error: `Max ${MAX_DIGITALS} photos` })
		if (!paths.length) return fail(400, { error: errors.join(' · ') || 'No photos chosen' })

		const start = await nextOrder(locals, 'digitals')
		const rows = paths
			.slice(0, free)
			.map((image_path, index) => ({ image_path, sort_order: start + index }))
		return done(await locals.supabase.from('digitals').insert(rows).select('id'), 'Uploaded ✓')
	},

	photoSave: async ({ request, locals }) => {
		await requireAdmin(locals)
		const form = await request.formData()
		return done(
			await locals.supabase
				.from('digitals')
				.update({ alt: text(form, 'alt') || null })
				.eq('id', form.get('id'))
				.select('id')
		)
	},

	photoDelete: async ({ request, locals }) => {
		await requireAdmin(locals)
		const id = (await request.formData()).get('id')
		const result = await locals.supabase.from('digitals').delete().eq('id', id).select('image_path')
		const response = done(result, 'Deleted ✓')
		if ('status' in response) return response
		const paths = (result.data ?? []).map((row) => row.image_path)
		return withFiles(
			response,
			await removeFiles(locals, paths),
			'Deleted from the site, but the file is still in storage'
		)
	},

	photoMove: async ({ request, locals }) => {
		await requireAdmin(locals)
		return reorder(locals, 'digitals', await request.formData())
	}
}
