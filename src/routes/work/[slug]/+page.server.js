import { error } from '@sveltejs/kit'
import { supabase, media } from '#lib/server/supabase.js'
import { isCommercial } from '#lib/utils/work.js'
import { isVideo } from '#lib/utils/video.js'
import { pageBackground } from '#lib/utils/background.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const database = supabase()

	const { data: project, error: projectError } = await database
		.from('projects')
		.select(
			'id, title, subtitle, designers, hero_path, cover_path, hero_label, hero_note, video_url, category, background'
		)
		.eq('section', 'work')
		.eq('slug', params.slug)
		.eq('published', true)
		.maybeSingle()

	if (projectError) error(500, projectError.message)
	if (!project) error(404, 'Not found')

	const { data: items, error: mediaError } = await database
		.from('project_media')
		.select('path, kind, layout, alt')
		.eq('project_id', project.id)
		.order('sort_order')

	if (mediaError) error(500, mediaError.message)

	// A commercial's video is its hero; other projects show it in a block below.
	// A show's hero can itself be a video.
	const commercial = isCommercial(project)
	const video = media(project.video_url)
	const heroVideo = isVideo(project.hero_path) ? media(project.hero_path) : null

	return {
		overlay: true,
		title: project.title,
		commercial,
		hero: {
			title: project.title,
			subtitle: project.subtitle,
			designers: project.designers,
			photo: media((heroVideo ? null : project.hero_path) ?? project.cover_path),
			video: commercial ? video : heroVideo,
			poster: media(project.cover_path),
			label: project.hero_label,
			note: project.hero_note,
			commercial
		},
		video: commercial ? null : video,
		background: pageBackground(
			project.background,
			media(
				project.background?.path ?? (heroVideo ? null : project.hero_path) ?? project.cover_path
			)
		),
		poster: media(project.cover_path),
		media: items.map((item) => ({ ...item, src: media(item.path) }))
	}
}
