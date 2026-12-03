import { error } from '@sveltejs/kit'
import { supabase, media } from '#lib/server/supabase.js'

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	const { data, error: loadError } = await supabase()
		.from('profile')
		.select('home_video_path')
		.maybeSingle()

	if (loadError) error(500, loadError.message)

	return {
		overlay: true,
		video: media(data?.home_video_path)
	}
}
