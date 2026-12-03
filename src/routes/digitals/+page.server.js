import { error } from '@sveltejs/kit'
import { supabase, media } from '#lib/server/supabase.js'

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	const database = supabase()

	const [profile, measurements, digitals] = await Promise.all([
		database
			.from('profile')
			.select('intro, portrait_path, intro_video_path, instagram_url, tiktok_url')
			.eq('id', 1)
			.single(),
		database.from('measurements').select('label, value').order('sort_order').order('id'),
		database.from('digitals').select('image_path, alt').order('sort_order').order('id')
	])

	for (const result of [profile, measurements, digitals]) {
		if (result.error) error(500, result.error.message)
	}

	const p = profile.data
	const photos = (digitals.data ?? [])
		.slice(0, 4)
		.map((digital) => ({ src: media(digital.image_path), alt: digital.alt }))
	while (photos.length < 4) photos.push({ src: null, alt: null })

	return {
		intro: (p?.intro ?? '').split(/\n\s*\n/).filter(Boolean),
		portrait: media(p?.portrait_path),
		video: media(p?.intro_video_path),
		measurements: measurements.data ?? [],
		photos,
		links: [
			{ href: '/portfolio', label: 'Portfolio' },
			{ href: '/work', label: 'Work' },
			{ href: p?.instagram_url, label: 'Instagram', external: true },
			{ href: p?.tiktok_url, label: 'TikTok', external: true }
		].filter((link) => link.href)
	}
}
