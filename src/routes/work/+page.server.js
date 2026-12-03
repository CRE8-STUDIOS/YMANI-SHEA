import { error } from '@sveltejs/kit'
import { supabase, media } from '#lib/server/supabase.js'
import { isCommercial } from '#lib/utils/work.js'

/**
 * Long category names split over two lines in the big page title, like 'Port/folio'.
 * Keyed by the name in lower case, so it follows the category name set in the admin.
 * @type {Record<string, string>}
 */
const SPLIT_TITLES = {
	magazine: 'Maga\nzine',
	commercials: 'Comme\nrcials'
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ url }) {
	const database = supabase()

	const [categories, projects] = await Promise.all([
		database.from('categories').select('slug, name').eq('section', 'work').order('sort_order'),
		database
			.from('projects')
			.select(
				'slug, title, subtitle, designers, description, category, cover_path, press_path, video_url'
			)
			.eq('section', 'work')
			.eq('published', true)
			.order('sort_order')
	])

	if (categories.error) error(500, categories.error.message)
	if (projects.error) error(500, projects.error.message)

	const slug = url.searchParams.get('category')
	const category = categories.data.find((item) => item.slug === slug)
	const active = category ? category.slug : 'all'

	return {
		categories: categories.data,
		active,
		title: category ? (SPLIT_TITLES[category.name.toLowerCase()] ?? category.name) : 'Work',
		projects: projects.data
			.filter((project) => active === 'all' || project.category === active)
			.map((project) => ({
				href: `/work/${project.slug}`,
				title: project.title,
				subtitle: project.subtitle,
				designers: project.designers,
				description: project.description,
				cover: media(project.cover_path),
				press: media(project.press_path),
				video: media(project.video_url),
				commercial: isCommercial(project)
			}))
	}
}
