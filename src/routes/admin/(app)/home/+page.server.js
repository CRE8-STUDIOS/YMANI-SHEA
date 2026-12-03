import { error } from '@sveltejs/kit'
import { media } from '#lib/server/supabase.js'
import { requireAdmin, saveUpload } from '#lib/server/admin.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const { data, error: loadError } = await locals.supabase
		.from('profile')
		.select('home_video_path')
		.eq('id', 1)
		.single()
	if (loadError) error(500, loadError.message)
	return { video: data.home_video_path, url: media(data.home_video_path) }
}

/** @type {import('./$types').Actions} */
export const actions = {
	video: async ({ request, locals }) => {
		await requireAdmin(locals)
		return saveUpload(locals, await request.formData(), {
			table: 'profile',
			id: 1,
			field: 'home_video_path',
			name: 'video',
			folder: 'home'
		})
	}
}
