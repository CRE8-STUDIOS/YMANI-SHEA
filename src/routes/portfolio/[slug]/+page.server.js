import { error } from '@sveltejs/kit'
import { supabase, media } from '#lib/server/supabase.js'
import { pageBackground } from '#lib/utils/background.js'

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const database = supabase()

	const { data: project, error: loadError } = await database
		.from('projects')
		.select('id, title, subtitle, description, credits, video_url, cover_path, background')
		.eq('section', 'portfolio')
		.eq('slug', params.slug)
		.eq('published', true)
		.maybeSingle()

	if (loadError) error(500, loadError.message)
	if (!project) error(404, 'Not found')

	const { data: items, error: mediaError } = await database
		.from('project_media')
		.select('path, kind, layout, alt')
		.eq('project_id', project.id)
		.order('sort_order')

	if (mediaError) error(500, mediaError.message)

	return {
		title: project.title,
		heading: project.description || [project.title, project.subtitle].filter(Boolean).join(' – '),
		credits: /** @type {{ role: string, name: string }[]} */ (project.credits ?? []),
		video: media(project.video_url),
		media: items.map((item) => ({ ...item, src: media(item.path) })),
		background: pageBackground(
			project.background,
			media(
				project.background?.path ??
					project.cover_path ??
					items.find((item) => item.kind !== 'video')?.path
			)
		)
	}
}
